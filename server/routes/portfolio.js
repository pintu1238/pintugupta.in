import { Router } from 'express';
import { getPortfolioContent } from '../portfolio-store.js';

export function createPortfolioRouter(pool) {
  const router = Router();

  router.get('/', async (_request, response) => {
    try {
      const content = await getPortfolioContent(pool);
      return response.json({ ok: true, content });
    } catch (error) {
      console.error('Unable to load portfolio content:', error instanceof Error ? error.message : 'unknown error');
      return response.status(500).json({ ok: false, message: 'Could not load portfolio content.' });
    }
  });

  return router;
}