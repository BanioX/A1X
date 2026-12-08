// Modelle für Sprite Stacking: jedes Objekt ist ein Stapel Pixelschichten aus einem Voxel-Rezept.
// Ein Pixel trägt Material (Rot-Kanal), Helligkeit (Grün-Kanal) und Objekt-/Leucht-Tag (Blau-Kanal).
// Rezepte schauen nach +x (vorne), y ist seitlich, z ist oben.
import type { FoeKind } from './foes';
import { DEFAULT_SKIN, SKINS, type MechId, type SkinId } from './arsenal';

export type RGB = [number, number, number];

/** Schrägansicht: Bodenebene gestaucht (Q), Höhe je Schicht (Z) */
export const Q = 0.55;
export const Z = 0.85;

/** Blau-Kanal-Tags für Renderer (Umriss & Leuchtumrandung) */
export const TAG_OBJ = 255;
export const TAG_CRATE = 210;
export const TAG_TCRATE = 212;
export const TAG_ITEM_GREEN = 214;
export const TAG_ITEM_GOLD = 216;
export const TAG_ITEM_VIOLET = 218;
export const TAG_ULT = 220;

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
  MAGENTA: 26,
  CRIMSON: 27,
  GOLD: 28,
  NEONGREEN: 29,
  FLOOR: 30,
  CLIFF: 31,
  WALLTOP: 32,
  STEP: 33,
  TAXI: 34,
  BRICK: 35,
  SAKURA: 36,
  VOID: 37,
  HERO1: 38,
  HERO2: 39,
  HERO_GLOW: 64,
  HERO_ACCENT: 65,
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
def(M.MAGENTA, '#ff38b8', 1);
def(M.CRIMSON, '#d8243c');
def(M.GOLD, '#ffc838', 0.55);
def(M.NEONGREEN, '#28ff70', 1);
def(M.FLOOR, '#7c8088');
def(M.CLIFF, '#4c5058');
def(M.WALLTOP, '#3a3e48');
def(M.STEP, '#9aa0aa');
def(M.TAXI, '#e8b422');
def(M.BRICK, '#783a2e');
def(M.SAKURA, '#ff88b8', 0.7);
def(M.VOID, '#141022');

export function applyMechSkin(mechId: MechId, skinId: SkinId): void {
  const base = DEFAULT_SKIN[mechId];
  const sk = SKINS[skinId] ?? SKINS.default;
  def(M.HERO1, sk.c1 ?? base.c1, 0);
  def(M.HERO2, sk.c2 ?? base.c2, 0);
  def(M.HERO_GLOW, sk.glow ?? base.glow, 1);
  def(M.HERO_ACCENT, sk.acc ?? base.acc, 0.25);
}
applyMechSkin('android', 'default');

export function hsh(x: number, y: number, z: number): number {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1442695041)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

type Voxel = (x: number, y: number, z: number) => number;

export function mk(w: number, d: number, h: number, f: Voxel, tag = TAG_OBJ): Model {
  const F: Voxel = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= w || y >= d || z >= h ? 0 : f(x, y, z));
  const L: (HTMLCanvasElement | null)[] = [];
  for (let z = 0; z < h; z++) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = d;
    const g = c.getContext('2d')!;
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

function rot(w: number, d: number, h: number, f: Voxel, tag = TAG_OBJ): Model[] {
  const S = Math.ceil(Math.hypot(w, d)),
    out: Model[] = [];
  for (let k = 0; k < DIRS; k++) {
    const a = (k / DIRS) * Math.PI * 2,
      c = Math.cos(a),
      sn = Math.sin(a);
    out.push(
      mk(
        S,
        S,
        h,
        (x, y, z) => {
          const u = x + 0.5 - S / 2,
            v = y + 0.5 - S / 2;
          const lx = Math.floor(c * u + sn * v + w / 2),
            ly = Math.floor(-sn * u + c * v + d / 2);
          return lx < 0 || ly < 0 || lx >= w || ly >= d ? 0 : f(lx, ly, z);
        },
        tag,
      ),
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

const box = (x: number, y: number, z: number, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
  x >= x0 && x <= x1 && y >= y0 && y <= y1 && z >= z0 && z <= z1;

// ---------- Spieler-Mechs (Heroische 2-Teil-Rigs: Unterkörper + 360°-Oberkörper) ----------
/** Basis-Android für Gegner (Soldat, Wächter, Schwer, Scharfschütze) */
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

// 1) VX-01 Seraph-Frame (20x18x11 + 22x20x20)
const seraphLower =
  (step: number): Voxel =>
  (x, y, z) => {
    const lx = 8.5 + step * 2.5,
      rx = 8.5 - step * 2.5;
    // Gepanzerte Mecha-Stiefel & Fersen-Düsen
    if (z <= 2) {
      if ((y >= 5 && y <= 7 && x >= lx - 1.5 && x <= lx + 3) || (y >= 10 && y <= 12 && x >= rx - 1.5 && x <= rx + 3)) {
        if (x < lx - 0.5 && x < rx - 0.5 && z === 1) return M.HERO_GLOW;
        return z === 0 ? M.DARK : M.HERO2;
      }
    }
    // Beinschienen & Knie-Klingen
    if (z >= 3 && z <= 8) {
      if (y >= 5 && y <= 7 && Math.abs(x - lx) <= 1.4) return z === 6 && x >= lx + 0.5 ? M.HERO_ACCENT : z === 5 ? M.CHROME : M.HERO1;
      if (y >= 10 && y <= 12 && Math.abs(x - rx) <= 1.4) return z === 6 && x >= rx + 0.5 ? M.HERO_ACCENT : z === 5 ? M.CHROME : M.HERO1;
      if (z >= 6 && z <= 7 && ((y >= 5 && y <= 7 && Math.abs(x - (lx + 2)) < 0.9) || (y >= 10 && y <= 12 && Math.abs(x - (rx + 2)) < 0.9))) return M.HERO_ACCENT;
    }
    // Hüftschürzen & Becken
    if (box(x, y, z, 6, 11, 4, 13, 8, 10)) {
      if (z === 10 && x === 11 && (y === 8 || y === 9)) return M.HERO_GLOW;
      if (y === 4 || y === 13) return M.HERO2;
      return M.GUN;
    }
    return 0;
  };

const seraphUpper: Voxel = (x, y, z) => {
  // Taille (z=0 überlappt mit lower z=10)
  if (box(x, y, z, 8, 13, 6, 13, 0, 2)) return z === 1 && x === 13 && (y === 9 || y === 10) ? M.HERO_GLOW : M.GUN;
  // Breite V-Brust mit Reaktorkern
  if (box(x, y, z, 7, 14, 5, 14, 3, 11)) {
    if (x === 14 && y >= 9 && y <= 10 && z >= 6 && z <= 8) return M.HERO_GLOW;
    if (x === 14 && (z === 4 || z === 10)) return M.HERO_ACCENT;
    if (z >= 9 && (y <= 6 || y >= 13)) return M.HERO2;
    return M.HERO1;
  }
  // Hohe abgeschrägte Schulterpanzer
  if (box(x, y, z, 7, 14, 2, 5, 8, 13) || box(x, y, z, 7, 14, 14, 17, 8, 13)) {
    if (z >= 12) return M.HERO_ACCENT;
    if (x === 14 && z === 10) return M.HERO_GLOW;
    return M.HERO2;
  }
  // Zwillings-Jetpack hinten
  if (box(x, y, z, 2, 6, 5, 8, 4, 12) || box(x, y, z, 2, 6, 11, 14, 4, 12)) {
    if (x === 2 && z <= 6) return M.HERO_GLOW;
    return z >= 11 ? M.HERO_ACCENT : M.DARK;
  }
  // Rechts: langes Doppel-Plasmagewehr
  if (box(x, y, z, 7, 21, 15, 18, 4, 7)) {
    if (x >= 20) return M.HERO_GLOW;
    if (z === 7 && x >= 12) return M.HERO_ACCENT;
    return y === 16 || y === 17 ? M.DARK : M.GUN;
  }
  // Links: Unterarm-Energieklinge
  if (box(x, y, z, 8, 18, 1, 4, 4, 8)) {
    if (y === 1 || x >= 16) return M.HERO_GLOW;
    return M.HERO2;
  }
  // Helm mit Leuchtvisier & V-Kamm
  if (box(x, y, z, 8, 13, 7, 12, 12, 17)) {
    if (x === 13 && y >= 8 && y <= 11 && z === 14) return M.HERO_GLOW;
    return M.HERO2;
  }
  // Scharfer V-Kamm oben am Helm
  if (z >= 16 && z <= 19 && x >= 11 && x <= 14 && Math.abs(Math.abs(y - 9.5) - (z - 15.5) * 1.1) < 1.1) return M.HERO_ACCENT;
  return 0;
};

const seraphUltUpper: Voxel = (x, y, z) => {
  const b = seraphUpper(x - 2, y - 3, z);
  if (b) return b;
  // 6-fedrige Energie-Lichtflügel hinten
  const dy = Math.abs(y - 12.5);
  if (x >= 0 && x <= 7 && dy >= 4 && dy <= 12) {
    const f1 = Math.abs(z - (5 + dy * 1.1)) < 1.3;
    const f2 = Math.abs(z - (1 + dy * 0.9)) < 1.1;
    const f3 = Math.abs(z - (9 + dy * 0.8)) < 1.1;
    if (f1 || f2 || f3) return dy > 9.5 ? M.HERO_ACCENT : M.HERO_GLOW;
  }
  // Schwebender Halo über dem Helm
  if (z === 20 && Math.abs(Math.hypot(x - 12.5, y - 12.5) - 4) < 1.1) return M.HERO_ACCENT;
  return 0;
};

// 2) RX-88 Cerberus-Panzer (24x20x9 + 24x20x12)
const cerberusLower =
  (step: number): Voxel =>
  (x, y, z) => {
    // 6x6 Räder (3 Paare) mit Chromfelgen
    for (const wx of [4, 11.5, 19])
      for (const [y0, y1] of [
        [0, 2],
        [17, 19],
      ] as const)
        if (y >= y0 && y <= y1) {
          const r = Math.hypot(x - wx, z - 2.6);
          if (r <= 2.9) return r < 1.2 ? M.CHROME : Math.round(Math.atan2(z - 2.6, x - wx) * 2 + step * 1.3) & 1 ? M.RUBBER : M.DARK;
        }
    // Kotflügel über den Rädern
    if (box(x, y, z, 1, 21, 0, 3, 5, 6) || box(x, y, z, 1, 21, 16, 19, 5, 6)) return M.HERO2;
    // Gepanzerte Wanne + Keil-Rammsporn vorn
    if (box(x, y, z, 1, 22, 3, 16, 2, 8)) {
      if (x >= 20) {
        if (z === 4) return M.HERO_ACCENT;
        if (z === 6 && (y === 5 || y === 14)) return M.HERO_GLOW;
        return z <= 5 ? M.GUN : M.HERO2;
      }
      if (z === 8) return M.HERO1;
      return M.DARK;
    }
    // Doppelauspuff hinten
    if (box(x, y, z, 0, 2, 5, 6, 6, 8) || box(x, y, z, 0, 2, 13, 14, 6, 8)) return x === 0 ? M.ORANGE : M.CHROME;
    return 0;
  };

const cerberusUpper =
  (ult = false): Voxel =>
  (x, y, z) => {
    // Drehkranz (z=0) & Turm
    if (box(x, y, z, 4, 14, 4, 15, 0, 7)) {
      if (z === 7 && x >= 6 && x <= 9 && y >= 8 && y <= 11) return M.HERO_GLOW;
      if (x === 14 && (y === 6 || y === 13)) return M.HERO_GLOW;
      if (z === 0 || z === 7) return M.HERO2;
      return M.HERO1;
    }
    // Seitliche Raketenwerfer-Pods
    if (box(x, y, z, 5, 13, 1, 3, 2, 6) || box(x, y, z, 5, 13, 16, 18, 2, 6)) {
      if (x === 13) return z % 2 === 0 ? M.HERO_GLOW : M.HERO_ACCENT;
      return M.HERO2;
    }
    // Lange Zwillings-Schienenkanonen (oder Vierfach im Ult)
    if (box(x, y, z, 12, 23, 6, 7, 3, 5) || box(x, y, z, 12, 23, 12, 13, 3, 5)) {
      if (x >= 22) return M.HERO_GLOW;
      return x % 4 === 0 ? M.HERO_ACCENT : M.CHROME;
    }
    if (ult) {
      if (box(x, y, z, 11, 22, 2, 3, 4, 6) || box(x, y, z, 11, 22, 16, 17, 4, 6)) return x >= 21 ? M.FLAME : M.HERO_ACCENT;
      if (box(x, y, z, 4, 11, 6, 13, 8, 11)) return x === 11 ? M.FLAME : M.HERO2;
    } else if (box(x, y, z, 5, 9, 8, 11, 8, 10)) return z === 10 ? M.HERO_GLOW : M.CHROME;
    return 0;
  };

// 3) HX-7 Spectre-Gleiter (24x22x7 + 24x22x14)
const spectreLower: Voxel = (x, y, z) => {
  const cx = 11.5,
    cy = 10.5;
  // Doppelte Mag-Lev Schweberinge
  if (z <= 1) {
    const d = Math.hypot((x - cx) / 9, (y - cy) / 8);
    if (Math.abs(d - 0.85) < 0.14 || Math.abs(d - 0.45) < 0.14) return (x + y) % 2 ? M.HERO_GLOW : M.GLASS;
  }
  // Gepfeilte Delta-Sichelflügel
  if (z >= 2 && z <= 6) {
    const dy = Math.abs(y - cy);
    const xFront = 20 - dy * 1.1;
    const xBack = 4 + dy * 0.45;
    if (x >= xBack && x <= xFront && dy <= 10) {
      if (x >= xFront - 1.3) return M.HERO_GLOW;
      if (dy >= 8.5) return M.HERO_ACCENT;
      return z >= 5 ? M.HERO1 : M.HERO2;
    }
  }
  return 0;
};

const spectreUpper =
  (ult = false): Voxel =>
  (x, y, z) => {
    const cy = 10.5;
    // Kantiger Stealth-Rumpf
    if (z <= 6 && Math.abs(y - cy) <= 5 - Math.max(0, x - 14) * 0.45 && x >= 3 && x <= 22) {
      if (x >= 20) return M.HERO_ACCENT;
      return z >= 4 ? M.HERO1 : M.HERO2;
    }
    // Langgezogene Cockpit-Kanzel
    if (z >= 4 && z <= 9 && x >= 8 && x <= 18 && Math.abs(y - cy) <= 3.2 - (z - 4) * 0.4) return M.HERO_GLOW;
    // Schräge Doppelleitwerke hinten
    if (z >= 5 && z <= 13 && x >= 1 && x <= 7 && (Math.abs(y - 5.5) <= 1.2 || Math.abs(y - 15.5) <= 1.2)) {
      return z >= 12 ? M.HERO_GLOW : M.HERO2;
    }
    // Flügelspitzen-Laser-Pods
    if (box(x, y, z, 8, 22, 1, 3, 1, 3) || box(x, y, z, 8, 22, 18, 20, 1, 3)) {
      if (x >= 21) return M.HERO_GLOW;
      return M.DARK;
    }
    if (ult) {
      // Schwebender Singularitäts-Energiekern + Halo
      const rCore = Math.hypot(x - 11, y - cy, z - 14);
      if (rCore <= 2.3) return M.HERO_GLOW;
      if (z === 14 && Math.abs(Math.hypot(x - 11, y - cy) - 5.5) < 1.1) return M.HERO_ACCENT;
    }
    return 0;
  };

// 4) AX-9 Valkyrie-Exo (20x20x12 + 24x22x20)
const valkyrieLower: Voxel = (x, y, z) => {
  // Schubdüsen-Stiefel & Kniefinnen
  for (const [y0, y1] of [
    [6, 8],
    [11, 13],
  ] as const) {
    if (y >= y0 && y <= y1) {
      if (z <= 2 && x >= 7 && x <= 12) return z === 0 ? M.HERO_GLOW : M.HERO2;
      if (z >= 3 && z <= 9 && x >= 8 && x <= 11) return z === 6 && x === 11 ? M.HERO_ACCENT : M.HERO1;
    }
  }
  if (box(x, y, z, 7, 12, 5, 14, 9, 11)) return x === 12 ? M.HERO_ACCENT : M.HERO2;
  return 0;
};

const valkyrieUpper =
  (ult = false): Voxel =>
  (x, y, z) => {
    // Taille & skulpturierte Flugpanzer-Brust mit Diamant-Reaktorkern
    if (box(x, y, z, 8, 13, 7, 14, 0, 2)) return M.HERO2;
    if (box(x, y, z, 7, 15, 6, 15, 3, 11)) {
      if (x === 15 && Math.abs(y - 10.5) + Math.abs(z - 7) <= 2.2) return M.HERO_GLOW;
      if (z === 4 || z === 10) return M.HERO_ACCENT;
      return M.HERO1;
    }
    // Schulter-Mikroraketen-Pods
    if (box(x, y, z, 7, 14, 2, 5, 8, 13) || box(x, y, z, 7, 14, 16, 19, 8, 13)) {
      if (x === 14) return z % 2 ? M.HERO_GLOW : M.HERO_ACCENT;
      return M.HERO2;
    }
    // Beide Arme mit leuchtenden Repulsoren nach vorn
    if (box(x, y, z, 9, 19, 2, 4, 4, 7) || box(x, y, z, 9, 19, 17, 19, 4, 7)) {
      if (x >= 18) return M.HERO_GLOW;
      return x >= 15 ? M.HERO_ACCENT : M.HERO1;
    }
    // Gepfeilte Rücken-Tragflächen + Zwillingsdüsen
    if (box(x, y, z, 1, 6, 4, 8, 5, 13) || box(x, y, z, 1, 6, 13, 17, 5, 13)) {
      if (x <= 2) return M.HERO_GLOW;
      return z >= 11 ? M.HERO_ACCENT : M.STEEL;
    }
    if (ult) {
      // 4-Flügel Buster-Modul + Zwillings-Schulterkanonen nach vorn
      const dy = Math.abs(y - 10.5);
      if (x >= 0 && x <= 6 && dy >= 5 && dy <= 10.5 && (Math.abs(z - (5 + dy)) < 1.6 || Math.abs(z - (15 - dy * 0.6)) < 1.5)) return M.HERO_ACCENT;
      if (box(x, y, z, 8, 22, 4, 5, 13, 15) || box(x, y, z, 8, 22, 16, 17, 13, 15)) return x >= 21 ? M.HERO_GLOW : M.HERO_ACCENT;
    }
    // Aerodynamischer Helm
    if (box(x, y, z, 8, 14, 8, 13, 12, 18)) {
      if (x === 14 && (y === 9 || y === 12) && z === 15) return M.HERO_GLOW;
      if (x >= 12 && z >= 13 && z <= 16 && y >= 9 && y <= 12) return M.HERO_ACCENT;
      return M.HERO1;
    }
    return 0;
  };

// 5) SX-4 Widower-Läufer (26x26x11 + 22x20x13)
const widowerLower =
  (step: number): Voxel =>
  (x, y, z) => {
    const cx = 12.5,
      cy = 12.5;
    if (box(x, y, z, 8, 17, 8, 17, 5, 10)) return z >= 9 ? M.HERO2 : M.DARK;
    for (const [sx, sy] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ] as const) {
      const ph = (sx * sy > 0 ? step : -step) * 1.4;
      for (let t = 0; t <= 1; t += 0.08) {
        const lx = cx + sx * (3.5 + t * 8) + ph,
          ly = cy + sy * (3.5 + t * 8),
          lz = t < 0.45 ? 6 + t * 8 : 9.6 - (t - 0.45) * 17;
        if (Math.abs(x - lx) < 1.1 && Math.abs(y - ly) < 1.1 && Math.abs(z - lz) < 1.2) {
          if (Math.abs(t - 0.45) < 0.1) return M.HERO_GLOW;
          return t > 0.78 ? M.CHROME : t < 0.45 ? M.HERO2 : M.HERO1;
        }
      }
    }
    return 0;
  };

const widowerUpper =
  (ult = false): Voxel =>
  (x, y, z) => {
    // Breiter Raubspinnen-Kopf
    if (box(x, y, z, 5, 17, 5, 14, 0, 7)) {
      if (x === 17 && z >= 3 && z <= 5 && (y === 6 || y === 8 || y === 11 || y === 13)) return M.HERO_GLOW;
      if (z === 7) return M.HERO2;
      return M.HERO1;
    }
    // Mandibel-Gatlings vorn
    if (box(x, y, z, 14, 21, 4, 6, 2, 4) || box(x, y, z, 14, 21, 13, 15, 2, 4)) return x === 21 ? M.HERO_GLOW : M.CHROME;
    // Doppel-Plasmamörser auf dem Rücken
    if (box(x, y, z, 4, 13, 6, 8, 8, 12) || box(x, y, z, 4, 13, 11, 13, 8, 12)) return x === 13 || z === 12 ? M.HERO_GLOW : M.HERO2;
    if (ult) {
      // 4 aufgerichtete Plasmadornen / Tesla-Spulen
      for (const [px, py] of [
        [5, 4],
        [5, 15],
        [12, 4],
        [12, 15],
      ] as const) {
        if (Math.abs(x - px) <= 1 && Math.abs(y - py) <= 1 && z >= 7 && z <= 15) return z >= 13 ? M.HERO_GLOW : M.HERO_ACCENT;
      }
    }
    return 0;
  };

// 6) TX-99 Dreadnought-Titan (24x22x13 + 26x24x20)
const dreadnoughtLower =
  (step: number): Voxel =>
  (x, y, z) => {
    const lx = 11.5 + step * 2,
      rx = 11.5 - step * 2;
    // Schwere 3-Klauen-Panzerfüsse
    if (z <= 2) {
      if ((y >= 4 && y <= 8 && x >= lx - 2 && x <= lx + 3) || (y >= 13 && y <= 17 && x >= rx - 2 && x <= rx + 3)) return z === 0 ? M.DARK : M.HERO2;
    }
    // Massive Beine & Knie-Schilder mit Akzentstreifen
    if (z >= 3 && z <= 10) {
      if (y >= 5 && y <= 8 && Math.abs(x - lx) <= 2) return z >= 6 && z <= 8 && x >= lx + 1 ? M.HERO_ACCENT : M.HERO1;
      if (y >= 13 && y <= 17 && Math.abs(x - rx) <= 2) return z >= 6 && z <= 8 && x >= rx + 1 ? M.HERO_ACCENT : M.HERO1;
    }
    // Gepanzerte Hüfte
    if (box(x, y, z, 8, 15, 5, 16, 10, 12)) return x === 15 && z === 11 ? M.HERO_ACCENT : M.HERO2;
    return 0;
  };

const dreadnoughtUpper =
  (ult = false): Voxel =>
  (x, y, z) => {
    // Bunker-Torso mit Schlitz-Visier & Reaktorgitter
    if (box(x, y, z, 7, 17, 5, 18, 0, 14)) {
      if (x === 17 && y >= 9 && y <= 14 && z >= 11 && z <= 12) return M.HERO_GLOW;
      if (x === 17 && y >= 9 && y <= 14 && z >= 4 && z <= 8) return ult ? M.FLAME : M.HERO_GLOW;
      if (z === 0 || z === 14) return M.HERO_ACCENT;
      return M.HERO1;
    }
    // Riesige geschichtete Festungs-Schulterpanzer
    if (box(x, y, z, 6, 16, 1, 5, 7, 15) || box(x, y, z, 6, 16, 18, 22, 7, 15)) {
      if (z >= 14) return M.HERO_ACCENT;
      return M.HERO2;
    }
    // Linker Arm: Rotations-Flakkanone
    if (box(x, y, z, 9, 24, 1, 4, 3, 7)) return x >= 23 ? M.HERO_GLOW : x % 3 === 0 ? M.CHROME : M.DARK;
    // Rechter Arm: Schwerer Thermal-Flammenwerfer
    if (box(x, y, z, 9, 23, 19, 22, 3, 7)) return x >= 22 ? M.FLAME : M.HERO2;
    // Schulter-Schienenkanonen oben
    const maxLen = ult ? 25 : 19;
    if (box(x, y, z, 7, maxLen, 2, 4, 16, 19) || box(x, y, z, 7, maxLen, 19, 21, 16, 19)) {
      if (x >= maxLen - 1) return M.HERO_GLOW;
      return ult ? M.HERO_ACCENT : M.GUN;
    }
    // Gepanzerter Geschütz-Kopf
    if (box(x, y, z, 8, 14, 9, 14, 15, 18)) return z === 18 ? M.HERO_GLOW : M.HERO2;
    return 0;
  };

/** Schwebender Begleit-Waffen-Pod */
const wingPodVox: Voxel = (x, y, z) => {
  if (box(x, y, z, 1, 5, 2, 5, 1, 5)) return x === 5 ? M.HERO_GLOW : M.HERO1;
  if (box(x, y, z, 4, 7, 3, 4, 2, 3)) return x === 7 ? M.HERO_GLOW : M.CHROME;
  if (z === 5 && x === 2) return M.HERO_ACCENT;
  return 0;
};

// ---------- Gegner & Kisten ----------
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

const tankVox =
  (step: number): Voxel =>
  (x, y, z) => {
    if ((y <= 2 || y >= 9) && x >= 0 && x <= 13 && z <= 3) return (x + step * 2) % 3 === 0 ? M.DARK : M.RUBBER;
    if (box(x, y, z, 1, 12, 2, 9, 3, 5)) return M.OLIVE;
    if (box(x, y, z, 3, 9, 3, 8, 6, 8)) return z === 8 && x === 9 ? M.RED : M.OLIVE;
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

const crateVox: Voxel = (x, y, z) => {
  if (!box(x, y, z, 0, 9, 0, 7, 0, 7)) return 0;
  const edge = (x === 0 || x === 9 ? 1 : 0) + (y === 0 || y === 7 ? 1 : 0) + (z === 0 || z === 7 ? 1 : 0);
  if (edge >= 2) return M.GOLD;
  if (z === 4 && (x === 9 || y === 7)) return M.ORANGE;
  return (x + z) % 4 < 2 ? M.HAZARD : M.DARK;
};

const tcrateVox: Voxel = (x, y, z) => {
  if (!box(x, y, z, 0, 10, 0, 8, 0, 9)) return 0;
  const edge = (x === 0 || x === 10 ? 1 : 0) + (y === 0 || y === 8 ? 1 : 0) + (z === 0 || z === 9 ? 1 : 0);
  if (edge >= 2) return M.CYAN;
  if (z >= 4 && z <= 6 && (x === 10 || y === 8 || x === 0 || y === 0)) return M.MAGENTA;
  if (z === 9 && x >= 3 && x <= 7 && y >= 2 && y <= 6) return M.CYAN;
  return M.VOID;
};

// ---------- Bosse ----------
/** Orbital-Koloss */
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
    if (z >= 50 && z < 70 && Math.abs(ax - 3.5 - (z - 50) * 0.25) < 0.9 && Math.abs(fy - 1) < 0.9) return z > 66 ? M.RED : M.STEEL;
    return 0;
  };

/** Neon-Overlord: Cyber-Mantel, Neon-Visier, Doppel-Plasmaklingen */
const overlordVox =
  (step: number, up: boolean): Voxel =>
  (x, y, z) => {
    const lx = 7 + step,
      rx = 7 - step;
    if (z <= 5 && ((y >= 4 && y <= 5 && Math.abs(x - lx) <= 1) || (y >= 8 && y <= 9 && Math.abs(x - rx) <= 1))) return M.DARK;
    // Cyber-Mantel & Torso
    if (box(x, y, z, 4, 9, 3, 10, 6, 14)) {
      if (x === 9 && (y === 6 || y === 7) && z >= 9 && z <= 12) return M.MAGENTA;
      if (z === 14 && (y === 3 || y === 10)) return M.CYAN;
      return M.VOID;
    }
    // Breite Schultern
    if (box(x, y, z, 5, 9, 1, 12, 13, 15)) return y <= 2 || y >= 11 ? M.MAGENTA : M.DARK;
    // Doppel-Plasmaklingen
    if (up) {
      if (box(x, y, z, 7, 15, 0, 1, 12, 16) || box(x, y, z, 7, 15, 12, 13, 12, 16)) return x >= 12 ? M.MAGENTA : M.CYAN;
    } else {
      if (box(x, y, z, 6, 13, 0, 1, 9, 11) || box(x, y, z, 6, 13, 12, 13, 9, 11)) return x >= 11 ? M.CYAN : M.STEEL;
    }
    // Kopf & Visier
    if (box(x, y, z, 5, 8, 5, 8, 15, 18)) return x === 8 && z === 17 ? M.CYAN : M.DARK;
    return 0;
  };

/** Mecha-Ronin: Samurai-Kabuto, Schulterpanzer, langes Plasma-Katana */
const roninVox =
  (step: number, up: boolean): Voxel =>
  (x, y, z) => {
    const lx = 7 + step,
      rx = 7 - step;
    if (z <= 5 && ((y >= 4 && y <= 5 && Math.abs(x - lx) <= 1.2) || (y >= 9 && y <= 10 && Math.abs(x - rx) <= 1.2))) return M.DARK;
    if (box(x, y, z, 5, 9, 4, 10, 6, 14)) {
      if (x === 9 && z === 10) return M.GOLD;
      return M.CRIMSON;
    }
    // Samurai-Schulterplatten
    if (box(x, y, z, 4, 10, 1, 3, 11, 15) || box(x, y, z, 4, 10, 11, 13, 11, 15)) return z === 15 ? M.GOLD : M.CRIMSON;
    // Plasma-Katana rechts
    if (up) {
      if (box(x, y, z, 8, 16, 11, 12, 13, 20) && Math.abs(z - (x + 4)) < 2) return M.SAKURA;
    } else if (box(x, y, z, 6, 16, 11, 12, 9, 10)) return x >= 10 ? M.SAKURA : M.CHROME;
    // Kabuto-Helm + goldenes V-Horn
    if (box(x, y, z, 5, 9, 5, 9, 15, 18)) return x === 9 && z === 16 ? M.CYAN : M.DARK;
    if (z >= 18 && z <= 20 && x >= 8 && Math.abs(Math.abs(y - 7) - (z - 18)) < 1.2) return M.GOLD;
    return 0;
  };

/** Code-Archon: schwebender Matrix-Kern mit 4 rotierenden Daten-Säulen */
const nexusVox =
  (up: boolean): Voxel =>
  (x, y, z) => {
    const cx = 7.5,
      cy = 7.5,
      cz = 8.5;
    const d = Math.abs(x - cx) + Math.abs(y - cy) + Math.abs(z - cz);
    if (d <= 5.5) return d > 4.2 ? M.NEONGREEN : M.VOID;
    // 4 äußere Daten-Monolithen
    for (const [ox, oy] of [
      [2, 2],
      [13, 2],
      [2, 13],
      [13, 13],
    ] as const) {
      if (Math.abs(x - ox) <= 1.2 && Math.abs(y - oy) <= 1.2 && z >= 3 && z <= (up ? 16 : 13)) return z % 3 === 0 ? M.NEONGREEN : M.DARK;
    }
    return 0;
  };

// ---------- Deko & Themen-Props ----------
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

// Neue Themen-Props
const holoVox: Voxel = (x, y, z) => {
  if (box(x, y, z, 0, 3, 2, 9, 0, 5)) return M.DARK;
  if (box(x, y, z, 1, 2, 0, 11, 6, 20)) {
    if (y === 0 || y === 11 || z === 6 || z === 20) return M.STEEL;
    return (y + z) % 3 === 0 ? M.MAGENTA : M.CYAN;
  }
  return 0;
};
const vendingVox: Voxel = (x, y, z) => {
  if (!box(x, y, z, 0, 5, 0, 8, 0, 15)) return 0;
  if (x === 5 && y >= 1 && y <= 6 && z >= 5 && z <= 13) return z % 2 === 0 ? M.CYAN : M.SAKURA;
  if (x === 5 && y >= 2 && y <= 5 && z <= 3) return M.DARK;
  return M.GUN;
};
const toriiVox: Voxel = (x, y, z) => {
  if (box(x, y, z, 1, 2, 1, 2, 0, 18) || box(x, y, z, 1, 2, 15, 16, 0, 18)) return z <= 2 ? M.DARK : M.CRIMSON;
  if (box(x, y, z, 0, 3, 0, 17, 17, 19)) return M.CRIMSON;
  if (box(x, y, z, 1, 2, 1, 16, 13, 14)) return M.CRIMSON;
  if (z === 20 && (y <= 1 || y >= 16) && x >= 0 && x <= 3) return M.DARK;
  return 0;
};
const lanternVox: Voxel = (x, y, z) => {
  if (box(x, y, z, 1, 3, 1, 3, 0, 7)) return M.DARK;
  if (box(x, y, z, 0, 4, 0, 4, 8, 12)) return z >= 9 && z <= 11 ? M.SAKURA : M.CRIMSON;
  if (box(x, y, z, 0, 4, 0, 4, 13, 14)) return M.DARK;
  return 0;
};
const monolithVox: Voxel = (x, y, z) => {
  if (!box(x, y, z, 0, 5, 0, 5, 0, 23)) return 0;
  if ((x === 5 || y === 5) && hsh(x, y, z) > 0.68) return M.NEONGREEN;
  return M.VOID;
};
const taxiVox: Voxel = (x, y, z) => {
  if (z <= 2 && (y === 0 || y === 8) && ((x >= 2 && x <= 4) || (x >= 11 && x <= 13))) return M.RUBBER;
  if (box(x, y, z, 0, 15, 1, 7, 1, 4)) {
    if (z === 3 && (y === 1 || y === 7)) return (x & 1) ? M.DARK : M.WHITE;
    return M.TAXI;
  }
  if (box(x, y, z, 4, 11, 2, 6, 5, 6)) return x === 11 || x === 4 ? M.GLASS : M.TAXI;
  if (box(x, y, z, 7, 8, 3, 5, 7, 7)) return M.ORANGE;
  return 0;
};
const girderVox: Voxel = (x, y, z) => {
  if (!box(x, y, z, 0, 5, 0, 5, 0, 25)) return 0;
  if (x === 0 || x === 5 || Math.abs(y - 2.5) <= 0.6) return z % 5 === 0 ? M.HAZARD : M.RUST;
  return 0;
};
const cryoVox: Voxel = (x, y, z) => {
  const r = Math.hypot(x - 3.5, y - 3.5);
  if (r > 3.5 || z > 17) return 0;
  if (z <= 2 || z >= 15) return M.WHITE;
  if (r > 2.6) return M.GLASS;
  return M.CYAN;
};
const sentryPodVox: Voxel = (x, y, z) => {
  const r = Math.hypot(x - 4, y - 4);
  if (z <= 2 && r <= 3.6) return M.STEEL;
  if (z >= 3 && z <= 7 && r <= 2.4) return M.BLUE;
  if (box(x, y, z, 4, 9, 3, 5, 5, 6)) return x === 9 ? M.NEONGREEN : M.CHROME;
  return 0;
};

/** Schleuse */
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

export interface MechRig {
  lower: Model[][];
  upper: Model[];
  waist: number;
}

export interface Models {
  mech: Record<MechId, MechRig>;
  mechUlt: Record<MechId, MechRig>;
  wingPod: Model[];
  foe: Record<FoeKind, FoeModels>;
  gate: Model;
  bars: Model;
  potion: Model;
  itemUp: Model;
  itemCr: Model;
  itemBoost: Model;
  itemFrag: Model;
  itemRelic: Model;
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
  crate: Model[];
  holo: Model[];
  vending: Model[];
  torii: Model[];
  lantern: Model;
  monolith: Model;
  taxi: Model[];
  girder: Model;
  cryo: Model;
  sentryPod: Model[];
}

function set(w: number, d: number, h: number, f: (step: number, up: boolean) => Voxel, hasUp = false, tag = TAG_OBJ): FoeModels {
  const rA = rot(w, d, h, f(-1, false), tag);
  const r0 = rot(w, d, h, f(0, false), tag);
  const rB = rot(w, d, h, f(1, false), tag);
  return { walk: [rA, r0, rB], up: hasUp ? rot(w, d, h, f(0, true), tag) : r0 };
}
const staticRot = (w: number, d: number, h: number, f: Voxel, tag = TAG_OBJ): FoeModels => {
  const all = rot(w, d, h, f, tag);
  return { walk: [all, all, all], up: all };
};
const still = (m: Model): FoeModels => {
  const all = new Array<Model>(DIRS).fill(m);
  return { walk: [all, all, all], up: all };
};

export function buildModels(): Models {
  const B = 1.4;
  const specLow = rot(24, 22, 7, spectreLower);
  const specLowUlt = rot(24, 22, 7, spectreLower, TAG_ULT);
  const valkLow = rot(20, 20, 12, valkyrieLower);
  const valkLowUlt = rot(20, 20, 12, valkyrieLower, TAG_ULT);

  return {
    mech: {
      android: {
        lower: [-1, 0, 1].map((s) => rot(18, 18, 11, seraphLower(s))),
        upper: rot(22, 20, 20, seraphUpper),
        waist: 10,
      },
      rover: {
        lower: [-1, 0, 1].map((s) => rot(24, 20, 9, cerberusLower(s))),
        upper: rot(24, 20, 12, cerberusUpper(false)),
        waist: 8,
      },
      hover: {
        lower: [specLow, specLow, specLow],
        upper: rot(24, 22, 14, spectreUpper(false)),
        waist: 6,
      },
      exo: {
        lower: [valkLow, valkLow, valkLow],
        upper: rot(24, 22, 20, valkyrieUpper(false)),
        waist: 11,
      },
      arach: {
        lower: [-1, 0, 1].map((s) => rot(26, 26, 11, widowerLower(s))),
        upper: rot(22, 20, 13, widowerUpper(false)),
        waist: 10,
      },
      goliath: {
        lower: [-1, 0, 1].map((s) => rot(24, 22, 13, dreadnoughtLower(s))),
        upper: rot(26, 24, 20, dreadnoughtUpper(false)),
        waist: 12,
      },
    },
    mechUlt: {
      android: {
        lower: [-1, 0, 1].map((s) => rot(18, 18, 11, seraphLower(s), TAG_ULT)),
        upper: rot(26, 26, 22, seraphUltUpper, TAG_ULT),
        waist: 10,
      },
      rover: {
        lower: [-1, 0, 1].map((s) => rot(24, 20, 9, cerberusLower(s), TAG_ULT)),
        upper: rot(24, 20, 13, cerberusUpper(true), TAG_ULT),
        waist: 8,
      },
      hover: {
        lower: [specLowUlt, specLowUlt, specLowUlt],
        upper: rot(24, 22, 18, spectreUpper(true), TAG_ULT),
        waist: 6,
      },
      exo: {
        lower: [valkLowUlt, valkLowUlt, valkLowUlt],
        upper: rot(24, 22, 20, valkyrieUpper(true), TAG_ULT),
        waist: 11,
      },
      arach: {
        lower: [-1, 0, 1].map((s) => rot(26, 26, 11, widowerLower(s), TAG_ULT)),
        upper: rot(22, 20, 16, widowerUpper(true), TAG_ULT),
        waist: 10,
      },
      goliath: {
        lower: [-1, 0, 1].map((s) => rot(24, 22, 13, dreadnoughtLower(s), TAG_ULT)),
        upper: rot(26, 24, 20, dreadnoughtUpper(true), TAG_ULT),
        waist: 12,
      },
    },
    wingPod: rot(8, 8, 7, wingPodVox),
    foe: {
      soldier: set(12, 10, 24, (s) => androidVox(s, M.REDPAINT, M.RED, M.RED)),
      guard: set(12, 10, 24, (s) => androidVox(s, M.WHITE, M.CYAN, M.CYAN, true, true)),
      heavy: set(Math.ceil(12 * B), Math.ceil(10 * B), Math.ceil(24 * B), (s) => grow(B, androidVox(s, M.GUN, M.HAZARD, M.RED, false))),
      drone: staticRot(10, 10, 5, droneVox(M.RED, 5)),
      sdrone: staticRot(12, 12, 5, droneVox(M.VIOLET, 6)),
      spider: set(13, 13, 8, (s) => spiderVox(s)),
      tank: set(14, 12, 11, (s) => tankVox(s)),
      sapper: set(8, 8, 8, (s) => sapperVox(s)),
      turret: staticRot(12, 10, 10, turretVox),
      sniper: set(12, 10, 24, (s) => androidVox(s, M.OLIVE, M.HAZARD, M.GREEN)),
      medic: staticRot(10, 10, 5, droneVox(M.GREEN, 5)),
      crate: still(mk(10, 8, 8, crateVox, TAG_CRATE)),
      tcrate: still(mk(11, 9, 10, tcrateVox, TAG_TCRATE)),
      overlord: set(32, 28, 40, (s, u) => grow(2, overlordVox(s, u)), true),
      ronin: set(34, 30, 42, (s, u) => grow(2, roninVox(s, u)), true),
      nexus: (() => {
        const w = rot(32, 32, 36, grow(2, nexusVox(false)));
        const u = rot(32, 32, 36, grow(2, nexusVox(true)));
        return { walk: [w, w, w], up: u };
      })(),
      queen: set(36, 36, 22, (s) => grow(2.7, spiderVox(s))),
      siege: set(38, 34, 30, (s) => grow(2.7, tankVox(s))),
      titan: (() => {
        const T = 1.5;
        const w = mk(54, 24, 105, grow(T, colossusVox(false))),
          u = mk(54, 24, 105, grow(T, colossusVox(true)));
        const all = (m: Model) => new Array<Model>(DIRS).fill(m);
        return { walk: [all(w), all(w), all(w)], up: all(u) };
      })(),
    },
    gate: mk(28, 8, 32, gateVox),
    bars: mk(20, 3, 26, doorVox),
    potion: mk(
      6,
      5,
      6,
      (x, y, z) => (box(x, y, z, 0, 5, 0, 4, 0, 4) ? ((x === 2 || x === 3) && z >= 1 && z <= 3) || (z === 2 && x >= 1 && x <= 4) ? M.GREEN : M.WHITE : 0),
      TAG_ITEM_GREEN,
    ),
    itemUp: mk(
      7,
      7,
      8,
      (x, y, z) => {
        if (box(x, y, z, 1, 5, 1, 5, 1, 6)) return z >= 5 || (x === 3 && y === 3) ? M.CYAN : M.GOLD;
        if (z === 3 && (x === 0 || x === 6 || y === 0 || y === 6)) return M.CHROME;
        return 0;
      },
      TAG_ITEM_GOLD,
    ),
    itemCr: mk(
      7,
      5,
      5,
      (x, y, z) => (box(x, y, z, 1, 5, 1, 3, 0, 3) ? (z === 3 ? M.GOLD : M.HAZARD) : 0),
      TAG_ITEM_GOLD,
    ),
    itemBoost: mk(
      6,
      6,
      8,
      (x, y, z) => {
        const r = Math.hypot(x - 2.5, y - 2.5);
        if (r > 2.4 || z > 7) return 0;
        return z <= 1 || z >= 6 ? M.STEEL : M.ORANGE;
      },
      TAG_ITEM_GOLD,
    ),
    itemFrag: mk(
      7,
      7,
      9,
      (x, y, z) => (Math.abs(x - 3) + Math.abs(y - 3) + Math.abs(z - 4) * 0.8 <= 3.1 ? (z === 4 ? M.MAGENTA : M.VIOLET) : 0),
      TAG_ITEM_VIOLET,
    ),
    itemRelic: mk(
      8,
      8,
      10,
      (x, y, z) => {
        const r = Math.hypot(x - 3.5, y - 3.5);
        if (z <= 2 && r <= 3.2) return M.GOLD;
        if (z >= 3 && Math.abs(x - 3.5) + Math.abs(y - 3.5) <= 4 - (z - 3) * 0.5) return z % 2 ? M.MAGENTA : M.CYAN;
        return 0;
      },
      TAG_ITEM_VIOLET,
    ),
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
    crate: rot(10, 8, 8, crateVox, TAG_CRATE),
    holo: rot(4, 12, 21, holoVox),
    vending: rot(6, 9, 16, vendingVox),
    torii: rot(4, 18, 21, toriiVox),
    lantern: mk(5, 5, 15, lanternVox),
    monolith: mk(6, 6, 24, monolithVox),
    taxi: rot(16, 9, 8, taxiVox),
    girder: mk(6, 6, 26, girderVox),
    cryo: mk(8, 8, 18, cryoVox),
    sentryPod: rot(10, 8, 11, sentryPodVox),
  };
}
