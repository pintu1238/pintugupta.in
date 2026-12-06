import { access, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPortfolioContentFromBlob, savePortfolioContentToBlob } from './portfolio-blob-store.js';
import { loadDefaultPortfolioContent } from './portfolio-default.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const LIVE_FILE = join(__dirname, 'portfolio-live.json');
const ROW_ID = 'main';

const ENSURE_PORTFOLIO_TABLE_SQL = `
create table if not exists portfolio_site_content (
  id text primary key default 'main',
  content jsonb not null,
  updated_at timestamptz not null default now()
);
`;

async function ensurePortfolioSchema(pool) {
  if (!pool) return;
  await pool.query(ENSURE_PORTFOLIO_TABLE_SQL);
}

async function loadLivePortfolioContent() {
  try {
    await access(LIVE_FILE);
    return JSON.parse(await readFile(LIVE_FILE, 'utf8'));
  } catch {
    return null;
  }
}

async function saveLivePortfolioContent(content) {
  await writeFile(LIVE_FILE, `${JSON.stringify(content, null, 2)}\n`, 'utf8');
}

async function loadFromDatabase(pool) {
  if (!pool) return null;

  await ensurePortfolioSchema(pool);
  const result = await pool.query('select content from portfolio_site_content where id = $1 limit 1', [ROW_ID]);
  if (result.rowCount > 0) return result.rows[0].content;
  return null;
}

async function saveToDatabase(pool, content) {
  await ensurePortfolioSchema(pool);
  await pool.query(
    `insert into portfolio_site_content (id, content, updated_at)
     values ($1, $2::jsonb, now())
     on conflict (id) do update
     set content = excluded.content,
         updated_at = now()`,
    [ROW_ID, JSON.stringify(content)],
  );
  return content;
}

export async function getPortfolioContent(pool, env = process.env) {
  if (pool) {
    try {
      const databaseContent = await loadFromDatabase(pool);
      if (databaseContent) return databaseContent;
    } catch (error) {
      console.error(
        'Portfolio database read failed; trying blob, file, or default content.',
        error instanceof Error ? error.message : 'unknown error',
      );
    }
  }

  const blobContent = await loadPortfolioContentFromBlob(env);
  if (blobContent) return blobContent;

  const live = await loadLivePortfolioContent();
  if (live) return live;
  return loadDefaultPortfolioContent();
}

export async function savePortfolioContent(pool, content, env = process.env) {
  if (pool) {
    try {
      return await saveToDatabase(pool, content);
    } catch (error) {
      console.error(
        'Portfolio database save failed; trying blob or file fallback.',
        error instanceof Error ? error.message : 'unknown error',
      );
      if (env.BLOB_READ_WRITE_TOKEN) {
        return savePortfolioContentToBlob(content, env);
      }
      throw error;
    }
  }

  if (env.BLOB_READ_WRITE_TOKEN) {
    return savePortfolioContentToBlob(content, env);
  }

  await saveLivePortfolioContent(content);
  return content;
}

export function getLivePortfolioPath() {
  return LIVE_FILE;
}