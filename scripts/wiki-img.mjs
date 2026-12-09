// Bilder fürs Wiki: jeder Mech auf Stufe 1, 4, 8 und verwandelt, dazu eine Spielszene.
// Vorher: npm run build && npx vite preview --port 4173. Aufruf: npm run wiki:img
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const url = process.env.A1X_URL ?? 'http://localhost:4173/';
const dir = 'wiki/img/';
mkdirSync(dir, { recursive: true });

const b = await chromium.launch();
const errs = [];
const open = async (opts) => {
  const p = await (await b.newContext(opts)).newPage();
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(url);
  // Intro überspringen: es deckt das Spiel, und solange es steht, zeichnet das Spiel nicht
  await p.evaluate(() => document.getElementById('splash')?.remove());
  // Das Spiel startet nach dem ersten Bild des Intros (src/brand/start.ts), also erst nach `load`
  await p.waitForFunction(() => window.a1x, null, { timeout: 60000 });
  await p.waitForTimeout(800);
  // Titel überspringen: Start-Zeichen wegtippen, dann öffnet der erste Knopf den Hangar (der Titel nimmt Klicks erst kurz nach dem Zeichen an)
  await p.evaluate(() => document.getElementById('splash')?.dispatchEvent(new PointerEvent('pointerdown')));
  await p.waitForFunction(() => document.getElementById('title').classList.contains('in'));
  await p.waitForTimeout(600);
  await p.evaluate(() => document.getElementById('tGo')?.click());
  return p;
};
/** Fester Startwert: Raum 1 ist dann immer derselbe ruhige Platz auf dem Schrottplatz (nach Änderungen an gen.ts neu suchen) */
const SEED = 28;
/** Einsatz ohne Hangar starten, mit vorbereitetem Spielstand; fixed = Startwert SEED */
const run = (p, room, mech, lvl, extra = {}, fixed = false) =>
  p.evaluate(
    ([room, mech, lvl, extra, fixed]) => {
      const a = window.a1x;
      a.save.admin = true;
      if (!a.save.mechs.includes(mech)) a.save.mechs.push(mech);
      a.save.mech = mech;
      a.save.mlvl[mech] = lvl;
      Object.assign(a.save, extra);
      document.getElementById('hangar').hidden = true;
      document.getElementById('game').classList.remove('hangar');
      const rnd = Math.random;
      if (fixed) Math.random = () => (fixed + 0.5) / 1e9;
      a.game.startRun(room);
      Math.random = rnd;
    },
    [room, mech, lvl, extra, fixed && SEED],
  );

// Mechs: Nahaufnahme in der Mitte, Gegner aus dem Bild geschoben
const p = await open({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
for (const m of ['android', 'rover', 'hover', 'falcon', 'weaver', 'breaker', 'driller', 'bastion', 'cryo', 'prism', 'liquid']) {
  for (const [tag, lvl, ult] of [['1', 1, false], ['4', 4, false], ['8', 8, false], ['u', 1, true]]) {
    await run(p, 0, m, lvl, {}, true);
    await p.evaluate(() => window.a1x.game.foes.forEach((f) => !f.def.loot && (f.x = -999)));
    await p.waitForTimeout(900);
    if (ult) {
      await p.keyboard.press('KeyR');
      await p.waitForTimeout(700);
    }
    // Mech auf dem Bildschirm: Mitte des Rumpfs durch die Projektion des Renderers, auch auf erhöhtem Boden
    const clip = await p.evaluate(() => {
      const { game: g, renderer: r } = window.a1x;
      g.hero.inv = 0;
      const c = document.querySelector('canvas').getBoundingClientRect();
      const [X, Y] = r.proj(g.hero.x, g.hero.y, g.hz + 12);
      const x = (X / r.cols) * c.width,
        y = (Y / r.rows) * c.height;
      return { x: x - 70, y: y - 75, width: 140, height: 140 };
    });
    await p.screenshot({ path: `${dir}mech-${m}-${tag}.png`, clip });
  }
}

// Spielszene quer: Android Stufe 4 im dritten Raum, feuert ein paar Sekunden
const q = await open({ viewport: { width: 915, height: 412 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await run(q, 2, 'android', 4, { wlvl: { pistol: 5, slug: 4, lmg: 4, rifle: 3 } });
await q.keyboard.down('KeyJ');
await q.waitForTimeout(2500);
await q.screenshot({ path: `${dir}spiel.png` });
await q.keyboard.up('KeyJ');

console.log(errs.length ? errs.join('\n') : 'Bilder in wiki/img/');
await b.close();
