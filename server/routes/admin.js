import { Router } from 'express';
import {
  buildClearedSessionCookie,
  buildSessionCookie,
  createSessionToken,
  isAdminConfigured,
  readAdminSession,
  sessionCookieOptions,
  verifyAdminPassword,
} from '../admin-auth.js';
import { getPortfolioContent, savePortfolioContent } from '../portfolio-store.js';
import { validatePortfolioContent } from '../portfolio-validation.js';

export function createAdminRouter(pool, env = process.env) {
  function requireAdmin(request, response, next) {
    if (!isAdminConfigured(env)) {
      return response.status(503).json({ ok: false, message: 'Admin access is not configured yet.' });
    }
    if (!readAdminSession(request, env)) {
      return response.status(401).json({ ok: false, message: 'Admin session required.' });
    }
    return next();
  }

  const router = Router();

  router.post('/login', (request, response) => {
    if (!isAdminConfigured(env)) {
      return response.status(503).json({ ok: false, message: 'Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET in the server environment.' });
    }

    const password = request.body?.password;
    if (!verifyAdminPassword(password, env)) {
      return response.status(401).json({ ok: false, message: 'Incorrect admin password.' });
    }

    const { token, expiresAt } = createSessionToken(env);
    response.setHeader('Set-Cookie', buildSessionCookie(token, sessionCookieOptions(expiresAt, env)));
    return response.json({ ok: true });
  });

  router.post('/logout', (_request, response) => {
    response.setHeader('Set-Cookie', buildClearedSessionCookie(sessionCookieOptions(0, env)));
    return response.json({ ok: true });
  });

  router.get('/session', (request, response) => {
    if (!isAdminConfigured(env)) {
      return response.json({ ok: true, authenticated: false, configured: false });
    }
    return response.json({ ok: true, authenticated: readAdminSession(request, env), configured: true });
  });

  router.get('/portfolio', requireAdmin, async (_request, response) => {
    try {
      const content = await getPortfolioContent(pool);
      return response.json({ ok: true, content });
    } catch (error) {
      console.error('Unable to load admin portfolio content:', error instanceof Error ? error.message : 'unknown error');
      return response.status(500).json({ ok: false, message: 'Could not load portfolio content.' });
    }
  });

  router.put('/portfolio', requireAdmin, async (request, response) => {
    const validated = validatePortfolioContent(request.body?.content ?? request.body);
    if (!validated.ok) {
      return response.status(400).json({ ok: false, errors: validated.errors });
    }

    try {
      const content = await savePortfolioContent(pool, validated.value);
      return response.json({ ok: true, content });
    } catch (error) {
      console.error('Unable to save portfolio content:', error instanceof Error ? error.message : 'unknown error');
      return response.status(500).json({ ok: false, message: 'Could not save portfolio content.' });
    }
  });

  return router;
}