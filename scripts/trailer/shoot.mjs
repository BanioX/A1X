// Trailer: nimmt Szenen aus dem echten Spiel Bild für Bild auf.
// Die Spieluhr läuft gefälscht (Playwright clock): je Bild genau 1/30 s, egal wie lange das Bildschirmfoto dauert.
// So ruckelt nichts, und jede Aufnahme ist gleich (fester Seed).
// Aufruf: node scripts/trailer/shoot.mjs <url> <zielordner> <quer|hoch> [szene ...]
//   url: laufende Vorschau (npx vite preview), zielordner bekommt je Szene einen Ordner mit 0000.jpg ...
import { createRequire } from 'node:module';
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const [url = 'http://localhost:4173/', out = 'trailer-frames', fmt = 'quer', ...only] = process.argv.slice(2);
const VIEW = fmt === 'hoch' ? { width: 540, height: 960 } : { width: 960, height: 540 };
const FPS = 30;

/** Eingaben je Bild: Tasten halten (Bewegung im Kreis, Feuer), einzelne Tasten drücken */
const circle = (i, period = 48) => {
  const k = Math.floor(i / (period / 4)) % 4;
  return [['KeyD', 'KeyS'], ['KeyS', 'KeyA'], ['KeyA', 'KeyW'], ['KeyW', 'KeyD']][k];
};

/**
 * Szenen. prep läuft im Spiel (window.a1x), bevor die Aufnahme beginnt; keys(i) sagt, welche Tasten in Bild i gehalten werden;
 * tap(i) gibt Tasten, die in Bild i einmal gedrückt werden; each läuft je Bild im Spiel (z. B. Leben auffüllen).
 */
const SCENES = {
  // Start: das ganze Zeichen (Band entsteht, Beschleuniger, Name, Strich, STUDIO), dann das Titelmenü
  intro: { frames: 16 * FPS, fresh: true },
  android: {
    frames: 5 * FPS,
    prep: { mech: 'android', room: 6, seed: 4101, foes: 10 },
    keys: (i) => ['KeyJ', ...circle(i)],
    tap: (i) => (i === 70 ? ['KeyR'] : i === 30 ? ['ShiftLeft'] : []),
  },
  breaker: { frames: 4 * FPS, prep: { mech: 'breaker', room: 7, seed: 4202, foes: 8 }, keys: (i) => ['KeyJ', ...circle(i, 60)], tap: (i) => (i === 40 ? ['KeyR'] : []) },
  falcon: { frames: 4 * FPS, prep: { mech: 'falcon', room: 11, seed: 4303, foes: 8 }, keys: (i) => ['KeyJ', ...circle(i, 40)] },
  boss: { frames: 6 * FPS, prep: { mech: 'bastion', room: 4, seed: 4404 }, keys: (i) => ['KeyJ', ...circle(i, 72)], tap: (i) => (i === 50 ? ['KeyR'] : []) },
  comps: { frames: 4 * FPS, prep: { mech: 'prism', room: 8, seed: 4505, foes: 9, comps: true }, keys: (i) => ['KeyJ', ...circle(i, 56)], tap: (i) => (i === 20 ? ['KeyF'] : []) },
  silver: {
    frames: 6 * FPS,
    prep: { mech: 'liquid', room: 8, seed: 4606, foes: 10, spells: [['fire', 'area'], ['bolt', 'foe'], ['ice', 'area']] },
    keys: (i) => ['KeyJ', ...circle(i, 64)],
    each: (i) => (i === 60 ? "g.useSpell('bolt','foe')" : i === 120 ? "g.useSpell('ice','area'); g.castSelf('heal')" : ''),
  },
  // Wächter (Raum 13) mit Kryo
  guard: { frames: 4 * FPS, prep: { mech: 'cryo', room: 12, seed: 4808 }, keys: (i) => ['KeyJ', ...circle(i, 64)], tap: (i) => (i === 24 ? ['KeyR'] : []) },
  // Opus in einem vollen Raum (in Boss- und Duellräumen gäbe es nur ein Ziel), Gegner rücken nach, Opus zweimal
  opus: {
    frames: 7 * FPS,
    prep: { mech: 'liquid', room: 10, seed: 4707, foes: 16, opus: true },
    keys: (i) => ['KeyJ', ...circle(i, 70)],
    tap: (i) => (i === 6 || i === 100 ? ['KeyR'] : []),
    // nicht durch die Schleuse laufen, falls der Raum doch kurz leer ist
    each: (i) => `if (g.gateOpen && g.hero.y < 30) g.hero.y = 30; ${i === 99 ? 'g.hero.ultCD = 0;' : i % 45 === 20 ? 'window.__refill(6);' : ''}`,
  },
  // Hangar: langsam durch die Waffenliste scrollen
  hangar: { frames: 3 * FPS, hangar: 'wpn', each: (i) => `document.getElementById('hBody').scrollTop = ${Math.round(i * 3.2)}` },
};

const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [name, sc] of Object.entries(SCENES)) {
  if (only.length && !only.includes(name)) continue;
  const dir = join(out, fmt, name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const ctx = await b.newContext({ viewport: VIEW, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  // Uhr anhalten: Sie läuft nur mit runFor weiter. Ohne pauseAt liefe sie zwischen zwei Bildschirmfotos in Echtzeit
  // weiter, und das Spiel wäre im Video um ein Vielfaches zu schnell.
  await p.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await p.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
  await p.goto(url);
  // Hinweise im Spiel (Tipps, Meldungen) gehören nicht in den Trailer, der Trailer hat eigene Untertitel
  await p.addStyleTag({ content: '#msg { display: none !important; }' });
  if (!sc.fresh) {
    // Zeichen und Titel überspringen, Spielstand mit allem auf Maximum. Das Spiel lädt erst nach dem ersten Bild des
    // Intros (src/brand/start.ts): warten, bis es steht.
    await p.clock.runFor(1500);
    for (let k = 0; k < 100 && !(await p.evaluate(() => !!window.a1x?.game)); k++) await p.clock.runFor(100);
    await p.evaluate(() => {
      document.getElementById('splash')?.remove();
      // maxSave wirkt nur mit Admin (der Aufnahme-Browser hat einen eigenen, leeren Spielstand)
      window.a1x.save.admin = true;
      window.a1x.maxSave();
    });
    await p.clock.runFor(300);
    if (sc.prep) await p.evaluate(setup, sc.prep);
    if (sc.hangar) await p.evaluate(openHangar, sc.hangar);
    await p.clock.runFor(600);
  }
  const held = new Set();
  for (let i = 0; i < sc.frames; i++) {
    const want = new Set(sc.keys?.(i) ?? []);
    for (const k of held) if (!want.has(k)) await p.keyboard.up(k);
    for (const k of want) if (!held.has(k)) await p.keyboard.down(k);
    held.clear();
    for (const k of want) held.add(k);
    for (const k of sc.tap?.(i) ?? []) await p.keyboard.press(k);
    const js = sc.each?.(i);
    await p.evaluate((js) => {
      const g = window.a1x?.game;
      if (g?.hero && g.phase === 'play') g.hero.hp = g.hero.max;
      if (js) new Function('g', js)(g);
    }, js || '');
    await p.clock.runFor(1000 / FPS);
    await p.screenshot({ path: join(dir, `${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 93 });
  }
  console.log(`${name}: ${sc.frames} Bilder${errs.length ? `, Fehler: ${errs.join(' | ')}` : ''}`);
  await ctx.close();
}
await b.close();

/** im Spiel: Mech wählen, Raum betreten, Gegner dazu, Silver vorbereiten */
function setup(o) {
  const a = window.a1x,
    g = a.game,
    s = a.save;
  s.mech = o.mech;
  document.getElementById('hangar').hidden = true;
  document.getElementById('game').classList.remove('hangar');
  for (const id of ['title', 'titleMenu']) document.getElementById(id)?.setAttribute('hidden', '');
  g.seed = o.seed;
  g.startRun(o.room);
  g.phase = 'play';
  const h = g.hero;
  const kinds = [...new Set(g.foes.filter((f) => !f.def.loot && f.def.ai !== 'boss').map((f) => f.kind))];
  /** n Gegner im Kreis um den Mech */
  window.__refill = (n) => {
    for (let k = 0; k < n && kinds.length; k++) {
      const an = (k / n) * Math.PI * 2,
        r = 70 + (k % 3) * 18;
      try {
        g.spawn(kinds[k % kinds.length], g.hero.x + Math.cos(an) * r, g.hero.y + Math.sin(an) * r * 0.8);
      } catch {}
    }
  };
  if (o.foes) window.__refill(o.foes);
  if (o.bossHp) for (const f of g.foes) if (f.def.ai === 'boss' || (g.room.mini && f.kind === g.room.mini)) f.hp = f.max *= o.bossHp;
  if (o.spells) g.useSpell(o.spells[0][0], o.spells[0][1]);
  if (o.opus) {
    h.ultCD = 0;
    g.werk = 0;
  }
  if (o.comps) h.ultCD = 0;
}
function openHangar(tab) {
  document.getElementById('title')?.setAttribute('hidden', '');
  document.getElementById('hangar').hidden = false;
  document.getElementById('game').classList.add('hangar');
  document.querySelector(`#tabs button[data-tab="${tab}"]`)?.click();
}
