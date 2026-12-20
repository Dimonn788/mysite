import dotenv from 'dotenv';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig } from './config.js';
import { createPool, migrate } from './db.js';
import { createApp } from './app.js';
import { createTelegramNotifier } from './telegram.js';

dotenv.config({ quiet: true });

async function main(): Promise<void> {
  const config = loadConfig(process.env);
  const pool = createPool(config.databaseUrl);

  await migrate(pool);

  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const candidateStaticDir = path.resolve(currentDir, '..', 'dist');
  const staticDir = existsSync(path.join(candidateStaticDir, 'index.html')) ? candidateStaticDir : undefined;

  const app = createApp({
    pool,
    config,
    notifier: createTelegramNotifier(config),
    staticDir,
  });

  const server = app.listen(config.port, '0.0.0.0', () => {
    console.log(`[musksapps] listening on 0.0.0.0:${config.port}`);
  });

  let shuttingDown = false;
  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`[musksapps] ${signal} received, shutting down`);
    server.close(() => {
      void pool
        .end()
        .catch(() => undefined)
        .finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'unknown error';
  console.error(`[musksapps] failed to start: ${message}`);
  process.exit(1);
});
