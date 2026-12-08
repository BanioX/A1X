// Titel vor dem Hangar: A1X, Weiter oder Neues Spiel (Demo: Demo starten), Einstellungen, Über.
// Dazu die Über-Seite und in der Demo der Schluss nach Raum 10. Hintergrund: langsam treibende Pixel,
// höchstens 30 Bilder je Sekunde und nur, solange der Titel sichtbar ist.
// Bedienung: Tippen, Tastatur (Pfeile, Enter, Leertaste, Escape) und Gamepad (Stick oder Steuerkreuz, A, B).
import { DEMO, DEMO_ROOMS } from './demo';
import { t } from './i18n';
import { icon } from './icons';
import { hasProgress } from './meta';

export interface TitleHooks {
  /** Weiter, Neues Spiel oder Demo starten: in den Hangar */
  play(): void;
  /** Einstellungen öffnen (im Hangar, nur die Einstellungen) */
  settings(): void;
  /** Demo-Ende: gleich noch ein Lauf */
  again(): void;
}

// ENTWURF Über-Seite: Die Texte sind ein Vorschlag und dürfen frei umgeschrieben werden.
// Je Abschnitt eine Überschrift und Absätze. Geänderte Texte auch in src/lang/en.ts anpassen (Schlüssel = deutscher Text).
const ABOUT: { h: string; p: string[] }[] = [
  {
    // ENTWURF: Bedeutung des Namens
    h: 'Der Name',
    p: [
      'A1X steht für Artificial 1ntelligence X. Die Eins an der Stelle des I ist kein Tippfehler, sondern Absicht.',
      'Sie passt zum Studio dahinter: ONESTRAND, ein einziger Strang, in dem Mensch und Maschine zusammenarbeiten. Das Motto dazu heisst „human feat. ai“.',
    ],
  },
  {
    // ENTWURF: wie das Spiel entstand (die Demo nennt Silver nicht)
    h: 'Wie A1X entstand',
    p: [
      'Am Anfang stand eine kleine Pixel-Engine aus einem früheren Prototyp. Sie baut Figuren aus vielen übereinander gestapelten Pixel-Schichten, die sich drehen lassen wie kleine Modelle.',
      DEMO
        ? 'Daraus wuchs Raum für Raum ein Mech-Shooter ohne Ende: Mechs mit eigenen Waffen, Bosse und Wächter, Rivalen-Duelle und kleine Begleiter-Bots.'
        : 'Daraus wuchs Raum für Raum ein Mech-Shooter ohne Ende: Mechs mit eigenen Waffen, Bosse und Wächter, Rivalen-Duelle, kleine Begleiter-Bots und der Zauberer Silver.',
      'Gebaut wird A1X mit KI als Arbeitspartner. Es läuft im Browser, auf dem Handy wie am Computer, und du brauchst dafür kein Konto.',
    ],
  },
  {
    // ENTWURF: Über mich (3 bis 4 Sätze, hier eigene Worte einsetzen)
    h: 'Über mich',
    p: [
      'Ich bin Indie-Entwickler aus der Schweiz und mache Spiele unter dem Namen ONESTRAND. „human feat. ai“ heisst für mich: Mensch und Maschine arbeiten an einem Strang. Mir ist wichtig, dass nichts Kaufbares stärker macht und du ohne Konto sofort loslegen kannst.',
    ],
  },
];

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const root = $('title'),
  main = $('tMain'),
  about = $('tAboutPage'),
  aboutBody = $('tAboutBody'),
  end = $('tEnd'),
  cv = $<HTMLCanvasElement>('tcv');
let hooks: TitleHooks;
/** Zeitpunkt, ab dem Knöpfe wieder auslösen (gegen versehentliches Durchtippen beim Seitenwechsel) */
let armed = 0;
/** zuletzt mit Tastatur oder Gamepad bedient: dann bekommt der erste Knopf einer neuen Seite den Fokus */
let keys = false;
addEventListener('pointerdown', () => (keys = false), true);

/** Liegt das Start-Zeichen noch über allem? Dann gehören Tasten ihm. */
const splashUp = (): boolean => {
  const s = document.getElementById('splash');
  return !!s && !s.classList.contains('out');
};

/** sichtbare Seite des Titels */
const page = (): HTMLElement | null => (root.hidden ? null : ([main, about, end].find((p) => !p.hidden) ?? null));

function go(p: HTMLElement): void {
  for (const q of [main, about, end]) q.hidden = q !== p;
  armed = performance.now() + 350;
  if (p === about) aboutBody.scrollTop = 0;
  if (keys) buttons(p)[0]?.focus();
}
const buttons = (p: HTMLElement): HTMLButtonElement[] => [...p.querySelectorAll<HTMLButtonElement>('button:not([disabled])')];

function renderAbout(): void {
  aboutBody.innerHTML =
    ABOUT.map((s) => `<section><h3>${t(s.h)}</h3>${s.p.map((x) => `<p>${t(x)}</p>`).join('')}</section>`).join('') +
    `<p class="thanks">${t('Danke fürs Spielen.')}</p><p class="sign"><b>ONESTRAND</b> · human feat. ai</p>
    <button class="tbig" data-back="1">${icon('back')}<em>${t('Zurück')}</em></button>`;
}

// ---------- Hintergrund: treibende Pixel ----------
const cx = cv.getContext('2d')!;
/** Grösse eines Hintergrund-Pixels in CSS-Pixeln */
const PX = 3;
type Mote = { x: number; y: number; v: number; s: number; p: number; c: string };
let motes: Mote[] = [];
let raf = 0,
  last = 0;
const COLS = ['#5fe8ff', '#5fe8ff', '#5fe8ff', '#eef6ff', '#6ab4ff'];
function mote(w: number, h: number, any: boolean): Mote {
  return { x: Math.random() * w, y: any ? Math.random() * h : h + Math.random() * 8, v: 1.5 + Math.random() * 4, s: Math.random(), p: Math.random() * 6.3, c: COLS[Math.floor(Math.random() * COLS.length)]! };
}
function fit(): void {
  const w = Math.ceil(innerWidth / PX),
    h = Math.ceil(innerHeight / PX);
  if (cv.width === w && cv.height === h) return;
  cv.width = w;
  cv.height = h;
  motes = Array.from({ length: Math.min(90, Math.round((w * h) / 260)) }, () => mote(w, h, true));
}
function frame(now: number): void {
  raf = requestAnimationFrame(frame);
  if (now - last < 32) return;
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  fit();
  const w = cv.width,
    h = cv.height;
  cx.clearRect(0, 0, w, h);
  for (const m of motes) {
    m.y -= m.v * dt;
    m.x += m.v * 0.3 * dt;
    if (m.y < -2 || m.x > w + 2) Object.assign(m, mote(w, h, false));
    cx.globalAlpha = (0.15 + 0.45 * m.s) * (0.55 + 0.45 * Math.sin(now / 700 + m.p));
    cx.fillStyle = m.c;
    cx.fillRect(m.x | 0, m.y | 0, m.s > 0.85 ? 2 : 1, 1);
  }
  cx.globalAlpha = 1;
  pad(now);
}

// ---------- Gamepad: Stick oder Steuerkreuz wählt, A löst aus, B geht zurück ----------
let padPrev: boolean[] | null = null,
  padDir = 0,
  padT = 0;
function pad(now: number): void {
  const g = [...(navigator.getGamepads?.() ?? [])].find((p) => p && p.connected);
  if (!g) return;
  const btn = (i: number) => !!g.buttons[i]?.pressed;
  const prev = padPrev;
  padPrev = g.buttons.map((b) => b.pressed);
  // erste Abfrage nach dem Zeigen: nur merken, damit ein noch gedrückter Knopf nichts auslöst
  if (!prev) return;
  const edge = (i: number) => btn(i) && !prev[i];
  const y = (g.axes[1] ?? 0) + (btn(13) ? 1 : 0) - (btn(12) ? 1 : 0);
  const d = y > 0.5 ? 1 : y < -0.5 ? -1 : 0;
  if (d && (d !== padDir || now - padT > 260)) {
    move(d);
    padT = now;
  }
  padDir = d;
  if (d || edge(0) || edge(1)) keys = true;
  if (edge(0)) press();
  if (edge(1)) back();
}

// ---------- Tastatur ----------
function move(d: number): void {
  const p = page();
  if (!p) return;
  if (p === about) {
    aboutBody.scrollBy({ top: d * 80 });
    return;
  }
  const b = buttons(p);
  if (!b.length) return;
  const i = b.indexOf(document.activeElement as HTMLButtonElement);
  b[i < 0 ? 0 : (i + d + b.length) % b.length]!.focus();
}
/** gewählten Knopf auslösen; ist keiner gewählt, der erste der Seite */
function press(): void {
  const p = page();
  if (!p || performance.now() < armed) return;
  const b = buttons(p);
  const f = b.find((x) => x === document.activeElement) ?? (p === about ? b[b.length - 1] : b[0]);
  f?.click();
}
function back(): void {
  if (page() === about) go(main);
}
addEventListener(
  'keydown',
  (e) => {
    if (!page() || splashUp()) return;
    const k = e.code;
    keys = true;
    if (k === 'ArrowDown' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowLeft') move(k === 'ArrowDown' || k === 'ArrowRight' ? 1 : -1);
    else if (k === 'Enter' || k === 'NumpadEnter' || k === 'Space') {
      if (!e.repeat) press();
    } else if (k === 'Escape' || k === 'Backspace') back();
    else return;
    // Titel-Tasten gehören nur dem Titel, nicht der Steuerung im Spiel
    e.preventDefault();
    e.stopImmediatePropagation();
  },
  true,
);

/** Einmal beim Start: Knöpfe verbinden, Über-Seite füllen */
export function initTitle(h: TitleHooks): void {
  hooks = h;
  $('tDemo').hidden = !DEMO;
  renderAbout();
  const tap = (id: string, fn: () => void) =>
    $(id).addEventListener('click', () => {
      if (performance.now() >= armed) fn();
    });
  tap('tGo', () => hooks.play());
  tap('tSet', () => hooks.settings());
  tap('tAbout', () => go(about));
  tap('tAboutBack', () => go(main));
  about.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('[data-back]') && performance.now() >= armed) go(main);
  });
  end.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b || performance.now() < armed) return;
    if (b.dataset.again) hooks.again();
    else if (b.dataset.home) go(main);
  });
  // Einblenden, sobald das Start-Zeichen weg ist
  const poll = setInterval(() => {
    if (splashUp()) return;
    clearInterval(poll);
    root.classList.add('in');
  }, 100);
}

export const titleUp = (): boolean => !root.hidden;

function open(p: HTMLElement): void {
  $('tGo').querySelector('em')!.textContent = t(DEMO ? 'Demo starten' : hasProgress() ? 'Weiter' : 'Neues Spiel');
  root.hidden = false;
  go(p);
  padPrev = null;
  if (!raf) {
    last = 0;
    raf = requestAnimationFrame(frame);
  }
}
/** Titel zeigen (Startseite) */
export function titleShow(): void {
  open(main);
}
/** Titel ausblenden, Hintergrund anhalten */
export function titleHide(): void {
  root.hidden = true;
  cancelAnimationFrame(raf);
  raf = 0;
  (document.activeElement as HTMLElement | null)?.blur?.();
}

/** Demo geschafft: kurze Bilanz, Dank, Nochmal oder zur Startseite */
export function demoEndShow(r: { rooms: number; kills: number; cr: string }): void {
  end.innerHTML = `<div class="tbox">
    <p class="tkick">${t('Raum {n} geschafft', { n: DEMO_ROOMS })}</p>
    <h2>${t('Demo geschafft')}</h2>
    <div class="tstats"><span>${t('Räume')}<b>${r.rooms}</b></span><span>${t('Zerstört')}<b>${r.kills}</b></span><span>Credits<b>+${r.cr}</b></span></div>
    <p>${t('Im vollen Spiel warten mehr Mechs, Welten und Bosse.')}</p>
    <p class="thanks">${t('Danke fürs Spielen.')}</p>
    <nav class="tnav"><button class="main" data-again="1">${icon('play')}<em>${t('Nochmal')}</em></button><button data-home="1">${icon('home')}<em>${t('Zur Startseite')}</em></button></nav>
  </div>`;
  open(end);
  armed = performance.now() + 900;
}
