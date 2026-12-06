import { describe, expect, it } from 'vitest';
import {
  createSessionToken,
  isAdminConfigured,
  verifyAdminPassword,
  verifySessionToken,
} from './admin-auth.js';

describe('admin auth', () => {
  const env = {
    ADMIN_PASSWORD: 'super-secret-password',
    ADMIN_SESSION_SECRET: 'session-secret-with-16-chars',
  };

  it('checks configuration and password verification', () => {
    expect(isAdminConfigured(env)).toBe(true);
    expect(verifyAdminPassword('super-secret-password', env)).toBe(true);
    expect(verifyAdminPassword('wrong-password', env)).toBe(false);
  });

  it('creates and verifies a session token', () => {
    const { token } = createSessionToken(env);
    expect(verifySessionToken(token, env)).toBe(true);
    expect(verifySessionToken('broken.token', env)).toBe(false);
  });
});