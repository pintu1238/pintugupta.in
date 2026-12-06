export function getPortfolioContent(pool: import('pg').Pool | null): Promise<Record<string, unknown>>;
export function savePortfolioContent(
  pool: import('pg').Pool | null,
  content: Record<string, unknown>,
): Promise<Record<string, unknown>>;