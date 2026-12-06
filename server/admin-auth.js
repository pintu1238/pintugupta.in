import crypto from 'node:crypto';

export const ADMIN_SESSION_COOKIE = 'pk_admin_session';
const SESSION_MAX_AGE_MS = 12 * 60 * 60 * 1000;

function getSessionSecret(env = process.env) {
  return env.ADMIN_SESSION_SECRET || env.ADMIN_PASSWORD || '';
}

export function isAdminConfigured(env = process.env) {
  const password = env.ADMIN_PASSWORD;
  const secret = getSessionSecret(env);
  return Boolean(password && password.length >= 8 && secret && secret.length >= 16);
}

export function verifyAdminPassword(password, env = process.env) {
  const expected = env.ADMIN_PASSWORD;
  if (!expected || expected.length < 8) return false;
  const provided = String(password ?? '');
  const expectedBuffer = Buffer.from(expected);
  const providedBuffer = Buffer.from(provided);
  if (expectedBuffer.length !== providedBuffer.length) return false;
  return crypto.timingSafeEqual(expectedBuffer, providedBuffer);
}

export function createSessionToken(env = process.env) {
  const secret = getSessionSecret(env);
  if (!secret) throw new Error('Admin session secret is not configured.');

  const expiresAt = Date.now() + SESSION_MAX_AGE_MS;
  const payload = Buffer.from(JSON.stringify({ exp: expiresAt }), 'utf8').toString('base64url');
  const signature = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return { token: `${payload}.${signature}`, expiresAt };
}

export function verifySessionToken(token, env = process.env) {
  const secret = getSessionSecret(env);
  if (!secret || !token || typeof token !== 'string') return false;

  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;

  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (signatureBuffer.length !== expectedBuffer.length) return false;
  if (!crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) return false;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof data.exp === 'number' && data.exp > Date.now();
  } catch {
    return false;
  }
}

export function readAdminSessionFromCookieHeader(cookieHeader, env = process.env) {
  if (!cookieHeader) return false;

  const match = cookieHeader.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${ADMIN_SESSION_COOKIE}=`));
  if (!match) return false;

  const token = decodeURIComponent(match.slice(ADMIN_SESSION_COOKIE.length + 1));
  return verifySessionToken(token, env);
}

export function readAdminSession(request, env = process.env) {
  return readAdminSessionFromCookieHeader(request.headers.cookie, env);
}

export function sessionCookieOptions(expiresAt, env = process.env) {
  const maxAgeSeconds = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
  return {
    httpOnly: true,
    sameSite: 'Lax',
    secure: env.NODE_ENV === 'production',
    path: '/',
    maxAge: maxAgeSeconds,
  };
}

export function buildSessionCookie(token, options) {
  const parts = [
    `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${options.maxAge}`,
    `SameSite=${options.sameSite}`,
  ];
  if (options.secure) parts.push('Secure');
  return parts.join('; ');
}

export function buildClearedSessionCookie(options = { path: '/', sameSite: 'Lax', secure: false }) {
  const parts = [
    `${ADMIN_SESSION_COOKIE}=`,
    `Path=${options.path}`,
    'HttpOnly',
    'Max-Age=0',
    `SameSite=${options.sameSite}`,
  ];
  if (options.secure) parts.push('Secure');
  return parts.join('; ');
}