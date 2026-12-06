import { createServer } from 'node:http';
import { once } from 'node:events';
import express from 'express';
import { afterEach, describe, expect, it } from 'vitest';
import { loadDefaultPortfolioContent } from '../portfolio-default.js';
import { createAdminRouter } from './admin.js';
import { createPortfolioRouter } from './portfolio.js';

const env = {
  ADMIN_PASSWORD: 'super-secret-password',
  ADMIN_SESSION_SECRET: 'session-secret-with-16-chars',
  NODE_ENV: 'test',
};

let server;

afterEach(async () => {
  if (!server) return;
  server.close();
  await once(server, 'close');
  server = undefined;
});

async function start(app) {
  server = createServer(app);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  return `http://127.0.0.1:${port}`;
}

describe('portfolio admin routes', () => {
  it('serves public portfolio content without auth', async () => {
    const app = express();
    app.use('/api/portfolio', createPortfolioRouter(null));
    const base = await start(app);

    const response = await fetch(`${base}/api/portfolio`);
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.ok).toBe(true);
    expect(body.content.identity.name).toBe(loadDefaultPortfolioContent().identity.name);
  });

  it('requires a session before admin reads and writes', async () => {
    const app = express();
    app.use(express.json({ limit: '512kb' }));
    app.use('/api/admin', createAdminRouter(null, env));
    const base = await start(app);

    const blocked = await fetch(`${base}/api/admin/portfolio`);
    expect(blocked.status).toBe(401);

    const login = await fetch(`${base}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'super-secret-password' }),
    });
    expect(login.status).toBe(200);
    const cookie = login.headers.get('set-cookie');
    expect(cookie).toBeTruthy();

    const load = await fetch(`${base}/api/admin/portfolio`, {
      headers: { cookie },
    });
    expect(load.status).toBe(200);

    const save = await fetch(`${base}/api/admin/portfolio`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ content: loadDefaultPortfolioContent() }),
    });
    expect(save.status).toBe(200);
    const saved = await save.json();
    expect(saved.ok).toBe(true);
    expect(saved.content.identity.name).toBe(loadDefaultPortfolioContent().identity.name);
  });
});