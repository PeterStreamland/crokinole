// Tiny static server for local play: npm start, then open the printed address.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

export const serve = port => new Promise(done => {
  const s = createServer(async (q, r) => {
    const path = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/[/\\]$/, `${sep}index.html`);
    if (path.includes('..') || path.includes(`${sep}.`)) { r.writeHead(403).end(); return; }
    try { const b = await readFile(join(root, path)); r.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(b); }
    catch { r.writeHead(404).end('Not found'); }
  });
  s.listen(port, () => done(s));
});
if (process.argv[1] === fileURLToPath(import.meta.url)) { await serve(+(process.env.PORT || 8080)); console.log(`http://localhost:${process.env.PORT || 8080}`); }
