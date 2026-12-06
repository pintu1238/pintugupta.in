import { describe, expect, it } from 'vitest';
import handler from './admin/[...path].js';

describe('Vercel admin catch-all entrypoint', () => {
  it('exports the admin Express handler', () => {
    expect(typeof handler).toBe('function');
  });
});