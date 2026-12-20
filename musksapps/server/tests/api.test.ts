import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import bcrypt from 'bcryptjs';
import express from 'express';
import { newDb } from 'pg-mem';
import { createApp } from '../app.js';
import type { AppConfig } from '../config.js';
import { migrate, type DbPool } from '../db.js';
import { buildMessagePreview, buildTelegramText, createTelegramNotifier, type NotificationPayload, type Notifier } from '../telegram.js';

const ADMIN_LOGIN = 'admin';
const ADMIN_PASSWORD = 'correct horse battery staple';
const TRACKER_TOKEN = 'tracker-admin-token-for-tests-123456';
const SESSION_SECRET = 'session-secret-for-tests-0123456789abcdefghijklmnopqrstuvwxyz';

class TestClient {
  cookies = new Map<string, string>();

  async fetch(path: string, init: RequestInit = {}): Promise<Response> {
    const headers = new Headers(init.headers);
    if (!headers.has('Accept')) headers.set('Accept', 'application/json');
    if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    if (this.cookies.size > 0) {
      headers.set('Cookie', [...this.cookies.entries()].map(([name, value]) => `${name}=${value}`).join('; '));
    }

    const response = await fetch(baseUrl + path, { ...init, headers });
    const setCookies = response.headers.getSetCookie();
    for (const cookie of setCookies) {
      const firstPart = cookie.split(';')[0] ?? '';
      const separator = firstPart.indexOf('=');
      if (separator < 0) continue;
      const name = firstPart.slice(0, separator).trim();
      const value = firstPart.slice(separator + 1).trim();
      if (!value || /Max-Age=0/i.test(cookie)) this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
    return response;
  }

  async json<T = Record<string, unknown>>(
    path: string,
    init: RequestInit = {},
  ): Promise<{ status: number; data: T; response: Response }> {
    const response = await this.fetch(path, init);
    const text = await response.text();
    let data: unknown = null;
    try {
      data = text ? (JSON.parse(text) as unknown) : null;
    } catch {
      data = null;
    }
    return { status: response.status, data: data as T, response };
  }
}

let baseUrl = '';

test('musksapps API: чат, заявки, админка и прокси трекера', async (t) => {
  const memory = newDb({ autoCreateForeignKeyIndices: true });
  const adapter = memory.adapters.createPg();
  const pool = new adapter.Pool() as unknown as DbPool;
  await migrate(pool);

  // Фейковый трекер для проверки прокси (без сетевого доступа наружу).
  const trackerApp = express();
  trackerApp.use(express.json());
  trackerApp.all('/api/admin/*', (req, res) => {
    if (req.get('authorization') !== `Bearer ${TRACKER_TOKEN}`) {
      res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'bad token' } });
      return;
    }
    res.json({
      method: req.method,
      path: req.path,
      query: req.query,
      body: req.body ?? null,
      authOk: true,
    });
  });
  const trackerServer = trackerApp.listen(0, '127.0.0.1');
  await once(trackerServer, 'listening');
  const trackerUrl = `http://127.0.0.1:${(trackerServer.address() as AddressInfo).port}`;

  const notifications: NotificationPayload[] = [];
  let notifyFails = false;
  const notifier: Notifier = async (payload) => {
    notifications.push(payload);
    if (notifyFails) return { status: 'failed', error: 'Telegram API недоступен (тест)' };
    return { status: 'sent', error: null };
  };

  const config: AppConfig = {
    nodeEnv: 'test',
    port: 0,
    databaseUrl: 'pg-mem://musksapps-test',
    sessionSecret: SESSION_SECRET,
    adminLogin: ADMIN_LOGIN,
    adminPasswordHash: bcrypt.hashSync(ADMIN_PASSWORD, 4),
    telegramBotToken: '',
    telegramAdminChatIds: [],
    publicSiteUrl: 'https://musksapps.layero.app',
    trackerUrl,
    trackerAdminToken: TRACKER_TOKEN,
    cookieSecure: false,
  };

  const app = createApp({ pool, config, notifier });
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  t.after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await new Promise<void>((resolve) => trackerServer.close(() => resolve()));
    await pool.end().catch(() => undefined);
  });

  const clientA = new TestClient();
  const admin = new TestClient();
  let adminCsrf = '';
  let requestId = 0;

  const adminFetch = (path: string, init: RequestInit = {}) => {
    const method = (init.method ?? 'GET').toUpperCase();
    const headers = new Headers(init.headers);
    if (method !== 'GET' && method !== 'HEAD') headers.set('X-CSRF-Token', adminCsrf);
    return admin.fetch(path, { ...init, headers });
  };

  const adminJson = async <T = Record<string, unknown>>(path: string, init: RequestInit = {}) => {
    const response = await adminFetch(path, init);
    const text = await response.text();
    let data: unknown = null;
    try {
      data = text ? (JSON.parse(text) as unknown) : null;
    } catch {
      data = null;
    }
    return { status: response.status, data: data as T, response };
  };

  await t.test('healthz отвечает 200', async () => {
    const response = await fetch(baseUrl + '/healthz');
    assert.equal(response.status, 200);
    const data = (await response.json()) as { status: string; service: string };
    assert.equal(data.status, 'ok');
    assert.equal(data.service, 'musksapps');
  });

  await t.test('chat/start создаёт сессию, сохраняет source и не раскрывает его в ответе', async () => {
    const response = await clientA.json('/api/chat/start', {
      method: 'POST',
      body: JSON.stringify({
        source: { type: 'service', id: 'landing', title: 'Услуга «Лендинги»' },
        page_url: '/#services',
        referrer: 'https://ya.ru/',
        utm: { source: 'telegram', medium: 'social', ignored: 'x' },
      }),
    });
    assert.equal(response.status, 200);
    assert.deepEqual(response.data, { ok: true });
    assert.ok(!JSON.stringify(response.data).includes('Лендинги'));

    const setCookie = response.response.headers.getSetCookie().join(';');
    assert.match(setCookie, /musk_chat=/);
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /SameSite=Lax/i);
    assert.match(setCookie, /Path=\//i);

    const token = clientA.cookies.get('musk_chat') ?? '';
    assert.ok(token.length >= 20);
    const sessions = await pool.query<{ token_hash: string; pending_source: unknown }>(
      'SELECT token_hash, pending_source FROM chat_sessions',
    );
    assert.equal(sessions.rows.length, 1);
    assert.notEqual(sessions.rows[0].token_hash, token);
    assert.equal(sessions.rows[0].token_hash.length, 64);
    const pending = sessions.rows[0].pending_source as { type: string; id: string; title: string };
    assert.equal(pending.title, 'Услуга «Лендинги»');

    // Повторный start с тем же cookie продолжает сессию и обновляет pending_source.
    const second = await clientA.json('/api/chat/start', {
      method: 'POST',
      body: JSON.stringify({ source: { type: 'case', id: 'coffee-lab', title: 'Кейс «Coffee Lab»' }, page_url: '/#cases' }),
    });
    assert.equal(second.status, 200);
    const count = await pool.query<{ count: number }>('SELECT COUNT(*)::int AS count FROM chat_sessions');
    assert.equal(count.rows[0].count, 1);

    // Возвращаем исходный источник для первой заявки.
    const third = await clientA.json('/api/chat/start', {
      method: 'POST',
      body: JSON.stringify({
        source: { type: 'service', id: 'landing', title: 'Услуга «Лендинги»' },
        page_url: '/#services',
        referrer: 'https://ya.ru/',
        utm: { source: 'telegram', medium: 'social' },
      }),
    });
    assert.equal(third.status, 200);

    const invalid = await clientA.json('/api/chat/start', {
      method: 'POST',
      body: JSON.stringify({ source: { type: 'hacker', id: 'x', title: 'x' } }),
    });
    assert.equal(invalid.status, 400);
    assert.equal((invalid.data as { error: { code: string } }).error.code, 'INVALID_SOURCE');

    const emptyTitle = await clientA.json('/api/chat/start', {
      method: 'POST',
      body: JSON.stringify({ source: { type: 'service', id: 'landing', title: '   ' } }),
    });
    assert.equal(emptyTitle.status, 400);
  });

  await t.test('сессия чата до первой заявки и валидация первого сообщения', async () => {
    const anonymous = new TestClient();
    const noSession = await anonymous.json<{ hasSession: boolean; source: unknown }>('/api/chat/session');
    assert.equal(noSession.status, 200);
    assert.equal(noSession.data.hasSession, false);
    assert.equal(noSession.data.source, null);

    const before = await clientA.json<{
      hasSession: boolean;
      hasRequest: boolean;
      source: { type: string; id: string; title: string } | null;
    }>('/api/chat/session');
    assert.equal(before.status, 200);
    assert.equal(before.data.hasSession, true);
    assert.equal(before.data.hasRequest, false);
    assert.deepEqual(before.data.source, { type: 'service', id: 'landing', title: 'Услуга «Лендинги»' });

    const noName = await clientA.json<{ error: { code: string } }>('/api/chat/messages', {
      method: 'POST',
      body: JSON.stringify({ contact: '@anna_dev', body: 'Привет' }),
    });
    assert.equal(noName.status, 400);
    assert.equal(noName.data.error.code, 'INVALID_NAME');

    const badContact = await clientA.json<{ error: { code: string } }>('/api/chat/messages', {
      method: 'POST',
      body: JSON.stringify({ name: 'Анна', contact: 'x', body: 'Привет' }),
    });
    assert.equal(badContact.status, 400);
    assert.equal(badContact.data.error.code, 'INVALID_CONTACT');

    const emptyBody = await clientA.json<{ error: { code: string } }>('/api/chat/messages', {
      method: 'POST',
      body: JSON.stringify({ name: 'Анна', contact: '@anna_dev', body: '   ' }),
    });
    assert.equal(emptyBody.status, 400);
    assert.equal(emptyBody.data.error.code, 'INVALID_MESSAGE');

    const tooLong = await clientA.json<{ error: { code: string } }>('/api/chat/messages', {
      method: 'POST',
      body: JSON.stringify({ name: 'Анна', contact: '@anna_dev', body: 'a'.repeat(4001) }),
    });
    assert.equal(tooLong.status, 400);

    const requests = await pool.query<{ count: number }>('SELECT COUNT(*)::int AS count FROM requests');
    assert.equal(requests.rows[0].count, 0);
    assert.equal(notifications.length, 0);
  });

  await t.test('первое сообщение создаёт заявку и уведомление, возвращая клиенту выбранный source', async () => {
    const response = await clientA.json<{
      created: boolean;
      source: { type: string; id: string; title: string };
      conversation: {
        status: string;
        name: string;
        contact: string;
        messages: Array<{ id: number; sender: string; body: string; created_at: string }>;
      };
    }>('/api/chat/messages', {
      method: 'POST',
      body: JSON.stringify({ name: '  Анна  ', contact: '  @anna_dev  ', body: '  Нужен лендинг для запуска курса  ' }),
    });
    assert.equal(response.status, 201);
    assert.equal(response.data.created, true);
    assert.equal(response.data.conversation.status, 'new');
    assert.equal(response.data.conversation.name, 'Анна');
    assert.equal(response.data.conversation.contact, '@anna_dev');
    assert.equal(response.data.conversation.messages.length, 1);
    assert.equal(response.data.conversation.messages[0].sender, 'client');
    assert.equal(response.data.conversation.messages[0].body, 'Нужен лендинг для запуска курса');
    assert.deepEqual(response.data.source, { type: 'service', id: 'landing', title: 'Услуга «Лендинги»' });

    const serialized = JSON.stringify(response.data);
    assert.ok(!serialized.includes('request_id'));
    assert.ok(!serialized.includes('"requestId"'));
    assert.ok(!serialized.includes('"utm"'));
    assert.ok(!serialized.includes('"referrer"'));

    const requests = await pool.query<{
      id: number;
      source_type: string;
      source_id: string;
      source_title: string;
      name: string;
      contact: string;
      status: string;
      page_url: string;
      referrer: string;
      utm: { source?: string; medium?: string; ignored?: string };
    }>('SELECT * FROM requests');
    assert.equal(requests.rows.length, 1);
    const request = requests.rows[0];
    requestId = request.id;
    assert.equal(request.source_type, 'service');
    assert.equal(request.source_id, 'landing');
    assert.equal(request.source_title, 'Услуга «Лендинги»');
    assert.equal(request.name, 'Анна');
    assert.equal(request.contact, '@anna_dev');
    assert.equal(request.status, 'new');
    assert.equal(request.page_url, '/#services');
    assert.equal(request.referrer, 'https://ya.ru/');
    assert.equal(request.utm.source, 'telegram');
    assert.equal(request.utm.medium, 'social');
    assert.equal(request.utm.ignored, undefined);

    const messages = await pool.query<{ sender: string; body: string }>('SELECT sender, body FROM messages');
    assert.deepEqual(messages.rows, [{ sender: 'client', body: 'Нужен лендинг для запуска курса' }]);

    assert.equal(notifications.length, 1);
    assert.equal(notifications[0].requestId, requestId);
    assert.equal(notifications[0].sourceTitle, 'Услуга «Лендинги»');
    assert.equal(notifications[0].name, 'Анна');
    assert.equal(notifications[0].contact, '@anna_dev');
    assert.equal(notifications[0].message, 'Нужен лендинг для запуска курса');

    const logs = await pool.query<{ status: string; error: string | null }>('SELECT status, error FROM notification_log');
    assert.deepEqual(logs.rows, [{ status: 'sent', error: null }]);
  });

  await t.test('следующее сообщение клиента добавляется в ту же заявку', async () => {
    const response = await clientA.json<{ created: boolean; conversation: { status: string; messages: unknown[] } }>(
      '/api/chat/messages',
      { method: 'POST', body: JSON.stringify({ body: 'Ещё нужен Telegram-бот' }) },
    );
    assert.equal(response.status, 200);
    assert.equal(response.data.created, false);
    assert.equal(response.data.conversation.status, 'new');
    assert.equal(response.data.conversation.messages.length, 2);

    const requestCount = await pool.query<{ count: number }>('SELECT COUNT(*)::int AS count FROM requests');
    const messageCount = await pool.query<{ count: number }>('SELECT COUNT(*)::int AS count FROM messages');
    assert.equal(requestCount.rows[0].count, 1);
    assert.equal(messageCount.rows[0].count, 2);
    assert.equal(notifications.length, 2);
    assert.equal(notifications[1].requestId, requestId);
    assert.equal(notifications[1].kind, 'new_message');
    assert.equal(notifications[1].message, 'Ещё нужен Telegram-бот');
  });

  await t.test('chat/source меняет выбранную услугу или «Своё» и синхронизирует открытую заявку', async () => {
    const anonymous = new TestClient();
    const noSession = await anonymous.json<{ error: { code: string } }>('/api/chat/source', {
      method: 'PATCH',
      body: JSON.stringify({ source: { type: 'service', id: 'bots', title: 'Услуга «Telegram-боты и Mini Apps»' } }),
    });
    assert.equal(noSession.status, 401);
    assert.equal(noSession.data.error.code, 'CHAT_SESSION_REQUIRED');

    const invalid = await clientA.json<{ error: { code: string } }>('/api/chat/source', {
      method: 'PATCH',
      body: JSON.stringify({ source: { type: 'hacker', id: 'x', title: 'x' } }),
    });
    assert.equal(invalid.status, 400);
    assert.equal(invalid.data.error.code, 'INVALID_SOURCE');

    const custom = await clientA.json<{
      source: { type: string; id: string; title: string };
      conversation: { status: string; messages: unknown[] };
    }>('/api/chat/source', {
      method: 'PATCH',
      body: JSON.stringify({ source: { type: 'custom', id: 'custom', title: 'Своё' } }),
    });
    assert.equal(custom.status, 200);
    assert.deepEqual(custom.data.source, { type: 'custom', id: 'custom', title: 'Своё' });
    assert.equal(custom.data.conversation.messages.length, 2);
    assert.ok(!JSON.stringify(custom.data).includes('"requestId"'));

    const customRequest = await pool.query<{ source_type: string; source_id: string; source_title: string }>(
      'SELECT source_type, source_id, source_title FROM requests WHERE id = $1',
      [requestId],
    );
    assert.equal(customRequest.rows[0].source_type, 'custom');
    assert.equal(customRequest.rows[0].source_id, 'custom');
    assert.equal(customRequest.rows[0].source_title, 'Своё');

    const switched = await clientA.json<{ source: { type: string; id: string; title: string } }>(
      '/api/chat/source',
      {
        method: 'PATCH',
        body: JSON.stringify({
          source: { type: 'service', id: 'bots', title: 'Услуга «Telegram-боты и Mini Apps»' },
        }),
      },
    );
    assert.equal(switched.status, 200);
    assert.deepEqual(switched.data.source, {
      type: 'service',
      id: 'bots',
      title: 'Услуга «Telegram-боты и Mini Apps»',
    });

    const switchedRequest = await pool.query<{ source_type: string; source_id: string; source_title: string }>(
      'SELECT source_type, source_id, source_title FROM requests WHERE id = $1',
      [requestId],
    );
    assert.equal(switchedRequest.rows[0].source_type, 'service');
    assert.equal(switchedRequest.rows[0].source_id, 'bots');
    assert.equal(switchedRequest.rows[0].source_title, 'Услуга «Telegram-боты и Mini Apps»');

    // Возвращаем исходный выбор для следующих проверок.
    const back = await clientA.json<{ source: { type: string; id: string; title: string } }>('/api/chat/source', {
      method: 'PATCH',
      body: JSON.stringify({
        source: { type: 'service', id: 'landing', title: 'Услуга «Лендинги»' },
      }),
    });
    assert.equal(back.status, 200);
    assert.deepEqual(back.data.source, { type: 'service', id: 'landing', title: 'Услуга «Лендинги»' });
  });

  await t.test('админ-роуты защищены, вход и CSRF работают', async () => {
    const anonymous = new TestClient();
    const me = await anonymous.json<{ error: { code: string; message: string } }>('/api/admin/me');
    assert.equal(me.status, 401);
    assert.equal(me.data.error.code, 'UNAUTHORIZED');
    assert.equal(typeof me.data.error.message, 'string');

    const list = await anonymous.json('/api/admin/requests');
    assert.equal(list.status, 401);

    const tracker = await anonymous.json('/api/admin/tracker/links');
    assert.equal(tracker.status, 401);

    const wrong = await anonymous.json<{ error: { code: string } }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ login: ADMIN_LOGIN, password: 'wrong-password' }),
    });
    assert.equal(wrong.status, 401);
    assert.equal(wrong.data.error.code, 'INVALID_CREDENTIALS');

    const login = await admin.json<{ admin: { login: string }; csrfToken: string }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ login: ADMIN_LOGIN, password: ADMIN_PASSWORD }),
    });
    assert.equal(login.status, 200);
    assert.equal(login.data.admin.login, ADMIN_LOGIN);
    assert.ok(login.data.csrfToken.length >= 20);
    adminCsrf = login.data.csrfToken;
    const setCookie = login.response.headers.getSetCookie().join(';');
    assert.match(setCookie, /musk_admin=/);
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /SameSite=Lax/i);
    assert.match(setCookie, /Max-Age=604800/i);

    const meAuth = await adminJson<{ admin: { login: string }; csrfToken: string }>('/api/admin/me');
    assert.equal(meAuth.status, 200);
    assert.equal(meAuth.data.admin.login, ADMIN_LOGIN);
    assert.equal(meAuth.data.csrfToken, adminCsrf);
  });

  await t.test('список заявок, поиск, счётчики и источник в карточке', async () => {
    const list = await adminJson<{
      items: Array<{
        id: number;
        name: string;
        status: string;
        source_title: string;
        unread_count: number;
        last_message: { sender: string; body: string } | null;
      }>;
      counts: { all: number; new: number; in_progress: number; answered: number; closed: number; unread: number };
    }>('/api/admin/requests');
    assert.equal(list.status, 200);
    assert.equal(list.data.items.length, 1);
    assert.equal(list.data.items[0].id, requestId);
    assert.equal(list.data.items[0].source_title, 'Услуга «Лендинги»');
    assert.equal(list.data.items[0].unread_count, 2);
    assert.equal(list.data.items[0].last_message?.body, 'Ещё нужен Telegram-бот');
    assert.deepEqual(list.data.counts, { all: 1, new: 1, in_progress: 0, answered: 0, closed: 0, unread: 2 });

    const byName = await adminJson<{ items: unknown[] }>(`/api/admin/requests?q=${encodeURIComponent('анна')}`);
    assert.equal(byName.data.items.length, 1);
    const byMessage = await adminJson<{ items: unknown[] }>(`/api/admin/requests?q=${encodeURIComponent('Telegram-бот')}`);
    assert.equal(byMessage.data.items.length, 1);
    const byNumber = await adminJson<{ items: unknown[] }>(`/api/admin/requests?q=${requestId}`);
    assert.equal(byNumber.data.items.length, 1);
    const noMatch = await adminJson<{ items: unknown[] }>('/api/admin/requests?q=zzzz-no-match');
    assert.equal(noMatch.data.items.length, 0);
    const closed = await adminJson<{ items: unknown[] }>('/api/admin/requests?status=closed');
    assert.equal(closed.data.items.length, 0);

    const overview = await adminJson<{ requests: { total: number; new: number }; unread: number }>('/api/admin/overview');
    assert.equal(overview.status, 200);
    assert.equal(overview.data.requests.total, 1);
    assert.equal(overview.data.requests.new, 1);
    assert.equal(overview.data.unread, 2);

    const detail = await adminJson<{
      request: {
        id: number;
        source_type: string;
        source_id: string;
        source_title: string;
        page_url: string;
        referrer: string;
        utm: { source: string; medium: string };
        status: string;
        notification: { status: string; error: string | null } | null;
        telegram_configured: boolean;
        messages: Array<{ sender: string; body: string; read_at: string | null }>;
      };
    }>(`/api/admin/requests/${requestId}`);
    assert.equal(detail.status, 200);
    assert.equal(detail.data.request.source_type, 'service');
    assert.equal(detail.data.request.source_id, 'landing');
    assert.equal(detail.data.request.source_title, 'Услуга «Лендинги»');
    assert.equal(detail.data.request.page_url, '/#services');
    assert.equal(detail.data.request.referrer, 'https://ya.ru/');
    assert.equal(detail.data.request.utm.source, 'telegram');
    assert.equal(detail.data.request.notification?.status, 'sent');
    assert.equal(detail.data.request.telegram_configured, false);
    assert.equal(detail.data.request.messages.length, 2);

    const afterRead = await adminJson<{ counts: { unread: number }; items: Array<{ unread_count: number }> }>(
      '/api/admin/requests',
    );
    assert.equal(afterRead.data.counts.unread, 0);
    assert.equal(afterRead.data.items[0].unread_count, 0);

    const missing = await adminJson<{ error: { code: string } }>('/api/admin/requests/999999');
    assert.equal(missing.status, 404);
    assert.equal(missing.data.error.code, 'REQUEST_NOT_FOUND');

    const badId = await adminJson<{ error: { code: string } }>('/api/admin/requests/not-a-number');
    assert.equal(badId.status, 400);
  });

  await t.test('CSRF-защита блокирует изменяющие запросы без токена', async () => {
    const replyBody = JSON.stringify({ body: 'Ответ без токена' });
    const noToken = await admin.json<{ error: { code: string } }>(`/api/admin/requests/${requestId}/messages`, {
      method: 'POST',
      body: replyBody,
    });
    assert.equal(noToken.status, 403);
    assert.equal(noToken.data.error.code, 'CSRF_INVALID');

    const wrongToken = await admin.json<{ error: { code: string } }>(`/api/admin/requests/${requestId}/messages`, {
      method: 'POST',
      headers: { 'X-CSRF-Token': 'wrong-token' },
      body: replyBody,
    });
    assert.equal(wrongToken.status, 403);

    const status = await admin.json<{ error: { code: string } }>(`/api/admin/requests/${requestId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'closed' }),
    });
    assert.equal(status.status, 403);

    const trackerPost = await admin.json<{ error: { code: string } }>('/api/admin/tracker/links', {
      method: 'POST',
      body: JSON.stringify({ title: 'Без CSRF' }),
    });
    assert.equal(trackerPost.status, 403);

    const messages = await pool.query<{ count: number }>('SELECT COUNT(*)::int AS count FROM messages');
    assert.equal(messages.rows[0].count, 2);
  });

  await t.test('ответ админа появляется у клиента при polling', async () => {
    const empty = await adminJson<{ error: { code: string } }>(`/api/admin/requests/${requestId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ body: '   ' }),
    });
    assert.equal(empty.status, 400);

    const reply = await adminJson<{
      message: { id: number; sender: string; body: string };
      status: string;
    }>(`/api/admin/requests/${requestId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ body: '  Привет! Сделаем лендинг и подключим бота.  ' }),
    });
    assert.equal(reply.status, 201);
    assert.equal(reply.data.message.sender, 'admin');
    assert.equal(reply.data.message.body, 'Привет! Сделаем лендинг и подключим бота.');
    assert.equal(reply.data.status, 'answered');

    const dbRequest = await pool.query<{ status: string }>('SELECT status FROM requests WHERE id = $1', [requestId]);
    assert.equal(dbRequest.rows[0].status, 'answered');
    assert.equal(notifications.length, 2);

    const polling = await clientA.json<{
      source: { type: string; id: string; title: string };
      conversation: { status: string; messages: Array<{ sender: string; body: string }> };
    }>('/api/chat/session');
    assert.equal(polling.status, 200);
    assert.deepEqual(polling.data.source, { type: 'service', id: 'landing', title: 'Услуга «Лендинги»' });
    assert.equal(polling.data.conversation.status, 'answered');
    assert.equal(polling.data.conversation.messages.length, 3);
    assert.equal(polling.data.conversation.messages[2].sender, 'admin');
    assert.equal(polling.data.conversation.messages[2].body, 'Привет! Сделаем лендинг и подключим бота.');

    const serialized = JSON.stringify(polling.data);
    assert.ok(!serialized.includes('request_id'));
    assert.ok(!serialized.includes(`"id":${requestId}`));
  });

  await t.test('ответ клиента после answered → in_progress; закрытие и новая заявка в том же чате', async () => {
    const followUp = await clientA.json<{ created: boolean; conversation: { status: string; messages: unknown[] } }>(
      '/api/chat/messages',
      { method: 'POST', body: JSON.stringify({ body: 'Спасибо! А бота подключите?' }) },
    );
    assert.equal(followUp.status, 200);
    assert.equal(followUp.data.created, false);
    assert.equal(followUp.data.conversation.status, 'in_progress');
    assert.equal(followUp.data.conversation.messages.length, 4);

    const invalidStatus = await adminJson<{ error: { code: string } }>(`/api/admin/requests/${requestId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'deleted' }),
    });
    assert.equal(invalidStatus.status, 400);

    const closed = await adminJson<{ status: string }>(`/api/admin/requests/${requestId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'closed' }),
    });
    assert.equal(closed.status, 200);
    assert.equal(closed.data.status, 'closed');

    const closedPolling = await clientA.json<{ conversation: { status: string }; source: { title: string } }>(
      '/api/chat/session',
    );
    assert.equal(closedPolling.data.conversation.status, 'closed');

    // После закрытия заявки клиент может выбрать «Своё» — новая заявка создастся с этим источником.
    const reselected = await clientA.json<{
      source: { type: string; id: string; title: string };
      conversation: { status: string };
    }>('/api/chat/source', {
      method: 'PATCH',
      body: JSON.stringify({ source: { type: 'custom', id: 'custom', title: 'Своё' } }),
    });
    assert.equal(reselected.status, 200);
    assert.deepEqual(reselected.data.source, { type: 'custom', id: 'custom', title: 'Своё' });
    assert.equal(reselected.data.conversation.status, 'closed');

    const closedRequestSource = await pool.query<{ source_title: string }>(
      'SELECT source_title FROM requests WHERE id = $1',
      [requestId],
    );
    assert.equal(closedRequestSource.rows[0].source_title, 'Услуга «Лендинги»');

    const reopened = await clientA.json<{
      created: boolean;
      source: { type: string; title: string };
      conversation: { status: string; name: string; contact: string; messages: Array<{ sender: string; body: string }> };
    }>('/api/chat/messages', {
      method: 'POST',
      body: JSON.stringify({ body: 'Тогда ещё вопрос по боту' }),
    });
    assert.equal(reopened.status, 201);
    assert.equal(reopened.data.created, true);
    assert.equal(reopened.data.conversation.status, 'new');
    assert.equal(reopened.data.conversation.name, 'Анна');
    assert.equal(reopened.data.conversation.contact, '@anna_dev');
    assert.equal(reopened.data.conversation.messages.length, 5);
    assert.deepEqual(reopened.data.source, { type: 'custom', id: 'custom', title: 'Своё' });

    const requests = await pool.query<{
      id: number;
      source_type: string;
      source_id: string;
      source_title: string;
      name: string;
      contact: string;
      status: string;
      page_url: string;
      referrer: string;
    }>('SELECT id, source_type, source_id, source_title, name, contact, status, page_url, referrer FROM requests ORDER BY id ASC');
    assert.equal(requests.rows.length, 2);
    const second = requests.rows[1];
    assert.notEqual(second.id, requestId);
    assert.equal(second.source_type, 'custom');
    assert.equal(second.source_id, 'custom');
    assert.equal(second.source_title, 'Своё');
    assert.equal(second.name, 'Анна');
    assert.equal(second.contact, '@anna_dev');
    assert.equal(second.status, 'new');
    assert.equal(second.page_url, '/#services');
    assert.equal(second.referrer, 'https://ya.ru/');

    assert.equal(notifications.length, 4);
    assert.equal(notifications[2].kind, 'new_message');
    assert.equal(notifications[2].message, 'Спасибо! А бота подключите?');
    assert.equal(notifications[3].requestId, second.id);
    assert.equal(notifications[3].kind, 'new_request');
    assert.equal(notifications[3].sourceTitle, 'Своё');
    assert.equal(notifications[3].message, 'Тогда ещё вопрос по боту');

    const logs = await pool.query<{ count: number }>('SELECT COUNT(*)::int AS count FROM notification_log');
    assert.equal(logs.rows[0].count, 4);
  });

  await t.test('rate limit: не более 10 сообщений клиента в минуту на сессию', async () => {
    const clientB = new TestClient();
    const started = await clientB.json('/api/chat/start', {
      method: 'POST',
      body: JSON.stringify({ source: { type: 'direct', id: 'direct', title: 'Прямой переход' }, page_url: '/chat' }),
    });
    assert.equal(started.status, 200);

    let lastStatus = 0;
    for (let index = 0; index < 10; index += 1) {
      const payload = index === 0
        ? { name: 'Борис', contact: 'boris@example.com', body: `Сообщение №${index + 1}` }
        : { body: `Сообщение №${index + 1}` };
      const response = await clientB.json('/api/chat/messages', { method: 'POST', body: JSON.stringify(payload) });
      lastStatus = response.status;
      assert.ok(response.status === 200 || response.status === 201, `сообщение ${index + 1}: статус ${response.status}`);
    }
    assert.equal(lastStatus, 200);

    const limited = await clientB.json<{ error: { code: string } }>('/api/chat/messages', {
      method: 'POST',
      body: JSON.stringify({ body: 'Сообщение №11' }),
    });
    assert.equal(limited.status, 429);
    assert.equal(limited.data.error.code, 'RATE_LIMITED');
  });

  await t.test('ошибка Telegram не ломает заявку, а повторная отправка работает из админки', async () => {
    notifyFails = true;
    const clientC = new TestClient();
    await clientC.json('/api/chat/start', {
      method: 'POST',
      body: JSON.stringify({
        source: { type: 'plan', id: 'turnkey', title: 'Тариф «Сайт под ключ»' },
        page_url: '/#pricing',
      }),
    });
    const created = await clientC.json<{ created: boolean }>('/api/chat/messages', {
      method: 'POST',
      body: JSON.stringify({ name: 'Виктор', contact: '+7 999 000-00-00', body: 'Нужен сайт под ключ' }),
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.created, true);

    const requests = await pool.query<{ id: number }>('SELECT id FROM requests ORDER BY id DESC LIMIT 1');
    const failedRequestId = requests.rows[0].id;
    const failedLog = await pool.query<{ status: string; error: string }>(
      'SELECT status, error FROM notification_log WHERE request_id = $1 ORDER BY id DESC LIMIT 1',
      [failedRequestId],
    );
    assert.equal(failedLog.rows[0].status, 'failed');
    assert.match(failedLog.rows[0].error, /Telegram/);

    const failedDetail = await adminJson<{ request: { notification: { status: string; error: string } } }>(
      `/api/admin/requests/${failedRequestId}`,
    );
    assert.equal(failedDetail.data.request.notification.status, 'failed');

    notifyFails = false;
    const retry = await adminJson<{ notification: { status: string; error: string | null } }>(
      `/api/admin/requests/${failedRequestId}/notify`,
      { method: 'POST', body: JSON.stringify({}) },
    );
    assert.equal(retry.status, 200);
    assert.equal(retry.data.notification.status, 'sent');
    assert.equal(retry.data.notification.error, null);

    const latestLog = await pool.query<{ status: string }>(
      'SELECT status FROM notification_log WHERE request_id = $1 ORDER BY id DESC LIMIT 1',
      [failedRequestId],
    );
    assert.equal(latestLog.rows[0].status, 'sent');
  });

  await t.test('прокси трекера передаёт Bearer-токен, метод, query и тело, не раскрывая токен', async () => {
    const links = await adminJson<{ method: string; path: string; query: { limit: string }; authOk: boolean }>(
      '/api/admin/tracker/links?limit=5',
    );
    assert.equal(links.status, 200);
    assert.equal(links.data.method, 'GET');
    assert.equal(links.data.path, '/api/admin/links');
    assert.equal(links.data.query.limit, '5');
    assert.equal(links.data.authOk, true);
    assert.ok(!JSON.stringify(links.data).includes(TRACKER_TOKEN));

    const created = await adminJson<{ method: string; path: string; body: { title: string; code: string }; authOk: boolean }>(
      '/api/admin/tracker/links',
      { method: 'POST', body: JSON.stringify({ title: 'Новая ссылка', code: 'new-link', target_url: 'https://example.com/' }) },
    );
    assert.equal(created.status, 200);
    assert.equal(created.data.method, 'POST');
    assert.equal(created.data.body.title, 'Новая ссылка');
    assert.equal(created.data.authOk, true);
    assert.ok(!JSON.stringify(created.data).includes(TRACKER_TOKEN));

    const patched = await adminJson<{ method: string; body: { is_active: boolean }; authOk: boolean }>(
      '/api/admin/tracker/links/12',
      { method: 'PATCH', body: JSON.stringify({ is_active: false }) },
    );
    assert.equal(patched.data.method, 'PATCH');
    assert.equal(patched.data.body.is_active, false);

    const removed = await adminJson<{ method: string; path: string; authOk: boolean }>('/api/admin/tracker/links/12', {
      method: 'DELETE',
    });
    assert.equal(removed.data.method, 'DELETE');
    assert.equal(removed.data.path, '/api/admin/links/12');
  });

  await t.test('плашки: публичный API, CORS и управление из админки', async () => {
    const guest = new TestClient();

    const seeded = await guest.json<{ site: string; show: boolean; paid: boolean; updatedAt: string | null }>(
      '/api/notice?site=horiz4n',
    );
    assert.equal(seeded.status, 200);
    assert.equal(seeded.data.site, 'horiz4n');
    assert.equal(seeded.data.show, true);
    assert.equal(seeded.data.paid, false);
    assert.ok(seeded.data.updatedAt);
    assert.equal(seeded.response.headers.get('access-control-allow-origin'), '*');
    assert.equal(seeded.response.headers.get('cache-control'), 'no-store');

    const unknown = await guest.json<{ site: string; show: boolean; paid: boolean; updatedAt: null }>(
      '/api/notice?site=unknown-site',
    );
    assert.equal(unknown.status, 200);
    assert.deepEqual(unknown.data, { site: 'unknown-site', show: true, paid: false, updatedAt: null });

    const invalid = await guest.json<{ error: { code: string } }>('/api/notice?site=');
    assert.equal(invalid.status, 400);

    const noAuth = await guest.json('/api/admin/notices');
    assert.equal(noAuth.status, 401);

    const list = await adminJson<{ items: Array<{ siteKey: string; siteName: string; showNotice: boolean; paid: boolean }> }>(
      '/api/admin/notices',
    );
    assert.equal(list.status, 200);
    assert.ok(list.data.items.some((item) => item.siteKey === 'horiz4n' && item.siteName === 'Horiz4nSMP' && item.showNotice && !item.paid));

    const created = await adminJson<{ siteKey: string; siteName: string; showNotice: boolean; paid: boolean }>(
      '/api/admin/notices',
      { method: 'POST', body: JSON.stringify({ siteKey: 'test-site', siteName: 'Тестовый сайт' }) },
    );
    assert.equal(created.status, 201);
    assert.equal(created.data.siteKey, 'test-site');
    assert.equal(created.data.showNotice, true);
    assert.equal(created.data.paid, false);

    const duplicate = await adminJson<{ error: { code: string } }>('/api/admin/notices', {
      method: 'POST',
      body: JSON.stringify({ siteKey: 'test-site', siteName: 'Дубль' }),
    });
    assert.equal(duplicate.status, 409);

    const paid = await adminJson<{ paid: boolean; showNotice: boolean; updatedAt: string }>(
      '/api/admin/notices/test-site',
      { method: 'PATCH', body: JSON.stringify({ paid: true }) },
    );
    assert.equal(paid.status, 200);
    assert.equal(paid.data.paid, true);
    assert.equal(paid.data.showNotice, false);

    const hidden = await guest.json<{ show: boolean; paid: boolean }>('/api/notice?site=test-site');
    assert.equal(hidden.data.show, false);
    assert.equal(hidden.data.paid, true);

    const shownAgain = await adminJson<{ showNotice: boolean; paid: boolean }>('/api/admin/notices/test-site', {
      method: 'PATCH',
      body: JSON.stringify({ showNotice: true }),
    });
    assert.equal(shownAgain.data.showNotice, true);
    assert.equal(shownAgain.data.paid, true);

    const returned = await adminJson<{ showNotice: boolean; paid: boolean }>('/api/admin/notices/test-site', {
      method: 'PATCH',
      body: JSON.stringify({ paid: false }),
    });
    assert.equal(returned.data.paid, false);
    assert.equal(returned.data.showNotice, true);

    const afterReturn = await guest.json<{ show: boolean; paid: boolean }>('/api/notice?site=test-site');
    assert.equal(afterReturn.data.show, true);
    assert.equal(afterReturn.data.paid, false);

    const deleteUnpaid = await adminJson<{ error: { code: string } }>('/api/admin/notices/test-site', {
      method: 'DELETE',
    });
    assert.equal(deleteUnpaid.status, 409);
    assert.equal(deleteUnpaid.data.error.code, 'SITE_NOTICE_NOT_PAID');

    await adminJson('/api/admin/notices/test-site', {
      method: 'PATCH',
      body: JSON.stringify({ paid: true }),
    });
    const deletePaid = await adminJson<{ ok: boolean }>('/api/admin/notices/test-site', { method: 'DELETE' });
    assert.equal(deletePaid.status, 200);
    assert.equal(deletePaid.data.ok, true);

    const afterDelete = await guest.json<{ site: string; show: boolean; paid: boolean; updatedAt: null }>(
      '/api/notice?site=test-site',
    );
    assert.deepEqual(afterDelete.data, { site: 'test-site', show: true, paid: false, updatedAt: null });

    const missing = await adminJson<{ error: { code: string } }>('/api/admin/notices/nope', {
      method: 'PATCH',
      body: JSON.stringify({ paid: true }),
    });
    assert.equal(missing.status, 404);
  });

  await t.test('удалить чат можно только после закрытия заявки', async () => {
    const created = await clientA.json<{ created: boolean; conversation: { messages: Array<{ body: string }> } }>(
      '/api/chat/messages',
      { method: 'POST', body: JSON.stringify({ body: 'Сообщение для удаления' }) },
    );
    assert.ok(created.status === 200 || created.status === 201);
    const latest = await pool.query<{ id: number; status: string }>('SELECT id, status FROM requests ORDER BY id DESC LIMIT 1');
    const targetId = latest.rows[0].id;
    assert.equal(latest.rows[0].status, 'new');

    const tooEarly = await adminJson<{ error: { code: string } }>(`/api/admin/requests/${targetId}`, { method: 'DELETE' });
    assert.equal(tooEarly.status, 409);
    assert.equal(tooEarly.data.error.code, 'REQUEST_NOT_CLOSED');

    await adminJson(`/api/admin/requests/${targetId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'closed' }),
    });
    const removed = await adminJson<{ ok: boolean }>(`/api/admin/requests/${targetId}`, { method: 'DELETE' });
    assert.equal(removed.status, 200);
    assert.equal(removed.data.ok, true);

    const gone = await adminJson<{ error: { code: string } }>(`/api/admin/requests/${targetId}`);
    assert.equal(gone.status, 404);
    const leftovers = await pool.query<{ count: number }>(
      'SELECT (SELECT COUNT(*)::int FROM messages WHERE request_id = $1) + (SELECT COUNT(*)::int FROM notification_log WHERE request_id = $1) AS count',
      [targetId],
    );
    assert.equal(leftovers.rows[0].count, 0);
  });

  await t.test('выход из админки требует CSRF и очищает сессию', async () => {
    const noCsrf = await admin.json<{ error: { code: string } }>('/api/admin/logout', { method: 'POST' });
    assert.equal(noCsrf.status, 403);

    const logout = await adminJson<{ ok: boolean }>('/api/admin/logout', { method: 'POST', body: JSON.stringify({}) });
    assert.equal(logout.status, 200);
    assert.equal(logout.data.ok, true);
    assert.equal(admin.cookies.has('musk_admin'), false);

    const me = await adminJson('/api/admin/me');
    assert.equal(me.status, 401);
  });

  await t.test('rate limit на логин: 5 попыток в минуту на IP', async () => {
    const attacker = new TestClient();
    const ip = '203.0.113.55';
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = await attacker.json('/api/admin/login', {
        method: 'POST',
        headers: { 'X-Forwarded-For': ip },
        body: JSON.stringify({ login: ADMIN_LOGIN, password: 'wrong-password' }),
      });
      assert.equal(response.status, 401);
    }
    const blocked = await attacker.json<{ error: { code: string } }>('/api/admin/login', {
      method: 'POST',
      headers: { 'X-Forwarded-For': ip },
      body: JSON.stringify({ login: ADMIN_LOGIN, password: ADMIN_PASSWORD }),
    });
    assert.equal(blocked.status, 429);
    assert.equal(blocked.data.error.code, 'RATE_LIMITED');
  });
});

test('telegram: HTML-экранирование, кнопка открытия заявки и отсутствие токена в ошибке', async () => {
  const payload: NotificationPayload = {
    requestId: 42,
    sourceTitle: 'Услуга <Лендинг> & "котировки"',
    name: '<b>Анна</b>',
    contact: '@anna & co',
    message: `<script>alert(1)</script> & "кавычки"`,
  };

  const text = buildTelegramText(payload);
  assert.ok(text.includes('ЗАКАЗ №42'));
  assert.match(text, /Имя:/);
  assert.match(text, /Задача:/);
  assert.match(text, /Контакт:/);
  assert.ok(text.includes('Услуга &lt;Лендинг&gt; &amp; &quot;котировки&quot;'));
  assert.ok(!text.includes('<Лендинг>'));
  assert.ok(text.includes('&lt;b&gt;Анна&lt;/b&gt;'));
  assert.ok(text.includes('@anna &amp; co'));
  assert.ok(text.includes('&lt;script&gt;alert(1)&lt;/script&gt; &amp; &quot;кавычки&quot;'));
  assert.ok(!text.includes('<script>'));

  const longText = buildTelegramText({ ...payload, message: 'а'.repeat(400) });
  const taskLine = longText.split('\n').find((line) => line.startsWith('<b>Задача:</b> ')) ?? '';
  const taskValue = taskLine.replace('<b>Задача:</b> ', '');
  assert.equal(Array.from(taskValue).length, 300);
  assert.ok(taskValue.endsWith('…'));

  const followUp = buildTelegramText({ ...payload, kind: 'new_message', message: 'Привет, нужен новый лендинг срочно' });
  assert.ok(followUp.includes('В заказе №42 новое сообщение!!'));
  assert.equal(followUp.split('\n')[1], 'Привет, нужен');
  assert.ok(!followUp.includes('Задача:'));

  assert.equal(buildMessagePreview('Оченьдлинноеслово без пробелов'), 'Оченьдлинноеслово б…');
  assert.equal(Array.from(buildMessagePreview('Раз два три')).length, 7);
  assert.ok(Array.from(buildMessagePreview('abcdefghijklmnopqrstuvwxyz')).length <= 20);

  const token = '123456:TEST_SECRET_TOKEN';
  const telegramConfig: AppConfig = {
    nodeEnv: 'test',
    port: 0,
    databaseUrl: 'pg-mem://unused',
    sessionSecret: SESSION_SECRET,
    adminLogin: ADMIN_LOGIN,
    adminPasswordHash: 'unused',
    telegramBotToken: token,
    telegramAdminChatIds: ['111', '222'],
    publicSiteUrl: 'https://musksapps.layero.app',
    trackerUrl: 'https://trakermusks.layero.app',
    trackerAdminToken: TRACKER_TOKEN,
    cookieSecure: true,
  };

  const realFetch = globalThis.fetch;
  const calls: Array<{ url: string; body: Record<string, unknown> }> = [];

  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(input), body: JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown> });
    return new Response(JSON.stringify({ ok: true, result: { message_id: 1 } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    const notifier = createTelegramNotifier(telegramConfig);
    const result = await notifier({
      requestId: 42,
      sourceTitle: 'Тариф «Сайт под ключ»',
      name: 'Иван',
      contact: '@ivan',
      message: 'Здравствуйте! Нужен сайт.',
    });
    assert.equal(result.status, 'sent');
    assert.equal(result.error, null);
    assert.equal(calls.length, 2);

    assert.equal(calls[0].url, `https://api.telegram.org/bot${token}/sendMessage`);
    assert.equal(calls[0].body.chat_id, '111');
    assert.equal(calls[1].body.chat_id, '222');
    assert.equal(calls[0].body.parse_mode, 'HTML');
    const markup = calls[0].body.reply_markup as {
      inline_keyboard: Array<Array<{ text: string; url: string }>>;
    };
    assert.equal(markup.inline_keyboard[0][0].text, 'Открыть заявку');
    assert.equal(markup.inline_keyboard[0][0].url, 'https://musksapps.layero.app/admin/requests/42');
  } finally {
    globalThis.fetch = realFetch;
  }

  globalThis.fetch = (async (input: string | URL | Request) => {
    throw new Error(`request to ${String(input)} failed`);
  }) as typeof fetch;

  try {
    const notifier = createTelegramNotifier(telegramConfig);
    const result = await notifier({
      requestId: 7,
      sourceTitle: 'Прямой переход',
      name: 'Иван',
      contact: '@ivan',
      message: 'Тест ошибки',
    });
    assert.equal(result.status, 'failed');
    assert.ok(result.error);
    assert.ok(!result.error.includes(token));
    assert.ok(result.error.includes('***'));
  } finally {
    globalThis.fetch = realFetch;
  }
});
