// Playtest: Hangar und Spiel im Browser öffnen, Screenshots machen, FPS messen.
// Aufruf: node scripts/playtest.mjs <name> <raum> <mech> [land]
// Misst die FPS zweimal: normal und unter Last (Verwandlung aktiv, zwei Waffen feuern).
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
// Das Spiel startet nach dem ersten Bild des Intros (src/brand/start.ts), also erst nach `load`
await p.waitForFunction(() => window.a1x, null, { timeout: 60000 });
await p.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('a1x-save-v1') || '{}');
  Object.assign(s, { mechs: ['android', 'rover', 'hover', 'falcon', 'weaver', 'breaker', 'driller', 'bastion', 'cryo', 'prism'], mech: 'android', credits: 25000, frags: 40, exp: 5000 });
  s.wlvl = { pistol: 6, slug: 5, lmg: 4, rifle: 5, sniper: 3, gatling: 4, plasma: 10, rocket: 6, tesla: 5, blades: 2, orbital: 1 };
  s.ammo = { sniper: 30, gatling: 200, rocket: 50, tesla: 60, blades: 20, orbital: 12 };
  s.mlvl = { android: 4, rover: 8 };
  localStorage.setItem('a1x-save-v1', JSON.stringify(s));
});
// Neu laden, damit der Spielstand gilt. Der Admin-Code schaltet Silver frei.
await p.goto('about:blank');
await p.goto(mech === 'liquid' ? `${url}#admin=${process.env.A1X_ADMIN ?? ''}` : url);
// Intro überspringen: es deckt das Spiel, und solange es steht, zeichnet das Spiel nicht
await p.evaluate(() => document.getElementById('splash')?.remove());
await p.waitForFunction(() => window.a1x, null, { timeout: 60000 });
await p.waitForTimeout(900);
// Titel überspringen: Start-Zeichen wegtippen, dann öffnet der erste Knopf den Hangar.
// Der Titel nimmt Klicks erst kurz nach dem Zeichen an, der Hangar erst kurz nach dem Öffnen.
await p.evaluate(() => document.getElementById('splash')?.dispatchEvent(new PointerEvent('pointerdown')));
await p.waitForFunction(() => document.getElementById('title').classList.contains('in'));
await p.waitForTimeout(600);
await p.evaluate(() => document.getElementById('tGo')?.click());
await p.waitForTimeout(400);
await p.evaluate((m) => {
  const a = window.a1x;
  if (m === 'liquid' && !a.save.mechs.includes('liquid')) return;
  a.save.mech = m;
  for (const w of ['grenade', 'shock', 'acid', 'mines', 'emp', 'swarm', 'needle', 'gust', 'carpet', 'net', 'brood', 'venom', 'hammer', 'anchor', 'meteor']) {
    a.save.wlvl[w] = 5;
    a.save.ammo[w] = 99;
  }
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
await p.waitForTimeout(400);
// zuerst Slot 2 wählen, dann Slot 7: in der Verwandlung feuern beide
await p.keyboard.press('Digit2');
await p.keyboard.press('Digit7');
await p.waitForTimeout(800);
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
  // Silver: Bannkreis (Schild), dann ein Selbst-Zauber und eine Flächen-Kugel
  await p.evaluate(() => {
    const g = window.a1x.game;
    g.enterRoom(g.roomIndex + 1);
  });
  await p.waitForTimeout(300);
  await p.keyboard.down('Space');
  await p.waitForTimeout(80);
  await p.keyboard.up('Space');
  await p.waitForTimeout(500);
  await shot(p, 'ward');
  await p.evaluate(() => {
    const g = window.a1x.game;
    g.castSelf('heal');
    g.useSpell('fire', 'area');
  });
  await p.keyboard.down('KeyJ');
  await p.waitForTimeout(600);
  await p.keyboard.up('KeyJ');
  await shot(p, 'spells');
}

console.log(`fps ${fps}, unter Last ${fpsUlt}`);
console.log(errs.length ? errs.join('\n') : 'keine Fehler');
await b.close();
process.exit(errs.length ? 1 : 0);
