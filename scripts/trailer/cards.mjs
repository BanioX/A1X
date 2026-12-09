// Trailer: Tafeln und Untertitel als PNG, im Stil des Spiels (Orbitron für den Namen, JetBrains Mono für Text, Cyan-Akzent).
// Titel und Schluss sind volle Bilder, Untertitel durchsichtig zum Überlagern.
// Aufruf: node scripts/trailer/cards.mjs <zielordner> <quer|hoch>
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const [out = 'trailer-cards', fmt = 'quer'] = process.argv.slice(2);
const hoch = fmt === 'hoch';
const W = hoch ? 1080 : 1920,
  H = hoch ? 1920 : 1080;

/** Untertitel: Schlüssel und Text, die Reihenfolge folgt dem Schnitt in cut.mjs */
export const CAPS = {
  mech: 'Ein Mech. Endlose Räume.',
  arsenal: 'Waffen finden, ausbauen, verschmelzen.',
  mechs: 'Zehn Mechs, jeder mit eigenen Waffen.',
  comps: 'Begleiter an deiner Seite.',
  boss: 'Bosse, Wächter und Rivalen.',
  gift: 'Und ein Geschenk: Silver, der Zauberer.',
};

const BASE = `
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@800;900&family=JetBrains+Mono:wght@700;800&display=swap');
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${W}px; height: ${H}px; }
body { font-family: 'JetBrains Mono', monospace; color: #eef6ff; }
.full { position: absolute; inset: 0; display: grid; place-items: center; align-content: center; background:
  radial-gradient(ellipse 70% 55% at 50% 46%, #0d1420, #07090d 72%),
  repeating-linear-gradient(0deg, rgba(95, 232, 255, 0.03) 0 2px, transparent 2px 8px); }
.name { position: relative; font: 900 ${hoch ? 250 : 260}px/1 Orbitron, sans-serif; letter-spacing: 0.12em; margin-right: -0.12em;
  text-shadow: 0 0 60px rgba(95, 232, 255, 0.55), 0 0 6px rgba(255, 255, 255, 0.6); }
.name::before { content: ''; position: absolute; inset: -45% -30%; z-index: -1; background: radial-gradient(closest-side, rgba(95, 232, 255, 0.22), transparent); }
.line { width: ${hoch ? 150 : 170}px; height: 4px; margin: 40px auto 0; background: #5fe8ff; box-shadow: 0 0 24px #5fe8ff; }
.sub { margin-top: 34px; font: 700 ${hoch ? 30 : 32}px/1.2 'JetBrains Mono', monospace; letter-spacing: 0.34em; margin-right: -0.34em;
  text-transform: uppercase; color: #c9d2de; text-align: center; }
.sub b { color: #5fe8ff; text-shadow: 0 0 14px rgba(95, 232, 255, 0.8); }
.cta { margin-top: ${hoch ? 90 : 70}px; padding: 22px 46px; font: 800 ${hoch ? 40 : 38}px/1 'JetBrains Mono', monospace; letter-spacing: 0.16em;
  text-transform: uppercase; color: #041015; background: #5fe8ff; box-shadow: 0 0 40px rgba(95, 232, 255, 0.55);
  clip-path: polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px); }
.studio { position: absolute; left: 0; right: 0; bottom: ${hoch ? 150 : 80}px; text-align: center; font: 700 24px/1 'JetBrains Mono', monospace;
  letter-spacing: 0.5em; margin-right: -0.5em; color: #7d8899; }
.studio b { color: #c9d2de; }
.cap { position: absolute; left: 50%; top: ${hoch ? 31 : 23}%; transform: translate(-50%, -50%); width: max-content; max-width: ${hoch ? 900 : 1500}px;
  padding: ${hoch ? '26px 38px 26px 46px' : '24px 44px 24px 52px'}; background: rgba(7, 9, 13, 0.86); border: 1px solid #34425a;
  font: 800 ${hoch ? 44 : 46}px/1.25 'JetBrains Mono', monospace; letter-spacing: 0.04em; text-align: center; color: #eef6ff;
  text-shadow: 0 0 12px rgba(0, 0, 0, 0.8); text-wrap: balance; }
.cap::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 8px; background: #5fe8ff; box-shadow: 0 0 18px #5fe8ff; }
`;

const page = (body) => `<!doctype html><html><head><meta charset="utf-8"><style>${BASE}</style></head><body>${body}</body></html>`;
const CARDS = {
  title: page(`<div class="full"><div class="name">A1X</div><div class="line"></div><div class="sub">Artificial <b>1</b>ntelligence X</div></div>`),
  end: page(
    `<div class="full"><div class="name">A1X</div><div class="line"></div><div class="sub">Artificial <b>1</b>ntelligence X</div><div class="cta">Demo jetzt spielen</div></div><div class="studio"><b>ONESTRAND</b> STUDIO</div>`,
  ),
  ...Object.fromEntries(Object.entries(CAPS).map(([k, s]) => [`cap-${k}`, page(`<div class="cap">${s}</div>`)])),
};

mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: W, height: H } });
for (const [name, html] of Object.entries(CARDS)) {
  await p.setContent(html, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: join(out, `${name}.png`), omitBackground: name.startsWith('cap-') });
}
await b.close();
console.log(`${Object.keys(CARDS).length} Tafeln in ${out}`);
