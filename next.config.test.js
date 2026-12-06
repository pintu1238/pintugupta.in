import { afterEach, describe, expect, it, vi } from 'vitest';
import nextConfig from './next.config.mjs';

const adminRewrites = [
  { source: '/pk-portfolio-console', destination: '/admin-internal' },
  { source: '/pk-portfolio-console/:path*', destination: '/admin-internal/:path*' },
];

afterEach(() => vi.unstubAllEnvs());

describe('API routing for deployment', () => {
  it('leaves Vercel requests to the deployed API functions', async () => {
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('API_INTERNAL_URL', undefined);
    vi.stubEnv('ADMIN_SECRET_PATH', undefined);

    expect(await nextConfig.rewrites()).toEqual(adminRewrites);
  });

  it('retains the local Express proxy outside Vercel', async () => {
    vi.stubEnv('VERCEL', undefined);
    vi.stubEnv('API_INTERNAL_URL', undefined);
    vi.stubEnv('ADMIN_SECRET_PATH', undefined);

    expect(await nextConfig.rewrites()).toEqual([
      ...adminRewrites,
      { source: '/api/:path*', destination: 'http://localhost:4000/api/:path*' },
    ]);
  });

  it('uses the configured backend for separate hosting', async () => {
    vi.stubEnv('VERCEL', undefined);
    vi.stubEnv('API_INTERNAL_URL', 'https://backend.example.com');
    vi.stubEnv('ADMIN_SECRET_PATH', undefined);

    expect(await nextConfig.rewrites()).toEqual([
      ...adminRewrites,
      { source: '/api/:path*', destination: 'https://backend.example.com/api/:path*' },
    ]);
  });
});
