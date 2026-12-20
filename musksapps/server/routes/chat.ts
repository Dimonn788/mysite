import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import type { AppConfig } from '../config.js';
import type { DbPool } from '../db.js';
import { CHAT_COOKIE, CHAT_COOKIE_MAX_AGE_MS, randomToken, sha256Hex } from '../auth.js';
import {
  asyncHandler,
  cleanText,
  HttpError,
  optionalText,
  parseCookies,
  toJsonObject,
} from '../http.js';
import type { NotificationResult, Notifier } from '../telegram.js';

export type SourceType = 'service' | 'case' | 'plan' | 'direct' | 'custom';

export interface ChatSource {
  type: SourceType;
  id: string;
  title: string;
}

const SOURCE_TYPES: ReadonlySet<string> = new Set(['service', 'case', 'plan', 'direct', 'custom']);

export const DIRECT_SOURCE: ChatSource = {
  type: 'direct',
  id: 'direct',
  title: 'Прямой переход',
};

const MESSAGE_RATE_LIMIT = 10;
const MESSAGE_RATE_WINDOW_MS = 60_000;

interface ChatSessionRow {
  id: string;
  token_hash: string;
  pending_source: unknown;
  pending_page_url: string | null;
  pending_referrer: string | null;
  pending_utm: unknown;
  created_at: Date;
  last_seen_at: Date;
}

interface RequestRow {
  id: number;
  session_id: string;
  source_type: string;
  source_id: string;
  source_title: string;
  name: string;
  contact: string;
  status: string;
  page_url: string | null;
  referrer: string | null;
  utm: unknown;
  created_at: Date;
  updated_at: Date;
}

interface ClientMessageRow {
  sender: 'client' | 'admin';
  body: string;
  created_at: Date;
}

export interface RequestNotificationInput {
  requestId: number;
  sourceTitle: string;
  name: string;
  contact: string;
  message: string;
  kind?: 'new_request' | 'new_message';
}

export interface NotificationLogRow {
  status: string;
  error: string | null;
  sent_at: Date;
}

export function normalizeSource(input: unknown): ChatSource {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new HttpError(400, 'INVALID_SOURCE', 'Некорректный источник обращения');
  }
  const raw = input as Record<string, unknown>;
  const type = typeof raw.type === 'string' ? raw.type.trim() : '';
  if (!SOURCE_TYPES.has(type)) {
    throw new HttpError(400, 'INVALID_SOURCE', 'Некорректный тип источника обращения');
  }
  const id = cleanText(raw.id, 1, 80, 'Некорректный идентификатор источника', 'INVALID_SOURCE');
  const title = cleanText(raw.title, 1, 160, 'Некорректное название источника', 'INVALID_SOURCE');
  return { type: type as SourceType, id, title };
}

export function normalizeUtm(value: unknown): Record<string, string> | null {
  const raw = toJsonObject(value);
  if (!raw) return null;

  const utm: Record<string, string> = {};
  for (const key of ['source', 'medium', 'campaign', 'term', 'content']) {
    const entry = raw[key];
    if (typeof entry === 'string') {
      const trimmed = entry.trim().slice(0, 128);
      if (trimmed) utm[key] = trimmed;
    }
  }
  return Object.keys(utm).length > 0 ? utm : null;
}

async function getSessionFromRequest(
  pool: DbPool,
  req: { headers: { cookie?: string } },
  touch: boolean,
): Promise<{ session: ChatSessionRow; cookieToken: string } | null> {
  const token = parseCookies(req.headers.cookie)[CHAT_COOKIE];
  if (!token) return null;

  const tokenHash = sha256Hex(token);
  const result = await pool.query<ChatSessionRow>('SELECT * FROM chat_sessions WHERE token_hash = $1', [tokenHash]);
  const session = result.rows[0];
  if (!session) return null;

  if (touch) {
    await pool.query('UPDATE chat_sessions SET last_seen_at = now() WHERE id = $1', [session.id]);
  }

  return { session, cookieToken: token };
}

function parseStoredSource(value: unknown): ChatSource | null {
  if (value === null || value === undefined) return null;
  let raw: unknown = value;
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw) as unknown;
    } catch {
      return null;
    }
  }
  try {
    return normalizeSource(raw);
  } catch {
    return null;
  }
}

export async function getClientState(pool: DbPool, sessionId: string, pendingSource?: unknown) {
  const requests = await pool.query<{
    id: number;
    status: string;
    source_type: string;
    source_id: string;
    source_title: string;
    name: string;
    contact: string;
    created_at: Date;
    updated_at: Date;
  }>(
    `SELECT id, status, source_type, source_id, source_title, name, contact, created_at, updated_at
       FROM requests
      WHERE session_id = $1
      ORDER BY id DESC`,
    [sessionId],
  );

  const latest = requests.rows[0];
  const latestSource = latest
    ? parseStoredSource({ type: latest.source_type, id: latest.source_id, title: latest.source_title })
    : null;
  const source = parseStoredSource(pendingSource) ?? latestSource ?? DIRECT_SOURCE;

  if (requests.rows.length === 0) {
    return { hasSession: true, hasRequest: false, conversation: null, source };
  }

  const ids = requests.rows.map((row) => row.id);
  const placeholders = ids.map((_, index) => `$${index + 1}`).join(', ');
  // Клиенту не отдаём id заявки и служебные поля — только выбранный source и сообщения переписки.
  const messages = await pool.query<ClientMessageRow>(
    `SELECT sender, body, created_at
       FROM messages
      WHERE request_id IN (${placeholders})
      ORDER BY id ASC`,
    ids,
  );

  return {
    hasSession: true,
    hasRequest: true,
    conversation: {
      status: latest.status,
      name: latest.name,
      contact: latest.contact,
      created_at: latest.created_at,
      updated_at: latest.updated_at,
      messages: messages.rows,
    },
    source,
  };
}

/** Отправляет уведомление и пишет результат в notification_log. Ошибка Telegram не ломает заявку. */
export async function sendRequestNotification(
  pool: DbPool,
  notifier: Notifier,
  input: RequestNotificationInput,
): Promise<NotificationLogRow> {
  let result: NotificationResult;
  try {
    result = await notifier(input);
  } catch {
    result = { status: 'failed', error: 'Не удалось отправить уведомление в Telegram' };
  }

  try {
    const logged = await pool.query<NotificationLogRow>(
      'INSERT INTO notification_log (request_id, status, error) VALUES ($1, $2, $3) RETURNING status, error, sent_at',
      [input.requestId, result.status, result.error],
    );
    return logged.rows[0];
  } catch {
    return { status: result.status, error: result.error, sent_at: new Date() };
  }
}

export function createChatRouter(deps: { pool: DbPool; config: AppConfig; notifier: Notifier }): Router {
  const { pool, config, notifier } = deps;
  const router = Router();

  router.post(
    '/start',
    asyncHandler(async (req, res) => {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const source = normalizeSource(body.source ?? DIRECT_SOURCE);
      const pageUrl = optionalText(body.page_url, 500);
      const referrer = optionalText(body.referrer, 1000);
      const utm = normalizeUtm(body.utm);

      const existing = await getSessionFromRequest(pool, req, false);
      let cookieToken: string;

      if (existing) {
        cookieToken = existing.cookieToken;
        await pool.query(
          `UPDATE chat_sessions
              SET pending_source = $1,
                  pending_page_url = $2,
                  pending_referrer = $3,
                  pending_utm = $4,
                  last_seen_at = now()
            WHERE id = $5`,
          [
            JSON.stringify(source),
            pageUrl,
            referrer,
            utm ? JSON.stringify(utm) : null,
            existing.session.id,
          ],
        );
        // Если у клиента есть открытая заявка, выбранная услуга обновляется и в ней.
        await pool.query(
          `UPDATE requests
              SET source_type = $1, source_id = $2, source_title = $3, updated_at = now()
            WHERE session_id = $4 AND status <> 'closed'`,
          [source.type, source.id, source.title, existing.session.id],
        );
      } else {
        cookieToken = randomToken(32);
        await pool.query(
          `INSERT INTO chat_sessions (id, token_hash, pending_source, pending_page_url, pending_referrer, pending_utm)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            randomUUID(),
            sha256Hex(cookieToken),
            JSON.stringify(source),
            pageUrl,
            referrer,
            utm ? JSON.stringify(utm) : null,
          ],
        );
      }

      res.cookie(CHAT_COOKIE, cookieToken, {
        httpOnly: true,
        secure: config.cookieSecure,
        sameSite: 'lax',
        maxAge: CHAT_COOKIE_MAX_AGE_MS,
        path: '/',
      });
      res.status(200).json({ ok: true });
    }),
  );

  router.get(
    '/session',
    asyncHandler(async (req, res) => {
      const existing = await getSessionFromRequest(pool, req, true);
      if (!existing) {
        res.json({ hasSession: false, hasRequest: false, conversation: null, source: null });
        return;
      }
      res.json(await getClientState(pool, existing.session.id, existing.session.pending_source));
    }),
  );

  router.patch(
    '/source',
    asyncHandler(async (req, res) => {
      const existing = await getSessionFromRequest(pool, req, true);
      if (!existing) {
        throw new HttpError(401, 'CHAT_SESSION_REQUIRED', 'Сессия чата не найдена. Обновите страницу и попробуйте снова.');
      }
      const { session } = existing;
      const body = (req.body ?? {}) as Record<string, unknown>;
      const source = normalizeSource(body.source);

      const db = await pool.connect();
      try {
        await db.query('BEGIN');
        await db.query(
          'UPDATE chat_sessions SET pending_source = $1, last_seen_at = now() WHERE id = $2',
          [JSON.stringify(source), session.id],
        );
        await db.query(
          `UPDATE requests
              SET source_type = $1, source_id = $2, source_title = $3, updated_at = now()
            WHERE session_id = $4 AND status <> 'closed'`,
          [source.type, source.id, source.title, session.id],
        );
        await db.query('COMMIT');
      } catch (error) {
        await db.query('ROLLBACK').catch(() => undefined);
        throw error;
      } finally {
        db.release();
      }

      res.json(await getClientState(pool, session.id, source));
    }),
  );

  router.post(
    '/messages',
    asyncHandler(async (req, res) => {
      const existing = await getSessionFromRequest(pool, req, true);
      if (!existing) {
        throw new HttpError(401, 'CHAT_SESSION_REQUIRED', 'Сессия чата не найдена. Обновите страницу и попробуйте снова.');
      }
      const { session } = existing;
      const body = (req.body ?? {}) as Record<string, unknown>;
      const text = cleanText(body.body, 1, 4000, 'Введите сообщение (до 4000 символов)', 'INVALID_MESSAGE');

      // Rate limit: не более 10 сообщений клиента в минуту на сессию (хранится в БД).
      const since = new Date(Date.now() - MESSAGE_RATE_WINDOW_MS);
      const rate = await pool.query<{ count: number }>(
        `SELECT COUNT(*)::int AS count
           FROM messages m
           JOIN requests r ON r.id = m.request_id
          WHERE r.session_id = $1 AND m.sender = 'client' AND m.created_at >= $2`,
        [session.id, since],
      );
      if ((rate.rows[0]?.count ?? 0) >= MESSAGE_RATE_LIMIT) {
        throw new HttpError(429, 'RATE_LIMITED', 'Слишком много сообщений. Попробуйте отправить снова через минуту.');
      }

      const openResult = await pool.query<RequestRow>(
        `SELECT * FROM requests WHERE session_id = $1 AND status <> 'closed' ORDER BY id DESC LIMIT 1`,
        [session.id],
      );
      let request = openResult.rows[0] ?? null;
      let created = false;
      let selectedSource = parseStoredSource(session.pending_source);

      const db = await pool.connect();
      try {
        await db.query('BEGIN');

        if (!request) {
          // Если в этой сессии уже была закрытая заявка, имя и контакт берём из неё:
          // клиенту не нужно вводить их заново после закрытия заявки.
          const previous = await db.query<{ name: string; contact: string }>(
            'SELECT name, contact FROM requests WHERE session_id = $1 ORDER BY id DESC LIMIT 1',
            [session.id],
          );
          const fallback = previous.rows[0];
          const hasName = typeof body.name === 'string' && body.name.trim().length > 0;
          const hasContact = typeof body.contact === 'string' && body.contact.trim().length > 0;

          const name = fallback && !hasName
            ? fallback.name
            : cleanText(body.name, 1, 80, 'Укажите, как к вам обращаться (до 80 символов)', 'INVALID_NAME');
          const contact = fallback && !hasContact
            ? fallback.contact
            : cleanText(
                body.contact,
                2,
                120,
                'Укажите контакт для связи: Telegram, email или телефон (от 2 до 120 символов)',
                'INVALID_CONTACT',
              );
          const pendingSource = selectedSource ?? DIRECT_SOURCE;
          selectedSource = pendingSource;
          const pageUrl = session.pending_page_url ?? optionalText(body.page_url, 500);
          const utm = normalizeUtm(session.pending_utm);

          if (session.pending_page_url === null && pageUrl) {
            // На случай сессии, созданной в обход /start.
            await db.query('UPDATE chat_sessions SET pending_page_url = $1 WHERE id = $2', [pageUrl, session.id]);
          }

          const insertedRequest = await db.query<RequestRow>(
            `INSERT INTO requests
               (session_id, source_type, source_id, source_title, name, contact, status, page_url, referrer, utm)
             VALUES ($1, $2, $3, $4, $5, $6, 'new', $7, $8, $9)
             RETURNING *`,
            [
              session.id,
              pendingSource.type,
              pendingSource.id,
              pendingSource.title,
              name,
              contact,
              pageUrl,
              session.pending_referrer,
              utm ? JSON.stringify(utm) : null,
            ],
          );
          request = insertedRequest.rows[0];
          created = true;

          await db.query(`INSERT INTO messages (request_id, sender, body) VALUES ($1, 'client', $2)`, [
            request.id,
            text,
          ]);
        } else {
          const nextStatus = request.status === 'answered' ? 'in_progress' : request.status;
          const requestSource = selectedSource ?? parseStoredSource({
            type: request.source_type,
            id: request.source_id,
            title: request.source_title,
          }) ?? DIRECT_SOURCE;
          selectedSource = requestSource;
          await db.query(`INSERT INTO messages (request_id, sender, body) VALUES ($1, 'client', $2)`, [
            request.id,
            text,
          ]);
          const updated = await db.query<RequestRow>(
            `UPDATE requests
                SET status = $1, source_type = $2, source_id = $3, source_title = $4, updated_at = now()
              WHERE id = $5
              RETURNING *`,
            [nextStatus, requestSource.type, requestSource.id, requestSource.title, request.id],
          );
          request = updated.rows[0] ?? request;
        }

        await db.query('UPDATE chat_sessions SET last_seen_at = now() WHERE id = $1', [session.id]);
        await db.query('COMMIT');
      } catch (error) {
        await db.query('ROLLBACK').catch(() => undefined);
        throw error;
      } finally {
        db.release();
      }

      if (request) {
        await sendRequestNotification(pool, notifier, {
          requestId: request.id,
          sourceTitle: request.source_title,
          name: request.name,
          contact: request.contact,
          message: text,
          kind: created ? 'new_request' : 'new_message',
        });
      }

      const state = await getClientState(pool, session.id, selectedSource);
      res.status(created ? 201 : 200).json({ created, ...state });
    }),
  );

  return router;
}
