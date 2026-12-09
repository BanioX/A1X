// App-Icon: die Schwinge über einem X, aufgenommen aus dem Spiel selbst (icon-512, icon-192, apple-touch-icon).
// Vorher: npm run build && npx vite preview --port 4173. Aufruf: node scripts/icon.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const url = process.env.A1X_URL ?? 'http://localhost:4173/';
const dir = 'public/';
/** Das Icon zeigt N × N Spielpixel, jeder wird beim Zusammensetzen PX Bildpunkte gross */
const N = 80,
  PX = 8;
/** Schiff, Stufe und Startwert des Sektors (ruhiger Platz ohne Treibgut im Bild; nach Änderungen an gen.ts neu suchen) */
const SHIP = 'android',
  LVL = 8,
  SEED = 28;
/** Das X als Raster aus Blöcken */
const X = ['##...##', '.##.##.', '..###..', '.##.##.', '##...##'];

const b = await chromium.launch();
const open = async (dsf) => {
  const p = await (await b.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: dsf, isMobile: true, hasTouch: true })).newPage();
  await p.goto(url);
  await p.evaluate(() => document.getElementById('splash')?.remove());
  await p.waitForFunction(() => window.a1x, null, { timeout: 60000 });
  await p.waitForTimeout(800);
  await p.evaluate(() => document.getElementById('splash')?.dispatchEvent(new PointerEvent('pointerdown')));
  await p.waitForFunction(() => document.getElementById('title').classList.contains('in'));
  await p.waitForTimeout(600);
  await p.evaluate(() => document.getElementById('tGo')?.click());
  return p;
};
const p = await open(1);
await p.evaluate(
  ([ship, lvl, seed]) => {
    const a = window.a1x;
    a.save.admin = true;
    if (!a.save.mechs.includes(ship)) a.save.mechs.push(ship);
    a.save.mech = ship;
    a.save.mlvl[ship] = lvl;
    document.getElementById('hangar').hidden = true;
    document.getElementById('game').classList.remove('hangar');
    const rnd = Math.random;
    Math.random = () => (seed + 0.5) / 1e9;
    a.game.startRun(0);
    Math.random = rnd;
  },
  [SHIP, LVL, SEED],
);
// leerer Raum: keine Sonden, kein Nachschub, kein Hinweistext
const quiet = () =>
  p.evaluate(() => {
    const g = window.a1x.game;
    g.swarm.toSend = 0;
    g.warps.length = 0;
    for (const f of g.foes) f.x = -999;
    g.msg.t = 0;
    g.hero.inv = 0;
  });
await quiet();
await p.waitForTimeout(900);
await quiet();
await p.waitForTimeout(120);
// Ausschnitt direkt aus der Zeichenfläche des Spiels, ein Spielpixel bleibt ein Pixel. Das Schiff sitzt im oberen Teil.
const shot = await p.evaluate((n) => {
  const { game: g, renderer: r } = window.a1x;
  const [X, Y] = r.proj(g.hero.x, g.hero.y, g.hz + 12);
  const c = new OffscreenCanvas(n, n).getContext('2d');
  c.drawImage(r.out, Math.round(X - n / 2), Math.round(Y - n * 0.32), n, n, 0, 0, n, n);
  const d = c.getImageData(0, 0, n, n).data;
  return btoa(String.fromCharCode(...d));
}, N);
await p.context().close();

// zusammensetzen und in drei Grössen schreiben; das X sitzt unten in der Mitte, je Block 3 Spielpixel
const blocks = [];
const bs = PX * 3,
  S = N * PX,
  x0 = (S - X[0].length * bs) / 2,
  y0 = S - 8 * PX - X.length * bs;
X.forEach((row, j) => [...row].forEach((ch, i) => ch === '#' && blocks.push([x0 + i * bs, y0 + j * bs])));
for (const [file, size] of [['icon-512.png', 512], ['icon-192.png', 192], ['apple-touch-icon.png', 180]]) {
  const q = await (await b.newContext({ viewport: { width: size, height: size }, deviceScaleFactor: 1 })).newPage();
  await q.setContent(`<body style="margin:0;background:#05070a"><canvas id="c" width="${size}" height="${size}" style="display:block"></canvas></body>`);
  await q.evaluate(
    ([shot, blocks, bs, size, n, S]) => {
      const raw = Uint8ClampedArray.from(atob(shot), (ch) => ch.charCodeAt(0));
      const small = new OffscreenCanvas(n, n);
      small.getContext('2d').putImageData(new ImageData(raw, n, n), 0, 0);
      // erst gross und pixelscharf zeichnen, dann weich auf die Zielgrösse verkleinern
      const big = new OffscreenCanvas(S, S),
        g = big.getContext('2d');
      g.fillStyle = '#05070a';
      g.fillRect(0, 0, S, S);
      g.imageSmoothingEnabled = false;
      g.drawImage(small, 0, 0, S, S);
      // unten abdunkeln, damit das X trägt
      const sh = g.createLinearGradient(0, S * 0.62, 0, S);
      sh.addColorStop(0, 'rgba(5,7,10,0)');
      sh.addColorStop(1, 'rgba(5,7,10,0.9)');
      g.fillStyle = sh;
      g.fillRect(0, S * 0.62, S, S * 0.38);
      g.shadowColor = 'rgba(95,232,255,0.75)';
      g.shadowBlur = bs * 1.4;
      g.fillStyle = '#5fe8ff';
      for (const [x, y] of blocks) g.fillRect(x, y, bs, bs);
      g.shadowBlur = 0;
      const c = document.getElementById('c').getContext('2d');
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'high';
      c.drawImage(big, 0, 0, size, size);
    },
    [shot, blocks, bs, size, N, S],
  );
  await q.screenshot({ path: dir + file });
  await q.context().close();
}
await b.close();
console.log(`Icon aus ${SHIP} Stufe ${LVL}: ${readFileSync(dir + 'icon-512.png').length} Bytes`);
