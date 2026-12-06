import { head, put } from '@vercel/blob';

const BLOB_PATHNAME = 'portfolio-site-content.json';

function isBlobConfigured(env = process.env) {
  return Boolean(env.BLOB_READ_WRITE_TOKEN);
}

export async function loadPortfolioContentFromBlob(env = process.env) {
  if (!isBlobConfigured(env)) return null;

  try {
    const metadata = await head(BLOB_PATHNAME, { token: env.BLOB_READ_WRITE_TOKEN });
    const response = await fetch(metadata.url, { cache: 'no-store' });
    if (!response.ok) return null;
    return JSON.parse(await response.text());
  } catch {
    return null;
  }
}

export async function savePortfolioContentToBlob(content, env = process.env) {
  if (!isBlobConfigured(env)) {
    throw new Error('Blob storage is not configured.');
  }

  await put(BLOB_PATHNAME, JSON.stringify(content), {
    access: 'public',
    token: env.BLOB_READ_WRITE_TOKEN,
    allowOverwrite: true,
    contentType: 'application/json; charset=utf-8',
  });

  return content;
}