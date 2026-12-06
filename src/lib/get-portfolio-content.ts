import { portfolioContent, type PortfolioContent } from '@/data/portfolio';

function getServerApiBase() {
  return process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
}

export async function getPortfolioContent(): Promise<PortfolioContent> {
  try {
    const response = await fetch(`${getServerApiBase().replace(/\/$/, '')}/api/portfolio`, { cache: 'no-store' });
    if (!response.ok) return portfolioContent;
    const data = await response.json();
    if (data?.ok && data.content) return data.content as PortfolioContent;
  } catch {
    // Fall back to the bundled default when the API is unavailable.
  }
  return portfolioContent;
}