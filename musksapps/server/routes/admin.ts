import { Router, type NextFunction, type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import type { AppConfig } from '../config.js';
import type { DbPool } from '../db.js';
import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_MAX_AGE_MS,
  createAdminSession,
  hashAdminIp,
  safeEqual,
  verifyAdminSession,
  type AdminSessionPayload,
} from '../auth.js';
import {
  asyncHandler,
  cleanText,
  getClientIp,
  HttpError,
  parseCookies,
  sendError,
  toJsonObject,
} from '../http.js';
import type { Notifier } from '../telegram.js';
import { sendRequestNotification } from './chat.js';
import { normalizeSiteKey, serializeSiteNotice, type SiteNoticeRow } from './notice.js';

const REQUEST_STATUSES = ['new', 'in_progress', 'answered', 'closed'] as const;
type RequestStatus = (typeof REQUEST_STATUSES)[number];

const LOGIN_RATE_LIMIT = 5;
const LOGIN_RATE_WINDOW_MS = 60_000;

interface AdminRequest extends Request {
  admin?: AdminSessionPayload;
}

interface RequestRow {
  id: number;
  session_id: string;
  source_type: string;
  source_id: string;
  source_title: string;
  name: string;
  contact: string;
  status: RequestStatus;
  page_url: string | null;
  referrer: string | null;
  utm: unknown;
  created_at: Date;
  updated_at: Date;
}

interface MessageRow {
  id: number;
  request_id: number;
  sender: 'client' | 'admin';
  body: string;
  created_at: Date;
  read_at: Date | null;
}

interface NotificationRow {
  status: string;
  error: string | null;
  sent_at: Date;
}

function parseRequestId(raw: string | undefined): number {
  if (!raw || !/^\d{1,9}$/.test(raw)) {
    throw new HttpError(400, 'INVALID_REQUEST_ID', 'Некорректный номер заявки');
  }
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new HttpError(400, 'INVALID_REQUEST_ID', 'Некорректный номер заявки');
  }
  return id;
}

function parsePositiveInt(value: unknown, fallback: number, min: number, max: number): number {
  const parsed = typeof value === 'string' ? Number(value) : typeof value === 'number' ? value : NaN;
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(parsed)));
}

function startOfTodayUtc(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export function createAdminRouter(deps: {
  pool: DbPool;
  config: AppConfig;
  notifier: Notifier;
}): Router {
  const { pool, config, notifier } = deps;
  const router = Router();

  const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    const token = parseCookies(req.headers.cookie)[ADMIN_COOKIE];
    const session = verifyAdminSession(token, config.sessionSecret);
    if (!session || !safeEqual(session.login, config.adminLogin)) {
      sendError(res, 401, 'UNAUTHORIZED', 'Требуется вход в админ-панель');
      return;
    }
    (req as AdminRequest).admin = session;
    next();
  };

  const requireCsrf = (req: Request, res: Response, next: NextFunction) => {
    const session = (req as AdminRequest).admin;
    const headerToken = req.get('x-csrf-token') ?? '';
    if (!session || !headerToken || !safeEqual(headerToken, session.csrf)) {
      sendError(res, 403, 'CSRF_INVALID', 'Защитный токен устарел. Обновите страницу и попробуйте снова.');
      return;
    }
    next();
  };

  const loadRequestDetail = async (id: number) => {
    const requestResult = await pool.query<RequestRow>('SELECT * FROM requests WHERE id = $1', [id]);
    const request = requestResult.rows[0];
    if (!request) {
      throw new HttpError(404, 'REQUEST_NOT_FOUND', 'Заявка не найдена');
    }

    // Админ открыл заявку — помечаем сообщения клиента прочитанными.
    await pool.query(
      `UPDATE messages SET read_at = now() WHERE request_id = $1 AND sender = 'client' AND read_at IS NULL`,
      [id],
    );

    const messages = await pool.query<MessageRow>(
      'SELECT id, request_id, sender, body, created_at, read_at FROM messages WHERE request_id = $1 ORDER BY id ASC',
      [id],
    );
    const notification = await pool.query<NotificationRow>(
      'SELECT status, error, sent_at FROM notification_log WHERE request_id = $1 ORDER BY id DESC LIMIT 1',
      [id],
    );

    return {
      ...request,
      utm: toJsonObject(request.utm) ?? {},
      messages: messages.rows,
      notification: notification.rows[0] ?? null,
      telegram_configured: Boolean(config.telegramBotToken && config.telegramAdminChatIds.length > 0),
    };
  };

  /* ── Вход (без сессии, с rate limit по IP) ─────────────────── */

  router.post(
    '/login',
    asyncHandler(async (req, res) => {
      const ipHash = hashAdminIp(getClientIp(req), config.sessionSecret);
      const since = new Date(Date.now() - LOGIN_RATE_WINDOW_MS);
      const attempts = await pool.query<{ count: number }>(
        'SELECT COUNT(*)::int AS count FROM login_attempts WHERE ip_hash = $1 AND attempted_at >= $2',
        [ipHash, since],
      );

      if ((attempts.rows[0]?.count ?? 0) >= LOGIN_RATE_LIMIT) {
        throw new HttpError(429, 'RATE_LIMITED', 'Слишком много попыток входа. Попробуйте снова через минуту.');
      }

      await pool.query('INSERT INTO login_attempts (ip_hash) VALUES ($1)', [ipHash]);
      await pool
        .query('DELETE FROM login_attempts WHERE attempted_at < $1', [new Date(Date.now() - 24 * 60 * 60 * 1000)])
        .catch(() => undefined);

      const body = (req.body ?? {}) as Record<string, unknown>;
      const login = typeof body.login === 'string' ? body.login.trim().slice(0, 120) : '';
      const password = typeof body.password === 'string' ? body.password.slice(0, 200) : '';

      let passwordOk = false;
      try {
        passwordOk = await bcrypt.compare(password, config.adminPasswordHash);
      } catch {
        passwordOk = false;
      }
      const loginOk = safeEqual(login, config.adminLogin);

      if (!loginOk || !passwordOk) {
        throw new HttpError(401, 'INVALID_CREDENTIALS', 'Неверный логин или пароль');
      }

      const { token, payload } = createAdminSession(config.adminLogin, config.sessionSecret);
      res.cookie(ADMIN_COOKIE, token, {
        httpOnly: true,
        secure: config.cookieSecure,
        sameSite: 'lax',
        maxAge: ADMIN_COOKIE_MAX_AGE_MS,
        path: '/',
      });
      res.json({ admin: { login: payload.login }, csrfToken: payload.csrf });
    }),
  );

  /* ── Всё ниже требует админ-сессию; изменяющие запросы — CSRF ─ */

  router.use(requireAdmin);
  router.use((req, res, next) => {
    if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
      next();
      return;
    }
    requireCsrf(req, res, next);
  });

  router.post('/logout', (_req, res) => {
    res.clearCookie(ADMIN_COOKIE, {
      httpOnly: true,
      secure: config.cookieSecure,
      sameSite: 'lax',
      path: '/',
    });
    res.json({ ok: true });
  });

  router.get('/me', (req, res) => {
    const session = (req as AdminRequest).admin;
    res.json({ admin: { login: session?.login ?? config.adminLogin }, csrfToken: session?.csrf ?? '' });
  });

  router.get(
    '/overview',
    asyncHandler(async (_req, res) => {
      const byStatus = await pool.query<{ status: RequestStatus; count: number }>(
        'SELECT status, COUNT(*)::int AS count FROM requests GROUP BY status',
      );
      const counts = { total: 0, new: 0, in_progress: 0, answered: 0, closed: 0 };
      for (const row of byStatus.rows) {
        counts[row.status] = row.count;
        counts.total += row.count;
      }
      const unread = await pool.query<{ count: number }>(
        `SELECT COUNT(*)::int AS count FROM messages WHERE sender = 'client' AND read_at IS NULL`,
      );
      const today = await pool.query<{ count: number }>(
        'SELECT COUNT(*)::int AS count FROM requests WHERE created_at >= $1',
        [startOfTodayUtc()],
      );

      res.json({
        requests: { ...counts, today: today.rows[0]?.count ?? 0 },
        unread: unread.rows[0]?.count ?? 0,
      });
    }),
  );

  router.get(
    '/requests',
    asyncHandler(async (req, res) => {
      const statusRaw = typeof req.query.status === 'string' ? req.query.status : 'all';
      const status = statusRaw === 'all' || REQUEST_STATUSES.includes(statusRaw as RequestStatus) ? statusRaw : 'all';
      const search = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
      const limit = parsePositiveInt(req.query.limit, 100, 1, 100);
      const offset = parsePositiveInt(req.query.offset, 0, 0, 100_000);

      const params: unknown[] = [];
      const conditions: string[] = [];

      if (status !== 'all') {
        params.push(status);
        conditions.push(`r.status = $${params.length}`);
      }

      if (search) {
        params.push(`%${search.replace(/[\\%_]/g, '\\$&')}%`);
        const p = `$${params.length}`;
        const searchConditions = [
          `LOWER(r.name) LIKE LOWER(${p})`,
          `LOWER(r.contact) LIKE LOWER(${p})`,
          `r.id IN (SELECT m.request_id FROM messages m WHERE LOWER(m.body) LIKE LOWER(${p}))`,
        ];
        if (/^\d{1,9}$/.test(search)) {
          params.push(Number(search));
          searchConditions.push(`r.id = $${params.length}`);
        }
        conditions.push(`(${searchConditions.join(' OR ')})`);
      }

      const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const limitIndex = params.push(limit);
      const offsetIndex = params.push(offset);

      const result = await pool.query<{
        id: number;
        name: string;
        contact: string;
        status: RequestStatus;
        source_type: string;
        source_title: string;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT r.id, r.name, r.contact, r.status, r.source_type, r.source_title, r.created_at, r.updated_at
           FROM requests r
           ${where}
          ORDER BY r.updated_at DESC, r.id DESC
          LIMIT $${limitIndex} OFFSET $${offsetIndex}`,
        params,
      );

      const ids = result.rows.map((row) => row.id);
      const lastMessages = new Map<number, { sender: string; body: string; created_at: Date }>();
      const unreadByRequest = new Map<number, number>();

      if (ids.length > 0) {
        const placeholders = ids.map((_, index) => `$${index + 1}`).join(', ');
        const last = await pool.query<{ request_id: number; sender: string; body: string; created_at: Date }>(
          `SELECT m.request_id, m.sender, m.body, m.created_at
             FROM messages m
             JOIN (
               SELECT request_id, MAX(id) AS max_id
                 FROM messages
                WHERE request_id IN (${placeholders})
                GROUP BY request_id
             ) latest ON latest.max_id = m.id`,
          ids,
        );
        for (const row of last.rows) {
          lastMessages.set(row.request_id, { sender: row.sender, body: row.body, created_at: row.created_at });
        }

        const unread = await pool.query<{ request_id: number; unread: number }>(
          `SELECT request_id, COUNT(*)::int AS unread
             FROM messages
            WHERE sender = 'client' AND read_at IS NULL AND request_id IN (${placeholders})
            GROUP BY request_id`,
          ids,
        );
        for (const row of unread.rows) {
          unreadByRequest.set(row.request_id, row.unread);
        }
      }

      const byStatus = await pool.query<{ status: RequestStatus; count: number }>(
        'SELECT status, COUNT(*)::int AS count FROM requests GROUP BY status',
      );
      const counts = {
        all: 0,
        new: 0,
        in_progress: 0,
        answered: 0,
        closed: 0,
        unread: 0,
      };
      for (const row of byStatus.rows) {
        counts[row.status] = row.count;
        counts.all += row.count;
      }
      const unreadTotal = await pool.query<{ count: number }>(
        `SELECT COUNT(*)::int AS count FROM messages WHERE sender = 'client' AND read_at IS NULL`,
      );
      counts.unread = unreadTotal.rows[0]?.count ?? 0;

      res.json({
        items: result.rows.map((row) => ({
          ...row,
          last_message: lastMessages.get(row.id) ?? null,
          unread_count: unreadByRequest.get(row.id) ?? 0,
        })),
        counts,
      });
    }),
  );

  router.get(
    '/requests/:id',
    asyncHandler(async (req, res) => {
      const id = parseRequestId(req.params.id);
      const request = await loadRequestDetail(id);
      res.json({ request });
    }),
  );

  router.post(
    '/requests/:id/messages',
    asyncHandler(async (req, res) => {
      const id = parseRequestId(req.params.id);
      const body = (req.body ?? {}) as Record<string, unknown>;
      const text = cleanText(body.body, 1, 4000, 'Введите ответ клиенту (до 4000 символов)', 'INVALID_MESSAGE');

      const db = await pool.connect();
      let message: MessageRow;
      let updated: { status: RequestStatus; updated_at: Date };

      try {
        await db.query('BEGIN');
        const exists = await db.query<{ id: number }>('SELECT id FROM requests WHERE id = $1', [id]);
        if (exists.rows.length === 0) {
          throw new HttpError(404, 'REQUEST_NOT_FOUND', 'Заявка не найдена');
        }

        const inserted = await db.query<MessageRow>(
          `INSERT INTO messages (request_id, sender, body)
           VALUES ($1, 'admin', $2)
           RETURNING id, request_id, sender, body, created_at, read_at`,
          [id, text],
        );
        message = inserted.rows[0];

        await db.query(
          `UPDATE messages SET read_at = now() WHERE request_id = $1 AND sender = 'client' AND read_at IS NULL`,
          [id],
        );
        const updatedResult = await db.query<{ status: RequestStatus; updated_at: Date }>(
          `UPDATE requests SET status = 'answered', updated_at = now() WHERE id = $1 RETURNING status, updated_at`,
          [id],
        );
        updated = updatedResult.rows[0];
        await db.query('COMMIT');
      } catch (error) {
        await db.query('ROLLBACK').catch(() => undefined);
        throw error;
      } finally {
        db.release();
      }

      res.status(201).json({ message, status: updated.status, updated_at: updated.updated_at });
    }),
  );

  router.patch(
    '/requests/:id/status',
    asyncHandler(async (req, res) => {
      const id = parseRequestId(req.params.id);
      const body = (req.body ?? {}) as Record<string, unknown>;
      const status = typeof body.status === 'string' ? body.status.trim() : '';
      if (!REQUEST_STATUSES.includes(status as RequestStatus)) {
        throw new HttpError(400, 'INVALID_STATUS', 'Недопустимый статус заявки');
      }

      const updated = await pool.query<{ status: RequestStatus; updated_at: Date }>(
        'UPDATE requests SET status = $1, updated_at = now() WHERE id = $2 RETURNING status, updated_at',
        [status, id],
      );
      if (updated.rows.length === 0) {
        throw new HttpError(404, 'REQUEST_NOT_FOUND', 'Заявка не найдена');
      }

      res.json({ status: updated.rows[0].status, updated_at: updated.rows[0].updated_at });
    }),
  );

  router.delete(
    '/requests/:id',
    asyncHandler(async (req, res) => {
      const id = parseRequestId(req.params.id);
      const requestResult = await pool.query<{ id: number; status: string }>(
        'SELECT id, status FROM requests WHERE id = $1',
        [id],
      );
      const request = requestResult.rows[0];
      if (!request) {
        throw new HttpError(404, 'REQUEST_NOT_FOUND', 'Заявка не найдена');
      }
      if (request.status !== 'closed') {
        throw new HttpError(409, 'REQUEST_NOT_CLOSED', 'Сначала закройте чат, затем его можно удалить');
      }

      const db = await pool.connect();
      try {
        await db.query('BEGIN');
        await db.query('DELETE FROM messages WHERE request_id = $1', [id]);
        await db.query('DELETE FROM notification_log WHERE request_id = $1', [id]);
        await db.query('DELETE FROM requests WHERE id = $1', [id]);
        await db.query('COMMIT');
      } catch (error) {
        await db.query('ROLLBACK').catch(() => undefined);
        throw error;
      } finally {
        db.release();
      }

      res.json({ ok: true });
    }),
  );

  router.post(
    '/requests/:id/notify',
    asyncHandler(async (req, res) => {
      const id = parseRequestId(req.params.id);
      const requestResult = await pool.query<RequestRow>('SELECT * FROM requests WHERE id = $1', [id]);
      const request = requestResult.rows[0];
      if (!request) {
        throw new HttpError(404, 'REQUEST_NOT_FOUND', 'Заявка не найдена');
      }

      const lastClientMessage = await pool.query<{ body: string }>(
        `SELECT body FROM messages WHERE request_id = $1 AND sender = 'client' ORDER BY id DESC LIMIT 1`,
        [id],
      );

      const notification = await sendRequestNotification(pool, notifier, {
        requestId: request.id,
        sourceTitle: request.source_title,
        name: request.name,
        contact: request.contact,
        message: lastClientMessage.rows[0]?.body ?? '',
      });

      res.json({ notification });
    }),
  );

  /* ── Плашки «Сайт сделан MusksApps» ───────────────────────────── */

  router.get(
    '/notices',
    asyncHandler(async (_req, res) => {
      const result = await pool.query<SiteNoticeRow>(
        'SELECT site_key, site_name, show_notice, paid, updated_at FROM site_notices ORDER BY updated_at DESC, site_key ASC',
      );
      res.json({ items: result.rows.map(serializeSiteNotice) });
    }),
  );

  router.post(
    '/notices',
    asyncHandler(async (req, res) => {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const siteKey = normalizeSiteKey(body.siteKey);
      const siteName = cleanText(body.siteName, 1, 120, 'Укажите название сайта (до 120 символов)', 'INVALID_SITE_NAME');
      const existing = await pool.query<{ site_key: string }>('SELECT site_key FROM site_notices WHERE site_key = $1', [siteKey]);
      if (existing.rows[0]) {
        throw new HttpError(409, 'SITE_ALREADY_EXISTS', 'Сайт с таким ключом уже есть в списке');
      }
      let inserted;
      try {
        inserted = await pool.query<SiteNoticeRow>(
          `INSERT INTO site_notices (site_key, site_name, show_notice, paid)
           VALUES ($1, $2, true, false)
           RETURNING site_key, site_name, show_notice, paid, updated_at`,
          [siteKey, siteName],
        );
      } catch (error) {
        if ((error as { code?: string } | null)?.code === '23505') {
          throw new HttpError(409, 'SITE_ALREADY_EXISTS', 'Сайт с таким ключом уже есть в списке');
        }
        throw error;
      }
      res.status(201).json(serializeSiteNotice(inserted.rows[0]));
    }),
  );

  router.patch(
    '/notices/:site',
    asyncHandler(async (req, res) => {
      const siteKey = normalizeSiteKey(req.params.site);
      const body = (req.body ?? {}) as Record<string, unknown>;
      const hasPaid = body.paid !== undefined;
      const hasShow = body.showNotice !== undefined;
      if (!hasPaid && !hasShow) {
        throw new HttpError(400, 'INVALID_NOTICE_UPDATE', 'Передайте paid или showNotice');
      }
      if (hasPaid && typeof body.paid !== 'boolean') {
        throw new HttpError(400, 'INVALID_NOTICE_UPDATE', 'Поле paid должно быть true или false');
      }
      if (hasShow && typeof body.showNotice !== 'boolean') {
        throw new HttpError(400, 'INVALID_NOTICE_UPDATE', 'Поле showNotice должно быть true или false');
      }

      const existing = await pool.query<SiteNoticeRow>(
        'SELECT site_key, site_name, show_notice, paid, updated_at FROM site_notices WHERE site_key = $1',
        [siteKey],
      );
      const current = existing.rows[0];
      if (!current) {
        throw new HttpError(404, 'SITE_NOTICE_NOT_FOUND', 'Сайт не найден');
      }

      let paid = current.paid;
      let showNotice = current.show_notice;
      if (hasPaid) {
        paid = body.paid as boolean;
        showNotice = !paid;
      }
      if (hasShow) {
        showNotice = body.showNotice as boolean;
      }

      const updated = await pool.query<SiteNoticeRow>(
        `UPDATE site_notices
            SET paid = $1, show_notice = $2, updated_at = now()
          WHERE site_key = $3
          RETURNING site_key, site_name, show_notice, paid, updated_at`,
        [paid, showNotice, siteKey],
      );
      res.json(serializeSiteNotice(updated.rows[0]));
    }),
  );

  router.delete(
    '/notices/:site',
    asyncHandler(async (req, res) => {
      const siteKey = normalizeSiteKey(req.params.site);
      const existing = await pool.query<SiteNoticeRow>(
        'SELECT site_key, show_notice, paid FROM site_notices WHERE site_key = $1',
        [siteKey],
      );
      const current = existing.rows[0];
      if (!current) {
        throw new HttpError(404, 'SITE_NOTICE_NOT_FOUND', 'Сайт не найден');
      }
      if (!current.paid) {
        throw new HttpError(409, 'SITE_NOTICE_NOT_PAID', 'Удалить сайт можно только после отметки «Оплачено»');
      }
      await pool.query('DELETE FROM site_notices WHERE site_key = $1', [siteKey]);
      res.json({ ok: true });
    }),
  );

  /* ── Прокси к трекеру trakermusks.layero.app ───────────────────────── */

  router.all(
    '/tracker/*',
    asyncHandler(async (req, res) => {
      if (!config.trackerAdminToken) {
        throw new HttpError(503, 'TRACKER_NOT_CONFIGURED', 'Сервис переходов не настроен: проверьте TRACKER_ADMIN_TOKEN.');
      }

      const tail = String(req.params[0] ?? '').replace(/^\/+/, '');
      if (!tail || tail.includes('..') || tail.includes('//') || !/^[a-zA-Z0-9/_-]+$/.test(tail)) {
        throw new HttpError(400, 'INVALID_TRACKER_PATH', 'Некорректный путь запроса к трекеру');
      }

      const queryIndex = req.originalUrl.indexOf('?');
      const query = queryIndex >= 0 ? req.originalUrl.slice(queryIndex) : '';
      const targetUrl = new URL(`/api/admin/${tail}${query}`, `${config.trackerUrl}/`);
      if (targetUrl.origin !== new URL(config.trackerUrl).origin) {
        throw new HttpError(400, 'INVALID_TRACKER_PATH', 'Некорректный адрес трекера');
      }

      const method = req.method.toUpperCase();
      const headers: Record<string, string> = {
        Authorization: `Bearer ${config.trackerAdminToken}`,
        Accept: 'application/json',
      };
      const init: RequestInit = {
        method,
        headers,
        signal: AbortSignal.timeout(25_000),
      };
      if (method !== 'GET' && method !== 'HEAD') {
        headers['Content-Type'] = 'application/json';
        init.body = JSON.stringify(req.body ?? {});
      }

      let upstream: globalThis.Response;
      try {
        upstream = await fetch(targetUrl, init);
      } catch {
        throw new HttpError(502, 'TRACKER_UNAVAILABLE', 'Сервис переходов временно недоступен. Попробуйте ещё раз.');
      }

      const text = await upstream.text();
      const contentType = upstream.headers.get('content-type') ?? '';
      if (upstream.status === 204) {
        res.status(204).end();
        return;
      }
      if (contentType.includes('application/json')) {
        res.status(upstream.status).type('application/json').send(text || '{}');
        return;
      }
      sendError(res, upstream.ok ? 502 : upstream.status, 'TRACKER_ERROR', 'Сервис переходов вернул неожиданный ответ.');
    }),
  );

  router.use((_req, res) => {
    sendError(res, 404, 'NOT_FOUND', 'Метод API не найден');
  });

  return router;
}
