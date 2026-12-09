// Titel vor dem Hangar: A1X, Weiter oder Neues Spiel (Demo: Demo starten), Einstellungen, Über.
// Dazu die Über-Seite und in der Demo der Schluss nach Raum 10. Hintergrund: langsam treibende Pixel,
// höchstens 30 Bilder je Sekunde und nur, solange der Titel sichtbar ist.
// Bedienung: Tippen, Tastatur (Pfeile, Enter, Leertaste, Escape) und Gamepad (Stick oder Steuerkreuz, A, B),
// auch in den Einstellungen, die der Titel öffnet (titleSub). Knöpfe lösen erst kurz nach dem Start-Zeichen aus.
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
// Hier steht nur, was im Repo belegt ist (Name: docs/log.md, Technik: CLAUDE.md). Persönliches wie ein Abschnitt
// „Über mich“ oder ein Motto kommt erst dazu, wenn der Entwickler es selbst geschrieben hat.
// Je Abschnitt eine Überschrift und Absätze. Geänderte Texte auch in src/lang/en.ts anpassen (Schlüssel = deutscher Text).
const ABOUT: { h: string; p: string[] }[] = [
  {
    // ENTWURF: Bedeutung des Namens
    h: 'Der Name',
    p: ['A1X steht für Artificial 1ntelligence X. Die Eins an der Stelle des I ist kein Tippfehler, sondern Absicht.'],
  },
  {
    // ENTWURF: wie das Spiel entstand (die Demo nennt Silver nicht)
    h: 'Wie A1X entstand',
    p: [
      'Am Anfang stand die Technik: Figuren aus vielen übereinander gestapelten Pixel-Schichten, die sich drehen lassen wie kleine Modelle.',
      DEMO
        ? 'Daraus wuchs Raum für Raum ein Mech-Shooter ohne Ende: Mechs mit eigenen Waffen, Bosse und Wächter, Rivalen-Duelle und kleine Begleiter-Bots.'
        : 'Daraus wuchs Raum für Raum ein Mech-Shooter ohne Ende: Mechs mit eigenen Waffen, Bosse und Wächter, Rivalen-Duelle, kleine Begleiter-Bots und der Zauberer Silver.',
      'Gebaut wird A1X mit KI als Arbeitspartner. Es läuft im Browser, auf dem Handy wie am Computer, und du brauchst dafür kein Konto.',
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
/** Zeitpunkt, ab dem der Titel überhaupt auslöst: erst kurz nachdem das Start-Zeichen weg ist.
 *  Wer das Zeichen wegtippt, trifft sonst mit demselben Tipp (oder dem nächsten) den Knopf darunter. */
let live = Infinity;
const ready = (): boolean => performance.now() >= Math.max(armed, live);
/** zuletzt mit Tastatur oder Gamepad bedient: dann bekommt der erste Knopf einer neuen Seite den Fokus */
let keys = false;
addEventListener('pointerdown', () => (keys = false), true);

/** Liegt das Start-Zeichen noch über allem? Dann gehören Tasten ihm. */
const splashUp = (): boolean => {
  const s = document.getElementById('splash');
  return !!s && !s.classList.contains('out');
};

/** Seite ausserhalb des Titels, die der Titel mit Tasten und Gamepad bedient: die Einstellungen vom Titel aus.
 *  back führt zurück zum Titel (B, Escape, Rücktaste). */
let sub: { el: HTMLElement; back: () => void } | null = null;

/** sichtbare Seite des Titels, sonst die Seite der Einstellungen */
const page = (): HTMLElement | null => (root.hidden ? (sub?.el ?? null) : ([main, about, end].find((p) => !p.hidden) ?? null));

function go(p: HTMLElement): void {
  for (const q of [main, about, end]) q.hidden = q !== p;
  armed = performance.now() + 350;
  if (p === about) aboutBody.scrollTop = 0;
  if (keys) buttons(p)[0]?.focus();
}
/** Knöpfe, die man gerade sieht und drücken kann (im Hangar sind manche ausgeblendet) */
const buttons = (p: HTMLElement): HTMLButtonElement[] => [...p.querySelectorAll<HTMLButtonElement>('button:not([disabled])')].filter((b) => b.getClientRects().length > 0);
/** Wer nichts gewählt hat, löst den Zurück-Knopf aus: auf der Über-Seite und in den Einstellungen der letzte */
const fallback = (p: HTMLElement, b: HTMLButtonElement[]): HTMLButtonElement | undefined => (p === about || p === sub?.el ? b[b.length - 1] : b[0]);

function renderAbout(): void {
  aboutBody.innerHTML =
    ABOUT.map((s) => `<section><h3>${t(s.h)}</h3>${s.p.map((x) => `<p>${t(x)}</p>`).join('')}</section>`).join('') +
    `<p class="thanks">${t('Danke fürs Spielen.')}</p><p class="sign"><b>ONESTRAND</b> STUDIO</p>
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
  // Einstellungen vom Titel aus: nur das Gamepad lesen, der Hintergrund ist verdeckt
  if (root.hidden) {
    pad(now);
    return;
  }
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
  // solange das Start-Zeichen liegt, nichts wählen; danach zählt erst ein neuer Druck
  if (!g || splashUp()) {
    padPrev = null;
    return;
  }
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
/** gewählten Knopf auslösen; ist keiner gewählt, der erste der Seite (Über und Einstellungen: Zurück) */
function press(): void {
  const p = page();
  if (!p || !ready()) return;
  const b = buttons(p);
  const f = b.find((x) => x === document.activeElement) ?? fallback(p, b);
  if (!f) return;
  const i = b.indexOf(f);
  f.click();
  // Die Einstellungen zeichnen sich nach jedem Knopf neu: Fokus auf denselben Platz, damit es mit Tasten weitergeht
  if (keys && page() === p && !p.contains(document.activeElement)) buttons(p)[i]?.focus();
}
function back(): void {
  const p = page();
  if (!p || !ready()) return;
  if (p === about) go(main);
  else if (p === sub?.el) sub.back();
}
/** Eingabefelder behalten ihre Tasten (Geheimcode, Raumwahl) */
const typing = (e: Event): boolean => /^(INPUT|SELECT|TEXTAREA)$/.test((e.target as HTMLElement | null)?.tagName ?? '');
addEventListener(
  'keydown',
  (e) => {
    if (!page() || splashUp() || typing(e)) return;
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
      if (ready()) fn();
    });
  tap('tGo', () => hooks.play());
  tap('tSet', () => hooks.settings());
  tap('tAbout', () => go(about));
  tap('tAboutBack', () => go(main));
  about.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('[data-back]') && ready()) go(main);
  });
  end.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b || !ready()) return;
    if (b.dataset.again) hooks.again();
    else if (b.dataset.home) go(main);
  });
  // Einblenden, sobald das Start-Zeichen weg ist; Knöpfe lösen erst kurz danach aus
  const poll = setInterval(() => {
    if (splashUp()) return;
    clearInterval(poll);
    live = performance.now() + 500;
    root.classList.add('in');
  }, 100);
}

export const titleUp = (): boolean => !root.hidden;

/** Hintergrund und Gamepad-Abfrage laufen lassen; die erste Abfrage merkt nur, was schon gedrückt ist */
function run(): void {
  padPrev = null;
  if (!raf) {
    last = 0;
    raf = requestAnimationFrame(frame);
  }
}
function open(p: HTMLElement): void {
  $('tGo').querySelector('em')!.textContent = t(DEMO ? 'Demo starten' : hasProgress() ? 'Weiter' : 'Neues Spiel');
  sub = null;
  root.hidden = false;
  go(p);
  run();
}
/** Titel zeigen (Startseite) */
export function titleShow(): void {
  open(main);
}
/** Titel ausblenden, Hintergrund anhalten */
export function titleHide(): void {
  sub = null;
  root.hidden = true;
  cancelAnimationFrame(raf);
  raf = 0;
  (document.activeElement as HTMLElement | null)?.blur?.();
}
/** Einstellungen vom Titel aus (nach titleHide): Pfeile, Steuerkreuz und Stick wählen, Enter oder A löst aus,
 *  B, Escape und Rücktaste führen über back zurück zum Titel. Mit Tasten geöffnet, liegt der Fokus auf Zurück. */
export function titleSub(el: HTMLElement, back: () => void): void {
  sub = { el, back };
  armed = performance.now() + 350;
  if (keys) {
    const b = buttons(el);
    fallback(el, b)?.focus({ preventScroll: true });
  }
  run();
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
