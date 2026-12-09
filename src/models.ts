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
  /** Raumflug: stumpfes Gestein in drei Tönen, Erzgestein in zwei, glühendes Erz */
  ROCK: 45,
  ROCK2: 46,
  ROCK3: 47,
  LODE: 48,
  LODE2: 49,
  ORE: 50,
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
def(M.GOLD, '#e8b830', 0.15);
def(M.NAVY, '#1d2440');
def(M.NAVY2, '#34406a');
def(M.HORN, '#141a2e');
def(M.BONE, '#a6bad2', 0.08);
def(M.R1, '#7a1c26');
def(M.R2, '#24262e');
def(M.R3, '#ff3448', 1);
def(M.ROCK, '#5f5d5b');
def(M.ROCK2, '#484746');
def(M.ROCK3, '#716e6a');
def(M.LODE, '#80604a');
def(M.LODE2, '#5e4737');
def(M.ORE, '#ffd24a', 0.9);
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

// ---------- Asteroiden und Treibgut ----------
/** Flugebene: so hoch liegt die Mitte von allem, was im Feld treibt oder fliegt (das Schiff fliegt auf 6 bis 16) */
const PLANE = 10;
/** Modell anheben: leere Schichten darunter, die Schattierung bleibt */
const lift = (m: Model, n: number): Model => (n <= 0 ? m : { w: m.w, d: m.d, h: m.h + n, L: [...new Array<null>(n).fill(null), ...m.L] });
/** Modell so anheben, dass seine Mitte auf der Flugebene liegt */
const afloat = (m: Model): Model => lift(m, Math.round(PLANE - m.h / 2));
/** leeres Modell für Plätze, die der Raumflug nicht mehr zeichnet */
const NONE: Voxel = () => 0;

type Facet = [number, number, number, number];
/** Brocken als Vielflach: n Schnittebenen um eine Kugel, die Richtungen gleichmässig verteilt und je Startwert verwackelt */
function facets(seed: number, n: number, rough = 0.3): Facet[] {
  const P: Facet[] = [];
  for (let i = 0; i < n; i++) {
    const zz = 1 - (2 * (i + 0.5)) / n,
      rr = Math.sqrt(1 - zz * zz),
      a = i * 2.39996 + hsh(seed, i, 1) * 1.5;
    P.push([Math.cos(a) * rr, Math.sin(a) * rr, zz, 1 - hsh(seed, i, 2) * rough]);
  }
  return P;
}
/** nach depth(): Nummer der nächsten Fläche und Abstand zur zweitnächsten (klein = Kante zwischen zwei Flächen) */
let fI = 0,
  fE = 0;
/** Tiefe unter der Oberfläche des Vielflachs (<= 0: aussen), Punkt in Einheiten des Radius */
function depth(P: Facet[], ux: number, uy: number, uz: number): number {
  let m = 9,
    m2 = 9;
  for (let i = 0; i < P.length; i++) {
    const p = P[i]!,
      v = p[3] - (ux * p[0] + uy * p[1] + uz * p[2]);
    if (v < m) {
      m2 = m;
      m = v;
      fI = i;
    } else if (v < m2) m2 = v;
  }
  fE = m2 - m;
  return m;
}

const ROCK_TONE = [M.ROCK, M.ROCK2, M.ROCK3];
/** Formen der Gesteinsbrocken: Startwert, Länge, Breite, Höhe */
const ROCKS = [
  [1, 14, 12, 9],
  [4, 12, 12, 10],
  [6, 16, 11, 8],
  [9, 13, 10, 8],
] as const;
/** Gesteinsbrocken (nur Hindernis): stumpfes Grau, jede Fläche in einem von drei Tönen, ein paar dunkle Poren. Masse 2rx x 2ry x 2rz. */
const chunkVox = (seed: number, rx: number, ry: number, rz: number): Voxel => {
  const P = facets(seed, 12, 0.34);
  return (x, y, z) => {
    if (depth(P, (x + 0.5 - rx) / rx, (y + 0.5 - ry) / ry, (z + 0.5 - rz) / rz) <= 0) return 0;
    const tone = ROCK_TONE[(fI + seed) % 3]!;
    return hsh(x + seed, y, z) > 0.92 ? M.ROCK2 : tone;
  };
};

/** Erzasteroid (Beute): warmes Erzgestein mit ein paar glühenden Erznestern */
const oreVox = (seed: number, rx: number, ry: number, rz: number): Voxel => {
  const P = facets(seed, 11);
  return (x, y, z) => {
    const d = depth(P, (x + 0.5 - rx) / rx, (y + 0.5 - ry) / ry, (z + 0.5 - rz) / rz);
    if (d <= 0) return 0;
    if (hsh((x >> 1) + seed, (y + 1) >> 1, z >> 1) > 0.86) return M.ORE;
    return fI % 3 === 0 ? M.LODE2 : hsh(x, y + seed, z) > 0.9 ? M.LODE2 : M.LODE;
  };
};

/** Reicher Asteroid (Beute): dunkles Gestein, an den Kanten jeder zweiten Fläche leuchten helle Erzadern */
const veinVox = (seed: number, rx: number, ry: number, rz: number): Voxel => {
  const P = facets(seed, 10);
  return (x, y, z) => {
    const d = depth(P, (x + 0.5 - rx) / rx, (y + 0.5 - ry) / ry, (z + 0.5 - rz) / rz);
    if (d <= 0) return 0;
    if (fE < 0.1 && fI % 2 === 0) return hsh(x, y, z + seed) > 0.75 ? M.WHITE : M.CYAN;
    return fI % 3 === 1 ? M.BLUEDARK : fI % 3 ? M.ROCK2 : M.ROCK;
  };
};

/** Geode (Beute): dunkle Schale mit Goldflecken, aus der aufgebrochenen Flanke ragen Kristallspitzen, ein Riss leuchtet */
const geodeVox = (seed: number, rx: number, ry: number, rz: number): Voxel => {
  const P = facets(seed, 9, 0.25);
  return (x, y, z) => {
    const ux = (x + 0.5 - rx) / rx,
      uy = (y + 0.5 - ry) / ry,
      uz = (z + 0.5 - rz) / rz;
    // Kristallspitzen ragen aus dem Bruch nach oben und vorn
    const kx = ux - 0.15,
      ky = uy - 0.3,
      kz = uz - 0.35;
    if (Math.abs(kx) + Math.abs(ky) < 0.3 * (1 - kz) && kz > -0.5 && kz < 1) return kx > 0 ? M.GLASS : M.VIOLET;
    if (Math.abs(kx + 0.42) + Math.abs(ky - 0.1) < 0.2 * (0.6 - kz) && kz > -0.5) return M.VIOLET;
    const d = depth(P, ux, uy, uz);
    if (d <= 0) return 0;
    // aufgebrochene Flanke: innen Kristall, der Rand der Schale bleibt stehen
    if (Math.hypot(kx, ky, kz) < 0.5) return Math.hypot(ux, uy, uz) < 0.55 ? ((x + y + z) % 3 ? M.VIOLET : M.GLASS) : 0;
    if (fE < 0.09 && fI % 3 === 0) return M.VIOLET;
    return hsh(x >> 1, (y >> 1) + seed, z >> 1) > 0.86 ? M.GOLD : fI % 2 ? M.LODE2 : M.DARK;
  };
};

/** Gasbrocken (Beute, explodiert): rissiger Brocken, in einer Mulde glüht eine Gasblase, ein paar Risse glimmen rot */
const gasVox = (seed: number, rx: number, ry: number, rz: number): Voxel => {
  const P = facets(seed, 9);
  return (x, y, z) => {
    const ux = (x + 0.5 - rx) / rx,
      uy = (y + 0.5 - ry) / ry,
      uz = (z + 0.5 - rz) / rz;
    // Gasblase in der Mulde
    const g = Math.hypot(ux - 0.1, uy - 0.25, uz - 0.4);
    if (g < 0.4) return g < 0.24 ? M.FLAME : M.ORANGE;
    const d = depth(P, ux, uy, uz);
    if (d <= 0 || g < 0.56) return 0;
    if (fE < 0.09 && fI % 3 === 0) return M.RED;
    return fI % 2 ? M.RUST : M.LODE2;
  };
};

/** Navigationsboje: kleine Doppelspitze mit Warnband, Licht oben und unten, kein Mast */
const buoyVox: Voxel = (x, y, z) => {
  const m = Math.abs(x - 3) + Math.abs(y - 3);
  if (m === 0 && (z === 0 || z === 10)) return M.ORANGE;
  if (z < 1 || z > 9) return 0;
  const w = z <= 5 ? (z - 1) * 0.75 : (9 - z) * 0.75;
  if (m > w) return 0;
  if (z === 5) return m === 3 ? M.ORANGE : M.HAZARD;
  return z > 5 ? M.CHROME : M.STEEL;
};

/** Wrack: aufgegebener Sondenrumpf. Kapsel mit Löchern, ein geknicktes Sonnensegel, ein Licht glimmt noch. */
const wreckVox: Voxel = (x, y, z) => {
  const dy = y - 5;
  // Sonnensegel: hängt schief an einer Strebe
  if (x >= 4 && x <= 8 && dy <= -3 && z === Math.max(1, 4 + Math.round((dy + 3) * 0.7))) return dy === -3 ? M.STEEL : (x + y) % 2 ? M.BLUEDARK : M.DARK;
  // abgerissene Strebe auf der anderen Seite
  if (x === 6 && dy >= 3 && dy <= 4 && z === 3) return M.STEEL;
  const e = ((x - 7.5) / 7.4) ** 2 + (dy / 2.9) ** 2 + ((z - 3) / 2.9) ** 2;
  if (e > 1) return 0;
  // Löcher im Rumpf und ein offenes Heck
  if (hsh(x >> 1, y >> 1, z >> 1) > 0.8 || (x <= 2 && Math.abs(dy) < 1.5)) return e < 0.45 ? M.DARK : 0;
  if (x === 13 && dy === 0 && z === 3) return M.RED;
  if (e < 0.5) return M.DARK;
  return x % 5 === 0 ? M.DARK : hsh(x, y, z) > 0.7 ? M.RUST : z >= 4 ? M.STEEL : M.GUN;
};

const SHARD = [
  [5, 5, 8, 2.2, 0, 0],
  [1.8, 7.6, 5, 1.3, -0.2, 0.1],
  [8.4, 2.6, 5, 1.3, 0.22, -0.12],
  [8, 8.2, 3.5, 1.1, 0.2, 0.2],
] as const;
/** Kristallgruppe: frei schwebende Doppelspitzen aus violettem Glas, die grosse in der Mitte, drei kleine schräg daneben */
const crystalVox: Voxel = (x, y, z) => {
  const dz = z - 8;
  for (const [cx, cy, hh, r, lx, ly] of SHARD) {
    const t = 1 - Math.abs(dz) / hh;
    if (t <= 0) continue;
    const dx = x - cx - dz * lx,
      dy = y - cy - dz * ly,
      m = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dx + dy) * 0.75),
      w = r * Math.min(1, t * 1.5);
    if (m > w) continue;
    if (t < 0.22) return M.WHITE;
    return dx > 0.4 && dy < 0.4 ? M.GLASS : M.VIOLET;
  }
  return 0;
};

export interface FoeModels {
  walk: Model[][];
  up: Model[];
}

export interface Models {
  /** Schiff des Spielers: 3 Triebwerksbilder je 16 Richtungen, normal oder verwandelt, je Ausbaustufe; erst bei Bedarf gebaut */
  hero(id: MechId, ult: boolean, tier: 0 | 1 | 2): Model[][];
  /** dasselbe Schiff als Rivale im Duell */
  rival(id: MechId, ult: boolean, tier: 0 | 1 | 2): Model[][];
  /** Felsstachel (Bohrer), Wachturm (Bastion, 16 Richtungen), Spiegeldrohne (Prisma) */
  rspike: Model;
  /** Kristallstachel (Kristallherz) */
  cspike: Model;
  pturret: Model[];
  mirror: Model;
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
  /** Raumflug: treibende Gesteinsbrocken (mehrere Formen) und leuchtende Navigationsboje */
  rock: Model[];
  buoy: Model;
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
/** Rezept einmal ins Gitter schreiben: die 16 Drehungen lesen dann nur noch nach, statt das Rezept je Voxel neu zu rechnen */
function grid(w: number, d: number, h: number, f: Voxel): Grid {
  const g = new Uint8Array(w * d * h);
  for (let z = 0; z < h; z++) for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) g[(z * d + y) * w + x] = f(x, y, z);
  return { w, d, h, g };
}

/** Spieler-Lack auf Rivalen-Lack umfärben */
const RIVAL_MAT: Record<number, number> = { [M.P1]: M.R1, [M.P2]: M.R2, [M.P3]: M.R3 };
const toRival = (m: number): number => RIVAL_MAT[m] ?? m;

/** Welche Materialien leuchten: sie gewinnen beim Drehen, damit Lichter und Triebwerke nicht ausfallen */
const lit = (m: number): boolean => (MATS[m]?.em ?? 0) >= 0.8;
/**
 * Gitter in alle Richtungen drehen, feiner als rot(): je Zielvoxel vier Proben statt einer. Gefüllt ist es ab zwei Treffern,
 * es gewinnt das häufigste Material, bei Gleichstand das leuchtende. So bleiben dünne Flügel, Arme und Rohre auch schräg ganz.
 */
function rotFine(G: Grid, tag: number): Model[] {
  const { w, d, h, g } = G,
    S = Math.ceil(Math.hypot(w, d)),
    out: Model[] = [],
    src = new Int32Array(4);
  for (let k = 0; k < DIRS; k++) {
    const a = (k / DIRS) * Math.PI * 2,
      c = Math.cos(a),
      sn = Math.sin(a);
    const R = new Uint8Array(S * S * h);
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        // die vier Quellspalten dieser Zielspalte
        for (let q = 0; q < 4; q++) {
          const u = x + (q & 1 ? 0.75 : 0.25) - S / 2,
            v = y + (q & 2 ? 0.75 : 0.25) - S / 2;
          const lx = Math.floor(c * u + sn * v + w / 2),
            ly = Math.floor(-sn * u + c * v + d / 2);
          src[q] = lx < 0 || ly < 0 || lx >= w || ly >= d ? -1 : ly * w + lx;
        }
        for (let z = 0; z < h; z++) {
          let best = 0,
            bc = 0,
            fill = 0;
          for (let q = 0; q < 4; q++) {
            const m = src[q]! < 0 ? 0 : g[z * d * w + src[q]!]!;
            if (!m) continue;
            fill++;
            let cnt = 0;
            for (let p = 0; p < 4; p++) if (src[p]! >= 0 && g[z * d * w + src[p]!] === m) cnt++;
            if (cnt > bc || (cnt === bc && lit(m) && !lit(best))) (best = m), (bc = cnt);
          }
          if (fill >= 2) R[(z * S + y) * S + x] = best;
        }
      }
    out.push(mk(S, S, h, (x, y, z) => R[(z * S + y) * S + x]!, tag));
  }
  return out;
}

/**
 * Die drei Triebwerksbilder eines Schiffs in allen Richtungen. Als Rivale im Rivalen-Lack und ohne Leuchtkante.
 * Schiffe sind in Endgrösse modelliert (heroes.ts) und bringen die Anbauten ihrer Ausbaustufe selbst mit:
 * kein Verschlanken mehr, das hätte Flügel und Ausleger gestaucht.
 */
function heroSet(id: MechId, ult: boolean, tier: 0 | 1 | 2, rival = false): Model[][] {
  const H = HERO[id];
  return [-1, 0, 1].map((fr) => {
    const v = H.vox(fr, ult, tier);
    return rotFine(grid(H.w, H.d, H.h, rival ? (x, y, z) => toRival(v(x, y, z)) : v), rival ? 255 : HERO_TAG);
  });
}

/** Gesteinsbrocken: vier Formen, jede in vier Drehungen (die Drehung eines Brockens wählt die Form mit) */
function rocks(): Model[] {
  const forms = ROCKS.map(([s, w, d, h]) => rot(w, d, h, chunkVox(s, w / 2, d / 2, h / 2)));
  return Array.from({ length: DIRS }, (_, k) => afloat(forms[k % forms.length]![k]!));
}

export function buildModels(): Models {
  const B = 1.4;
  const none = mk(1, 1, 1, NONE);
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
      crate: still(afloat(mk(12, 11, 9, oreVox(8, 6, 5.5, 4.5)))),
      crate2: still(afloat(mk(13, 12, 10, veinVox(6, 6.5, 6, 5)))),
      vault: still(afloat(mk(17, 15, 13, geodeVox(1, 8.5, 7.5, 6.5)))),
      tnt: still(afloat(mk(11, 10, 9, gasVox(8, 5.5, 5, 4.5)))),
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
    rspike: mk(4, 4, 13, rockVox),
    cspike: mk(4, 4, 14, cspikeVox),
    pturret: rot(11, 10, 9, pturretVox, HERO_TAG),
    mirror: mk(8, 8, 6, mirrorVox, HERO_TAG),
    // der Ausgang ist ein Wurmloch, das der Renderer zeichnet: Tor und Gitter sind nur noch Platzhalter
    gate: none,
    bars: none,
    potion: mk(6, 5, 6, (x, y, z) => (box(x, y, z, 0, 5, 0, 4, 0, 4) ? ((x === 2 || x === 3) && z >= 1 && z <= 3) || (z === 2 && x >= 1 && x <= 4) ? M.GREEN : M.WHITE : 0)),
    // Hallen-Deko aus der Zeit vor dem Raumflug: nicht mehr im Feld, nur noch Platzhalter
    pipe: [none],
    barrel: none,
    scrap: [none],
    console: [none],
    vat: none,
    server: [none],
    generator: none,
    lamp: none,
    tire: none,
    column: none,
    crate: [none],
    wreck: rot(16, 11, 7, wreckVox).map(afloat),
    crystal: afloat(mk(11, 11, 17, crystalVox)),
    rock: rocks(),
    buoy: afloat(mk(7, 7, 11, buoyVox)),
    comp: Object.fromEntries(COMP_IDS.map((id) => [id, rot(9, 9, 8, compVox(id), HERO_TAG)])) as Record<CompId, Model[]>,
    shrine: mk(10, 10, 27, shrineVox),
    altar: mk(14, 10, 16, altarVox),
    trader: mk(14, 14, 12, traderVox),
  };
}
