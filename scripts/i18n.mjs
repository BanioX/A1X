// Stand der Übersetzung: welche Texte im Englischen noch fehlen.
// Aufruf: node scripts/i18n.mjs [--strict]   (--strict: Fehler, wenn etwas fehlt; für den Release)
// Geprüft werden: t('…')-Aufrufe im Code, data-t/data-ta im HTML, Namen und Kurztexte in den Datentabellen.
// Dazu eine Schätzung, wie viele Zeilen noch deutschen Text ohne t() zeigen.
import { build } from 'esbuild';
import { readFileSync, readdirSync } from 'node:fs';

const entry = `
import { CAL, CLASSES, EVOS, MECHS, SKILLS, WEAPONS } from './src/arsenal';
import { COMPS } from './src/companions';
import { CHIPS } from './src/chips';
import { FOES } from './src/foes';
import { MODS } from './src/mods';
import { THEMES } from './src/themes';
import { EN as BASE, EN_DEMO } from './src/lang/en';
const EN = { ...BASE, ...EN_DEMO };
const pick = (list, keys) => [...list].flatMap((o) => keys.map((k) => o[k]).filter((v) => typeof v === 'string'));
export const DATA = [
  ...pick(Object.values(MECHS), ['name']),
  ...pick(Object.values(WEAPONS), ['name']),
  ...pick(CLASSES, ['name']),
  ...pick(EVOS, ['name']),
  ...pick(Object.values(SKILLS), ['name', 'info']),
  ...pick(Object.values(CAL), ['name', 'what']),
  ...pick(Object.values(COMPS), ['name']),
  ...pick(Object.values(CHIPS), ['name', 'up', 'down']),
  ...pick(Object.values(FOES), ['name']),
  ...pick(Object.values(MODS), ['name']),
  ...pick(THEMES, ['world']),
];
export { EN };
`;
const r = await build({ stdin: { contents: entry, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, platform: 'node', format: 'esm', write: false, logLevel: 'error' });
const { DATA, EN } = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));

const files = readdirSync('src').filter((f) => f.endsWith('.ts')).map((f) => `src/${f}`);
const keys = new Set();
const call = /\bt\(\s*(['`])((?:(?!\1)[^\\$]|\\.)*)\1/g;
for (const f of files) for (const m of readFileSync(f, 'utf8').matchAll(call)) keys.add(m[2]);
const html = readFileSync('index.html', 'utf8');
for (const m of html.matchAll(/data-ta?="([^"]+)"/g)) keys.add(m[1]);
// t(a ? 'x' : 'y'): beide Seiten mitnehmen
for (const f of files) for (const m of readFileSync(f, 'utf8').matchAll(/\bt\(\s*[\w.]+\s*\?\s*'([^']+)'\s*:\s*'([^']+)'/g)) keys.add(m[1]).add(m[2]);

const miss = (list) => [...new Set(list)].filter((k) => !(k in EN));
const mCode = miss([...keys]);
const mData = miss(DATA);

// Schätzung: Zeilen mit deutschem Text, die nicht über t() laufen (Anzeige-Dateien)
const UI = ['src/main.ts', 'src/game.ts', 'src/render2.ts', 'src/gen.ts', 'src/mods.ts', 'src/events.ts', 'src/feats.ts', 'src/heat.ts', 'src/loot.ts', 'src/mastery.ts', 'src/companions.ts', 'src/arsenal.ts', 'src/workshop.ts', 'src/paints.ts', 'src/themes.ts', 'src/rivals.ts'];
const de = /(['`])[^'`]*\b(der|die|das|und|mit|für|ein|eine|nicht|bei|auf|je|Gegner|Schaden|Leben|Stufe)\b[^'`]*\1/;
let open = 0;
for (const f of UI) for (const line of readFileSync(f, 'utf8').split('\n')) if (de.test(line) && !/\bt\(/.test(line) && !/^\s*(\/\/|\*|\/\*)/.test(line)) open++;

const total = keys.size + new Set(DATA).size;
const done = total - mCode.length - mData.length;
console.log(`Englisch: ${done} von ${total} erfasste Texte übersetzt (${Math.round((done / total) * 100)} %).`);
if (mCode.length) console.log(`\nFehlt im Code/HTML (${mCode.length}):\n  ` + mCode.join('\n  '));
if (mData.length) console.log(`\nFehlt in den Daten (${mData.length}):\n  ` + mData.slice(0, 60).join('\n  ') + (mData.length > 60 ? `\n  … und ${mData.length - 60} weitere` : ''));
console.log(`\nNoch nicht erfasst (Schätzung): etwa ${open} Zeilen mit deutschem Text ohne t() in Anzeige und Daten.`);
if (process.argv.includes('--strict') && (mCode.length || mData.length || open)) process.exit(1);
