import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const CHAT_COOKIE = 'musk_chat';
export const ADMIN_COOKIE = 'musk_admin';

export const CHAT_COOKIE_MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000;
export const ADMIN_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export interface AdminSessionPayload {
  login: string;
  csrf: string;
  iat: number;
  exp: number;
  sid: string;
}

export function sha256Hex(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString('base64url');
}

export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function hashClientIp(ip: string, secret: string): string {
  return sha256Hex(`musksapps-ip:${ip}:${secret}`);
}

export function hashAdminIp(ip: string, secret: string): string {
  return sha256Hex(`musksapps-admin-login:${ip}:${secret}`);
}

export function signAdminSession(payload: AdminSessionPayload, secret: string): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${signature}`;
}

export function verifyAdminSession(token: string | undefined, secret: string): AdminSessionPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [body, signature] = parts;
  const expected = createHmac('sha256', secret).update(body).digest('base64url');
  if (!safeEqual(signature, expected)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as Partial<AdminSessionPayload>;
    if (
      typeof parsed.login !== 'string' ||
      typeof parsed.csrf !== 'string' ||
      typeof parsed.exp !== 'number' ||
      typeof parsed.sid !== 'string'
    ) {
      return null;
    }
    if (parsed.exp <= Date.now()) return null;
    return {
      login: parsed.login,
      csrf: parsed.csrf,
      iat: typeof parsed.iat === 'number' ? parsed.iat : 0,
      exp: parsed.exp,
      sid: parsed.sid,
    };
  } catch {
    return null;
  }
}

export function createAdminSession(login: string, secret: string): { token: string; payload: AdminSessionPayload } {
  const now = Date.now();
  const payload: AdminSessionPayload = {
    login,
    csrf: randomToken(24),
    iat: now,
    exp: now + ADMIN_COOKIE_MAX_AGE_MS,
    sid: randomToken(12),
  };
  return { token: signAdminSession(payload, secret), payload };
}
