// Packt dist/ in einen einzigen Cloudflare-Worker (ohne Assets-Upload).
// Nötig, wenn der Upload über die Assets-API nicht geht, z. B. hinter einem Proxy,
// der den Authorization-Header ersetzt. Aufruf: node scripts/cf-embed.mjs <zielordner>
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import { createHash } from 'node:crypto';

const out = process.argv[2] ?? '.cf';
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json',
};
const files = {};
const walk = (d) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) walk(p);
    else if (TYPES[extname(n)]) {
      const buf = readFileSync(p);
      const path = '/' + relative('dist', p).split('\\').join('/');
      const fresh = path === '/index.html' || path === '/sw.js' || path.endsWith('.webmanifest');
      files[path] = {
        t: TYPES[extname(n)],
        b: buf.toString('base64'),
        e: '"' + createHash('sha1').update(buf).digest('hex').slice(0, 16) + '"',
        c: path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : fresh ? 'no-cache' : 'public, max-age=86400',
      };
    }
  }
};
walk('dist');
const src = `const F = ${JSON.stringify(files)};
const bin = (b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
const cache = {};
export default {
  async fetch(req) {
    const url = new URL(req.url);
    let p = decodeURIComponent(url.pathname);
    if (p.endsWith('/')) p += 'index.html';
    let f = F[p];
    if (!f) {
      if (extname(p)) return new Response('Nicht gefunden', { status: 404 });
      p = '/index.html';
      f = F[p];
    }
    const h = { 'content-type': f.t, 'cache-control': f.c, etag: f.e, 'x-content-type-options': 'nosniff' };
    if (req.headers.get('if-none-match') === f.e) return new Response(null, { status: 304, headers: h });
    const body = (cache[p] ??= bin(f.b));
    return new Response(req.method === 'HEAD' ? null : body, { headers: h });
  },
};
function extname(p) {
  const i = p.lastIndexOf('.');
  return i > p.lastIndexOf('/') ? p.slice(i) : '';
}
`;
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'worker.js'), src);
writeFileSync(
  join(out, 'wrangler.jsonc'),
  JSON.stringify({ name: 'a1x', main: 'worker.js', compatibility_date: '2025-09-01', workers_dev: true }, null, 2),
);
console.log(`${Object.keys(files).length} Dateien in ${out}/worker.js`);
