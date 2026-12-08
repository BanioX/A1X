// Playtest: Hangar und Spiel im Browser öffnen, Screenshots machen, FPS messen.
// Aufruf: node scripts/playtest.mjs <name> <raum> <mech> [land]
// Misst die FPS zweimal: normal und unter Last (6 Waffen gekoppelt, Verwandlung aktiv).
// Vorher: npm run build && npx vite preview --port 4173
// Braucht Playwright (npm i -D playwright, oder global installiert).
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');

const [name = 'p', roomArg = '3', mech = 'android', mode] = process.argv.slice(2);
const room = Number(roomArg);
const land = mode === 'land';
const url = process.env.A1X_URL ?? 'http://localhost:4173/';
const dir = 'playtest/';
mkdirSync(dir, { recursive: true });
const shot = (p, what) => p.screenshot({ path: `${dir}${name}-${what}.png` });

const b = await chromium.launch();
const ctx = await b.newContext(
  land
    ? { viewport: { width: 915, height: 412 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }
    : { ...devices['Pixel 7'], deviceScaleFactor: 1 },
);
const p = await ctx.newPage();
const errs = [];
p.on('pageerror', (e) => errs.push(String(e)));
p.on('console', (m) => {
  if (m.type() === 'error') errs.push(m.text());
});

// Spielstand mit genug Credits und Waffen, damit alle Ansichten etwas zeigen
await p.goto(url);
await p.waitForTimeout(500);
await p.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('a1x-save-v1') || '{}');
  Object.assign(s, { mechs: ['android', 'rover', 'hover', 'falcon', 'weaver', 'breaker'], mech: 'android', credits: 25000, frags: 40, exp: 5000 });
  s.wlvl = { saw: 6, shotgun: 5, plasma: 10, gatling: 4, rocket: 6, rail: 3, tesla: 5, blades: 2, orbital: 1 };
  s.ammo = { gatling: 200, rocket: 50, rail: 30, tesla: 60, blades: 20, orbital: 12 };
  localStorage.setItem('a1x-save-v1', JSON.stringify(s));
});
// Neu laden, damit der Spielstand gilt. Der Admin-Code schaltet den Flüssigmetall-Mech frei.
await p.goto('about:blank');
await p.goto(mech === 'liquid' ? `${url}#admin=${process.env.A1X_ADMIN ?? 'QUECKSILBER-ADMIN'}` : url);
await p.waitForTimeout(900);
await p.evaluate((m) => {
  const a = window.a1x;
  if (m === 'liquid' && !a.save.mechs.includes('liquid')) return;
  a.save.mech = m;
  for (const w of ['lblade', 'spears', 'flood', 'grenade', 'shock', 'acid', 'mines', 'emp', 'swarm', 'needle', 'gust', 'carpet', 'net', 'brood', 'venom', 'hammer', 'anchor', 'meteor']) {
    a.save.wlvl[w] = 5;
    a.save.ammo[w] = 99;
  }
  // Kombinator voll ausgebaut: sechs Waffen feuern zusammen
  a.save.up.combo = 4;
  a.save.combo[m] = [0, 1, 2, 3, 4, 5];
}, mech);

for (const t of ['run', 'mech', 'wpn', 'shop', 'skill', 'quest']) {
  await p.click(`#tabs button[data-tab="${t}"]`);
  await p.waitForTimeout(150);
  await shot(p, `h-${t}`);
}

await p.evaluate((r) => {
  document.getElementById('hangar').hidden = true;
  document.getElementById('game').classList.remove('hangar');
  window.a1x.game.startRun(r);
}, room);
await p.waitForTimeout(1200);
await shot(p, 'play');

const measure = () =>
  p.evaluate(
    () =>
      new Promise((res) => {
        let n = 0;
        const t0 = performance.now();
        const f = () => {
          n++;
          if (performance.now() - t0 < 2000) requestAnimationFrame(f);
          else res(n / 2);
        };
        requestAnimationFrame(f);
      }),
  );
const fps = await measure();

// Last: Feuer halten, Verwandlung auslösen
await p.keyboard.down('KeyJ');
await p.keyboard.press('KeyR');
await p.waitForTimeout(700);
await shot(p, 'ult');
const fpsUlt = await measure();
await p.keyboard.up('KeyJ');

// Alle Gegner weg: Schleuse öffnet, Wegweiser erscheint, Modul kommt ohne Pause
await p.evaluate(() => {
  const g = window.a1x.game;
  for (const f of g.foes) if (!f.def.loot) g.hitFoe(f, 99999, 0, 0);
});
await p.waitForTimeout(1500);
await shot(p, 'exit');

if (mech === 'liquid') {
  await p.evaluate(() => {
    const g = window.a1x.game;
    g.enterRoom(g.roomIndex + 1);
  });
  await p.waitForTimeout(300);
  await p.keyboard.down('Space');
  await p.waitForTimeout(80);
  await p.keyboard.up('Space');
  await p.waitForTimeout(700);
  await shot(p, 'pool');
  await p.waitForTimeout(2500);
  await shot(p, 'spikes');
}

console.log(`fps ${fps}, unter Last ${fpsUlt}`);
console.log(errs.length ? errs.join('\n') : 'keine Fehler');
await b.close();
process.exit(errs.length ? 1 : 0);
