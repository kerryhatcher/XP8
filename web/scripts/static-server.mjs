import { stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
const root = resolve('dist');
Bun.serve({ hostname: '127.0.0.1', port: 4190, async fetch(request) {
  const path = new URL(request.url).pathname;
  if (path === '/XP8') return Response.redirect('http://127.0.0.1:4190/XP8/');
  if (!path.startsWith('/XP8/')) return new Response('Not found', { status: 404 });
  let file = resolve(root, '.' + decodeURIComponent(path.slice('/XP8'.length)));
  if (!file.startsWith(root + sep) && file !== root) return new Response('Forbidden', { status: 403 });
  try {
    if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
    return new Response(Bun.file(file));
  } catch { return new Response('Not found', { status: 404 }); }
} });
