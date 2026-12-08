// Modelle für Sprite Stacking: jedes Objekt ist ein Stapel Pixelschichten aus einem Voxel-Rezept.
// Ein Pixel trägt kein Farbe, sondern Material (Rot-Kanal) und Helligkeit (Grün-Kanal).
// Rezepte schauen nach +x (vorne), y ist seitlich, z ist oben.
import type { FoeKind } from './foes';
import type { MechId } from './arsenal';
import { HERO } from './heroes';
import { COMP_IDS, type CompId } from './companions';

export type RGB = [number, number, number];

/** Schrägansicht: Bodenebene gestaucht (Q), Höhe je Schicht (Z) */
export const Q = 0.55;
export const Z = 0.85;

/** em: leuchtet selbst (0..1) */
export interface Mat {
  c: RGB;
  g: string;
  p: number;
  em: number;
}

export interface Model {
  w: number;
  d: number;
  h: number;
  L: (HTMLCanvasElement | null)[];
}

const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];

export const M = {
  STEEL: 1,
  GUN: 2,
  DARK: 3,
  CHROME: 4,
  RED: 5,
  CYAN: 6,
  GREEN: 7,
  VIOLET: 8,
  ORANGE: 9,
  HAZARD: 10,
  RUST: 11,
  RUBBER: 12,
  BLUE: 13,
  BLUEDARK: 14,
  WHITE: 15,
  GLASS: 16,
  ACID: 17,
  COPPER: 18,
  CABLE: 19,
  SCRAP: 20,
  MIST: 21,
  FLAME: 22,
  CONCRETE: 23,
  REDPAINT: 24,
  OLIVE: 25,
  /** Spieler-Lack: Haupt, dunkel, Leuchten (paints.ts tauscht die Farben) */
  P1: 26,
  P2: 27,
  P3: 28,
  /** Flüssigmetall: hell, mittel, dunkel */
  LIQ: 34,
  LIQ2: 35,
  LIQ3: 36,
  GOLD: 37,
  /** Abgrund-Titan: Panzer, Plattenkante, Horn, Klauen */
  NAVY: 38,
  NAVY2: 39,
  HORN: 40,
  BONE: 41,
  /** Rivalen-Lack: Karmin, Graphit, rotes Leuchten (statt P1, P2, P3) */
  R1: 42,
  R2: 43,
  R3: 44,
  /** Silver (Mensch): Haut silbern und kupfern, Augen, Gewand hell und dunkel, Kupferhaar */
  SKINS: 45,
  SKINC: 46,
  EYE: 47,
  ROBE: 48,
  ROBE2: 49,
  HAIRC: 50,
  FLOOR: 30,
  CLIFF: 31,
  WALLTOP: 32,
  STEP: 33,
} as const;

export const MATS: Mat[] = [];
function def(id: number, color: string, em = 0): void {
  MATS[id] = { c: hex(color), g: '#', p: 0, em };
}
def(M.STEEL, '#8a93a6');
def(M.GUN, '#4a505e');
def(M.DARK, '#262a34');
def(M.CHROME, '#cfd6e2');
def(M.RED, '#ff3a30', 1);
def(M.CYAN, '#5fe8ff', 1);
def(M.GREEN, '#6aff7a', 1);
def(M.VIOLET, '#c070ff', 1);
def(M.ORANGE, '#ff9a30', 1);
def(M.HAZARD, '#e8b020');
def(M.RUST, '#8d5a3a');
def(M.RUBBER, '#1c1c22');
def(M.BLUE, '#3f73e6');
def(M.BLUEDARK, '#24407e');
def(M.WHITE, '#dfe4ea');
def(M.GLASS, '#7fd4ff', 0.4);
def(M.ACID, '#7aff5a', 0.8);
def(M.COPPER, '#b8743a');
def(M.CABLE, '#30343e');
def(M.SCRAP, '#6a5a4a');
def(M.MIST, '#8aa2bc', 0.15);
def(M.FLAME, '#ffae42', 1);
def(M.CONCRETE, '#7a766e');
def(M.REDPAINT, '#8e2a2a');
def(M.OLIVE, '#5a6040');
def(M.P1, '#3f73e6');
def(M.P2, '#24407e');
def(M.P3, '#5fe8ff', 1);
def(M.LIQ, '#e6eef8', 0.18);
def(M.LIQ2, '#a8b6c8', 0.05);
def(M.LIQ3, '#5e6a7c');
def(M.GOLD, '#e8b830', 0.15);
def(M.NAVY, '#1d2440');
def(M.NAVY2, '#34406a');
def(M.HORN, '#141a2e');
def(M.BONE, '#a6bad2', 0.08);
def(M.R1, '#7a1c26');
def(M.R2, '#24262e');
def(M.R3, '#ff3448', 1);
def(M.SKINS, '#aeb4be');
def(M.SKINC, '#c98a5a');
def(M.EYE, '#ffd23a', 1);
def(M.ROBE, '#30333e');
def(M.ROBE2, '#1d1f27');
def(M.HAIRC, '#d8823c', 0.12);
def(M.FLOOR, '#7c8088');
def(M.CLIFF, '#4c5058');
def(M.WALLTOP, '#3a3e48');
def(M.STEP, '#9aa0aa');

export function hsh(x: number, y: number, z: number): number {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1442695041)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

type Voxel = (x: number, y: number, z: number) => number;

/** B-Kanal: 255 = Figur, HERO_TAG = eigener Mech (Leuchtkante), 200 = Gelände */
export const HERO_TAG = 230;

export function mk(w: number, d: number, h: number, f: Voxel, tag = 255): Model {
  const F: Voxel = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= w || y >= d || z >= h ? 0 : f(x, y, z));
  const L: (HTMLCanvasElement | null)[] = [];
  for (let z = 0; z < h; z++) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = d;
    // willReadFrequently: Ebene bleibt im Arbeitsspeicher, sonst liest Safari sie bei jedem drawImage von der Grafikkarte zurück
    const g = c.getContext('2d', { willReadFrequently: true })!;
    const im = g.createImageData(w, d);
    let any = false;
    for (let y = 0; y < d; y++)
      for (let x = 0; x < w; x++) {
        const m = F(x, y, z);
        if (!m) continue;
        any = true;
        let k = 0.74 + (0.26 * z) / Math.max(1, h - 1);
        if (!F(x, y, z + 1)) k *= 1.14;
        if (!F(x - 1, y, z) || !F(x + 1, y, z) || !F(x, y - 1, z) || !F(x, y + 1, z)) k *= 0.82;
        const i = (y * w + x) * 4;
        im.data[i] = m;
        im.data[i + 1] = Math.max(0, Math.min(255, ((k - 0.55) / 0.65) * 255));
        im.data[i + 2] = tag;
        im.data[i + 3] = 255;
      }
    g.putImageData(im, 0, 0);
    L.push(any ? c : null);
  }
  return { w, d, h, L };
}

/** Richtungen je drehbarem Modell, beim Bauen vorgedreht */
export const DIRS = 16;

function rot(w: number, d: number, h: number, f: Voxel, tag = 255): Model[] {
  const S = Math.ceil(Math.hypot(w, d)),
    out: Model[] = [];
  for (let k = 0; k < DIRS; k++) {
    const a = (k / DIRS) * Math.PI * 2,
      c = Math.cos(a),
      sn = Math.sin(a);
    out.push(
      mk(S, S, h, (x, y, z) => {
        const u = x + 0.5 - S / 2,
          v = y + 0.5 - S / 2;
        const lx = Math.floor(c * u + sn * v + w / 2),
          ly = Math.floor(-sn * u + c * v + d / 2);
        return lx < 0 || ly < 0 || lx >= w || ly >= d ? 0 : f(lx, ly, z);
      }, tag),
    );
  }
  return out;
}

/** Modell zur Blickrichtung a (Bogenmass) */
export function dir(ms: Model[], a: number): Model {
  const k = Math.round((a / (Math.PI * 2)) * DIRS);
  return ms[((k % DIRS) + DIRS) % DIRS]!;
}

function grow(k: number, f: Voxel): Voxel {
  return (x, y, z) => f(Math.floor(x / k), Math.floor(y / k), Math.floor(z / k));
}

const box = (x: number, y: number, z: number, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && z >= z0 && z <= z1;

// ---------- Spieler-Mechs ----------
/** Android: zwei Beine, Armkanone rechts, Visier. Farben je Rolle (Spieler, Soldat, Wächter). */
const androidVox =
  (step: number, paint: number, accent: number, eye: number, gun = true, shield = false): Voxel =>
  (x, y, z) => {
    const lx = 5 + step * 2,
      rx = 5 - step * 2;
    if (z <= 1 && ((y >= 2 && y <= 3 && x >= lx - 1 && x <= lx + 2) || (y >= 6 && y <= 7 && x >= rx - 1 && x <= rx + 2))) return M.DARK;
    if (z >= 2 && z <= 8 && ((y >= 2 && y <= 3 && Math.abs(x - lx) <= 0.5 + (z === 5 ? 0.6 : 0)) || (y >= 6 && y <= 7 && Math.abs(x - rx) <= 0.5 + (z === 5 ? 0.6 : 0)))) return z === 5 ? M.CHROME : M.GUN;
    if (box(x, y, z, 4, 7, 2, 7, 8, 9)) return M.GUN;
    if (box(x, y, z, 3, 8, 2, 7, 10, 17)) {
      if (x === 8 && y >= 4 && y <= 5 && z >= 13 && z <= 14) return eye;
      if (z === 12 && (x === 3 || x === 8)) return accent;
      return paint;
    }
    if (box(x, y, z, 4, 7, 0, 9, 16, 17)) return M.STEEL;
    if (box(x, y, z, 5, 6, 0, 1, 9, 15)) return M.GUN;
    if (gun && box(x, y, z, 4, 11, 8, 9, 11, 14)) return x === 11 ? eye : M.DARK;
    if (!gun && box(x, y, z, 5, 7, 8, 9, 9, 15)) return M.GUN;
    if (shield && box(x, y, z, 10, 10, 0, 9, 4, 18)) return M.GLASS;
    if (box(x, y, z, 4, 7, 3, 6, 18, 22)) return x === 7 && z === 20 ? eye : M.STEEL;
    if (x === 4 && y === 3 && z === 23) return accent;
    return 0;
  };

/** Eisendorn: steigt aus dem Boden */
const spikeVox: Voxel = (x, y, z) => {
  const r = Math.hypot(x - 1.5, y - 1.5),
    w = 1.7 * (1 - z / 16);
  if (r > w) return 0;
  return z > 12 ? M.LIQ : (x + z) % 3 === 0 ? M.LIQ : M.LIQ2;
};

/** Felsstachel des Bohrers: kantig, unten dunkler */
const rockVox: Voxel = (x, y, z) => {
  const r = Math.max(Math.abs(x - 1.5), Math.abs(y - 1.5) * 0.9),
    w = 2 * (1 - z / 13);
  if (r > w) return 0;
  return z > 9 ? M.CONCRETE : (x + y + z) % 4 === 0 ? M.SCRAP : M.RUST;
};
/** Wachturm der Bastion: Dreibein, Drehkopf im Lack, Lauf nach vorn (x), Auge leuchtet */
const pturretVox: Voxel = (x, y, z) => {
  const c = 4.5;
  if (z <= 3) {
    for (const a of [0, 2.1, 4.2]) {
      const lx = c + Math.cos(a) * (4 - z),
        ly = c + Math.sin(a) * (4 - z);
      if (Math.abs(x - lx) < 0.8 && Math.abs(y - ly) < 0.8) return z === 0 ? M.DARK : M.GUN;
    }
    return 0;
  }
  if (z === 4 && Math.hypot(x - c, y - c) <= 2.5) return M.CHROME;
  if (z >= 5 && z <= 8 && Math.abs(x - c) <= 2.5 && Math.abs(y - c) <= 2.5) {
    if (x >= 7 && z === 7 && Math.abs(y - c) < 1) return M.P3;
    return z === 8 ? M.P1 : z === 5 ? M.P2 : M.P1;
  }
  if (z >= 6 && z <= 7 && x >= 7 && x <= 10 && Math.abs(y - c) < 0.8) return x === 10 ? M.DARK : M.GUN;
  return 0;
};
/** Spiegeldrohne des Prisma: flache Raute aus Glas mit Chromrand */
const mirrorVox: Voxel = (x, y, z) => {
  const o = Math.abs(x - 3.5) / 3.6 + Math.abs(y - 3.5) / 3.6 + Math.abs(z - 2.5) / 2.6;
  if (o > 1) return 0;
  if (o > 0.78) return M.CHROME;
  return o < 0.35 ? M.P3 : M.GLASS;
};

/** Pfütze aus Flüssigmetall, flach, mit wanderndem Glanz */
function puddle(R: number, ph: number): Model {
  const S = R * 2;
  return mk(S, S, 2, (x, y, z) => {
    const u = (x + 0.5 - R) / R,
      v = (y + 0.5 - R) / R,
      e = u * u + v * v + (hsh(x >> 2, y >> 2, 3) - 0.5) * 0.12;
    if (e > 1 || (z === 1 && e > 0.55)) return 0;
    const q = (x * 0.7 + y * 0.45 + ph * 2.2) % 9;
    return q < 1.2 ? M.LIQ : q < 4 ? M.LIQ2 : M.LIQ3;
  });
}

// ---------- Gegner ----------
const droneVox =
  (eye: number, R: number): Voxel =>
  (x, y, z) => {
    const c = R - 0.5,
      r = Math.hypot(x - c, y - c);
    if (z >= 1 && z <= 3 && r <= R * 0.55) return z === 2 && x > c + R * 0.3 && Math.abs(y - c) < 1 ? eye : M.GUN;
    if (z === 0 && r <= R * 0.3) return eye;
    if (z === 3 && Math.abs(Math.abs(x - c) - Math.abs(y - c)) < 0.8 && r <= R) return M.STEEL;
    if (z === 4 && r > R * 0.75 && r <= R && (Math.abs(x - c) < 1.5 || Math.abs(y - c) < 1.5 || Math.abs(Math.abs(x - c) - Math.abs(y - c)) < 1)) return M.CHROME;
    return 0;
  };

/** Wächter Rammbock: schwerer Läufer mit Rammschild vorn, Schulterplatten, rotes Visier. Ausholen: Schild vor, Visier glüht. */
const ramVox =
  (step: number, up: boolean): Voxel =>
  (x, y, z) => {
    const f = up ? 1 : 0;
    // Beine
    for (const [y0, s] of [[3, step], [12, -step]] as const) {
      const lx = 8 + s * 2;
      if (z <= 11 && y >= y0 && y <= y0 + 3 && x >= lx && x <= lx + 4) return z <= 1 ? M.DARK : z === 6 ? M.HAZARD : M.GUN;
    }
    // Rammschild: Platte vorn mit Warnstreifen
    if (x >= 16 + f && x <= 18 + f && y >= 2 && y <= 16 && z >= 9 && z <= 24) return x === 18 + f && (y + z) % 6 < 3 ? M.HAZARD : x === 18 + f ? M.DARK : M.GUN;
    // Rumpf
    if (box(x, y, z, 4, 15, 2, 16, 12, 24)) {
      if (z === 18 && x >= 6) return M.HAZARD;
      if (x === 15 && z >= 14 && z <= 16 && y >= 6 && y <= 12) return M.DARK;
      return y === 2 || y === 16 ? M.GUN : M.REDPAINT;
    }
    // Schulterplatten
    if (z >= 21 && z <= 26 && x >= 5 && x <= 14 && (y <= 2 || y >= 16)) return z === 26 || x === 5 ? M.DARK : M.REDPAINT;
    // Auspuffrohre hinten
    if ((y === 5 || y === 13) && x >= 2 && x <= 3 && z >= 18 && z <= 28) return z >= 27 ? M.DARK : M.STEEL;
    // Kopf mit Visier
    if (box(x, y, z, 8, 13, 6, 12, 24, 28)) return x === 13 && z === 26 ? (up ? M.FLAME : M.RED) : M.GUN;
    return 0;
  };

/** Wächter Haubitze: Kettenfahrzeug mit steilem Mörserrohr und zwei Raketenkästen */
const howitzerVox =
  (step: number, up: boolean): Voxel =>
  (x, y, z) => {
    const cx = 10,
      cy = 8.5;
    // Ketten
    if ((y <= 3 || y >= 14) && x >= 0 && x <= 21 && z <= 4) return (x + step * 2) % 3 === 0 ? M.DARK : M.RUBBER;
    // Wanne
    if (box(x, y, z, 1, 20, 3, 14, 4, 8)) return z === 8 && (x + y) % 4 === 0 ? M.HAZARD : x === 20 ? M.GUN : M.OLIVE;
    // Turm
    const r = Math.hypot(x - cx, y - cy);
    if (z >= 9 && z <= 13 && r <= 5.2) return z === 13 && r > 3.8 ? M.GUN : M.OLIVE;
    // Mörserrohr, beim Ausholen steiler
    const k = up ? 1.6 : 0.9;
    for (let t = 0; t <= 8; t++) {
      const bx = 13 + t,
        bz = 12 + t * k;
      if (Math.abs(x - bx) <= 0.6 && Math.abs(y - cy) <= 1.6 && Math.abs(z - bz) <= 1.2) return t >= 7 ? M.DARK : M.GUN;
    }
    // Raketenkästen an den Seiten
    if (x >= 5 && x <= 11 && ((y >= 1 && y <= 3) || (y >= 14 && y <= 16)) && z >= 9 && z <= 12) return x === 11 && z >= 10 && z <= 11 && y % 2 === 0 ? M.RED : M.GUN;
    // Antenne
    if (x === 7 && y === 6 && z >= 14 && z <= 18) return z === 18 ? M.RED : M.STEEL;
    return 0;
  };

/** Wächter Schaltknoten: schwebende Kugel mit Ring, vier Knoten und Antennen; Kern violett, beim Ausholen hell */
const nexusVox =
  (up: boolean): Voxel =>
  (x, y, z) => {
    const c = 9.5,
      dx = x - c,
      dy = y - c,
      dz = z - 7,
      r = Math.hypot(dx, dy);
    const core = Math.hypot(dx, dy, dz);
    if (core <= 3) return up ? M.CYAN : M.VIOLET;
    if (core <= 5) return Math.abs(dz) < 0.8 || Math.abs(dx) < 0.6 || Math.abs(dy) < 0.6 ? M.DARK : M.CHROME;
    if (Math.abs(dz) <= 0.8 && Math.abs(r - 8) < 1) {
      const a = Math.atan2(dy, dx) / (Math.PI / 2);
      return Math.abs(a - Math.round(a)) < 0.12 ? (up ? M.CYAN : M.VIOLET) : M.STEEL;
    }
    if (dz >= 4 && dz <= 6 && ((Math.abs(dx) < 0.6 && Math.abs(Math.abs(dy) - 2) < 0.6) || (Math.abs(dy) < 0.6 && Math.abs(Math.abs(dx) - 2) < 0.6))) return dz === 6 ? M.VIOLET : M.STEEL;
    if (dz === -5 && r < 1.2) return M.GUN;
    return 0;
  };

/** Kreuzer: schwebendes Kanonenschiff, Rumpf mit Kanzel, Flügel mit Positionslichtern, zwei Triebwerke. Ausholen: Kanzel rot. Grundmass 20 x 16 x 9, doppelt gross gebaut. */
const cruiserVox =
  (up: boolean): Voxel =>
  (x, y, z) => {
    const dy = y - 7.5;
    // Triebwerke
    for (const ey of [2, 13]) {
      const r = Math.hypot(y - ey, z - 3.5);
      if (r <= 1.8 && x >= 1 && x <= 8) return x <= 1 ? M.FLAME : x === 8 ? M.STEEL : M.DARK;
    }
    // Kanzel
    if (x >= 15 && x <= 18 && Math.abs(dy) <= 1.6 && z >= 4 && z <= 6) return up ? M.RED : M.GLASS;
    // Rumpf
    const e = ((x - 10) / 9.5) ** 2 + (dy / 3.6) ** 2 + ((z - 4) / 2.6) ** 2;
    if (e <= 1) return z >= 6 ? M.GUN : x === 7 || x === 8 ? M.HAZARD : M.STEEL;
    // Flügel
    if (z >= 3 && z <= 4 && x >= 5 && x <= 12 - Math.max(0, Math.abs(dy) - 4) && Math.abs(dy) >= 3.5 && Math.abs(dy) <= 7.5) return Math.abs(dy) >= 7 && x <= 6 ? M.RED : z === 4 ? M.GUN : M.DARK;
    // Geschütz unten
    if (z === 1 && Math.abs(dy) < 0.8 && x >= 11 && x <= 18) return M.DARK;
    return 0;
  };

/** Kristallherz: Sockel, grosser Doppelkristall mit glühendem Herz, vier Splitter rundum. Grundmass 16 x 16 x 22, doppelt gross gebaut. */
const quartzVox =
  (up: boolean): Voxel =>
  (x, y, z) => {
    const dx = x - 7.5,
      dy = y - 7.5,
      r = Math.hypot(dx, dy);
    if (z <= 1 && r <= 7.5) return r > 6.5 || (x + y) % 4 === 0 ? M.DARK : M.GUN;
    // Herz
    if (Math.hypot(dx, dy, z - 11) <= 2.3) return up ? M.FLAME : M.RED;
    // Doppelkristall: Rauten-Querschnitt, oben und unten spitz
    const t = z < 11 ? (z - 2) / 9 : (21 - z) / 10,
      w = 4.6 * Math.max(0, t);
    if (z >= 2 && z <= 21 && Math.abs(dx) + Math.abs(dy) * 0.9 <= w) return Math.abs(dx) + Math.abs(dy) * 0.9 > w - 1.1 ? (dx > 0 ? M.GLASS : M.VIOLET) : M.VIOLET;
    // Splitter rundum, nach aussen geneigt
    for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const lean = (z - 2) * 0.25,
        cx = 7.5 + ax * (5.2 + lean),
        cy = 7.5 + ay * (5.2 + lean),
        tt = 1 - (z - 2) / 9;
      if (z >= 2 && z <= 10 && Math.abs(x - cx) + Math.abs(y - cy) <= 1.6 * tt + 0.3) return z >= 8 ? M.GLASS : M.VIOLET;
    }
    return 0;
  };

/** Kristallsäule: schirmt das Kristallherz, leuchtendes Band in der Mitte */
const pylonVox: Voxel = (x, y, z) => {
  const dx = x - 4,
    dy = y - 4,
    m = Math.abs(dx) + Math.abs(dy);
  if (z <= 1) return m <= 4 ? (z === 0 ? M.DARK : M.GUN) : 0;
  const w = z < 14 ? 2.4 : 2.4 * (1 - (z - 14) / 4);
  if (m > w) return 0;
  if (z === 8 || z === 9) return M.CYAN;
  return m > w - 1 && dx > 0 ? M.GLASS : M.VIOLET;
};

/** Kristallstachel aus dem Boden */
const cspikeVox: Voxel = (x, y, z) => {
  const m = Math.abs(x - 1.5) + Math.abs(y - 1.5),
    w = 2.2 * (1 - z / 14);
  return m <= w ? (z > 9 || x > 1 ? M.GLASS : M.VIOLET) : 0;
};

/** Begleiter: kleine Schwebe-Drohne, Hülle und Leuchtfarbe je Art, dazu ein eigenes Merkmal */
const compVox =
  (id: CompId): Voxel =>
  (x, y, z) => {
    const dx = x - 4,
      dy = y - 4,
      r = Math.hypot(dx, dy);
    const [shell, glow] =
      id === 'collector' ? [M.HAZARD, M.FLAME] : id === 'decoy' ? [M.GUN, M.ORANGE] : id === 'disrupt' ? [M.STEEL, M.CYAN] : id === 'pulse' ? [M.DARK, M.GREEN] : id === 'hook' ? [M.STEEL, M.CYAN] : [M.WHITE, M.CYAN];
    // Merkmale
    if (id === 'collector' && z <= 1 && (y === 2 || y === 6) && x >= 3 && x <= 5) return M.CHROME;
    if (id === 'decoy' && r < 0.8 && z >= 5) return z === 6 ? M.ORANGE : M.STEEL;
    if (id === 'disrupt' && x === 4 && (y === 2 || y === 6) && z >= 5) return z === 6 ? M.CYAN : M.STEEL;
    if (id === 'pulse' && z === 3 && Math.abs(r - 3.6) < 0.6) return M.GREEN;
    if (id === 'hook' && y === 4 && ((z === 2 && x >= 6 && x <= 8) || (x === 8 && z >= 1 && z <= 3))) return M.CHROME;
    if (id === 'frostbot' && z >= 5 && ((r < 0.8 && z <= 7) || (z === 5 && Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.6 && r < 2.2))) return M.GLASS;
    // Körper
    const e = (dx / 2.7) ** 2 + (dy / 2.7) ** 2 + ((z - 3) / 2.2) ** 2;
    if (e > 1) return 0;
    if (dx >= 1.6 && Math.abs(dy) < 1 && z === 3) return glow;
    if (z === 1 && r < 1) return glow;
    return z === 4 && id !== 'pulse' ? (id === 'frostbot' ? M.GLASS : M.GUN) : shell;
  };

/** Leitkern: Sockel im Abgrund, Kapsel mit leuchtenden Schlitzen, zwei schräge Ringe, Arme, Antenne. offen = Schlitze glühen */
const coreVox =
  (open: boolean): Voxel =>
  (x, y, z) => {
    const c = 15.5,
      dx = x - c,
      dy = y - c,
      r = Math.hypot(dx, dy);
    if (z < 14) return r <= 3.2 ? (z % 4 < 2 ? M.HAZARD : M.GUN) : 0;
    if (Math.abs(r - 14.5) < 1.1 && Math.abs(z - (32 + dx * 0.35)) < 1.1) return M.CHROME;
    if (Math.abs(r - 14.5) < 1.1 && Math.abs(z - (32 - dy * 0.35)) < 1.1) return Math.abs(dx) < 1.2 || Math.abs(dy) < 1.2 ? M.CYAN : M.GUN;
    if (z >= 30 && z <= 34 && r >= 10 && r <= 14 && Math.abs(Math.abs(dx) - Math.abs(dy)) < 1.2) return M.HAZARD;
    const e = (dx / 11) ** 2 + (dy / 11) ** 2 + ((z - 32) / 17) ** 2;
    if (e <= 1) {
      const a = (Math.atan2(dy, dx) / (Math.PI / 4)) % 1;
      if (Math.abs(((a + 1) % 1) - 0.5) > 0.4 && Math.abs(z - 32) < 12) return open ? M.FLAME : M.RED;
      return z % 6 === 0 ? M.CHROME : M.STEEL;
    }
    if (z >= 48 && z <= 56 && r <= 2) return M.STEEL;
    if (z > 56 && z <= 59 && r <= 1.5) return open ? M.FLAME : M.RED;
    return 0;
  };

/** Störsender: flache Scheibe mit gelbem Warnband, Mast mit Querantennen und Leuchte */
const jammerVox =
  (R: number): Voxel =>
  (x, y, z) => {
    const c = R - 0.5,
      r = Math.hypot(x - c, y - c);
    if (z >= 1 && z <= 3 && r <= R * 0.62) return z === 2 && r > R * 0.45 ? M.HAZARD : M.GUN;
    if (z === 0 && r <= R * 0.3) return M.CYAN;
    if (z >= 4 && z <= 7 && Math.abs(x - c) < 0.8 && Math.abs(y - c) < 0.8) return M.STEEL;
    if (z === 8 && Math.abs(x - c) < 0.8 && Math.abs(y - c) < 0.8) return M.CYAN;
    if (z === 6 && r <= R * 0.75 && (Math.abs(x - c) < 0.6 || Math.abs(y - c) < 0.6)) return r > R * 0.6 ? M.CYAN : M.HAZARD;
    return 0;
  };

const spiderVox =
  (step: number): Voxel =>
  (x, y, z) => {
    if (box(x, y, z, 4, 9, 4, 9, 3, 6)) return z === 5 && x === 9 && (y === 5 || y === 8) ? M.RED : M.GUN;
    for (const [sx, sy] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ] as const) {
      const ph = (sx * sy > 0 ? step : -step) * 1.2;
      for (let t = 0; t <= 1; t += 0.12) {
        const lx = 6.5 + sx * (2 + t * 5) + ph,
          ly = 6.5 + sy * (2 + t * 5),
          lz = t < 0.5 ? 4 + t * 3 : 5.5 - (t - 0.5) * 11;
        if (Math.abs(x - lx) < 0.7 && Math.abs(y - ly) < 0.7 && Math.abs(z - lz) < 0.9) return M.DARK;
      }
    }
    return 0;
  };

/** Splitterträger: praller Brutsack auf sechs kurzen Beinen, leuchtende Kapseln oben */
const carrierVox =
  (step: number): Voxel =>
  (x, y, z) => {
    const dx = x - 7,
      dy = y - 7,
      e = (dx / 5.2) ** 2 + (dy / 4.6) ** 2 + ((z - 5.5) / 3.6) ** 2;
    if (e <= 1) {
      if (z >= 7 && (Math.abs(dx + 2) < 1.2 || Math.abs(dx - 2) < 1.2) && Math.abs(dy) < 2.5) return M.ACID;
      if (z >= 3 && z <= 4 && dx > 4) return y === 6 || y === 8 ? M.RED : M.GUN;
      return e > 0.7 ? M.OLIVE : M.DARK;
    }
    for (const [sx, sy] of [
      [1, 1],
      [0, 1],
      [-1, 1],
      [1, -1],
      [0, -1],
      [-1, -1],
    ] as const) {
      const ph = (sx + sy) % 2 ? step : -step;
      for (let t = 0; t <= 1; t += 0.15) {
        const lx = 7 + sx * (2 + t * 3) + ph * 0.8,
          ly = 7 + sy * (3.5 + t * 3),
          lz = 3 - t * 3;
        if (Math.abs(x - lx) < 0.7 && Math.abs(y - ly) < 0.7 && Math.abs(z - lz) < 0.8) return M.GUN;
      }
    }
    return 0;
  };

/** Splitterling: kleiner Krabbler mit grünem Auge */
const miteVox =
  (step: number): Voxel =>
  (x, y, z) => {
    if (box(x, y, z, 2, 4, 2, 4, 1, 2)) return x === 4 && z === 2 ? M.ACID : M.OLIVE;
    if (z === 0 && (x === 1 || x === 5) && (y === 1 + (step > 0 ? 1 : 0) || y === 5 - (step < 0 ? 1 : 0))) return M.DARK;
    return 0;
  };

const tankVox =
  (step: number): Voxel =>
  (x, y, z) => {
    if ((y <= 2 || y >= 9) && x >= 0 && x <= 13 && z <= 3) return (x + step * 2) % 3 === 0 ? M.DARK : M.RUBBER;
    if (box(x, y, z, 1, 12, 2, 9, 3, 5)) return M.OLIVE;
    if (box(x, y, z, 3, 9, 3, 8, 6, 8)) return z === 8 && x === 9 ? M.RED : M.OLIVE;
    // Raketenbehälter links und rechts am Turm
    if (box(x, y, z, 4, 8, 0, 2, 7, 10) || box(x, y, z, 4, 8, 9, 11, 7, 10)) return x === 8 && (z === 8 || z === 9) ? M.HAZARD : M.GUN;
    return 0;
  };

const sapperVox =
  (step: number): Voxel =>
  (x, y, z) => {
    const r = Math.hypot(x - 3.5, y - 3.5, z - 3.5);
    if (r <= 3.4) return z >= 6 ? M.ORANGE : Math.abs(x - 3.5 + step) < 0.6 ? M.HAZARD : M.GUN;
    if (z === 7 && x === 3 && y === 3) return M.RED;
    return 0;
  };

const turretVox: Voxel = (x, y, z) => {
  const r = Math.hypot(x - 5, y - 5);
  if (z <= 3 && r <= 4.6) return z === 3 ? M.HAZARD : M.CONCRETE;
  if (z >= 4 && z <= 9 && r <= 3) return z === 7 && x > 6 ? M.GREEN : M.GUN;
  if (box(x, y, z, 5, 11, 4, 6, 7, 8)) return x === 11 ? M.GREEN : M.DARK;
  return 0;
};

/** Verstärkte Kiste: Stahl mit blauen Bändern */
const crate2Vox: Voxel = (x, y, z) => {
  if (!box(x, y, z, 0, 10, 0, 8, 0, 8)) return 0;
  const edge = (x === 0 || x === 10 ? 1 : 0) + (y === 0 || y === 8 ? 1 : 0) + (z === 0 || z === 8 ? 1 : 0);
  if (edge >= 2) return M.CHROME;
  if (x === 5 || z === 4) return M.BLUE;
  return M.GUN;
};
/** Tresor: Gold, Rad in der Front, leuchtendes Schloss */
const vaultVox: Voxel = (x, y, z) => {
  if (!box(x, y, z, 0, 13, 0, 11, 0, 11)) return 0;
  const edge = (x === 0 || x === 13 ? 1 : 0) + (y === 0 || y === 11 ? 1 : 0) + (z === 0 || z === 11 ? 1 : 0);
  if (edge >= 2) return M.GOLD;
  if (y === 11 && Math.abs(Math.hypot(x - 6.5, z - 5.5) - 3) < 0.7) return M.CHROME;
  if (y === 11 && Math.hypot(x - 6.5, z - 5.5) < 1.2) return M.ORANGE;
  return (x + z) % 5 === 0 ? M.GOLD : M.HAZARD;
};

/** Kraftschrein: Sockel, Säule mit Rillen, schwebender Kristall oben */
const shrineVox: Voxel = (x, y, z) => {
  const c = 4.5,
    r = Math.max(Math.abs(x - c), Math.abs(y - c));
  if (z <= 1 && r <= 4.5) return z === 1 && r > 3.5 ? M.CYAN : M.CONCRETE;
  if (z >= 2 && z <= 15 && r <= 1.5) return z % 4 === 0 ? M.CYAN : M.STEEL;
  if (z >= 2 && z <= 4 && r <= 2.5) return M.GUN;
  // Kristall: Doppelpyramide
  const k = 22 - Math.abs(z - 22);
  if (z >= 18 && z <= 26 && Math.abs(x - c) + Math.abs(y - c) <= k * 0.55) return z === 22 ? M.WHITE : M.CYAN;
  return 0;
};

/** Fluch-Altar: schwerer Steinblock mit roten Rinnen, zwei Hörner, glühende Mitte */
const altarVox: Voxel = (x, y, z) => {
  if (box(x, y, z, 0, 13, 0, 9, 0, 6)) {
    if (z === 6 && x >= 4 && x <= 9 && y >= 3 && y <= 6) return M.RED;
    if ((x === 0 || x === 13 || y === 0 || y === 9) && z % 3 === 1) return M.RED;
    return (x + y + z) % 6 === 0 ? M.GUN : M.DARK;
  }
  // Hörner an den Ecken, nach innen gebogen
  for (const hx of [1, 12]) {
    const lean = hx === 1 ? 1 : -1;
    if (z >= 7 && z <= 15 && Math.abs(x - (hx + lean * Math.floor((z - 7) / 3))) <= (z < 11 ? 1 : 0) && Math.abs(y - 4.5) <= (z < 11 ? 1 : 0.5)) return z > 13 ? M.RED : M.HORN;
  }
  return 0;
};

/** Händler-Drohne: goldener Rumpf, Lampe unten, Greifarme, Antenne */
const traderVox: Voxel = (x, y, z) => {
  const c = 6.5,
    r = Math.hypot(x - c, y - c);
  if (z >= 3 && z <= 7 && r <= 4.5) return z === 5 && r > 3.6 ? M.ORANGE : z === 7 ? M.GUN : M.GOLD;
  if (z === 2 && r <= 2) return M.ORANGE;
  if (z >= 1 && z <= 4 && (Math.abs(x - c) > 4.5 && Math.abs(x - c) < 6.5) && Math.abs(y - c) < 1) return M.STEEL;
  if (z >= 8 && z <= 11 && Math.abs(x - c) < 0.6 && Math.abs(y - c) < 0.6) return z === 11 ? M.RED : M.CHROME;
  return 0;
};

const crateVox: Voxel = (x, y, z) => {
  if (!box(x, y, z, 0, 9, 0, 7, 0, 7)) return 0;
  const edge = (x === 0 || x === 9 ? 1 : 0) + (y === 0 || y === 7 ? 1 : 0) + (z === 0 || z === 7 ? 1 : 0);
  if (edge >= 2) return M.STEEL;
  if (z === 4 && (x === 9 || y === 7)) return M.ORANGE;
  return (x + z) % 4 < 2 ? M.HAZARD : M.DARK;
};

/** Koloss: Riesen-Android aus dem Kern, rote Risse, Antennen statt Hörner. Blickt nach Süden (y gross = vorne). */
const colossusVox =
  (up: boolean): Voxel =>
  (x, y, z) => {
    const cx = 17.5,
      ax = Math.abs(x - cx),
      fy = y - 7;
    if (z < 4) return ((x - cx) / 17) ** 2 + ((y - 8) / 8) ** 2 + hsh(x, y, z) * 0.5 < 1.1 - z * 0.15 ? M.MIST : 0;
    if (z < 20) {
      const w = 7 + (20 - z) * 0.25;
      if (ax < w && Math.abs(fy) < 5) return (ax + z) % 5 === 0 ? M.STEEL : M.GUN;
    }
    if (z >= 18 && z < 44) {
      const w = 6 + (z - 18) * 0.22;
      if (ax < w && Math.abs(fy) < 5) {
        if (fy >= 3) {
          if (z >= 36 && z <= 40 && Math.abs(ax - (z - 34) * 1.4) < 1.1) return M.RED;
          if (z >= 30 && z <= 40 && ax < 0.8) return M.RED;
          if (z >= 22 && z <= 29 && ax <= 3 - Math.abs(z - 25.5) * 0.8) return M.RED;
        }
        return z % 6 === 0 || ax > w - 1.2 ? M.STEEL : M.DARK;
      }
    }
    const sx = 13;
    if (z >= 38 && z < 47 && Math.abs(ax - sx) < 5.5 - (z - 38) * 0.3 && Math.abs(fy) < 6) return z % 3 === 0 ? M.HAZARD : M.GUN;
    const armBot = up ? 30 : 6;
    if (z >= armBot && z < 40 && Math.abs(ax - (sx + 1)) < 3.4 && Math.abs(fy - (up ? -2 : 1)) < 3.4) return z % 7 === 0 ? M.STEEL : M.GUN;
    if (up && z >= 40 && z < 56 && Math.abs(ax - (sx + 1)) < 3 && Math.abs(fy + 2) < 3) return z > 52 ? M.RED : M.GUN;
    if (!up && z >= 4 && z < 8 && Math.abs(ax - (sx + 1)) < 4 && fy > 1 && fy < 7 && (x + z) % 2 === 0) return M.CHROME;
    if (z >= 44 && z < 54 && ax < 4.5 && Math.abs(fy - 1) < 4) {
      if (fy >= 4 && z >= 48 && z <= 49 && ax < 3.5) return M.RED;
      return M.GUN;
    }
    // Antennen
    if (z >= 50 && z < 70 && Math.abs(ax - 3.5 - (z - 50) * 0.25) < 0.9 && Math.abs(fy - 1) < 0.9) return z > 66 ? M.RED : M.STEEL;
    return 0;
  };

/** Abgrund-Titan: gehörnter Riesen-Mech aus dunklem Panzer, Energieadern in Cyan, steigt aus dem Nebel.
 *  up = Klauen erhoben (Ausholen). Grundraster 36 × 16 × 74, wird 1,5-fach vergrössert. */
const abyssVox =
  (up: boolean): Voxel =>
  (x, y, z) => {
    const cx = 17.5,
      ax = Math.abs(x - cx),
      fy = y - 7;
    if (z < 5) return ((x - cx) / 18) ** 2 + ((y - 8) / 8) ** 2 + hsh(x, y, z) * 0.6 < 1.15 - z * 0.18 ? M.MIST : 0;
    const plate = (w: number) => (z % 5 === 0 || ax > w - 1.2 ? M.NAVY2 : M.NAVY);
    // Unterleib: Plattenrock, unten gezackt
    if (z < 22) {
      const w = 8 + (22 - z) * 0.3;
      const jag = z < 10 && (x + Math.floor(z / 2)) % 4 === 0;
      if (ax < w && Math.abs(fy) < 5 && !jag) {
        if (fy >= 4 && ax < 0.8 && z > 13) return M.CYAN;
        return plate(w);
      }
    }
    // Brust mit Kern und Adern
    if (z >= 20 && z < 46) {
      const w = 7 + (z - 20) * 0.28;
      if (ax < w && Math.abs(fy) < 5.5) {
        if (fy >= 4) {
          if (ax + Math.abs(z - 27) * 0.7 < 2.6) return M.CYAN;
          if (ax < 0.8 && z >= 30 && z <= 38) return M.CYAN;
          const vz = 38 + ax * 0.35;
          if (ax < 10 && Math.abs(z - vz) < 0.8) return M.CYAN;
          if (ax > 2.5 && ax < 10 && Math.abs((ax % 3) - 1.5) < 0.5 && z < vz && z > vz - 2.6) return M.CYAN;
        }
        return plate(w);
      }
    }
    // Schulterplatten mit Stacheln
    const sx = 14;
    if (z >= 40 && z < 50 && Math.abs(ax - sx) < 6 - (z - 40) * 0.25 && Math.abs(fy) < 6.5) return z % 3 === 0 ? M.NAVY2 : M.NAVY;
    for (const o of [0, 3]) if (z >= 50 && z < 57 && Math.abs(ax - (sx - 1 + o + (z - 50) * 0.35)) < 1.3 - (z - 50) * 0.16 && Math.abs(fy) < 1.2) return M.HORN;
    // Arme: hängend mit Klauen am Boden, oder erhoben
    const arm = sx + 1.5;
    if (!up) {
      if (z >= 10 && z < 42 && Math.abs(ax - arm) < 3.3 && Math.abs(fy - 1) < 3.3) return z % 7 === 0 ? M.NAVY2 : M.NAVY;
      if (z >= 5 && z < 10 && Math.abs(ax - arm) < 3.6 && Math.abs(fy - 1) < 3.6) return M.NAVY2;
      for (const o of [-2.2, 0, 2.2]) if (Math.abs(ax - arm - o) < 0.8 && fy >= 3 && fy <= 8 && Math.abs(z - (9 - (fy - 3) * 0.9)) < 0.9) return M.BONE;
    } else {
      if (z >= 40 && z < 62 && Math.abs(ax - arm - (z - 40) * 0.08) < 3 && Math.abs(fy) < 3) return z % 6 === 0 ? M.NAVY2 : M.NAVY;
      for (const o of [-2, 0, 2]) if (Math.abs(ax - arm - 1.8 - o) < 0.8 && Math.abs(fy) < 1 && z >= 62 && z < 69) return z > 66 ? M.CYAN : M.BONE;
    }
    // Kopf: Fratze mit Augen und Zähnen
    if (z >= 47 && z < 60) {
      const w = z < 56 ? 4.6 : 4.6 - (z - 56) * 0.6;
      if (ax < w && Math.abs(fy - 1) < 4.2) {
        if (fy >= 4 && z >= 53 && z <= 54 && ax >= 1 && ax <= 3) return M.CYAN;
        if (fy >= 4 && z >= 49 && z <= 50 && ax < 3) return x % 2 === 0 ? M.BONE : M.DARK;
        return z % 4 === 0 ? M.NAVY2 : M.HORN;
      }
    }
    // Kamm und Hörner
    if (z >= 58 && z < 66 && ax < 1.2 - (z - 58) * 0.12 && Math.abs(fy - 1) < 1.2) return M.HORN;
    if (z >= 54 && z < 74) {
      const c = z < 63 ? 4.5 + (z - 54) : 13.5 + (z - 63) * 0.15;
      const r = 2.4 - (z - 54) * 0.09;
      if (Math.abs(ax - c) < r && Math.abs(fy - 1) < r) return z > 70 ? M.NAVY2 : M.HORN;
    }
    return 0;
  };

/** Sprengfass: rot mit Warnstreifen, glimmender Deckel */
const tntVox: Voxel = (x, y, z) => {
  const r = Math.hypot(x - 3.5, y - 3.5);
  if (r > 3.4 || z > 9) return 0;
  if (z === 9) return r < 1.6 ? M.RED : M.GUN;
  if (z === 3 || z === 7) return (x + y) % 2 === 0 ? M.HAZARD : M.DARK;
  return M.REDPAINT;
};

// ---------- Deko ----------
const pipeVox: Voxel = (x, y, z) => {
  const r = Math.hypot(y - 2.5, z - 6);
  if (r <= 2.4 && x <= 15) return x % 5 === 0 ? M.CHROME : M.COPPER;
  if ((x === 2 || x === 13) && box(x, y, z, 0, 15, 1, 4, 0, 4)) return M.GUN;
  return 0;
};
const barrelVox: Voxel = (x, y, z) => {
  const r = Math.hypot(x - 3.5, y - 3.5);
  if (r > 3.4 || z > 8) return 0;
  if (z === 8) return r < 2 ? M.ACID : M.GUN;
  return z === 2 || z === 6 ? M.HAZARD : M.OLIVE;
};
const scrapVox: Voxel = (x, y, z) => {
  const v = ((x - 6) / 6) ** 2 + ((y - 5) / 5) ** 2 + (z / 6) ** 2 + (hsh(x, y, z) - 0.5) * 0.9;
  if (v > 1) return 0;
  const q = hsh(x + 3, y, z);
  return q > 0.8 ? M.RUST : q > 0.6 ? M.STEEL : q > 0.55 ? M.COPPER : M.SCRAP;
};
const consoleVox: Voxel = (x, y, z) => {
  if (!box(x, y, z, 0, 5, 0, 11, 0, 8)) return 0;
  if (z >= 6 && x > 6 - (z - 5)) return 0;
  if (x === 5 - Math.max(0, z - 6) && z >= 5) return (y + z) % 3 === 0 ? M.GREEN : M.CYAN;
  return M.GUN;
};
const vatVox: Voxel = (x, y, z) => {
  const r = Math.hypot(x - 4.5, y - 4.5);
  if (r > 4.4 || z > 16) return 0;
  if (z <= 1 || z >= 15) return M.STEEL;
  if (r > 3.8) return (x + y) % 4 === 0 ? M.STEEL : M.GLASS;
  return z > 12 ? 0 : M.ACID;
};
const serverVox: Voxel = (x, y, z) => {
  if (!box(x, y, z, 0, 5, 0, 9, 0, 20)) return 0;
  if (x === 5 && z % 3 === 1 && y > 0 && y < 9) return hsh(y, z, 3) > 0.6 ? M.CYAN : hsh(y, z, 4) > 0.8 ? M.RED : M.GREEN;
  return z === 20 ? M.STEEL : M.DARK;
};
const generatorVox: Voxel = (x, y, z) => {
  const r = Math.hypot(x - 5.5, y - 5.5);
  if (z <= 2 && box(x, y, z, 0, 11, 0, 11, 0, 2)) return z === 2 ? M.HAZARD : M.GUN;
  if (z > 2 && z <= 12 && r <= 3.5) return z % 3 === 0 ? M.CHROME : M.ORANGE;
  if (z > 2 && z <= 12 && r <= 5 && (Math.abs(x - 5.5) < 0.6 || Math.abs(y - 5.5) < 0.6)) return M.GUN;
  if (z === 13 && r <= 4) return M.STEEL;
  return 0;
};
const lampVox: Voxel = (x, y, z) => {
  if (x === 1 && y === 1 && z < 16) return M.GUN;
  if (z >= 16 && z <= 17 && box(x, y, z, 0, 2, 0, 2, 16, 17)) return z === 16 ? M.ORANGE : M.GUN;
  return 0;
};
const wreckVox: Voxel = (x, y, z) => {
  // umgestürzter Mech: Rumpf auf der Seite, ein Bein in der Luft
  if (box(x, y, z, 2, 11, 2, 9, 0, 4)) return hsh(x, y, z) > 0.75 ? M.RUST : M.GUN;
  if (box(x, y, z, 11, 15, 4, 7, 0, 3)) return M.STEEL;
  if (box(x, y, z, 0, 2, 4, 5, 2, 8)) return M.DARK;
  if (x === 13 && y === 5 && z === 3) return M.RED;
  return 0;
};
const tireVox: Voxel = (x, y, z) => {
  const r = Math.hypot(x - 4, y - 4);
  if (z > 3 || r > 4) return 0;
  return r > 2 ? M.RUBBER : 0;
};
const columnVox: Voxel = (x, y, z) => {
  if (!box(x, y, z, 0, 7, 0, 7, 0, 30)) return 0;
  if (z <= 2 || z >= 28) return M.GUN;
  if (x === 0 || x === 7 || y === 0 || y === 7) return z % 6 < 3 && (x === 7 || y === 7) ? M.HAZARD : M.STEEL;
  return M.DARK;
};

/** Kristallgruppe (Kristallgrube): drei spitze Säulen aus violettem Glas auf Geröll */
const crystalVox: Voxel = (x, y, z) => {
  for (const [cx, cy, h, r] of [
    [5, 5, 15, 2.3],
    [2.5, 7, 9, 1.6],
    [7.5, 2.5, 7, 1.5],
  ] as const) {
    const t = z / h,
      rr = r * (t < 0.7 ? 1 : (1 - t) / 0.3),
      dx = x - cx,
      dy = y - cy;
    if (z <= h && Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dx + dy) * 0.75) <= rr) return t > 0.6 || (dx > 0.5 && dy < 0) ? M.GLASS : M.VIOLET;
  }
  if (z <= 1 && Math.hypot(x - 5, y - 5) < 4.6 - z) return (x + y) % 3 ? M.DARK : M.GUN;
  return 0;
};

/** Schleuse: Rahmen mit Warnstreifen, Licht oben */
const gateVox: Voxel = (x, y, z) => {
  if (!box(x, y, z, 0, 27, 0, 7, 0, 31)) return 0;
  if (x >= 4 && x <= 23 && z < 26) return 0;
  if (z >= 27 && z <= 28 && x >= 11 && x <= 16 && y === 7) return M.ORANGE;
  if ((x < 4 || x > 23) && y === 7 && z % 6 < 3) return M.HAZARD;
  return M.GUN;
};
const doorVox: Voxel = (x, y, z) => {
  if (!box(x, y, z, 0, 19, 0, 2, 0, 25)) return 0;
  if (y === 2 && z % 6 === 0) return M.STEEL;
  if (y === 2 && Math.abs(x - 9.5) < 1 && z > 8 && z < 16) return M.RED;
  return M.DARK;
};

export interface FoeModels {
  walk: Model[][];
  up: Model[];
}

export interface Models {
  /** Spieler-Mech: 3 Schrittbilder je 16 Richtungen, normal oder verwandelt, je Ausbaustufe; erst bei Bedarf gebaut */
  hero(id: MechId, ult: boolean, tier: 0 | 1 | 2): Model[][];
  /** derselbe Mech als Rivale im Duell */
  rival(id: MechId, ult: boolean, tier: 0 | 1 | 2): Model[][];
  spike: Model;
  /** Felsstachel (Bohrer), Wachturm (Bastion, 16 Richtungen), Spiegeldrohne (Prisma) */
  rspike: Model;
  /** Kristallstachel (Kristallherz) */
  cspike: Model;
  pturret: Model[];
  mirror: Model;
  /** Pfütze je Radius-Stufe, je 3 Glanzbilder */
  puddle: Model[][];
  foe: Record<FoeKind, FoeModels>;
  gate: Model;
  bars: Model;
  potion: Model;
  pipe: Model[];
  barrel: Model;
  scrap: Model[];
  console: Model[];
  vat: Model;
  server: Model[];
  generator: Model;
  lamp: Model;
  wreck: Model[];
  tire: Model;
  column: Model;
  crystal: Model;
  crate: Model[];
  /** Begleiter je Art, in allen Richtungen */
  comp: Record<CompId, Model[]>;
  /** Ereignisse im Lauf */
  shrine: Model;
  altar: Model;
  trader: Model;
}

/** Laufbilder (3 Schritte) und Ausholbild, je in allen Richtungen */
function set(w: number, d: number, h: number, f: (step: number, up: boolean) => Voxel): FoeModels {
  return { walk: [-1, 0, 1].map((s) => rot(w, d, h, f(s, false))), up: rot(w, d, h, f(0, true)) };
}
const still = (m: Model): FoeModels => {
  const all = new Array<Model>(DIRS).fill(m);
  return { walk: [all, all, all], up: all };
};

/** Voxel-Gitter: x vorn, y seitlich, z hoch */
interface Grid {
  w: number;
  d: number;
  h: number;
  g: Uint8Array;
}
/** Schlank und klein: Skalierung je Achse. Seitlich am stärksten, damit kein Mech breit und klobig wirkt. */
const SLIM: [number, number, number] = [0.85, 0.72, 0.86];
/**
 * Modell in ein kleineres Gitter neu abtasten. Eine Zelle ist gefüllt, wenn ein Drittel ihrer Quellen gefüllt ist:
 * so bleiben dünne Teile (Antennen, Kanten) erhalten. Leuchtlack gewinnt, sonst das häufigste Material.
 */
function resample(w: number, d: number, h: number, f: Voxel, [kx, ky, kz]: [number, number, number]): Grid {
  const W = Math.max(1, Math.round(w * kx)),
    D = Math.max(1, Math.round(d * ky)),
    H = Math.max(1, Math.round(h * kz));
  const g = new Uint8Array(W * D * H);
  const span = (i: number, k: number, n: number): [number, number] => {
    const a = Math.min(n - 1, Math.floor(i / k));
    return [a, Math.max(a + 1, Math.min(n, Math.floor((i + 1) / k)))];
  };
  const ms: number[] = [];
  for (let z = 0; z < H; z++) {
    const [z0, z1] = span(z, kz, h);
    for (let y = 0; y < D; y++) {
      const [y0, y1] = span(y, ky, d);
      for (let x = 0; x < W; x++) {
        const [x0, x1] = span(x, kx, w);
        let n = 0,
          lit = false;
        ms.length = 0;
        for (let sz = z0; sz < z1; sz++)
          for (let sy = y0; sy < y1; sy++)
            for (let sx = x0; sx < x1; sx++) {
              n++;
              const m = f(sx, sy, sz);
              if (!m) continue;
              if (m === M.P3) lit = true;
              ms.push(m);
            }
        if (!ms.length || ms.length * 3 < n) continue;
        let best = ms[0]!,
          bc = 0;
        for (const a of ms) {
          let c = 0;
          for (const b of ms) if (a === b) c++;
          if (c > bc) (best = a), (bc = c);
        }
        g[(z * D + y) * W + x] = lit ? M.P3 : best;
      }
    }
  }
  return { w: W, d: D, h: H, g };
}
/**
 * Panzerteile der Mech-Stufe: eine Schale aussen an den Seiten (Stufe 4), dazu am Rücken und weiter nach unten (Stufe 8).
 * Nur an den äussersten Flächen, damit Lücken zwischen Beinen frei bleiben.
 */
function plate(G: Grid, tier: 0 | 1 | 2, mat: number = M.P2): Grid {
  if (!tier) return G;
  const W = G.w + 2,
    D = G.d + 2,
    H = G.h;
  const g = new Uint8Array(W * D * H);
  const at = (x: number, y: number, z: number) => (x < 0 || y < 0 || x >= G.w || y >= G.d ? 0 : G.g[(z * G.d + y) * G.w + x]!);
  for (let z = 0; z < H; z++) for (let y = 0; y < G.d; y++) for (let x = 0; x < G.w; x++) g[(z * D + y + 1) * W + x + 1] = at(x, y, z);
  const z0 = Math.floor(H * (tier === 2 ? 0.22 : 0.48)),
    z1 = Math.ceil(H * (tier === 2 ? 0.86 : 0.8));
  const put = (x: number, y: number, z: number, top: boolean, mid: boolean) => {
    const i = (z * D + y) * W + x;
    if (!g[i]) g[i] = top ? M.CHROME : mid && tier === 2 ? M.P3 : mat;
  };
  const zm = Math.round((z0 + z1) / 2);
  for (let z = z0; z <= Math.min(H - 1, z1); z++) {
    // Seiten: je Zeile die äusserste Fläche links und rechts
    for (let x = 0; x < G.w; x++) {
      let lo = -1,
        hi = -1;
      for (let y = 0; y < G.d; y++)
        if (at(x, y, z)) {
          if (lo < 0) lo = y;
          hi = y;
        }
      if (lo < 0) continue;
      const top = z === z1 || !at(x, lo, z + 1);
      put(x + 1, lo, z, top && z === z1, z === zm);
      put(x + 1, hi + 2, z, top && z === z1, z === zm);
    }
    // Rücken: nur auf Stufe 8
    if (tier === 2)
      for (let y = 0; y < G.d; y++) {
        let lo = -1;
        for (let x = 0; x < G.w; x++)
          if (at(x, y, z)) {
            lo = x;
            break;
          }
        if (lo >= 0) put(lo, y + 1, z, z === z1, false);
      }
  }
  return { w: W, d: D, h: H, g };
}

/** Spieler-Lack auf Rivalen-Lack umfärben */
const RIVAL_MAT: Record<number, number> = { [M.P1]: M.R1, [M.P2]: M.R2, [M.P3]: M.R3 };
const toRival = (m: number): number => RIVAL_MAT[m] ?? m;

/** Schrittbilder eines Spieler-Mechs; Schwebende haben nur ein Bild. Als Rivale im Rivalen-Lack und ohne Leuchtkante. */
function heroSet(id: MechId, ult: boolean, tier: 0 | 1 | 2, rival = false): Model[][] {
  const H0 = HERO[id],
    H = rival ? { ...H0, vox: (s: number, u: boolean) => { const v = H0.vox(s, u); return (x: number, y: number, z: number) => toRival(v(x, y, z)); } } : H0;
  // Verwandlung: Rand auf beiden Seiten, damit die Drehachse gleich bleibt
  const w = ult ? H.w + 2 * H.ox : H.w,
    d = ult ? H.d + 2 * H.oy : H.d,
    h = ult ? H.uh : H.h;
  const sets = (H.fly ? [0] : [-1, 0, 1]).map((s) => {
    const v = H.vox(s, ult);
    const pl = H.plate ? M[H.plate] : M.P2;
    const G = plate(resample(w, d, h, ult ? (x, y, z) => v(x - H.ox, y - H.oy, z) : v, H.slim ?? SLIM), H.bare ? 0 : tier, rival ? toRival(pl) : pl);
    return rot(G.w, G.d, G.h, (x, y, z) => G.g[(z * G.d + y) * G.w + x]!, rival ? 255 : HERO_TAG);
  });
  return H.fly ? [sets[0]!, sets[0]!, sets[0]!] : sets;
}

export function buildModels(): Models {
  const B = 1.4;
  const cache = new Map<string, Model[][]>();
  const hero = (id: MechId, ult: boolean, tier: 0 | 1 | 2): Model[][] => {
    const key = `${id}${ult ? '+' : ''}${tier}`;
    let s = cache.get(key);
    if (!s) cache.set(key, (s = heroSet(id, ult, tier)));
    return s;
  };
  const rival = (id: MechId, ult: boolean, tier: 0 | 1 | 2): Model[][] => {
    const key = `r${id}${ult ? '+' : ''}${tier}`;
    let s = cache.get(key);
    if (!s) cache.set(key, (s = heroSet(id, ult, tier, true)));
    return s;
  };
  return {
    hero,
    rival,
    foe: {
      soldier: set(12, 10, 24, (s) => androidVox(s, M.REDPAINT, M.RED, M.RED)),
      guard: set(12, 10, 24, (s) => androidVox(s, M.WHITE, M.CYAN, M.CYAN, true, true)),
      heavy: set(Math.ceil(12 * B), Math.ceil(10 * B), Math.ceil(24 * B), (s) => grow(B, androidVox(s, M.GUN, M.HAZARD, M.RED, false))),
      drone: set(10, 10, 5, () => droneVox(M.RED, 5)),
      sdrone: set(12, 12, 5, () => droneVox(M.VIOLET, 6)),
      spider: set(13, 13, 8, (s) => spiderVox(s)),
      tank: set(14, 12, 11, (s) => tankVox(s)),
      sapper: set(8, 8, 8, (s) => sapperVox(s)),
      turret: set(12, 10, 10, () => turretVox),
      sniper: set(12, 10, 24, (s) => androidVox(s, M.OLIVE, M.HAZARD, M.GREEN)),
      medic: set(10, 10, 5, () => droneVox(M.GREEN, 5)),
      jammer: set(12, 12, 9, () => jammerVox(6)),
      carrier: set(14, 14, 10, (s) => carrierVox(s)),
      mite: set(7, 7, 4, (s) => miteVox(s)),
      warden: set(12, 12, 5, () => droneVox(M.CYAN, 6)),
      ram: set(21, 19, 29, (s, up) => ramVox(s, up)),
      howitzer: set(22, 18, 21, (s, up) => howitzerVox(s, up)),
      nexus: set(20, 20, 15, (_, up) => nexusVox(up)),
      // Platzhalter: der Rivale wird mit dem Modell seines Mechs gezeichnet (rival oben)
      rival: set(12, 10, 24, (st) => androidVox(st, M.R1, M.R3, M.R3)),
      pylon: still(mk(9, 9, 18, pylonVox)),
      cruiser: set(40, 32, 18, (_, up) => grow(2, cruiserVox(up))),
      quartz: set(32, 32, 44, (_, up) => grow(2, quartzVox(up))),
      crate: still(mk(10, 8, 8, crateVox)),
      crate2: still(mk(11, 9, 9, crate2Vox)),
      vault: still(mk(14, 12, 12, vaultVox)),
      tnt: still(mk(8, 8, 10, tntVox)),
      queen: set(39, 39, 24, (s) => grow(3, spiderVox(s))),
      siege: set(42, 36, 33, (s) => grow(3, tankVox(s))),
      titan: (() => {
        const T = 1.5;
        const w = mk(54, 24, 105, grow(T, colossusVox(false))),
          u = mk(54, 24, 105, grow(T, colossusVox(true)));
        const all = (m: Model) => new Array<Model>(DIRS).fill(m);
        return { walk: [all(w), all(w), all(w)], up: all(u) };
      })(),
      core: (() => {
        const T = 1.5;
        const w = mk(48, 48, 90, grow(T, coreVox(false))),
          u = mk(48, 48, 90, grow(T, coreVox(true)));
        const all = (m: Model) => new Array<Model>(DIRS).fill(m);
        return { walk: [all(w), all(w), all(w)], up: all(u) };
      })(),
      abyss: (() => {
        const T = 1.5;
        const w = mk(54, 24, 111, grow(T, abyssVox(false))),
          u = mk(54, 24, 111, grow(T, abyssVox(true)));
        const all = (m: Model) => new Array<Model>(DIRS).fill(m);
        return { walk: [all(w), all(w), all(w)], up: all(u) };
      })(),
    },
    spike: mk(4, 4, 16, spikeVox),
    rspike: mk(4, 4, 13, rockVox),
    cspike: mk(4, 4, 14, cspikeVox),
    pturret: rot(11, 10, 9, pturretVox, HERO_TAG),
    mirror: mk(8, 8, 6, mirrorVox, HERO_TAG),
    puddle: [22, 26, 30, 34].map((R) => [0, 1, 2].map((ph) => puddle(R, ph))),
    gate: mk(28, 8, 32, gateVox),
    bars: mk(20, 3, 26, doorVox),
    potion: mk(6, 5, 6, (x, y, z) => (box(x, y, z, 0, 5, 0, 4, 0, 4) ? ((x === 2 || x === 3) && z >= 1 && z <= 3) || (z === 2 && x >= 1 && x <= 4) ? M.GREEN : M.WHITE : 0)),
    pipe: rot(16, 5, 9, pipeVox),
    barrel: mk(8, 8, 9, barrelVox),
    scrap: rot(12, 10, 6, scrapVox),
    console: rot(6, 12, 9, consoleVox),
    vat: mk(9, 9, 17, vatVox),
    server: rot(6, 10, 21, serverVox),
    generator: mk(12, 12, 14, generatorVox),
    lamp: mk(3, 3, 18, lampVox),
    wreck: rot(16, 10, 9, wreckVox),
    tire: mk(9, 9, 4, tireVox),
    column: mk(8, 8, 31, columnVox),
    crystal: mk(11, 11, 16, crystalVox),
    crate: rot(10, 8, 8, crateVox),
    comp: Object.fromEntries(COMP_IDS.map((id) => [id, rot(9, 9, 8, compVox(id), HERO_TAG)])) as Record<CompId, Model[]>,
    shrine: mk(10, 10, 27, shrineVox),
    altar: mk(14, 10, 16, altarVox),
    trader: mk(14, 14, 12, traderVox),
  };
}
