import pg from 'pg';

const { Pool } = pg;

export type DbPool = pg.Pool;
export type DbClient = pg.PoolClient;

export function createPool(databaseUrl: string): DbPool {
  const urlWantsSsl = /[?&]sslmode=(require|verify-ca|verify-full)/i.test(databaseUrl);
  const useSsl = urlWantsSsl || process.env.DATABASE_SSL === 'true';

  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: useSsl ? { rejectUnauthorized: false } : undefined,
    max: Number(process.env.PG_POOL_MAX ?? 10),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });

  pool.on('error', (error) => {
    console.error('[db] pool error:', error.name);
  });

  return pool;
}

const SCHEMA_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS chat_sessions (
    id uuid PRIMARY KEY,
    token_hash text NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now(),
    last_seen_at timestamptz NOT NULL DEFAULT now(),
    pending_source jsonb,
    pending_page_url text,
    pending_referrer text,
    pending_utm jsonb
  )`,
  `CREATE TABLE IF NOT EXISTS requests (
    id serial PRIMARY KEY,
    session_id uuid NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    source_type text NOT NULL,
    source_id text NOT NULL,
    source_title text NOT NULL,
    name text NOT NULL,
    contact text NOT NULL,
    status text NOT NULL DEFAULT 'new',
    page_url text,
    referrer text,
    utm jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS messages (
    id serial PRIMARY KEY,
    request_id integer NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
    sender text NOT NULL,
    body text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    read_at timestamptz
  )`,
  `CREATE TABLE IF NOT EXISTS notification_log (
    id serial PRIMARY KEY,
    request_id integer NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
    status text NOT NULL,
    error text,
    sent_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS site_notices (
    site_key text PRIMARY KEY,
    site_name text NOT NULL,
    show_notice boolean NOT NULL DEFAULT true,
    paid boolean NOT NULL DEFAULT false,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `INSERT INTO site_notices (site_key, site_name, show_notice, paid)
   VALUES ('horiz4n', 'Horiz4nSMP', true, false)
   ON CONFLICT (site_key) DO NOTHING`,
  `CREATE TABLE IF NOT EXISTS login_attempts (
    id bigserial PRIMARY KEY,
    ip_hash text NOT NULL,
    attempted_at timestamptz NOT NULL DEFAULT now()
  )`,
  'CREATE INDEX IF NOT EXISTS idx_requests_session ON requests(session_id, id DESC)',
  'CREATE INDEX IF NOT EXISTS idx_requests_status ON requests(status)',
  'CREATE INDEX IF NOT EXISTS idx_requests_updated ON requests(updated_at DESC)',
  'CREATE INDEX IF NOT EXISTS idx_messages_request ON messages(request_id, id)',
  'CREATE INDEX IF NOT EXISTS idx_messages_read ON messages(read_at)',
  'CREATE INDEX IF NOT EXISTS idx_notification_log_request ON notification_log(request_id, id DESC)',
  'CREATE INDEX IF NOT EXISTS idx_login_attempts_ip ON login_attempts(ip_hash, attempted_at)',
];

/** Автоматические миграции при старте сервера: идемпотентные CREATE TABLE / INDEX IF NOT EXISTS. */
export async function migrate(pool: DbPool): Promise<void> {
  for (const statement of SCHEMA_STATEMENTS) {
    await pool.query(statement);
  }
}
