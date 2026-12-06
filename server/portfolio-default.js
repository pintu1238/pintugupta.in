import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const defaultPath = join(__dirname, 'portfolio-default.json');

let cached;

export function loadDefaultPortfolioContent() {
  if (!cached) {
    cached = JSON.parse(readFileSync(defaultPath, 'utf8'));
  }
  return structuredClone(cached);
}