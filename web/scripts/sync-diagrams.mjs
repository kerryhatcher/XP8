// Copies the repository-root `diagrams/` directory into `web/public/diagrams/`
// so the Astro build can serve the SVG illustrations. Run automatically by the
// `dev`, `start`, and `build` scripts (see package.json).
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(here, '..', '..', 'diagrams');
const dest = resolve(here, '..', 'public', 'diagrams');

if (!existsSync(src)) {
  console.log('No diagrams/ directory at the repository root; nothing to sync.');
  process.exit(0);
}

rmSync(dest, { recursive: true, force: true });
mkdirSync(dirname(dest), { recursive: true });
cpSync(src, dest, { recursive: true });
console.log(`Synced diagrams: ${src} -> ${dest}`);
