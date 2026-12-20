import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'node:path';
import type { AppConfig } from './config.js';
import type { DbPool } from './db.js';
import { asyncHandler, HttpError, sendError } from './http.js';
import { createTelegramNotifier, type Notifier } from './telegram.js';
import { createChatRouter } from './routes/chat.js';
import { createAdminRouter } from './routes/admin.js';
import { createNoticeRouter } from './routes/notice.js';

export interface AppOptions {
  pool: DbPool;
  config: AppConfig;
  notifier?: Notifier;
  staticDir?: string;
}

export function createApp(options: AppOptions): express.Express {
  const { pool, config, staticDir } = options;
  const notifier = options.notifier ?? createTelegramNotifier(config);
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (req.path.startsWith('/api/')) {
      res.setHeader('Cache-Control', 'no-store');
    }
    next();
  });

  app.use(express.json({ limit: '32kb' }));

  app.get(
    '/healthz',
    asyncHandler(async (_req, res) => {
      try {
        await pool.query('SELECT 1');
        res.status(200).json({ status: 'ok', service: 'musksapps', db: 'up' });
      } catch {
        res.status(503).json({ status: 'error', service: 'musksapps', db: 'down' });
      }
    }),
  );

  app.use('/api/chat', createChatRouter({ pool, config, notifier }));
  app.use('/api/notice', createNoticeRouter({ pool }));
  app.use('/api/admin', createAdminRouter({ pool, config, notifier }));

  app.use('/api', (_req, res) => {
    sendError(res, 404, 'NOT_FOUND', 'Метод API не найден');
  });

  if (staticDir) {
    app.use(
      express.static(staticDir, {
        index: false,
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      }),
    );

    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path === '/healthz') {
        next();
        return;
      }
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(staticDir, 'index.html'));
    });
  }

  app.use((_req, res) => {
    sendError(res, 404, 'NOT_FOUND', 'Страница не найдена');
  });

  app.use((error: unknown, req: Request, res: Response, _next: NextFunction) => {
    if (res.headersSent) return;

    if (error instanceof HttpError) {
      sendError(res, error.status, error.code, error.message);
      return;
    }

    const maybeBodyError = error as { type?: string; status?: number } | null;
    if (maybeBodyError?.type === 'entity.parse.failed') {
      sendError(res, 400, 'INVALID_JSON', 'Некорректный формат запроса');
      return;
    }
    if (maybeBodyError?.type === 'entity.too.large') {
      sendError(res, 413, 'PAYLOAD_TOO_LARGE', 'Слишком большой запрос');
      return;
    }

    const errorName = error instanceof Error ? error.name : 'UnknownError';
    console.error(`[api] ${req.method} ${req.path} failed: ${errorName}`);
    sendError(res, 500, 'INTERNAL_ERROR', 'Что-то пошло не так. Попробуйте ещё раз чуть позже.');
  });

  return app;
}
