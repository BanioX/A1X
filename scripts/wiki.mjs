// Schreibt das Wiki aus den Spieldaten (Inhalt: scripts/wiki.ts): Deutsch nach wiki/, Englisch nach wiki/en/, Bilder nach wiki/img/.
// Aufruf: npm run wiki. Fehlen englische Texte, zeigt es die Liste (die englischen Seiten zeigen dort Deutsch) und endet trotzdem mit 0.
// node scripts/wiki.mjs --strict: wie oben, endet aber mit Code 1, wenn Englisch fehlt (für den Release, wie scripts/i18n.mjs).
// node scripts/wiki.mjs --missing <datei>: schreibt nur die fehlenden Texte als JSON {"prose": [...], "data": [...]}, wiki/ bleibt unberührt.
//   prose: steht wörtlich in scripts/wiki.ts, gehört nach scripts/wiki-en.ts. data: kommt aus den Spieldaten, gehört nach src/lang/en.ts.
import { build } from 'esbuild';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const r = await build({ entryPoints: ['scripts/wiki.ts'], bundle: true, platform: 'node', format: 'esm', write: false, logLevel: 'error' });
const { wiki, wikiMissing } = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));

// Liste der fehlenden Texte: prose, wenn der Text als String im Skript steht, sonst data
const arg = process.argv.indexOf('--missing');
if (arg >= 0) {
  const out = process.argv[arg + 1];
  if (!out) {
    console.error('Aufruf: node scripts/wiki.mjs --missing <datei>');
    process.exit(2);
  }
  wiki('en');
  const missing = wikiMissing();
  const src = readFileSync('scripts/wiki.ts', 'utf8');
  const esc = (k, q) => k.replace(/\\/g, '\\\\').replaceAll(q, `\\${q}`);
  const literal = (k) => ["'", '"', '`'].some((q) => src.includes(q + esc(k, q) + q));
  const prose = missing.filter(literal);
  const data = missing.filter((k) => !literal(k));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify({ prose, data }, null, 2) + '\n');
  console.log(`Englisch fehlt: ${prose.length} Wiki-Texte (prose), ${data.length} aus den Spieldaten (data). Liste: ${out}`);
  process.exit(0);
}

const de = wiki('de');
const en = wiki('en');
const missing = wikiMissing();

mkdirSync('wiki/img', { recursive: true });
mkdirSync('wiki/en', { recursive: true });
// erzeugte Dateien neu schreiben; die PNG-Bilder von wiki:img bleiben
for (const d of ['wiki', 'wiki/en']) for (const f of readdirSync(d)) if (f.endsWith('.md')) rmSync(`${d}/${f}`);
for (const f of readdirSync('wiki/img')) if (f.endsWith('.svg')) rmSync(`wiki/img/${f}`);
const all = { ...de, ...en };
for (const [p, s] of Object.entries(all)) writeFileSync(`wiki/${p}`, s);
const md = (o) => Object.keys(o).filter((p) => p.endsWith('.md')).length;
const svg = Object.keys(all).filter((p) => p.endsWith('.svg')).length;
console.log(`${md(de)} Seiten Deutsch in wiki/, ${md(en)} Seiten Englisch in wiki/en/, ${svg} Bilder in wiki/img/`);

if (missing.length) {
  const strict = process.argv.includes('--strict');
  const cut = (s) => (s.length > 110 ? s.slice(0, 107) + '…' : s);
  console.log(`\nEnglisch fehlt (${missing.length} Texte, die englischen Seiten zeigen dort Deutsch):\n  ${missing.map(cut).join('\n  ')}`);
  console.log('\nGanze Liste als JSON: node scripts/wiki.mjs --missing <datei>. Wiki-Texte in scripts/wiki-en.ts, Spieldaten in src/lang/en.ts ergänzen.');
  if (strict) process.exit(1);
}
