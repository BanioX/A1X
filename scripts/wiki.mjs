// Schreibt das Wiki aus den Spieldaten nach wiki/ (Inhalt: scripts/wiki.ts). Aufruf: npm run wiki
import { build } from 'esbuild';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';

const r = await build({ entryPoints: ['scripts/wiki.ts'], bundle: true, platform: 'node', format: 'esm', write: false, logLevel: 'error' });
const { wiki } = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
const files = wiki();
mkdirSync('wiki/img', { recursive: true });
// erzeugte Dateien neu schreiben; die PNG-Bilder von wiki:img bleiben
for (const f of readdirSync('wiki')) if (f.endsWith('.md')) rmSync(`wiki/${f}`);
for (const f of readdirSync('wiki/img')) if (f.endsWith('.svg')) rmSync(`wiki/img/${f}`);
for (const [p, s] of Object.entries(files)) writeFileSync(`wiki/${p}`, s);
console.log(`${Object.keys(files).length} Dateien in wiki/`);
