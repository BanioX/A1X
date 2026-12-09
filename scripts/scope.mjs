// Prüft, ob ein Antigravity-Branch nur in seinem Bereich arbeitet (siehe AGENTS.md).
// Aufruf: node scripts/scope.mjs [basis]   Standard-Basis: origin/main
// Tabu-Datei geändert: Abbruch mit Fehler. Datei ausserhalb der Upgrades: nur Hinweis.
import { execSync } from 'node:child_process';

const base = process.argv[2] ?? 'origin/main';

/** Optik und Auftritt: gehört Claude Code */
const TABU = [
  'src/render2.ts',
  'src/terrain.ts',
  'src/minimap.ts',
  'src/models.ts',
  'src/heroes.ts',
  'src/themes.ts',
  'src/orbart.ts',
  'src/paints.ts',
  'src/icons.ts',
  'src/main.ts',
  'src/style.css',
  'src/selfbar.ts',
  'src/title.ts',
  'src/brand/',
  'index.html',
  'public/',
  '.cf/',
  'wrangler.jsonc',
  'scripts/cf-embed.mjs',
  'scripts/scope.mjs',
  'scripts/trailer/',
  'media/',
  'CLAUDE.md',
  'AGENTS.md',
  '.claude/',
  '.github/',
];
/** Bereich für neue Upgrades */
const OK = ['src/workshop.ts', 'src/mods.ts', 'src/game.ts', 'docs/log.md', 'GLOSSARY.md', 'wiki/'];

const hit = (f, list) => list.some((p) => (p.endsWith('/') ? f.startsWith(p) : f === p));
const sh = (c) => execSync(c, { encoding: 'utf8' }).split('\n').filter(Boolean);
// Commits seit der Basis, dazu Ungespeichertes und neue Dateien
const files = [...new Set([...sh(`git diff --name-only ${base}...HEAD`), ...sh('git diff --name-only HEAD'), ...sh('git ls-files --others --exclude-standard')])];

const bad = files.filter((f) => hit(f, TABU));
const ask = files.filter((f) => !hit(f, TABU) && !hit(f, OK));
for (const f of ask) console.log(`Hinweis: ${f} liegt ausserhalb der Upgrades. Nur nach Rückfrage beim Nutzer.`);
if (bad.length) {
  for (const f of bad) console.error(`Tabu: ${f}`);
  console.error('Diese Dateien gehören nicht zu deinem Bereich (AGENTS.md). Änderungen daran zurücknehmen.');
  process.exit(1);
}
console.log(`Bereich in Ordnung: ${files.length} Datei(en) geändert.`);
