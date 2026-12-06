import pg from 'pg';
import 'dotenv/config';

const { Pool } = pg;

function isUsableDatabaseUrl(connectionString) {
  if (!connectionString || typeof connectionString !== 'string') return false;
  const trimmed = connectionString.trim();
  if (!trimmed || trimmed.includes('<') || trimmed.includes('>')) return false;

  try {
    const url = new URL(trimmed);
    return url.protocol === 'postgresql:' || url.protocol === 'postgres:';
  } catch {
    return false;
  }
}

export function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!isUsableDatabaseUrl(connectionString)) return null;

  return new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 30_000,
  });
}