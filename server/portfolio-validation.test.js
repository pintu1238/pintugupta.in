import { describe, expect, it } from 'vitest';
import { loadDefaultPortfolioContent } from './portfolio-default.js';
import { validatePortfolioContent } from './portfolio-validation.js';

describe('validatePortfolioContent', () => {
  it('accepts the bundled default portfolio', () => {
    const result = validatePortfolioContent(loadDefaultPortfolioContent());
    expect(result.ok).toBe(true);
  });

  it('rejects missing identity fields', () => {
    const content = loadDefaultPortfolioContent();
    content.identity.name = '';
    const result = validatePortfolioContent(content);
    expect(result.ok).toBe(false);
    expect(result.errors.some((error) => error.includes('Identity name'))).toBe(true);
  });
});