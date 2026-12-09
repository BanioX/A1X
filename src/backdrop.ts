// Weltraum-Hintergrund: Sterne in drei Schichten, Nebel in der Farbwelt des Ziels, davor das Reiseziel selbst.
// Daten rein, Pixel raus. Gerechnet wird einmal je Ziel, Etappenschritt und Puffergrösse; je Bild wird nur kopiert.
// Dazu der Staub nah an der Flugebene (Striche im Flug) und das Wurmloch am Ausgang des Sektors.
// Alle Körper sind selbst gezeichnet, aus Art, Farbe und einer kleinen Tabelle je Körper (LOOK).
import type { Body } from './cosmos';
import { hsh, type RGB } from './models';
import type { Theme } from './themes';

/** Schritt in der Etappe: 0 bis 4 (Sektor 1 bis Wächter), HANGAR_STEP = Raststätte */
export const HANGAR_STEP = 5;
/** Radius des Zielkörpers je Schritt, Anteil der Bildbreite */
const GROW = [0.065, 0.1, 0.15, 0.225, 0.35, 0.3];
/** Mitte des Zielkörpers: links der Mitte (rechts oben liegt die Minimap), je Schritt etwas höher */
const AT = { x: 0.42, y0: 0.275, y1: 0.2 };
/** Sonne: von links oben vorn (x rechts, y oben, z zum Betrachter) */
const SUN: V3 = norm([-0.52, 0.5, 0.69]);
/** Farbstufen des fertigen Bilds: grob wie die Figuren, mit Raster gegen Streifen */
const STEP = 5;

type V3 = [number, number, number];
const TAU = Math.PI * 2;
const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);
const sstep = (v: number, a: number, b: number): number => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
function norm(v: V3): V3 {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}
const seedOf = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 8) & 0xfff;
};
/** Zufall mit festem Startwert: jeder Körper sieht immer gleich aus */
function rng(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Rauschen ----------
const fade = (t: number): number => t * t * (3 - 2 * t);
function n2(x: number, y: number, s: number): number {
  const xi = Math.floor(x),
    yi = Math.floor(y),
    u = fade(x - xi),
    v = fade(y - yi);
  const a = hsh(xi, yi, s),
    b = hsh(xi + 1, yi, s),
    c = hsh(xi, yi + 1, s),
    d = hsh(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a + (a - b + d - c) * u) * v;
}
function n3(x: number, y: number, z: number, s: number): number {
  const xi = Math.floor(x),
    yi = Math.floor(y),
    zi = Math.floor(z),
    u = fade(x - xi),
    v = fade(y - yi),
    w = fade(z - zi),
    z0 = (zi * 7919 + s) | 0,
    z1 = z0 + 7919;
  const a = hsh(xi, yi, z0),
    b = hsh(xi + 1, yi, z0),
    c = hsh(xi, yi + 1, z0),
    d = hsh(xi + 1, yi + 1, z0),
    e = hsh(xi, yi, z1),
    f = hsh(xi + 1, yi, z1),
    g = hsh(xi, yi + 1, z1),
    h = hsh(xi + 1, yi + 1, z1);
  const p = a + (b - a) * u + (c - a + (a - b + d - c) * u) * v,
    q = e + (f - e) * u + (g - e + (e - f + h - g) * u) * v;
  return p + (q - p) * w;
}
function fbm2(x: number, y: number, s: number, oct: number): number {
  let v = 0,
    a = 0.5,
    tot = 0;
  for (let o = 0; o < oct; o++) {
    v += a * n2(x, y, s + o * 17);
    tot += a;
    a *= 0.5;
    x *= 2.03;
    y *= 2.03;
  }
  return v / tot;
}
function fbm3(x: number, y: number, z: number, s: number, oct: number): number {
  let v = 0,
    a = 0.5,
    tot = 0;
  for (let o = 0; o < oct; o++) {
    v += a * n3(x, y, z, s + o * 17);
    tot += a;
    a *= 0.5;
    x *= 2.03;
    y *= 2.03;
    z *= 2.03;
  }
  return v / tot;
}

// ---------- Aussehen je Körper ----------
interface Look {
  /** Radius relativ zur Regel der Art */
  size?: number;
  /** Abplattung: Höhe durch Breite */
  squash?: number;
  /** Achse in Grad: Rollen (im Bild) und Nicken (über 0 zeigt der Nordpol zum Betrachter) */
  axis?: [number, number];
  /** Helligkeitsflecken 0..1 */
  rough?: number;
  /** Krater: Anzahl, grösster Radius (Anteil am Körperradius) */
  craters?: [number, number];
  /** ein Riesenkrater: Lage x, y im Bild (−1..1), Radius */
  basin?: [number, number, number];
  /** Regionen in zweiter Farbe: Farbe, Anteil 0..1, Körnung */
  dark?: [string, number, number];
  lite?: [string, number, number];
  /** Polkappen: Farbe, Nord, Süd (Anteil der Achse) */
  caps?: [string, number, number];
  /** Risse und Furchen: Farbe, Anzahl */
  lines?: [string, number];
  /** Flecken: Farbe, Anzahl, Radius */
  spots?: [string, number, number];
  /** ein Mal an fester Stelle: Farbe, Ost, Nord (−1..1), Radius, Streckung entlang der Breite */
  mark?: [string, number, number, number, number];
  /** Wolkenbänder von Nord nach Süd */
  bands?: string[];
  /** Meer, Küste, Grün, Sand: Welt mit Ozeanen und Land */
  terra?: [string, string, string, string];
  /** Wolken: Deckkraft */
  clouds?: number;
  /** Lufthülle: Farbe, Dicke in Radien */
  haze?: [string, number];
  /** Ring: innen, aussen (in Radien), Farbe, Deckkraft */
  ring?: [number, number, string, number];
  /** unförmig 0..1 */
  lumpy?: number;
  /** zweiter Körper daneben: Grösse relativ zum ersten */
  lobe?: number;
  /** zweifarbig: Farbe der anderen Halbkugel */
  half?: string;
  /** Lichter auf der Nachtseite */
  lights?: boolean;
  /** Sterne: Begleiter (Farbe, Grösse relativ, Abstand in Radien) */
  mate?: [string, number, number];
  /** Sterne: brodelnde Oberfläche 0..1 */
  boil?: number;
  /** Sterne: Staubscheibe */
  disc?: boolean;
  /** Planetensysteme: Anzahl der Planeten, Nummer des Reiseziels (0 = keins) */
  planets?: [number, number];
  /** Sternhaufen: helle Sterne als x, y (−1..1) und Helligkeit */
  stars?: [number, number, number][];
  /** Nebel: Fasern statt Wolken, zweite Farbe */
  fibre?: boolean;
  c2?: string;
}

/** Regel je Art, wenn LOOK nichts sagt */
const KIND: Partial<Record<Body['kind'], Look>> = {
  mond: { size: 0.8, craters: [14, 0.12], rough: 0.4 },
  zwerg: { size: 0.8, craters: [9, 0.1], rough: 0.35 },
  asteroid: { size: 0.68, lumpy: 0.3, squash: 0.85, craters: [10, 0.14], rough: 0.5 },
  planet: { craters: [20, 0.12], rough: 0.5 },
};

const LOOK: Record<string, Look> = {
  erde: { axis: [-16, 12], terra: ['#12397c', '#2f74c4', '#3f7a3c', '#b39a5c'], caps: ['#f2f6fc', 0.09, 0.12], clouds: 0.8, haze: ['#6fb4ff', 0.07], lights: true },
  mond: { size: 0.9, craters: [26, 0.16], dark: ['#666a74', 0.42, 1.5], rough: 0.45 },
  mars: { axis: [20, 10], dark: ['#6b3423', 0.42, 1.6], caps: ['#f6efe6', 0.1, 0.07], haze: ['#f0b090', 0.04], craters: [6, 0.09], rough: 0.4 },
  venus: { axis: [8, 0], bands: ['#d6b068', '#f0d898', '#e2c078', '#f4e0a8', '#dcb870', '#efd490', '#d2aa60'], haze: ['#ffe8b0', 0.08] },
  merkur: { size: 0.85, craters: [34, 0.13], dark: ['#7a7168', 0.3, 2.2], rough: 0.6 },
  phobos: { size: 0.7, lumpy: 0.5, squash: 0.8, craters: [12, 0.12], basin: [-0.42, -0.1, 0.36], lines: ['#6d6159', 7], rough: 0.5 },
  deimos: { size: 0.6, lumpy: 0.38, squash: 0.8, craters: [7, 0.1], rough: 0.3 },
  ceres: { size: 0.85, craters: [22, 0.13], rough: 0.5, mark: ['#f6f6ee', 0.25, 0.2, 0.09, 1] },
  vesta: { lumpy: 0.26, squash: 0.86, craters: [16, 0.14], basin: [0.1, 0.6, 0.48], lines: ['#8f887c', 5], rough: 0.5 },
  jupiter: {
    size: 1.2,
    squash: 0.94,
    axis: [6, 3],
    bands: ['#8a6a50', '#c9a070', '#e8d4b0', '#b07848', '#efe0c0', '#d8b080', '#a86c40', '#ead8b4', '#c08a58', '#e4cca0', '#b89068', '#8e7458'],
    mark: ['#c2502e', 0.28, -0.36, 0.17, 1.9],
  },
  io: { size: 0.85, craters: [0, 0], dark: ['#d47f24', 0.42, 2], lite: ['#f8f2cc', 0.24, 3], spots: ['#33241a', 10, 0.07], rough: 0.3 },
  europa: { size: 0.82, craters: [3, 0.07], lines: ['#9c6044', 16], lite: ['#f6f1e6', 0.38, 2], rough: 0.25 },
  ganymed: { size: 0.95, dark: ['#6a5e50', 0.5, 1.8], lines: ['#dcd0bc', 8], craters: [10, 0.1], spots: ['#f0e9dc', 3, 0.06] },
  kallisto: { size: 0.92, craters: [20, 0.1], spots: ['#d8cdb8', 26, 0.035], rough: 0.5 },
  saturn: {
    size: 0.78,
    squash: 0.9,
    axis: [-13, 23],
    bands: ['#b8a070', '#d8c48c', '#e8d8a4', '#d4bc84', '#ecdcaa', '#dcc892', '#c8b07c', '#e2d09a', '#bea876'],
    ring: [1.24, 2.3, '#d9c9a2', 0.92],
  },
  titan: { size: 0.9, bands: ['#c07c28', '#dc9438', '#e8a850', '#e09a3e', '#c98630'], haze: ['#9a86e0', 0.11] },
  enceladus: { size: 0.72, lines: ['#86bfe6', 6], craters: [5, 0.09], rough: 0.2, haze: ['#cfe8ff', 0.05] },
  mimas: { size: 0.68, craters: [18, 0.11], basin: [-0.3, -0.05, 0.33], rough: 0.4 },
  iapetus: { size: 0.8, half: '#33291f', craters: [14, 0.13], rough: 0.4 },
  uranus: { size: 1.05, axis: [-74, 17], bands: ['#a8e4e6', '#9fe0e4', '#b6ecee', '#9fe0e4', '#92d6dc'], ring: [1.92, 2.04, '#c8dce0', 0.3], haze: ['#c8f4f4', 0.05] },
  miranda: { size: 0.66, lumpy: 0.1, lines: ['#74787c', 10], dark: ['#8a8e92', 0.4, 2.4], craters: [8, 0.1] },
  neptun: { size: 1.02, axis: [24, 8], bands: ['#3450c0', '#4666e0', '#5878ea', '#4060d8', '#4c6ee4', '#3854c8'], mark: ['#1c2c84', -0.2, -0.3, 0.14, 1.7], clouds: 0.22, haze: ['#88a8ff', 0.05] },
  triton: { craters: [4, 0.07], caps: ['#f2dcd4', 0, 0.5], dark: ['#978688', 0.36, 3], spots: ['#463838', 8, 0.035], rough: 0.3 },
  pluto: { dark: ['#5c3a2c', 0.34, 1.4], mark: ['#f4e8d6', 0.12, -0.12, 0.44, 1], caps: ['#e8dccc', 0.13, 0], craters: [6, 0.08], rough: 0.3 },
  charon: { size: 0.7, caps: ['#6c3e36', 0.2, 0], craters: [12, 0.1], lines: ['#7c7876', 3], rough: 0.4 },
  arrokoth: { size: 0.6, lobe: 0.74, lumpy: 0.12, squash: 0.84, craters: [3, 0.2], rough: 0.3 },
  haumea: { squash: 0.56, axis: [14, 14], ring: [1.8, 1.96, '#b8c0c8', 0.45], mark: ['#b06a52', -0.3, 0.1, 0.22, 1], rough: 0.2 },
  makemake: { size: 0.78, dark: ['#8a5a44', 0.4, 2], craters: [6, 0.09], rough: 0.4 },
  sedna: { size: 0.72, dark: ['#8a3424', 0.4, 2], craters: [4, 0.08], rough: 0.35 },
  alphacen: { mate: ['#ffb870', 0.78, 3.1] },
  sirius: { size: 1.1, mate: ['#eef4ff', 0.14, 3.4] },
  barnard: { size: 0.6, boil: 0.4 },
  epseri: { size: 0.85, disc: true },
  tauceti: { size: 0.9, disc: true },
  wega: { size: 1.15, squash: 0.9, disc: true },
  beteigeuze: { size: 1.9, boil: 0.9 },
  proxima: { size: 0.75, boil: 0.4, planets: [2, 1] },
  trappist1: { size: 0.7, planets: [7, 0] },
  kepler186f: { size: 0.8, planets: [5, 5] },
  peg51: { planets: [1, 1] },
  kepler452b: { planets: [1, 1] },
  // ungefähre Lage der neun hellsten Sterne
  plejaden: {
    stars: [
      [0, 0, 1],
      [-0.62, 0.1, 0.8],
      [-0.6, -0.14, 0.55],
      [0.2, 0.42, 0.7],
      [0.62, 0.22, 0.75],
      [0.5, -0.3, 0.72],
      [0.72, -0.44, 0.6],
      [0.84, -0.04, 0.42],
      [0.4, -0.52, 0.4],
    ],
  },
  orion: { c2: '#5a58d8' },
  krebs: { fibre: true, squash: 0.74, c2: '#ff8a50' },
};

// ---------- Malfläche ----------
class Pad {
  /** Farbe als Fliesskomma, drei Werte je Pixel */
  readonly f: Float32Array;
  /** Deckung 0..1: so stark verdeckt das Ziel die Sterne */
  readonly o: Float32Array;
  constructor(
    readonly w: number,
    readonly h: number,
  ) {
    this.f = new Float32Array(w * h * 3);
    this.o = new Float32Array(w * h);
  }
  /** deckend mischen */
  mix(x: number, y: number, r: number, g: number, b: number, a: number): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || a <= 0) return;
    const n = y * this.w + x,
      q = n * 3,
      f = this.f;
    f[q] += (r - f[q]) * a;
    f[q + 1] += (g - f[q + 1]) * a;
    f[q + 2] += (b - f[q + 2]) * a;
    if (a > this.o[n]) this.o[n] = a;
  }
  /** Licht dazu; cover verdeckt Sterne dahinter */
  add(x: number, y: number, r: number, g: number, b: number, cover = 0): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const n = y * this.w + x,
      q = n * 3,
      f = this.f;
    f[q] += r;
    f[q + 1] += g;
    f[q + 2] += b;
    if (cover > this.o[n]) this.o[n] = cover > 1 ? 1 : cover;
  }
}

// ---------- Kugeln: Planeten, Monde, Kleinkörper ----------
/** Oberfläche: Körperkoordinaten (y = Nord) rein, Farbe und Nachtlicht raus */
type Tex = (x: number, y: number, z: number, o: Float32Array) => void;
interface Crater {
  x: number;
  y: number;
  z: number;
  r: number;
  d: number;
}
interface Ring {
  r0: number;
  r1: number;
  c: RGB;
  a: number;
}
interface Ball {
  squash?: number;
  axis?: [number, number];
  light?: V3;
  amb?: number;
  /** Randverdunklung 0..1 (Wolkendecken) */
  limb?: number;
  haze?: [RGB, number];
  craters?: Crater[];
  lumpy?: number;
  ring?: Ring;
  seed?: number;
  gain?: number;
}

/** Achsen des Körpers im Bild (y oben): Ost, Nord, vorn */
function basis(axis: [number, number] | undefined): [V3, V3, V3] {
  const roll = ((axis?.[0] ?? 0) * Math.PI) / 180,
    nod = ((axis?.[1] ?? 0) * Math.PI) / 180;
  const p: V3 = [Math.sin(roll) * Math.cos(nod), Math.cos(roll) * Math.cos(nod), Math.sin(nod)];
  const e = norm([p[1], -p[0], 0]);
  const f: V3 = [e[1] * p[2] - e[2] * p[1], e[2] * p[0] - e[0] * p[2], e[0] * p[1] - e[1] * p[0]];
  return [e, p, f];
}

/** Dichte eines Rings bei Radius q (in Körperradien): breite Bänder mit Teilungen */
function ringDen(R: Ring, q: number): number {
  if (q <= R.r0 || q >= R.r1) return 0;
  const t = (q - R.r0) / (R.r1 - R.r0);
  if (R.r1 - R.r0 < 0.3) return R.a * sstep(t, 0, 0.3) * sstep(1 - t, 0, 0.3);
  // innen dünn, Mitte dicht, eine breite und eine schmale Teilung, aussen mittel
  let d = t < 0.27 ? 0.28 + t * 0.6 : t < 0.66 ? 1 : t < 0.74 ? 0.07 : t < 0.93 ? 0.62 : t < 0.95 ? 0.15 : 0.5;
  d *= 0.88 + 0.24 * hsh(Math.floor(t * 46), 3, 9);
  return R.a * d * sstep(t, 0, 0.04) * sstep(1 - t, 0, 0.04);
}

function ball(P: Pad, cx: number, cy: number, R: number, tex: Tex, o: Ball = {}): void {
  const sq = o.squash ?? 1,
    L = o.light ?? SUN,
    amb = o.amb ?? 0.035,
    gain = o.gain ?? 0.86,
    [E, N, F] = basis(o.axis),
    hz = o.haze,
    hw = hz ? hz[1] : 0,
    seed = o.seed ?? 1,
    lumpy = o.lumpy ?? 0,
    ext = 1 + hw + lumpy * 0.7;
  // unförmig: Radius je Richtung aus einer kleinen Tabelle
  const LN = 256;
  let lump: Float32Array | null = null;
  if (lumpy) {
    lump = new Float32Array(LN);
    for (let i = 0; i < LN; i++) {
      const a = (i / LN) * TAU;
      lump[i] = 1 + (fbm2(Math.cos(a) * 1.4 + 5, Math.sin(a) * 1.4 + 5, seed + 41, 3) - 0.5) * lumpy * 1.3;
    }
  }
  const x0 = Math.max(0, Math.floor(cx - R * ext)),
    x1 = Math.min(P.w - 1, Math.ceil(cx + R * ext)),
    y0 = Math.max(0, Math.floor(cy - R * ext)),
    y1 = Math.min(P.h - 1, Math.ceil(cy + R * ext));
  const out = new Float32Array(4),
    cr = o.craters,
    rg = o.ring,
    lp = L[0] * N[0] + L[1] * N[1] + L[2] * N[2];
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      let u = (x + 0.5 - cx) / R,
        v = (y + 0.5 - cy) / (R * sq),
        kr = 1;
      if (lump) {
        kr = lump[Math.floor((Math.atan2(v, u) / TAU + 1) * LN) & (LN - 1)]!;
        u /= kr;
        v /= kr;
      }
      const d2 = u * u + v * v;
      if (d2 >= 1) {
        // Lufthülle: schmaler Schein über dem Rand, nur auf der Tagseite
        if (hz && d2 < (1 + hw) * (1 + hw)) {
          const d = Math.sqrt(d2),
            a = 1 - (d - 1) / hw,
            lit = sstep((u * L[0] - v * L[1]) / d, -0.55, 0.35),
            k = a * a * 0.6 * lit;
          P.add(x, y, hz[0][0] * k, hz[0][1] * k, hz[0][2] * k, a * a * 0.35);
        }
        continue;
      }
      const z = Math.sqrt(1 - d2),
        cov = Math.min(1, (1 - Math.sqrt(d2)) * R * kr + 0.5);
      // Blick (y oben) in Körperkoordinaten
      const bx = u * E[0] - v * E[1] + z * E[2],
        by = u * N[0] - v * N[1] + z * N[2],
        bz = u * F[0] - v * F[1] + z * F[2];
      out[3] = 0;
      tex(bx, by, bz, out);
      let lam = u * L[0] - v * L[1] + z * L[2],
        alb = 1;
      if (lumpy) lam += (fbm3(bx * 2.4, by * 2.4, bz * 2.4, seed + 77, 3) - 0.5) * lumpy * 1.5;
      if (cr)
        for (let i = 0; i < cr.length; i++) {
          const c = cr[i]!,
            dx = u - c.x,
            dy = v - c.y,
            dz = z - c.z,
            q = (dx * dx + dy * dy + dz * dz) / (c.r * c.r);
          if (q >= 1.3) continue;
          // die Wand, die zur Sonne schaut, ist hell; die andere liegt im Schatten
          const s = (dx * L[0] - dy * L[1]) / c.r;
          if (q < 0.74) {
            alb *= 1 - 0.3 * c.d;
            lam -= s * 0.7 * c.d;
          } else {
            alb *= 1 + 0.14 * c.d;
            lam += s * 0.35 * c.d;
          }
        }
      let lit = lam <= 0 ? 0 : Math.pow(Math.min(1, lam * 1.3), 0.78);
      // Schatten des Rings auf dem Körper
      if (rg && lit > 0 && Math.abs(lp) > 0.02) {
        const nx = u,
          ny = -v,
          t = -(nx * N[0] + ny * N[1] + z * N[2]) / lp;
        if (t > 0) lit *= 1 - 0.62 * ringDen(rg, Math.hypot(nx + t * L[0], ny + t * L[1], z + t * L[2]));
      }
      let sh = (amb + (1 - amb) * lit) * alb * gain;
      if (o.limb) sh *= 1 - o.limb + o.limb * Math.sqrt(z);
      let r = out[0]! * sh,
        g = out[1]! * sh,
        b = out[2]! * sh;
      if (hz) {
        const k = (1 - z) * (1 - z) * (1 - z) * lit * 0.55;
        r += hz[0][0] * k;
        g += hz[0][1] * k;
        b += hz[0][2] * k;
      }
      // Nachtseite: einzelne warme Lichter
      if (out[3]! > 0 && lit < 0.06) {
        const k = out[3]! * (1 - lit / 0.06);
        r += 255 * k;
        g += 190 * k;
        b += 100 * k;
      }
      P.mix(x, y, r, g, b, cov);
    }
}

/** Ring um einen Körper: hintere Hälfte verschwindet hinter ihm, der Körper wirft seinen Schatten darauf */
function ringOf(P: Pad, cx: number, cy: number, R: number, rg: Ring, o: Ball): void {
  const [E, , F] = basis(o.axis),
    sq = o.squash ?? 1,
    L = o.light ?? SUN,
    fl = Math.hypot(F[0], F[1]) || 1e-3,
    qx = F[0] / fl,
    qy = F[1] / fl,
    ext = rg.r1 * R + 1;
  const x0 = Math.max(0, Math.floor(cx - ext)),
    x1 = Math.min(P.w - 1, Math.ceil(cx + ext)),
    y0 = Math.max(0, Math.floor(cy - ext)),
    y1 = Math.min(P.h - 1, Math.ceil(cy + ext));
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const sx = (x + 0.5 - cx) / R,
        sy = -(y + 0.5 - cy) / R,
        s = sx * E[0] + sy * E[1],
        t = (sx * qx + sy * qy) / fl,
        q = Math.hypot(s, t);
      if (q <= rg.r0 || q >= rg.r1) continue;
      const pz = t * F[2];
      // hinter dem Körper
      if (pz < 0 && sx * sx + (sy * sy) / (sq * sq) < 1) continue;
      const a = ringDen(rg, q);
      if (a <= 0.01) continue;
      // Schatten des Körpers: der Punkt liegt von der Sonne aus hinter der Kugel
      const X = s * E[0] + t * F[0],
        Y = s * E[1] + t * F[1],
        pl = X * L[0] + Y * L[1] + pz * L[2],
        off = X * X + Y * Y + pz * pz - pl * pl;
      const k = (pl < 0 && off < 1 ? 0.1 : 0.84) * (0.86 + 0.14 * a);
      P.mix(x, y, rg.c[0] * k, rg.c[1] * k, rg.c[2] * k, Math.min(1, a));
    }
}

/** Oberfläche aus der Tabelle bauen */
function texOf(c: RGB, L: Look, seed: number): Tex {
  const rnd = rng(seed * 7 + 3);
  const unit = (front: boolean): V3 => {
    for (;;) {
      const v: V3 = [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1],
        l = Math.hypot(v[0], v[1], v[2]);
      if (l > 0.2 && l <= 1 && (!front || v[2] > -0.1 * l)) return [v[0] / l, v[1] / l, v[2] / l];
    }
  };
  const bands = L.bands?.map(hex),
    terra = L.terra?.map(hex),
    dark = L.dark && { c: hex(L.dark[0]), th: 0.5 + (0.5 - L.dark[1]) * 0.42, f: L.dark[2] },
    lite = L.lite && { c: hex(L.lite[0]), th: 0.5 + (0.5 - L.lite[1]) * 0.42, f: L.lite[2] },
    half = L.half && hex(L.half),
    caps = L.caps && { c: hex(L.caps[0]), n: 1 - 2 * L.caps[1], s: 1 - 2 * L.caps[2] },
    lines = L.lines && { c: hex(L.lines[0]), l: Array.from({ length: L.lines[1] }, () => ({ n: unit(false), m: unit(true), len: 0.25 + rnd() * 0.6, w: 0.018 + rnd() * 0.022 })) },
    spots = L.spots && { c: hex(L.spots[0]), l: Array.from({ length: L.spots[1] }, () => ({ p: unit(true), r: L.spots![2] * (0.6 + rnd() * 0.8) })) },
    mark = L.mark && { c: hex(L.mark[0]), x: L.mark[1], y: L.mark[2], r: L.mark[3], st: L.mark[4] },
    rough = L.rough ?? 0,
    clouds = L.clouds ?? 0;
  return (x, y, z, o) => {
    let r = c[0],
      g = c[1],
      b = c[2];
    if (bands) {
      // Breite mit Wirbeln verbogen, Schlieren entlang der Bänder
      const lat = y + (fbm3(x * 2.2, y * 6, z * 2.2, seed, 3) - 0.5) * 0.1,
        q = clamp((0.5 - lat * 0.5) * (bands.length - 1), 0, bands.length - 1.001),
        i = Math.floor(q),
        f = fade(fade(q - i)),
        A = bands[i]!,
        B = bands[i + 1]!,
        st = 0.9 + 0.2 * n3(x * 3, y * 30, z * 3, seed + 3);
      r = (A[0] + (B[0] - A[0]) * f) * st;
      g = (A[1] + (B[1] - A[1]) * f) * st;
      b = (A[2] + (B[2] - A[2]) * f) * st;
    }
    if (terra) {
      // Land, wo das Rauschen hoch liegt; Küste hell, innen Grün, um die Wendekreise Sand
      const h = fbm3(x * 1.7 + 3.1, y * 1.7 + 7.7, z * 1.7 + 1.3, seed + 5, 5),
        land = sstep(h, 0.5, 0.53);
      const sea = sstep(h, 0.36, 0.5),
        S = terra[0]!,
        K = terra[1]!,
        G = terra[2]!,
        D = terra[3]!,
        dry = sstep(n3(x * 3 + 9, y * 3, z * 3, seed + 6) - Math.abs(Math.abs(y) - 0.32) * 1.6, 0.18, 0.42);
      r = S[0] + (K[0] - S[0]) * sea;
      g = S[1] + (K[1] - S[1]) * sea;
      b = S[2] + (K[2] - S[2]) * sea;
      const lr = G[0] + (D[0] - G[0]) * dry,
        lg = G[1] + (D[1] - G[1]) * dry,
        lb = G[2] + (D[2] - G[2]) * dry,
        rk = 0.82 + 0.5 * (h - 0.5);
      r += (lr * rk - r) * land;
      g += (lg * rk - g) * land;
      b += (lb * rk - b) * land;
      if (L.lights && land > 0.5 && hsh(Math.floor(x * 46), Math.floor(y * 46), Math.floor(z * 46) + seed) > 0.93) o[3] = 0.75;
    }
    if (rough) {
      const k = 1 + (fbm3(x * 3.1, y * 3.1, z * 3.1, seed + 11, 3) - 0.5) * rough * 0.8;
      r *= k;
      g *= k;
      b *= k;
    }
    if (dark) {
      const m = sstep(fbm3(x * dark.f + 9.1, y * dark.f + 3.3, z * dark.f + 1.7, seed + 21, 4), dark.th - 0.05, dark.th + 0.05) * 0.9;
      r += (dark.c[0] - r) * m;
      g += (dark.c[1] - g) * m;
      b += (dark.c[2] - b) * m;
    }
    if (lite) {
      const m = sstep(fbm3(x * lite.f + 2.3, y * lite.f + 8.1, z * lite.f + 5.9, seed + 31, 4), lite.th - 0.05, lite.th + 0.05) * 0.9;
      r += (lite.c[0] - r) * m;
      g += (lite.c[1] - g) * m;
      b += (lite.c[2] - b) * m;
    }
    if (half) {
      const m = sstep(x * 0.9 + z * 0.25 + (n3(x * 3, y * 3, z * 3, seed + 37) - 0.5) * 0.3, -0.1, 0.1);
      r += (half[0] - r) * m;
      g += (half[1] - g) * m;
      b += (half[2] - b) * m;
    }
    if (lines)
      for (const l of lines.l) {
        const d = Math.abs(x * l.n[0] + y * l.n[1] + z * l.n[2]);
        if (d >= l.w || x * l.m[0] + y * l.m[1] + z * l.m[2] < 1 - l.len) continue;
        const m = (1 - d / l.w) * 0.8;
        r += (lines.c[0] - r) * m;
        g += (lines.c[1] - g) * m;
        b += (lines.c[2] - b) * m;
      }
    if (spots)
      for (const s of spots.l) {
        const dx = x - s.p[0],
          dy = y - s.p[1],
          dz = z - s.p[2],
          q = (dx * dx + dy * dy + dz * dz) / (s.r * s.r);
        if (q >= 1) continue;
        const m = Math.sqrt(1 - q);
        r += (spots.c[0] - r) * m;
        g += (spots.c[1] - g) * m;
        b += (spots.c[2] - b) * m;
      }
    if (mark && z > -0.2) {
      const dx = (x - mark.x) / mark.st,
        dy = y - mark.y,
        q = (dx * dx + dy * dy) / (mark.r * mark.r) + (n3(x * 5, y * 5, z * 5, seed + 43) - 0.5) * 0.35;
      if (q < 1) {
        const m = sstep(1 - q, 0, 0.35);
        r += (mark.c[0] - r) * m;
        g += (mark.c[1] - g) * m;
        b += (mark.c[2] - b) * m;
      }
    }
    if (caps) {
      const w = (n3(x * 6, y * 6, z * 6, seed + 51) - 0.5) * 0.09,
        m = Math.max(caps.n < 1 ? sstep(y + w, caps.n - 0.03, caps.n + 0.03) : 0, caps.s < 1 ? sstep(-y + w, caps.s - 0.03, caps.s + 0.03) : 0);
      r += (caps.c[0] - r) * m;
      g += (caps.c[1] - g) * m;
      b += (caps.c[2] - b) * m;
    }
    if (clouds) {
      const wx = fbm3(x * 1.5, y * 1.5, z * 1.5, seed + 61, 2) - 0.5,
        m = sstep(fbm3(x * 2.3 + wx * 1.6, y * 4.6, z * 2.3 - wx * 1.6, seed + 63, 4), 0.5, 0.66) * clouds;
      r += (250 - r) * m;
      g += (250 - g) * m;
      b += (252 - b) * m;
      if (m > 0.4) o[3] = 0;
    }
    o[0] = r;
    o[1] = g;
    o[2] = b;
  };
}

function cratersOf(L: Look, R: number, seed: number): Crater[] {
  const out: Crater[] = [],
    rnd = rng(seed * 13 + 1);
  const push = (x: number, y: number, r: number, d: number): void => {
    if (r * R >= 1.3) out.push({ x, y, z: Math.sqrt(Math.max(0, 1 - x * x - y * y)), r, d });
  };
  if (L.basin) push(L.basin[0], L.basin[1], L.basin[2], 1);
  if (L.craters)
    for (let i = 0; i < L.craters[0]; i++) {
      const a = rnd() * TAU,
        q = Math.sqrt(rnd()) * 0.96;
      push(Math.cos(a) * q, Math.sin(a) * q, L.craters[1] * (0.3 + 0.7 * Math.pow(rnd(), 2.4)), 0.55 + rnd() * 0.45);
    }
  return out;
}

/** Planet, Mond, Zwergplanet oder Kleinkörper */
function world(P: Pad, cx: number, cy: number, R: number, b: Body, L: Look, light?: V3): void {
  const seed = seedOf(b.id),
    c = hex(b.c),
    cloudy = !!L.bands,
    rg = L.ring && { r0: L.ring[0], r1: L.ring[1], c: hex(L.ring[2]), a: L.ring[3] };
  const o: Ball = { squash: L.squash, axis: L.axis, light, limb: cloudy ? 0.42 : L.terra ? 0.2 : 0, haze: L.haze && [hex(L.haze[0]), L.haze[1]], craters: cratersOf(L, R, seed), lumpy: L.lumpy, ring: rg, seed };
  if (L.lobe) {
    // zwei Teile, die sich berühren
    const r2 = R * L.lobe;
    ball(P, cx + R * 0.78 + r2 * 0.5, cy - R * 0.2, r2, texOf(c, L, seed + 9), { ...o, craters: [], seed: seed + 9 });
  }
  ball(P, cx, cy, R, texOf(c, L, seed), o);
  if (rg) ringOf(P, cx, cy, R, rg, o);
}

// ---------- Sterne ----------
function star(P: Pad, cx: number, cy: number, R: number, c: RGB, o: { glow?: number; spikes?: number; boil?: number; squash?: number; seed?: number } = {}): void {
  const glow = o.glow ?? 1,
    seed = o.seed ?? 1,
    sq = o.squash ?? 1,
    G = R * 4.4 + 5;
  const x0 = Math.max(0, Math.floor(cx - G)),
    x1 = Math.min(P.w - 1, Math.ceil(cx + G)),
    y0 = Math.max(0, Math.floor(cy - G)),
    y1 = Math.min(P.h - 1, Math.ceil(cy + G));
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx,
        dy = (y + 0.5 - cy) / sq,
        pd = Math.hypot(dx, dy),
        d = pd / R;
      if (pd >= G) continue;
      if (d > 0.85) {
        // Schein und Strahlenkranz: klingt nach aussen ab, in einzelnen Strahlen etwas weiter
        const e = Math.max(0, d - 1),
          ca = dx / (pd || 1),
          sa = dy / (pd || 1),
          ray = n2(ca * 3.5 + 20, sa * 3.5 + 20, seed + 7),
          k = glow * (0.5 * Math.exp(-e * 2.4) + (0.2 / (1 + e * e * 2.2)) * (0.45 + 1.1 * ray * ray)) * (1 - pd / G);
        P.add(x, y, c[0] * k, c[1] * k, c[2] * k, k * 1.6);
      }
      if (d < 1) {
        // Scheibe: Mitte fast weiss, Rand in der Farbe des Sterns
        const mu = Math.sqrt(1 - d * d);
        let k = 0.66 + 0.34 * mu;
        if (o.boil) k *= 1 + (fbm3((dx / R) * 2.3, (dy / R) * 2.3, mu * 2.3, seed, 3) - 0.5) * o.boil;
        const wm = (o.boil ? 0.1 : 0.3) + (o.boil ? 0.3 : 0.5) * mu;
        P.mix(x, y, (c[0] + (255 - c[0]) * wm) * k, (c[1] + (255 - c[1]) * wm) * k, (c[2] + (255 - c[2]) * wm) * k, Math.min(1, (1 - d) * R + 0.5));
      }
    }
  // Beugungskreuz
  const sp = o.spikes ?? 0;
  if (sp > 0) {
    const len = Math.round(R * 3 + 6 * sp),
      fall = R * 1.1 + 2 * sp;
    for (let t = Math.ceil(R); t <= len; t++) {
      const k = sp * 0.55 * Math.exp(-(t - R) / fall);
      for (const [ax, ay] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const)
        P.add(Math.round(cx - 0.5) + ax * t, Math.round(cy - 0.5) + ay * t, c[0] * k, c[1] * k, c[2] * k);
    }
  }
}

/** Stern mit Begleiter oder Staubscheibe */
function sun(P: Pad, cx: number, cy: number, R: number, b: Body, L: Look): void {
  const c = hex(b.c),
    seed = seedOf(b.id);
  if (L.disc) {
    // Staubscheibe: flache, blasse Ellipse um den Stern
    const rg: Ring = { r0: 2.6, r1: 3.5, c: [c[0] * 0.5 + 60, c[1] * 0.5 + 50, c[2] * 0.5 + 40], a: 0.3 };
    ringOf(P, cx, cy, R, rg, { axis: [-20, 24], light: [0, 0, 1] });
  }
  star(P, cx, cy, R, c, { boil: L.boil, squash: L.squash, seed, spikes: L.boil ? 0 : 1 });
  if (L.mate) {
    const r2 = Math.max(1, R * L.mate[1]),
      d = R * L.mate[2];
    star(P, cx + d * 0.86, cy + d * 0.42, r2, hex(L.mate[0]), { seed: seed + 5, spikes: r2 > 2 ? 0.8 : 0.4, glow: r2 > 2 ? 1 : 0.7 });
  }
}

/** Planetensystem: Stern, flache Bahnen, Planeten im Licht des Sterns */
function system(P: Pad, cx: number, cy: number, R: number, span: number, b: Body, L: Look): void {
  const c = hex(b.c),
    seed = seedOf(b.id),
    rnd = rng(seed * 5 + 2),
    [n, home] = L.planets ?? [3, 0],
    asp = 0.3,
    ro = -0.3,
    cr = Math.cos(ro),
    sr = Math.sin(ro);
  const at = (a: number, ang: number): [number, number] => {
    const ex = Math.cos(ang) * a,
      ey = Math.sin(ang) * a * asp;
    return [cx + ex * cr - ey * sr, cy + ex * sr + ey * cr];
  };
  const pl: { x: number; y: number; r: number; c: RGB; back: boolean }[] = [];
  const tones: RGB[] = [
    [150, 126, 104],
    [196, 160, 110],
    [120, 132, 150],
    [176, 104, 80],
    [140, 150, 120],
  ];
  for (let i = 0; i < n; i++) {
    const a = R * 1.7 + (span - R * 1.7) * ((i + 1) / n);
    // Bahn als feine Linie
    const steps = Math.ceil(a * 5);
    for (let s = 0; s < steps; s++) {
      const [x, y] = at(a, (s / steps) * TAU);
      P.add(Math.floor(x), Math.floor(y), c[0] * 0.07, c[1] * 0.07, c[2] * 0.07);
    }
    const ang = rnd() * TAU,
      [x, y] = at(a, ang),
      mine = i + 1 === home;
    pl.push({ x, y, r: Math.max(1.3, R * (mine ? 0.34 : 0.12 + rnd() * 0.12)), c: mine ? [96, 150, 170] : tones[Math.floor(rnd() * tones.length)]!, back: Math.sin(ang) < 0 });
  }
  const one = (p: (typeof pl)[number]): void => {
    const fl: Tex = (_x, y, _z, o) => {
      const k = 0.9 + 0.2 * Math.sin(y * 9);
      o[0] = p.c[0] * k;
      o[1] = p.c[1] * k;
      o[2] = p.c[2] * k;
    };
    ball(P, p.x, p.y, p.r, fl, { light: norm([cx - p.x, p.y - cy, R * 0.9]), amb: 0.06, gain: 1 });
  };
  for (const p of pl) if (p.back) one(p);
  star(P, cx, cy, R, c, { boil: L.boil, seed, spikes: 0.8 });
  for (const p of pl) if (!p.back) one(p);
}

/** Sternhaufen: helle blaue Sterne im eigenen Schein, dazwischen schwächere */
function cluster(P: Pad, cx: number, cy: number, span: number, b: Body, L: Look): void {
  const c = hex(b.c),
    seed = seedOf(b.id),
    rnd = rng(seed * 3 + 5),
    main = L.stars ?? Array.from({ length: 8 }, (): [number, number, number] => [rnd() * 1.6 - 0.8, rnd() * 1.1 - 0.55, 0.4 + rnd() * 0.6]);
  const x0 = Math.max(0, Math.floor(cx - span * 1.4)),
    x1 = Math.min(P.w - 1, Math.ceil(cx + span * 1.4)),
    y0 = Math.max(0, Math.floor(cy - span)),
    y1 = Math.min(P.h - 1, Math.ceil(cy + span));
  // Staub, der das Licht der Sterne zurückwirft: Schlieren um jeden hellen Stern
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      let g = 0;
      for (const s of main) {
        const dx = (x - cx) / span - s[0],
          dy = (y - cy) / span - s[1];
        g += (s[2] * 0.02) / (0.02 + dx * dx + dy * dy);
      }
      if (g < 0.02) continue;
      const u = (x - cx) / span,
        v = (y - cy) / span,
        wisp = fbm2(u * 2.2 + v * 1.4, v * 5 - u * 1.2, seed, 4),
        k = Math.min(0.5, g * 0.5) * (0.25 + 1.5 * wisp * wisp);
      P.add(x, y, c[0] * k * 0.55, c[1] * k * 0.62, c[2] * k * 0.75, k * 0.6);
    }
  for (let i = 0; i < 26; i++) {
    const a = rnd() * TAU,
      q = Math.sqrt(rnd()) * 1.15,
      k = 0.3 + rnd() * 0.5;
    P.add(Math.round(cx + Math.cos(a) * q * span), Math.round(cy + Math.sin(a) * q * span * 0.7), 200 * k, 215 * k, 255 * k);
  }
  for (const s of main) star(P, cx + s[0] * span, cy + s[1] * span, Math.max(0.9, span * 0.034 * (0.5 + s[2])), c, { spikes: s[2], seed: seed + (s[0] * 50) | 0, glow: 0.9 });
}

/** Leuchtender Nebel: Wolken oder Fasern, innen heller, mit dunklen Staubbahnen */
function cloud(P: Pad, cx: number, cy: number, R: number, b: Body, L: Look, th: Theme): void {
  const c = hex(b.c),
    c2 = L.c2 ? hex(L.c2) : th.glow,
    seed = seedOf(b.id),
    sq = L.squash ?? 1,
    ext = 1.25;
  const x0 = Math.max(0, Math.floor(cx - R * ext)),
    x1 = Math.min(P.w - 1, Math.ceil(cx + R * ext)),
    y0 = Math.max(0, Math.floor(cy - R * ext * sq)),
    y1 = Math.min(P.h - 1, Math.ceil(cy + R * ext * sq));
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const u = (x + 0.5 - cx) / R,
        v = (y + 0.5 - cy) / (R * sq),
        d2 = u * u + v * v;
      if (d2 >= ext * ext) continue;
      const wx = fbm2(u * 1.6 + 3, v * 1.6, seed + 1, 3) - 0.5,
        wy = fbm2(u * 1.6, v * 1.6 + 7, seed + 2, 3) - 0.5,
        fall = Math.pow(Math.max(0, 1 - d2 / (ext * ext)), 1.6);
      let den = Math.max(0, fbm2(u * 2.1 + wx * 1.9, v * 2.1 + wy * 1.9, seed, 4) * (L.fibre ? 1.7 : 1.95) - 0.42) * fall,
        hot = den;
      if (L.fibre) {
        // Fasern: schmale Grate im Rauschen, innen ein gleichmässiger Schein
        const rdg = 1 - Math.abs(2 * fbm2(u * 3 + wx * 2.6, v * 3 + wy * 2.6, seed + 5, 4) - 1),
          fib = Math.pow(rdg, 6) * fall * 1.5;
        hot = den * 0.9 * sstep(1 - d2, 0.2, 0.9);
        den = hot * 0.6 + fib;
        P.add(x, y, c2[0] * fib * 0.62, c2[1] * fib * 0.62, c2[2] * fib * 0.62);
      } else {
        // Staubbahnen schneiden dunkle Buchten hinein
        den *= 1 - 0.75 * sstep(fbm2(u * 1.4 + 11, v * 1.4 + 5, seed + 9, 3), 0.54, 0.66);
        // heller Kern: dort heizen die jungen Sterne das Gas auf
        den *= 1 + 0.45 * Math.exp(-d2 * 5);
        hot = den;
      }
      if (den <= 0.004) continue;
      const m = clamp(hot * 1.4, 0, 1),
        k = Math.min(1, hot) * (L.fibre ? 0.7 : 0.8),
        wh = Math.min(70, Math.max(0, hot - 0.62) * 150);
      P.add(x, y, (c2[0] + (c[0] - c2[0]) * m) * k + wh, (c2[1] + (c[1] - c2[1]) * m) * k + wh, (c2[2] + (c[2] - c2[2]) * m) * k + wh, den * 0.8);
    }
  // junge Sterne im Kern oder der Sternrest in der Mitte
  const rnd = rng(seed + 3),
    n = L.fibre ? 1 : 4;
  for (let i = 0; i < n; i++) {
    const a = rnd() * TAU,
      q = L.fibre ? 0 : 0.05 + rnd() * 0.09;
    star(P, cx + Math.cos(a) * q * R + R * (L.fibre ? 0 : 0.08), cy + Math.sin(a) * q * R, Math.max(0.8, R * 0.018), [225, 235, 255], { spikes: R > 40 ? 0.6 : 0.3, glow: 0.8, seed: seed + i });
  }
}

/** Schwarzes Loch: dunkle Scheibe, schräg gesehene Glutscheibe, Lichtbogen um den Schatten */
function hole(P: Pad, cx: number, cy: number, R: number, b: Body): void {
  const c = hex(b.c),
    seed = seedOf(b.id),
    asp = 0.3,
    ro = -0.2,
    cr = Math.cos(ro),
    sr = Math.sin(ro),
    ext = R * 3.3;
  const x0 = Math.max(0, Math.floor(cx - ext)),
    x1 = Math.min(P.w - 1, Math.ceil(cx + ext)),
    y0 = Math.max(0, Math.floor(cy - ext)),
    y1 = Math.min(P.h - 1, Math.ceil(cy + ext));
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const dx = (x + 0.5 - cx) / R,
        dy = (y + 0.5 - cy) / R,
        u = dx * cr + dy * sr,
        v = -dx * sr + dy * cr,
        d = Math.hypot(u, v);
      if (d < 1) P.mix(x, y, 0, 0, 0, Math.min(1, (1 - d) * R + 0.5));
      let I = 0;
      // Lichtbogen: das Licht der Rückseite wird um den Schatten herumgebogen, oben stärker
      const e = (d - 1.13) / 0.13;
      if (e > -3 && e < 3) I += Math.exp(-e * e) * (v < 0 ? 0.95 : 0.5) * (0.65 - 0.35 * (u / (d || 1)));
      // Glutscheibe: innen heiss, die heranlaufende Seite heller, Schlieren entlang der Bahn
      const q = Math.hypot(u, v / asp);
      if (q > 1.5 && q < 3.2 && (v > 0 || d > 1)) {
        const ca = u / q,
          sa = v / asp / q,
          t = (q - 1.5) / 1.7;
        I += Math.pow(1 - t, 1.7) * sstep(q, 1.5, 1.72) * (0.6 - 0.4 * ca) * (0.55 + 0.9 * n3(ca * 2.2 + 9, sa * 2.2 + 9, q * 4.5, seed)) * 1.25;
      }
      // weiter Schein
      I += 0.05 / (1 + (d - 1) * (d - 1) * 1.2);
      if (I <= 0.004) continue;
      const wh = Math.max(0, I - 0.55) * 230;
      P.add(x, y, c[0] * I + wh, c[1] * I + wh, c[2] * I + wh, I * 1.3);
    }
}

/** Eiswolke am Rand des Sonnensystems: verstreute Brocken und Körner, weit hinten die Sonne als heller Stern */
function motes(P: Pad, cx: number, cy: number, span: number, b: Body, step: number): void {
  const c = hex(b.c),
    rnd = rng(seedOf(b.id) + 11),
    n = Math.round(60 + step * 70);
  for (let i = 0; i < n; i++) {
    const x = cx + (rnd() * 2 - 1) * span * 1.5,
      y = cy + (rnd() * 2 - 1) * span * (0.5 + rnd() * 0.6),
      k = 0.25 + Math.pow(rnd(), 2) * 0.75,
      big = rnd() < 0.06 + step * 0.012;
    if (!big) {
      P.add(Math.round(x), Math.round(y), c[0] * k, c[1] * k, c[2] * k);
      continue;
    }
    // Brocken: kleine unförmige Kugel, eine Seite im Licht
    const r = 1.6 + rnd() * (1.2 + step * 0.9);
    ball(P, x, y, r, (_x, _y, _z, o) => ((o[0] = c[0] * 1.1), (o[1] = c[1] * 1.1), (o[2] = c[2] * 1.15)), { lumpy: 0.5, squash: 0.8, seed: i + 3, gain: 1 });
  }
}

/** Raumsonde, eigene Zeichnung: grosse Schüssel, Körper, drei Ausleger. Auf einer Leinwand gezeichnet, dann hart gerastert. */
function probe(P: Pad, cx: number, cy: number, span: number, b: Body): void {
  const S = Math.max(24, Math.ceil(span * 1.3)),
    cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const g = cv.getContext('2d', { willReadFrequently: true })!,
    u = span / 10,
    lw = Math.max(1.25, u * 0.22),
    gold = b.c;
  g.translate(S / 2, S / 2);
  g.rotate(b.id === 'voyager2' ? 0.5 : -0.32);
  g.lineCap = 'round';
  const line = (x0: number, y0: number, x1: number, y1: number, col: string, w = lw): void => {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x0 * u, y0 * u);
    g.lineTo(x1 * u, y1 * u);
    g.stroke();
  };
  const oval = (x: number, y: number, rx: number, ry: number, col: string): void => {
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(x * u, y * u, Math.max(0.8, rx * u), Math.max(0.8, ry * u), 0, 0, TAU);
    g.fill();
  };
  // Gitterausleger mit Messfühler: lang und dünn
  line(0.2, 0.9, -4.7, 3.6, '#7e8694', lw * 0.8);
  oval(-4.7, 3.6, 0.22, 0.22, '#c8ced8');
  // zwei Stabantennen
  line(0.3, 1.2, 2.6, 4.4, '#8a92a0', lw * 0.7);
  line(0.3, 1.2, 0.2, 4.7, '#8a92a0', lw * 0.7);
  // Ausleger mit den Stromquellen: drei dunkle Walzen
  line(-0.5, 1, -3.4, 0.2, '#7e8694');
  line(-2.1, 0.55, -3.5, 0.17, '#3c404a', lw * 2.2);
  // Ausleger mit den Messgeräten
  line(0.5, 1, 3.9, 0.1, '#9aa2b0');
  g.fillStyle = '#d4d9e2';
  g.fillRect(3.5 * u, -0.5 * u, Math.max(1.6, 0.9 * u), Math.max(1.6, 0.9 * u));
  g.fillStyle = '#6d7482';
  g.fillRect(3.1 * u, 0.3 * u, Math.max(1.2, 0.6 * u), Math.max(1.2, 0.5 * u));
  // Körper: flache Trommel in Goldfolie, darauf die goldene Scheibe
  g.fillStyle = '#8f6f22';
  g.fillRect(-1 * u, 0.7 * u, 2 * u, Math.max(1.6, 0.85 * u));
  g.fillStyle = gold;
  g.fillRect(-1 * u, 0.7 * u, 1.25 * u, Math.max(1.6, 0.85 * u));
  oval(0.45, 1.12, 0.3, 0.3, '#ffe9a0');
  // Schüssel: von schräg vorn, Rand hell, innen Schatten, Fühler auf drei Streben
  oval(0, -0.8, 2.7, 2.2, '#eef1f6');
  oval(0.16, -0.66, 2.3, 1.85, '#b9c0cc');
  oval(0.42, -0.42, 1.5, 1.2, '#8f97a6');
  line(-1.5, -1.6, 0.2, -1.1, '#5d6472', lw * 0.6);
  line(1.7, -1.5, 0.2, -1.1, '#5d6472', lw * 0.6);
  line(0.2, 0.6, 0.2, -1.1, '#5d6472', lw * 0.6);
  oval(0.2, -1.1, 0.34, 0.3, '#f4f6fa');
  const im = g.getImageData(0, 0, S, S).data,
    ox = Math.round(cx - S / 2),
    oy = Math.round(cy - S / 2);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const q = (y * S + x) * 4,
        a = im[q + 3]!;
      // harte Kante: halb gedeckte Pixel fallen weg
      if (a < 120) continue;
      P.mix(ox + x, oy + y, im[q]! * 0.9, im[q + 1]! * 0.9, im[q + 2]! * 0.9, 1);
    }
}

// ---------- Nebel der Farbwelt ----------
let nebC: { th: Theme; w: number; h: number; f: Float32Array } | null = null;
/** Weiter Nebel in den Farben der Welt: tiefe Frequenzen, darum grob gerechnet und weich hochgezogen */
function nebula(th: Theme, w: number, h: number): Float32Array {
  if (nebC && nebC.th === th && nebC.w === w && nebC.h === h) return nebC.f;
  const G = 4,
    gw = Math.ceil(w / G) + 2,
    gh = Math.ceil(h / G) + 2,
    A = new Float32Array(gw * gh),
    B = new Float32Array(gw * gh),
    s = seedOf(th.id),
    F = 1 / 78;
  for (let gy = 0; gy < gh; gy++)
    for (let gx = 0; gx < gw; gx++) {
      const x = gx * G * F,
        y = gy * G * F,
        wx = fbm2(x * 1.2 + 7, y * 1.2, s + 5, 2) - 0.5,
        wy = fbm2(x * 1.2, y * 1.2 + 4, s + 6, 2) - 0.5;
      A[gy * gw + gx] = fbm2(x + wx * 1.5, y + wy * 1.5, s, 4);
      B[gy * gw + gx] = fbm2(x * 0.7 + 30 - wy, y * 0.7 + wx, s + 9, 3);
    }
  const f = new Float32Array(w * h * 3),
    fo = th.fog,
    gl = th.glow,
    c2 = hex(th.cols[0]),
    b0 = fo[0] * 0.3 + 2,
    b1 = fo[1] * 0.3 + 3,
    b2 = fo[2] * 0.3 + 6;
  for (let y = 0; y < h; y++) {
    const gy = Math.floor(y / G),
      ty = y / G - gy;
    for (let x = 0; x < w; x++) {
      const gx = Math.floor(x / G),
        tx = x / G - gx,
        n = gy * gw + gx;
      const a = A[n]! + (A[n + 1]! - A[n]!) * tx + (A[n + gw]! - A[n]! + (A[n]! - A[n + 1]! + A[n + gw + 1]! - A[n + gw]!) * tx) * ty,
        b = B[n]! + (B[n + 1]! - B[n]!) * tx + (B[n + gw]! - B[n]! + (B[n]! - B[n + 1]! + B[n + gw + 1]! - B[n + gw]!) * tx) * ty;
      const ca = Math.pow(Math.max(0, a - 0.38) / 0.62, 1.5) * 0.34,
        cb = (Math.max(0, b - 0.42) / 0.58) * 0.14,
        q = (y * w + x) * 3;
      f[q] = b0 + gl[0] * ca + c2[0] * cb;
      f[q + 1] = b1 + gl[1] * ca + c2[1] * cb;
      f[q + 2] = b2 + gl[2] * ca + c2[2] * cb;
    }
  }
  nebC = { th, w, h, f };
  return f;
}

// ---------- Fertiges Bild ----------
export interface Space {
  /** Bildgrösse mit Rand; der Rand ist der Spielraum für die Parallaxe */
  w: number;
  h: number;
  pad: number;
  /** Nebel und Ziel als fertige Farben: ein 32-Bit-Wert (RGBA) je Pixel */
  pix: Uint32Array;
  /** so stark verdeckt das Ziel die Sterne dahinter, 0..255 */
  occ: Uint8Array;
  /** Randlicht auf Figuren, 0..255: die Farbe des Ziels */
  rim: RGB;
}
interface Key {
  body: Body | undefined;
  step: number;
  th: Theme;
  cols: number;
  rows: number;
  sp: Space;
}
const cache: Key[] = [];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Hintergrund für dieses Ziel und diesen Schritt der Etappe. Die letzten vier bleiben im Speicher. */
export function space(body: Body | undefined, step: number, th: Theme, cols: number, rows: number): Space {
  for (let i = 0; i < cache.length; i++) {
    const k = cache[i]!;
    if (k.body === body && k.step === step && k.th === th && k.cols === cols && k.rows === rows) {
      if (i) cache.unshift(cache.splice(i, 1)[0]!);
      return k.sp;
    }
  }
  const sp = build(body, step, th, cols, rows);
  cache.unshift({ body, step, th, cols, rows, sp });
  if (cache.length > 4) cache.pop();
  return sp;
}

function build(body: Body | undefined, step: number, th: Theme, cols: number, rows: number): Space {
  const base = Math.min(cols, rows * 0.9),
    pad = Math.max(4, Math.ceil(base * 0.06)),
    w = cols + pad * 2,
    h = rows + pad * 2,
    P = new Pad(w, h);
  P.f.set(nebula(th, w, h));
  let rim: RGB = [th.light[0] * 80, th.light[1] * 80, th.light[2] * 80];
  if (body) {
    const own = LOOK[body.id],
      L: Look = { ...KIND[body.kind], ...own },
      t = Math.min(4, step) / 4,
      R = base * GROW[step]! * (L.size ?? 1),
      cx = pad + cols * AT.x,
      cy = pad + rows * (AT.y0 + (AT.y1 - AT.y0) * (step === HANGAR_STEP ? 0.8 : t)),
      c = hex(body.c);
    // Wolkendecken und Meere: die Krater und Flecken der Art gelten hier nicht
    if ((L.bands || L.terra) && !own?.craters) {
      L.craters = undefined;
      L.rough = own?.rough;
    }
    const far = (): void => star(P, pad + cols * 0.2, pad + rows * 0.36, 1.1, [255, 244, 214], { spikes: 1.4, glow: 0.8 });
    switch (body.kind) {
      case 'stern':
        sun(P, cx, cy, R * 0.42, body, L);
        break;
      case 'exo':
        system(P, cx, cy, R * 0.34, R * 1.45, body, L);
        break;
      case 'haufen':
        cluster(P, cx, cy, R * 1.5, body, L);
        break;
      case 'nebel':
        cloud(P, cx, cy, R * 1.8, body, L, th);
        break;
      case 'loch':
        hole(P, cx, cy, R * 0.42, body);
        break;
      case 'sonde':
        far();
        probe(P, cx, cy, R * 2.1, body);
        break;
      case 'region':
        far();
        motes(P, cx, cy, base * 0.5, body, Math.min(4, step));
        break;
      default:
        world(P, cx, cy, R, body, L);
    }
    const shines = body.kind === 'stern' || body.kind === 'exo' || body.kind === 'haufen' || body.kind === 'loch' || body.kind === 'nebel';
    // leuchtet das Ziel selbst, färbt es die Kanten stärker; sonst mischt sich das Licht der Farbwelt dazu
    rim = shines ? [c[0] * 0.62, c[1] * 0.62, c[2] * 0.62] : [c[0] * 0.24 + th.light[0] * 48, c[1] * 0.24 + th.light[1] * 48, c[2] * 0.24 + th.light[2] * 48];
  }
  // Farben stufen und rastern, dann als 32-Bit-Werte packen (Bytefolge R, G, B, A)
  const pix = new Uint32Array(w * h),
    bytes = new Uint8ClampedArray(pix.buffer),
    occ = new Uint8Array(w * h),
    f = P.f;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const n = y * w + x,
        d = (BAYER[(y & 3) * 4 + (x & 3)]! + 0.5) / 16;
      bytes[n * 4] = Math.floor(f[n * 3]! / STEP + d) * STEP;
      bytes[n * 4 + 1] = Math.floor(f[n * 3 + 1]! / STEP + d) * STEP;
      bytes[n * 4 + 2] = Math.floor(f[n * 3 + 2]! / STEP + d) * STEP;
      bytes[n * 4 + 3] = 255;
      occ[n] = P.o[n]! * 255;
    }
  return { w, h, pad, pix, occ, rim };
}

// ---------- Sterne in Schichten ----------
interface Layer {
  /** Anteil der Kamerabewegung: kleiner = weiter weg */
  par: number;
  n: number;
  /** je Stern: x, y, Helligkeit, Tempo des Funkelns, Phase */
  d: Float32Array;
  /** je Stern: Farbton und Grösse (Bit 2: mit Kreuz) */
  k: Uint8Array;
}
/** Schichten: Parallaxe, Sterne je 1000 Pixel, Helligkeit von bis */
const LAYERS: [number, number, number, number][] = [
  [0.06, 3.6, 26, 96],
  [0.15, 1.1, 60, 165],
  [0.32, 0.3, 140, 255],
];
/** Staub nah an der Flugebene: zieht fast so schnell wie die Kamera vorbei und wird im Flug zum Strich.
 * par: Anteil der Kamerabewegung, den: Körner je 1000 Pixel, lo/hi: Helligkeit, streak: Sekunden Weg als Strich, max: längster Strich (Pixel) */
const DUST = { par: 0.7, den: 0.5, lo: 30, hi: 84, streak: 0.05, max: 8 };
/** Farbtöne der Sterne: weiss, blauweiss, gelb, orange */
const TINT: RGB[] = [
  [1, 1, 1],
  [0.72, 0.84, 1],
  [1, 0.92, 0.7],
  [1, 0.74, 0.54],
];
let field: { cols: number; rows: number; tw: number; th: number; layers: Layer[]; dust: Float32Array } | null = null;

function starField(cols: number, rows: number): NonNullable<typeof field> {
  if (field && field.cols === cols && field.rows === rows) return field;
  // Kachel etwas grösser als das Bild: jeder Stern ist höchstens einmal zu sehen
  const tw = cols + 40,
    th = rows + 40,
    rnd = rng(4711);
  const layers = LAYERS.map(([par, den, lo, hi]) => {
    const n = Math.round((tw * th * den) / 1000),
      d = new Float32Array(n * 5),
      k = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const v = lo + (hi - lo) * Math.pow(rnd(), 2.4),
        t = rnd();
      d[i * 5] = Math.floor(rnd() * tw);
      d[i * 5 + 1] = Math.floor(rnd() * th);
      d[i * 5 + 2] = v;
      d[i * 5 + 3] = rnd() < 0.3 ? 1.5 + rnd() * 4 : 0;
      d[i * 5 + 4] = rnd() * TAU;
      k[i] = (t < 0.55 ? 0 : t < 0.8 ? 1 : t < 0.94 ? 2 : 3) | (v > 205 ? 4 : 0);
    }
    return { par, n, d, k };
  });
  // Staub: x, y, Helligkeit
  const dn = Math.round((tw * th * DUST.den) / 1000),
    dust = new Float32Array(dn * 3);
  for (let i = 0; i < dn; i++) {
    dust[i * 3] = Math.floor(rnd() * tw);
    dust[i * 3 + 1] = Math.floor(rnd() * th);
    dust[i * 3 + 2] = DUST.lo + (DUST.hi - DUST.lo) * rnd() * rnd();
  }
  field = { cols, rows, tw, th, layers, dust };
  return field;
}

/**
 * Sterne und Staub ins fertige Bild setzen. out: Farben des Bilds, busy: Pixel der Figuren (0 = frei),
 * ox, oy: Versatz des Hintergrunds (für die Verdeckung), camX, camY: Kamera in Pufferpixeln,
 * vx, vy: Tempo der Kamera in Pufferpixeln je Sekunde (für die Striche des Staubs).
 */
export function drawStars(out: Uint32Array, busy: Uint32Array, cols: number, rows: number, sp: Space, ox: number, oy: number, camX: number, camY: number, time: number, vx = 0, vy = 0): void {
  const F = starField(cols, rows),
    { tw, th } = F,
    occ = sp.occ,
    sw = sp.w;
  const put = (n: number, r: number, g: number, b: number): void => {
    const c = out[n]!,
      R = (c & 255) + r,
      G = ((c >>> 8) & 255) + g,
      B = ((c >>> 16) & 255) + b;
    out[n] = (0xff000000 | ((B > 255 ? 255 : B) << 16) | ((G > 255 ? 255 : G) << 8) | (R > 255 ? 255 : R)) >>> 0;
  };
  for (const L of F.layers) {
    const sx = Math.round(camX * L.par),
      sy = Math.round(camY * L.par),
      d = L.d;
    for (let i = 0; i < L.n; i++) {
      const q = i * 5;
      let x = (d[q]! - sx) % tw,
        y = (d[q + 1]! - sy) % th;
      if (x < 0) x += tw;
      if (y < 0) y += th;
      if (x >= cols || y >= rows) continue;
      const n = y * cols + x;
      if (busy[n] !== 0) continue;
      const oc = occ[(y + oy) * sw + x + ox]!;
      if (oc > 250) continue;
      let v = d[q + 2]! * (1 - oc / 255);
      if (d[q + 3]! > 0) v *= 0.62 + 0.38 * Math.sin(time * d[q + 3]! + d[q + 4]!);
      const k = L.k[i]!,
        t = TINT[k & 3]!,
        r = v * t[0],
        g = v * t[1],
        b = v * t[2];
      put(n, r, g, b);
      if (k & 4) {
        // helle Sterne: kleines Kreuz
        const a = 0.36;
        if (x > 0 && busy[n - 1] === 0) put(n - 1, r * a, g * a, b * a);
        if (x < cols - 1 && busy[n + 1] === 0) put(n + 1, r * a, g * a, b * a);
        if (y > 0 && busy[n - cols] === 0) put(n - cols, r * a, g * a, b * a);
        if (y < rows - 1 && busy[n + cols] === 0) put(n + cols, r * a, g * a, b * a);
      }
    }
  }
  // Staub: ein Korn, im Flug ein Strich gegen die Flugrichtung, der nach hinten verblasst
  const D = F.dust,
    dsx = Math.round(camX * DUST.par),
    dsy = Math.round(camY * DUST.par),
    sp2 = Math.hypot(vx, vy),
    len = Math.min(DUST.max, Math.round(sp2 * DUST.par * DUST.streak)),
    ux = sp2 > 1 ? vx / sp2 : 0,
    uy = sp2 > 1 ? vy / sp2 : 0;
  for (let q = 0; q < D.length; q += 3) {
    let x = (D[q]! - dsx) % tw,
      y = (D[q + 1]! - dsy) % th;
    if (x < 0) x += tw;
    if (y < 0) y += th;
    if (x >= cols + DUST.max || y >= rows + DUST.max) continue;
    const v = D[q + 2]!;
    for (let s = 0; s <= len; s++) {
      const px = Math.round(x + ux * s),
        py = Math.round(y + uy * s);
      if (px < 0 || py < 0 || px >= cols || py >= rows) continue;
      const n = py * cols + px;
      if (busy[n] !== 0 || occ[(py + oy) * sw + px + ox]! > 120) continue;
      const a = v * (1 - s / (len + 1));
      put(n, a * 0.78, a * 0.9, a);
    }
  }
}

// ---------- Wurmloch ----------
/** Wurmloch am Ausgang des Sektors: Lage und Grösse in Welteinheiten, Licht auf die Umgebung */
export const HOLE = {
  /** Mitte knapp jenseits des oberen Rands (Welt-y) */
  y: -12,
  /** Radius als Riss und offen */
  rift: 9,
  open: 21,
  /** Breite des Risses im Verhältnis zur Höhe */
  slit: 0.36,
  /** dunkle Mitte, Anteil des Radius */
  core: 0.36,
  /** Lichtfarbe, Reichweite und Stärke als Riss und offen */
  c: [0.42, 0.95, 1.25] as RGB,
  lr: [26, 86],
  li: [0.32, 1.1],
  /** Körner, die hineingezogen werden */
  motes: 28,
};

export interface HoleState {
  /** Radius (Welt) und Breite im Verhältnis zur Höhe */
  r: number;
  asp: number;
  /** Öffnung 0..1 und Flackern */
  q: number;
  fl: number;
  /** Licht: Stärke und Reichweite */
  li: number;
  lr: number;
  /** Stoss beim Aufreissen, 0..1 */
  flash: number;
}

/** Zustand des Wurmlochs für dieses Bild. open: 0 = Riss, bis 1 = offen (game.gateAnim) */
export function holeState(open: number, time: number): HoleState {
  const q = clamp(open, 0, 1),
    // reisst auf: schnell über das Ziel hinaus, dann zurück
    e = q <= 0 ? 0 : q >= 1 ? 1 : 1 + 2.70158 * Math.pow(q - 1, 3) + 1.70158 * Math.pow(q - 1, 2),
    // Flackern: zwei Schwingungen und ab und zu ein Ruck
    jolt = hsh(Math.floor(time * 11), 7, 3) > 0.84 ? 1 : 0,
    fl = 0.72 + 0.2 * Math.sin(time * 7.3) * Math.sin(time * 3.1 + 1) + 0.3 * jolt,
    flash = q > 0 && q < 1 ? Math.pow(Math.sin(Math.PI * Math.min(1, q * 1.5)), 2) : 0,
    r = (HOLE.rift + (HOLE.open - HOLE.rift) * e) * (q > 0 ? 1 + 0.025 * Math.sin(time * 2.1) : 0.9 + 0.12 * fl),
    asp = HOLE.slit + (1 - HOLE.slit) * Math.min(1, e) + (q > 0 ? 0 : 0.05 * jolt);
  return {
    r,
    asp,
    q,
    fl,
    flash,
    li: HOLE.li[0]! * fl * (1 - q) + HOLE.li[1]! * q * (0.94 + 0.06 * Math.sin(time * 5)) + flash * 1.2,
    lr: HOLE.lr[0]! + (HOLE.lr[1]! - HOLE.lr[0]!) * Math.min(1, e) + flash * 30,
  };
}

/** Tabelle über das Quadrat um die Mitte: Radius (0..250, 255 = ausserhalb) und Winkel (0..255) */
const HT = 80,
  HS = HT * 2 + 1,
  /** Der Schein reicht über den Strudel hinaus: Tabellenradius = Radius mal EXT */
  EXT = 1.4;
let holeTab: { rn: Uint8Array; an: Uint8Array } | null = null;
/** je Radius: Quelle im Hintergrund (Drehung mal Massstab), Abdunkeln, Leuchten, Farbe der Arme, Windung der Arme, Rand des Risses, Spalt */
const hMC = new Float32Array(251),
  hMS = new Float32Array(251),
  hDK = new Int32Array(251),
  hG = new Int32Array(251 * 3),
  hA = new Int32Array(251 * 3),
  hTW = new Int32Array(251),
  hE = new Int32Array(251),
  hTP = new Int32Array(251),
  hLN = new Int32Array(HT + 1),
  hJ = new Int32Array(HS),
  hS1 = new Int32Array(256),
  hS2 = new Int32Array(256),
  hS3 = new Int32Array(256);
let hTmp = new Uint32Array(0);

function holeTables(): NonNullable<typeof holeTab> {
  if (holeTab) return holeTab;
  const rn = new Uint8Array(HS * HS),
    an = new Uint8Array(HS * HS);
  for (let v = -HT; v <= HT; v++)
    for (let u = -HT; u <= HT; u++) {
      const r = Math.hypot(u, v) / HT,
        n = (v + HT) * HS + u + HT;
      rn[n] = r >= 1 ? 255 : Math.floor(r * 250);
      an[n] = Math.round((Math.atan2(v, u) / TAU) * 256) & 255;
    }
  for (let i = 0; i < 256; i++) {
    const s = 0.5 + 0.5 * Math.sin((i / 256) * TAU);
    // Arme: schmal und hell mit dunklen Lücken; darüber feine Fasern; Flecken für den Rand des Risses
    hS1[i] = Math.round((0.06 + 0.94 * Math.pow(s, 2.6)) * 255);
    hS2[i] = Math.round((0.4 + 0.6 * s * s) * 255);
    hS3[i] = Math.round(Math.pow(s, 3) * 255);
  }
  return (holeTab = { rn, an });
}

/**
 * Wurmloch ins fertige Bild rechnen: zu ein flackernder Riss mit gezacktem Lichtspalt, der den Hintergrund leicht verzieht;
 * offen ein Strudel mit dunkler Mitte, hellem Lichtring, Spiralarmen und Körnern, die hineinfallen.
 * Der Hintergrund dahinter wird zur Mitte hin gestaucht und verdreht (Linse).
 * out: Farben des Bilds, busy: Pixel der Figuren (0 = frei), cx, cy: Mitte in Pufferpixeln, k: Pufferpixel je Welteinheit.
 */
export function drawHole(out: Uint32Array, busy: Uint32Array, cols: number, rows: number, cx: number, cy: number, k: number, st: HoleState, time: number): void {
  const Rp = st.r * k * EXT,
    ax = Rp * st.asp,
    x0 = Math.max(0, Math.ceil(cx - ax)),
    x1 = Math.min(cols - 1, Math.floor(cx + ax)),
    y0 = Math.max(0, Math.ceil(cy - Rp)),
    y1 = Math.min(rows - 1, Math.floor(cy + Rp));
  const q = st.q,
    fl = st.fl,
    c0 = HOLE.core * Math.pow(q, 1.2);
  if (x0 <= x1 && y0 <= y1) {
    const T = holeTables(),
      RN = T.rn,
      AN = T.an;
    // Tabellen je Radius für dieses Bild; x = 1 ist der Rand des Strudels, darüber nur noch Schein
    const tw = (1 + 1.6 * q) * (1 + 0.08 * Math.sin(time * 1.3)),
      pw = 1.45 - 0.83 * q,
      xr = c0 + 0.03,
      armK = Math.pow(q, 1.5) * (1 + st.flash * 0.8),
      rimK = q * (0.92 + 0.08 * Math.sin(time * 6)) + st.flash * 0.6,
      edgeK = Math.pow(1 - q, 1.5) * fl;
    for (let i = 0; i <= 250; i++) {
      const x = (i / 250) * EXT,
        g3 = i * 3;
      // Schein um das Ganze: weit und schwach, trägt das Licht in den Sektor
      const far = Math.exp(-Math.pow((x - c0) / 0.62, 2)) * sstep(EXT - x, 0, 0.3),
        aura = far * (0.2 * rimK + 0.09 * edgeK);
      if (x >= 1) {
        hMC[i] = 1;
        hMS[i] = 0;
        hDK[i] = 256;
        hG[g3] = Math.round(aura * 60);
        hG[g3 + 1] = Math.round(aura * 150);
        hG[g3 + 2] = Math.round(aura * 255);
        hA[g3] = hA[g3 + 1] = hA[g3 + 2] = hE[i] = hTP[i] = hTW[i] = 0;
        continue;
      }
      const u = x <= c0 ? 0 : (x - c0) / (1 - c0),
        m = x <= c0 || x < 0.004 ? 0 : Math.pow(u, pw) / x,
        ph = tw * Math.pow(1 - x, 1.5);
      hMC[i] = m * Math.cos(ph);
      hMS[i] = m * Math.sin(ph);
      hDK[i] = Math.round(256 * (1 - (0.4 + 0.25 * q) * Math.pow(1 - x, 1.2)) * (c0 > 0.02 ? sstep(x, c0 * 0.9, c0 + 0.08) : 1));
      // Lichtring an der dunklen Mitte: scharfer Kern (innen warm, aussen kühl), weicher Hof
      const dr = x - xr,
        ring = Math.exp(-Math.pow(dr / (dr < 0 ? 0.045 : 0.03), 2)) * rimK,
        warm = dr < 0 ? ring : 0,
        halo = Math.exp(-Math.pow(dr / 0.13, 2)) * rimK * 0.5,
        // Sog in der Mitte: schwache Ringe laufen nach innen
        deep = x < c0 ? (0.5 + 0.5 * Math.sin((x / c0) * 15 + time * 6)) * Math.pow(x / c0, 2.6) * 0.17 * q : 0;
      hG[g3] = Math.round(ring * 225 + warm * 30 + halo * 50 + deep * 80 + aura * 60);
      hG[g3 + 1] = Math.round(ring * 248 - warm * 14 + halo * 185 + deep * 80 + aura * 150);
      hG[g3 + 2] = Math.round(ring * 255 - warm * 50 + halo * 255 + deep * 230 + aura * 255);
      // Arme: innen weiss, dann Cyan, aussen Violett
      const env = x <= c0 ? 0 : Math.pow(1 - u, 0.85) * sstep(u, 0, 0.06) * sstep(1 - u, 0, 0.22) * armK * 1.15,
        w1 = sstep(u, 0.0, 0.3),
        w2 = sstep(u, 0.3, 0.85);
      hA[g3] = Math.round(env * (225 + (50 - 225) * w1 + (150 - 50) * w2));
      hA[g3 + 1] = Math.round(env * (250 + (200 - 250) * w1 + (70 - 200) * w2));
      hA[g3 + 2] = Math.round(env * 255);
      hTW[i] = Math.round(256 * 1.25 * Math.log(Math.max(x, 0.03)));
      // Riss: gefleckter Rand und Spalt, der zu den Enden hin ausläuft
      hE[i] = Math.round(Math.exp(-Math.pow((x - 0.86) / 0.09, 2)) * edgeK * 300);
      hTP[i] = Math.round(256 * Math.pow(Math.max(0, 1 - x * 1.04), 0.7));
    }
    // Spalt: heller Zackenriss in der Mitte, springt ein paarmal je Sekunde; schliesst sich beim Öffnen in den Lichtring
    const lnK = Math.pow(1 - q, 2) * fl,
      line = lnK > 0.01,
      edge = edgeK > 0.01;
    if (line) {
      for (let i = 0; i <= HT; i++) hLN[i] = Math.round(Math.exp(-Math.pow(i / (HT * 0.11), 2)) * 250 * lnK);
      const tk = Math.floor(time * 9),
        s1 = hsh(tk, 1, 5) * TAU,
        s2 = hsh(tk, 2, 5) * TAU,
        s3 = hsh(tk, 3, 5) * TAU;
      for (let i = 0; i < HS; i++) {
        const v = (i - HT) / HT;
        hJ[i] = Math.round(HT * (1 - v * v) * (0.2 * Math.sin(v * 5.1 + s1) + 0.13 * Math.sin(v * 12.7 + s2) + 0.07 * Math.sin(v * 29 + s3)));
      }
    }
    const arms = armK > 0.01,
      p1 = Math.round(time * 256 * 0.55),
      p2 = Math.round(time * 256 * 0.9),
      p3 = Math.round(time * 256 * 0.31);
    // Ausschnitt merken: die Linse liest aus dem unverzerrten Bild
    const bw = x1 - x0 + 1,
      bh = y1 - y0 + 1;
    if (hTmp.length < bw * bh) hTmp = new Uint32Array(bw * bh);
    for (let y = y0; y <= y1; y++) hTmp.set(out.subarray(y * cols + x0, y * cols + x1 + 1), (y - y0) * bw);
    const su = HT / ax,
      sv = HT / Rp,
      iu = ax / HT,
      iv = Rp / HT;
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) * sv,
        tv = Math.round(v) + HT;
      if (tv < 0 || tv >= HS) continue;
      const jag = line ? hJ[tv]! : 0;
      for (let x = x0; x <= x1; x++) {
        const n = y * cols + x;
        if (busy[n] !== 0) continue;
        const u = (x - cx) * su,
          tu = Math.round(u) + HT;
        if (tu < 0 || tu >= HS) continue;
        const ti = tv * HS + tu,
          rn = RN[ti]!;
        if (rn === 255) continue;
        // Quelle: zur Mitte gestaucht und verdreht; liegt dort eine Figur, bleibt das Pixel, wie es ist
        const mc = hMC[rn]!,
          ms = hMS[rn]!,
          sx = Math.round(cx + (u * mc - v * ms) * iu),
          sy = Math.round(cy + (u * ms + v * mc) * iv);
        let c = out[n]!;
        if (sx >= x0 && sx <= x1 && sy >= y0 && sy <= y1 && busy[sy * cols + sx] === 0) c = hTmp[(sy - y0) * bw + sx - x0]!;
        const dk = hDK[rn]!,
          g3 = rn * 3;
        let r = (((c & 255) * dk) >> 8) + hG[g3]!,
          g = ((((c >>> 8) & 255) * dk) >> 8) + hG[g3 + 1]!,
          b = ((((c >>> 16) & 255) * dk) >> 8) + hG[g3 + 2]!;
        if (arms) {
          const an = AN[ti]!,
            t2 = hTW[rn]!,
            a = (hS1[(an * 3 + t2 - p1) & 255]! * hS2[(an * 7 + t2 * 3 - p2) & 255]!) >> 8;
          r += (hA[g3]! * a) >> 8;
          g += (hA[g3 + 1]! * a) >> 8;
          b += (hA[g3 + 2]! * a) >> 8;
        }
        if (edge) {
          const an = AN[ti]!,
            l = (hE[rn]! * hS3[(an * 2 + p3) & 255]! + hE[rn]! * hS3[(an * 5 - p2) & 255]!) >> 9;
          r += (l * 90) >> 8;
          g += (l * 130) >> 8;
          b += l;
        }
        if (line) {
          const du = tu - HT - jag,
            l = (hLN[du < 0 ? (du < -HT ? HT : -du) : du > HT ? HT : du]! * hTP[rn]!) >> 8;
          r += (l * 190) >> 8;
          g += (l * 236) >> 8;
          b += l;
        }
        out[n] = (0xff000000 | ((b > 255 ? 255 : b) << 16) | ((g > 255 ? 255 : g) << 8) | (r > 255 ? 255 : r)) >>> 0;
      }
    }
  }
  // Körner fallen auf einer Spirale hinein: aussen langsam und schwach, innen schnell und hell
  if (q > 0.2) {
    const al = Math.min(1, (q - 0.2) / 0.5),
      far = 1.6,
      rx = st.r * k * st.asp,
      ry = st.r * k;
    for (let i = 0; i < HOLE.motes; i++) {
      const ph = (time * (0.14 + hsh(i, 1, 9) * 0.2) + hsh(i, 2, 9)) % 1,
        a0 = hsh(i, 3, 9) * TAU;
      for (let tr = 0; tr < 5; tr++) {
        const p = ph - tr * 0.008;
        if (p < 0) continue;
        const x = c0 + (far - c0) * (1 - p * p),
          a = a0 + 3.6 * p * p + time * 0.25,
          px = Math.round(cx + Math.cos(a) * x * rx),
          py = Math.round(cy + Math.sin(a) * x * ry);
        if (px < 0 || py < 0 || px >= cols || py >= rows) continue;
        const n = py * cols + px;
        if (busy[n] !== 0) continue;
        const v = (0.15 + 0.85 * p) * Math.min(1, p * 12) * (1 - tr * 0.2) * al * 235,
          c = out[n]!,
          r = (c & 255) + v * 0.62,
          g = ((c >>> 8) & 255) + v * 0.92,
          b = ((c >>> 16) & 255) + v;
        out[n] = (0xff000000 | ((b > 255 ? 255 : b) << 16) | ((g > 255 ? 255 : g) << 8) | (r > 255 ? 255 : r)) >>> 0;
      }
    }
  }
}
