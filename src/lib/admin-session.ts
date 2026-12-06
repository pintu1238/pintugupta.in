import crypto from 'crypto';

const ADMIN_SESSION_COOKIE = 'pk_admin_session';

function getSessionSecret(env: NodeJS.ProcessEnv = process.env) {
  return env.ADMIN_SESSION_SECRET || env.ADMIN_PASSWORD || '';
}

function verifySessionToken(token: string, env: NodeJS.ProcessEnv = process.env) {
  const secret = getSessionSecret(env);
  if (!secret || !token) return false;

  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;

  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (signatureBuffer.length !== expectedBuffer.length) return false;
  if (!crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) return false;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { exp?: number };
    return typeof data.exp === 'number' && data.exp > Date.now();
  } catch {
    return false;
  }
}

export function readAdminSessionFromCookieHeader(cookieHeader: string | null | undefined, env: NodeJS.ProcessEnv = process.env) {
  if (!cookieHeader) return false;

  const match = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${ADMIN_SESSION_COOKIE}=`));
  if (!match) return false;

  const token = decodeURIComponent(match.slice(ADMIN_SESSION_COOKIE.length + 1));
  return verifySessionToken(token, env);
}