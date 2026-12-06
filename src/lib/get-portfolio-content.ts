import { portfolioContent, type PortfolioContent } from '@/data/portfolio';
import { createPool } from '../../server/db.js';
import { getPortfolioContent as loadPortfolioContent } from '../../server/portfolio-store.js';

const pool = createPool();

function getServerApiBase() {
  if (process.env.API_INTERNAL_URL) return process.env.API_INTERNAL_URL.replace(/\/$/, '');
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  const site = process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (site) return site.replace(/\/$/, '');
  const publicApi = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (publicApi) return publicApi.replace(/\/$/, '');
  return 'http://localhost:4000';
}

async function loadFromApi(): Promise<PortfolioContent | null> {
  try {
    const response = await fetch(`${getServerApiBase()}/api/portfolio`, { cache: 'no-store' });
    if (!response.ok) return null;
    const data = await response.json();
    if (data?.ok && data.content) return data.content as PortfolioContent;
  } catch {
    // Try the store fallback below.
  }
  return null;
}

export async function getPortfolioContent(): Promise<PortfolioContent> {
  try {
    return (await loadPortfolioContent(pool)) as PortfolioContent;
  } catch (error) {
    console.error(
      'Portfolio store read failed; trying API then bundled default.',
      error instanceof Error ? error.message : 'unknown error',
    );
  }

  const fromApi = await loadFromApi();
  if (fromApi) return fromApi;

  return portfolioContent;
}