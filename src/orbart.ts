// Zeichen der Zauberkugeln: eigene Vektor-Zeichnungen, je Kugel ein Sinnbild mit dunklem Umriss
// (Flamme, Felsbrocken in Lavakrone, Kreuz, Blitz, Eiswürfel, Säuretropfen, Lichtstern, Sanduhr).
// Dieselben Bilder im Ringmenü, in der Anzeige und im Spiel (dort als vorgerenderte Sprites).
import { ORBS, ORB_IDS, type OrbId } from './orbs';

const OUT = '#0b0d12';
const f = (n: number) => +n.toFixed(2);
/** vierzackiger Funke */
const spark = (x: number, y: number, s: number) => `M${x} ${f(y - s)}Q${x} ${y} ${f(x + s)} ${y}Q${x} ${y} ${x} ${f(y + s)}Q${x} ${y} ${f(x - s)} ${y}Q${x} ${y} ${x} ${f(y - s)}Z`;
/** Strahlenstern: lange Strahlen gerade, kurze schräg */
function rays(cx: number, cy: number, long: number, short: number, inner: number): string {
  let d = '';
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 8,
      r = i % 2 ? inner : i % 4 ? short : long;
    d += `${i ? 'L' : 'M'}${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r)}`;
  }
  return d + 'Z';
}
const grad = (id: string, stops: string[], x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, i) => `<stop offset="${f(i / (stops.length - 1))}" stop-color="${c}"/>`).join('')}</linearGradient>`;

/** shape: Umriss (wird dunkel umrandet und gefüllt), art: farbige Ebenen darüber */
interface Art {
  shape: string;
  art: string;
  defs?: string;
}

const FLAME = 'M16 3C17.3 7.3 21.8 9.5 23.6 14.2C25.4 19.1 23.2 24.8 18.3 26.5A8.2 8.2 0 0 1 7.8 20.1C7.2 16.7 8.7 13.8 10.4 11.8C10.6 13.8 11.4 15.1 12.6 15.8C12.2 10.7 13.5 6.4 16 3Z';
const TONGUE = 'M21.6 5.2C23.4 6.7 24.3 8.9 23.4 10.9C22.6 9.6 21.5 8.8 20.3 8.4C21.2 7.5 21.6 6.4 21.6 5.2Z';
const ROCK = 'M5 19.5L8.5 11L15.5 6.5L23.5 8.5L27.5 16.5L25 24.5L16 27.5L8.5 25.5Z';
/** Lavakrone hinter dem Felsbrocken, wie auf dem Farbblatt: macht Erde auch auf dunklem Boden lesbar */
const LAVA = 'M2.5 22L3.5 13L6.5 15.5L7 7.5L10.5 10.5L12.5 3L16 7.5L19.5 2.5L21.5 8.5L25 5L25 11.5L29 10L29.5 18L28 26L16 30L5 27.5Z';
const CROSS = 'M11.5 4.5H20.5V11.5H27.5V20.5H20.5V27.5H11.5V20.5H4.5V11.5H11.5Z';
const BOLT = 'M19.5 2.5L7.5 17.5H14.5L11 29.5L25 13H17.8L22.5 2.5Z';
const CUBE = 'M16 4.5L26.5 10V22.5L16 28L5.5 22.5V10Z';
const DROP = 'M16 3.5C19.5 9 24 13 24 18.7A8 8 0 0 1 8 18.7C8 13 12.5 9 16 3.5Z';
const GLASS = 'M10.5 6.6H21.5C21.5 11.6 17.2 13.4 17.2 16S21.5 20.4 21.5 25.4H10.5C10.5 20.4 14.8 18.6 14.8 16S10.5 11.6 10.5 6.6Z';
const STAR = rays(16, 16, 14.5, 9.5, 3.9);

const ART: Record<OrbId, Art> = {
  fire: {
    defs: grad('g', ['#ff3d17', '#ff6a1c', '#ff9a24']),
    shape: `<path d="${FLAME}"/><path d="${TONGUE}"/>`,
    art: `<path d="${FLAME}" fill="url(#g)"/><path d="${TONGUE}" fill="#ff5a1a"/>
      <path d="M16.4 11C17 13.7 20.3 15.3 21 18.6C21.8 22.1 19.4 25.4 16 25.6C12.6 25.8 10.2 22.8 10.9 19.5C11.2 17.8 12.3 16.6 13.2 15.9C13.3 17 13.7 17.8 14.4 18.2C14.3 15.5 14.9 13 16.4 11Z" fill="#ffb420"/>
      <path d="M16.2 18C16.8 19.5 18.6 20.4 18.6 22.4C18.6 23.9 17.4 24.9 16 24.9C14.6 24.9 13.5 23.8 13.6 22.4C13.7 20.8 15.4 19.9 16.2 18Z" fill="#fff2a6"/>`,
  },
  earth: {
    defs: grad('g', ['#ffb03a', '#f05a1e', '#b82a12']),
    shape: `<path d="${LAVA}"/><path d="${ROCK}"/>`,
    art: `<path d="${LAVA}" fill="url(#g)"/><path d="${ROCK}" fill="${OUT}" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M8.5 11L15.5 6.5L23.5 8.5L21 15.5L13.5 14.5Z" fill="#cf9d66"/>
      <path d="M23.5 8.5L27.5 16.5L25 24.5L21 15.5Z" fill="#5d3b22"/>
      <path d="M17 21L21 15.5L25 24.5L16 27.5L8.5 25.5Z" fill="#764c2d"/>
      <path d="M5 19.5L8.5 11L13.5 14.5L17 21L8.5 25.5Z" fill="#9b6a40"/>
      <path d="M13.5 14.5L21 15.5L17 21Z" fill="#b5824f"/>
      <path d="M8.5 11L15.5 6.5L23.5 8.5" fill="none" stroke="#efc994" stroke-width=".8" stroke-linejoin="round"/>
      <path d="M15.5 6.5L14.6 9.8L16.2 12M19.5 19.5L21.5 22.5" fill="none" stroke="#3a2414" stroke-width=".8" stroke-linecap="round"/>
      <circle cx="5.2" cy="24" r=".9" fill="#ffd27a"/><circle cx="26.6" cy="20.5" r=".8" fill="#ffd27a"/>`,
  },
  heal: {
    defs: grad('g', ['#ff6a70', '#e8283a', '#a8101e'], 1, 1),
    shape: `<path d="${CROSS}"/>`,
    art: `<path d="${CROSS}" fill="url(#g)"/>
      <path d="M12.8 5.8H19.2V12.8H26.2V19.2H19.2V26.2H12.8V19.2H5.8V12.8H12.8Z" fill="none" stroke="#ffb4ba" stroke-opacity=".55" stroke-width=".9" stroke-linejoin="round"/>
      <path d="${spark(27.5, 5, 3)}" fill="#ffd3da"/><path d="${spark(4.5, 27, 2.2)}" fill="#ffd3da"/><path d="${spark(27.3, 27.3, 1.6)}" fill="#ffd3da"/>`,
  },
  bolt: {
    defs: grad('g', ['#8cc8ff', '#3a8cff', '#1a5fd6']),
    shape: `<path d="${BOLT}"/>`,
    art: `<path d="${BOLT}" fill="url(#g)"/>
      <path d="M19.5 2.5L7.5 17.5H9.9L20.9 3.6Z" fill="#d8ecff"/>
      <path d="M14.5 17.5L11 29.5L12.7 27.4L15.9 18.4Z" fill="#b7dcff"/>
      <path d="M20.6 4.6L12 15.7H16.6L14.2 24.6" fill="none" stroke="#f0f8ff" stroke-width=".8" stroke-linejoin="round" stroke-opacity=".8"/>`,
  },
  ice: {
    shape: `<path d="${CUBE}"/>`,
    art: `<path d="M16 4.5L26.5 10L16 15.5L5.5 10Z" fill="#f6f9fd"/>
      <path d="M5.5 10L16 15.5V28L5.5 22.5Z" fill="#c4d0dd"/>
      <path d="M16 15.5L26.5 10V22.5L16 28Z" fill="#93a4b8"/>
      <path d="M5.5 10L16 15.5L26.5 10M16 15.5V28" fill="none" stroke="#ffffff" stroke-opacity=".75" stroke-width=".7" stroke-linejoin="round"/>
      <path d="M8 14.5L10.6 16.2L9.8 19M20.5 20L23 18.4" fill="none" stroke="#eef3f8" stroke-opacity=".8" stroke-width=".6" stroke-linecap="round"/>
      <path d="${spark(19.5, 8.2, 2.2)}" fill="#ffffff"/>`,
  },
  acid: {
    defs: grad('g', ['#b4ff6a', '#5fd034', '#228a16']),
    shape: `<ellipse cx="16" cy="28" rx="8.5" ry="1.8"/><path d="${DROP}"/><circle cx="25.5" cy="7.5" r="2.3"/><circle cx="6.5" cy="9" r="1.5"/>`,
    art: `<ellipse cx="16" cy="28" rx="8.5" ry="1.8" fill="#2f9a1c"/><path d="${DROP}" fill="url(#g)"/>
      <ellipse cx="12.4" cy="17.5" rx="1.5" ry="3.2" transform="rotate(-22 12.4 17.5)" fill="#ecffd2" fill-opacity=".85"/>
      <circle cx="18.6" cy="21.6" r="1.7" fill="#c8ff90" stroke="#2a8a18" stroke-width=".6"/>
      <circle cx="25.5" cy="7.5" r="2.3" fill="#8fe050"/><circle cx="6.5" cy="9" r="1.5" fill="#8fe050"/>
      <circle cx="24.8" cy="6.8" r=".7" fill="#f0ffe0"/><circle cx="6.1" cy="8.6" r=".5" fill="#f0ffe0"/>`,
  },
  light: {
    defs: `<radialGradient id="g"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f4f7fc"/><stop offset="1" stop-color="#c9d4e4"/></radialGradient>`,
    shape: `<path d="${STAR}"/>`,
    art: `<circle cx="16" cy="16" r="9" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="1"/>
      <path d="${STAR}" fill="url(#g)"/><circle cx="16" cy="16" r="3.4" fill="#ffffff"/>`,
  },
  time: {
    defs: grad('g', ['#f6b070', '#cf7a3c', '#9a5024']),
    shape: `<rect x="7" y="3" width="18" height="3.6" rx="1.2"/><rect x="7" y="25.4" width="18" height="3.6" rx="1.2"/><rect x="8.2" y="6" width="1.6" height="20"/><rect x="22.2" y="6" width="1.6" height="20"/><path d="${GLASS}"/>`,
    art: `<path d="${GLASS}" fill="#dfeaf6" fill-opacity=".28" stroke="#e4eef8" stroke-width=".7"/>
      <path d="M12 8.6H20C19.4 11.2 17 12.6 16 14.2C15 12.6 12.6 11.2 12 8.6Z" fill="#e2303a"/>
      <rect x="15.55" y="14" width=".9" height="8.5" fill="#e2303a"/>
      <path d="M11.2 25.4C12.4 22.8 14.1 21.6 16 21.2C17.9 21.6 19.6 22.8 20.8 25.4Z" fill="#e2303a"/>
      <path d="M14.2 23.2C15 22.5 15.6 22.2 16.2 22.1" fill="none" stroke="#ff8a8f" stroke-width=".6" stroke-linecap="round"/>
      <path d="M12.2 8.2Q11.8 11.2 13.9 13.6" fill="none" stroke="#ffffff" stroke-opacity=".7" stroke-width=".6" stroke-linecap="round"/>
      <rect x="8.2" y="6" width="1.6" height="20" fill="#b8662f"/><rect x="22.2" y="6" width="1.6" height="20" fill="#9a5226"/>
      <rect x="7" y="3" width="18" height="3.6" rx="1.2" fill="url(#g)"/><rect x="7" y="25.4" width="18" height="3.6" rx="1.2" fill="url(#g)"/>`,
  },
};

/** Schein in der Farbe der Kugel; Erde leuchtet wie ihre Lavakrone, sonst verschwindet sie auf braunem Boden */
const GLOW: Partial<Record<OrbId, readonly number[]>> = { earth: [255, 120, 50] };
const glow = (id: OrbId) => (GLOW[id] ?? ORBS[id].c).join(',');
/** "jede Kugel" (Reaktionen mit jeder Kugel): acht Punkte in den Kugelfarben im Kreis */
const ANY = ORB_IDS.map((id, k) => {
  const a = -Math.PI / 2 + (k * Math.PI) / 4;
  return `<circle cx="${f(16 + Math.cos(a) * 10.5)}" cy="${f(16 + Math.sin(a) * 10.5)}" r="3.6" fill="rgb(${ORBS[id].c.join(',')})" stroke="${OUT}" stroke-width="1.4"/>`;
}).join('');
const anyUrl = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 32 32">${ANY}</svg>`)}`;

/** Zeichen einer Kugel als SVG-Text (64 px gross, damit es überall eine feste Grösse hat) */
export function orbSvg(id: OrbId): string {
  const a = ART[id];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 32 32">${a.defs ? `<defs>${a.defs}</defs>` : ''}<g fill="${OUT}" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${a.shape}</g>${a.art.replace(/\n\s*/g, '')}</svg>`;
}
const urls: Partial<Record<OrbId, string>> = {};
export const orbUrl = (id: OrbId): string => (urls[id] ??= `data:image/svg+xml,${encodeURIComponent(orbSvg(id))}`);

/** CSS: jedes <i data-o="…"> zeigt das Zeichen seiner Kugel statt der glatten Kugel, mit Schein in ihrer Farbe.
 *  Ecken nicht abrunden: die Zeichen reichen bis in die Ecken (Funken, Lavakrone). */
export function orbCss(): string {
  const base = 'center/contain no-repeat!important;box-shadow:none!important;border-radius:0!important';
  return (
    ORB_IDS.map((id) => `i[data-o="${id}"]{background:url("${orbUrl(id)}") ${base};filter:drop-shadow(0 0 3px rgba(${glow(id)},.75))}`).join('') +
    `i[data-o="any"]{background:url("${anyUrl}") ${base}}`
  );
}

// ---------- Spiel: vorgerenderte Sprites mit Schein ----------
const imgs: Partial<Record<OrbId, HTMLImageElement>> = {};
const ready = new Set<OrbId>();
const sprites = new Map<string, HTMLCanvasElement>();
/** Zeichen in Pixelgrösse px (mit Rand für den Schein); null, solange das Bild noch lädt */
export function orbSprite(id: OrbId, px: number): HTMLCanvasElement | null {
  const s = Math.max(8, Math.round(px)),
    key = id + s;
  const hit = sprites.get(key);
  if (hit) return hit;
  if (!ready.has(id)) {
    if (!imgs[id]) {
      const im = (imgs[id] = new Image());
      im.onload = () => ready.add(id);
      im.src = orbUrl(id);
      im.decode().then(
        () => ready.add(id),
        () => {},
      );
    }
    return null;
  }
  if (sprites.size > 160) sprites.clear();
  const pad = Math.ceil(s * 0.3),
    c = document.createElement('canvas');
  c.width = c.height = s + pad * 2;
  const x = c.getContext('2d')!;
  x.shadowColor = `rgba(${glow(id)},0.8)`;
  x.shadowBlur = s * 0.28;
  x.drawImage(imgs[id]!, pad, pad, s, s);
  sprites.set(key, c);
  return c;
}
/** alle Zeichen vorladen (beim Start, damit im Spiel nichts nachlädt) */
export function orbPreload(): void {
  for (const id of ORB_IDS) orbSprite(id, 8);
}
/** Grössen, in denen das Spiel die Zeichen zeichnet (mal Massstab K): Kugel im Flug, Kreis im Opus, Markierung */
const SIZES = [2.7, 3, 3.3, 4.3];
let warmK = 0;
/** Sprites für Massstab K vorab bauen, damit der erste Opus-Moment nicht 16 Schein-Bilder auf einmal rechnet.
 *  Gibt false zurück, solange noch Bilder laden (dann später nochmal aufrufen). */
export function orbWarm(K: number): boolean {
  if (K === warmK) return true;
  if (ORB_IDS.some((id) => !ready.has(id))) {
    orbPreload();
    return false;
  }
  for (const id of ORB_IDS) for (const z of SIZES) orbSprite(id, z * K);
  warmK = K;
  return true;
}
