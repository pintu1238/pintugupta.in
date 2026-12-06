import { afterEach, describe, expect, it, vi } from 'vitest';
import { createPool } from './db.js';

afterEach(() => vi.unstubAllEnvs());

describe('createPool', () => {
  it('returns null for placeholder or invalid database URLs', () => {
    vi.stubEnv('DATABASE_URL', 'postgresql://postgres:<password>@<project-ref>.supabase.co:5432/postgres');
    expect(createPool()).toBeNull();
  });

  it('creates a pool for a valid postgres URL', () => {
    vi.stubEnv('DATABASE_URL', 'postgresql://postgres:secret@db.example.com:5432/postgres');
    expect(createPool()).toBeTruthy();
  });
});