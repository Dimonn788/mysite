import { Router } from 'express';
import type { DbPool } from '../db.js';
import { asyncHandler, HttpError } from '../http.js';

export interface SiteNoticeRow {
  site_key: string;
  site_name: string;
  show_notice: boolean;
  paid: boolean;
  updated_at: Date;
}

export function serializeSiteNotice(row: SiteNoticeRow) {
  return {
    siteKey: row.site_key,
    siteName: row.site_name,
    showNotice: row.show_notice,
    paid: row.paid,
    updatedAt: row.updated_at,
  };
}

export function normalizeSiteKey(value: unknown, code = 'INVALID_SITE_KEY'): string {
  if (typeof value !== 'string') {
    throw new HttpError(400, code, 'Укажите ключ сайта (латиница, цифры, дефис или подчёркивание)');
  }
  const key = value.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9_-]{1,47}$/.test(key)) {
    throw new HttpError(400, code, 'Ключ сайта: от 2 до 48 символов, латиница, цифры, дефис или подчёркивание');
  }
  return key;
}

export function createNoticeRouter(deps: { pool: DbPool }): Router {
  const { pool } = deps;
  const router = Router();

  router.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const site = normalizeSiteKey(req.query.site);
      const result = await pool.query<SiteNoticeRow>(
        'SELECT site_key, site_name, show_notice, paid, updated_at FROM site_notices WHERE site_key = $1',
        [site],
      );
      const row = result.rows[0];
      if (!row) {
        res.json({ site, show: true, paid: false, updatedAt: null });
        return;
      }
      res.json({ site: row.site_key, show: row.show_notice, paid: row.paid, updatedAt: row.updated_at });
    }),
  );

  return router;
}
