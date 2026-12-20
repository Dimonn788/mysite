export interface AppConfig {
  nodeEnv: string;
  port: number;
  databaseUrl: string;
  sessionSecret: string;
  adminLogin: string;
  adminPasswordHash: string;
  telegramBotToken: string;
  telegramAdminChatIds: string[];
  publicSiteUrl: string;
  trackerUrl: string;
  trackerAdminToken: string;
  cookieSecure: boolean;
}

function required(env: NodeJS.ProcessEnv, name: string): string {
  const value = (env[name] ?? '').trim();
  if (!value) {
    throw new Error(`Не задана обязательная переменная окружения ${name}`);
  }
  return value;
}

function withoutTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '');
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const nodeEnv = env.NODE_ENV ?? 'development';
  const sessionSecret = required(env, 'SESSION_SECRET');
  if (sessionSecret.length < 32) {
    throw new Error('SESSION_SECRET должен содержать не менее 32 символов');
  }

  const portRaw = env.PORT ?? '8080';
  const port = Number(portRaw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT должен быть целым числом от 1 до 65535');
  }

  const cookieSecure =
    env.COOKIE_SECURE !== undefined ? env.COOKIE_SECURE === 'true' : nodeEnv === 'production';

  return {
    nodeEnv,
    port,
    databaseUrl: required(env, 'DATABASE_URL'),
    sessionSecret,
    adminLogin: required(env, 'ADMIN_LOGIN'),
    adminPasswordHash: required(env, 'ADMIN_PASSWORD_HASH'),
    telegramBotToken: (env.TELEGRAM_BOT_TOKEN ?? '').trim(),
    telegramAdminChatIds: (env.TELEGRAM_ADMIN_CHAT_ID ?? '')
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean),
    publicSiteUrl: withoutTrailingSlash((env.PUBLIC_SITE_URL ?? 'https://musksapps.layero.app').trim()),
    trackerUrl: withoutTrailingSlash((env.TRACKER_URL ?? 'https://trakermusks.layero.app').trim()),
    trackerAdminToken: (env.TRACKER_ADMIN_TOKEN ?? '').trim(),
    cookieSecure,
  };
}
