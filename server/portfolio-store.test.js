import { readFile, rm } from 'node:fs/promises';
import { afterEach, describe, expect, it } from 'vitest';
import { loadDefaultPortfolioContent } from './portfolio-default.js';
import { getLivePortfolioPath, getPortfolioContent, savePortfolioContent } from './portfolio-store.js';

afterEach(async () => {
  await rm(getLivePortfolioPath(), { force: true });
});

describe('portfolio file store', () => {
  it('reads and writes live content when no database pool is configured', async () => {
    const updated = loadDefaultPortfolioContent();
    updated.identity.name = 'Test Portfolio Name';

    await savePortfolioContent(null, updated);
    const loaded = await getPortfolioContent(null);

    expect(loaded.identity.name).toBe('Test Portfolio Name');
    await expect(readFile(getLivePortfolioPath(), 'utf8')).resolves.toContain('Test Portfolio Name');
  });
});