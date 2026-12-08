// Beute als Daten: Kisten-Stufen, Beutetabellen je Quelle, Glück und Fragment-Garantie.
// game.ts würfelt nur noch mit diesen Tabellen.
import { OVER } from './arsenal';
import type { FoeKind } from './foes';
import type { RGB } from './models';

export type CrateKind = 'crate' | 'crate2' | 'vault';
export const CRATES: CrateKind[] = ['crate', 'crate2', 'vault'];
export const isCrate = (k: FoeKind): k is CrateKind => k === 'crate' || k === 'crate2' || k === 'vault';

/** Farbe je Stufe: Minimap, Licht, Beute-Strahl */
export const CRATE_C: Record<CrateKind, RGB> = { crate: [214, 178, 110], crate2: [90, 170, 255], vault: [255, 206, 70] };
export const CRATE_NAME: Record<CrateKind, string> = { crate: 'Kiste', crate2: 'Verstärkte Kiste', vault: 'Tresor' };

/** Kisten leuchten nach ihrem wichtigsten Inhalt (beim Betreten des Raums ausgewürfelt) */
export type Sig = 'repair' | 'boost' | 'ammo' | 'frag';
export const SIG_C: Record<Sig, RGB> = { repair: [80, 255, 120], boost: [255, 70, 55], ammo: [70, 150, 255], frag: [190, 110, 255] };
export const SIG_NAME: Record<Sig, string> = { repair: 'Reparatur', boost: 'Boost', ammo: 'Munition', frag: 'Fragmente' };
/** Reihenfolge nach Nutzen im Kampf: Leben zuerst */
export function sigOf(d: Drop[]): Sig | null {
  if (d.includes('repair')) return 'repair';
  if (d.includes('boost')) return 'boost';
  if (d.includes('ammo')) return 'ammo';
  if (d.includes('frag') || d.includes('sp') || d.includes('core')) return 'frag';
  return null;
}

/** Was am Boden liegen kann. Wertsachen (cr, frag, sp) fliegen per Magnet zum Mech. */
export type PickKind = 'repair' | 'over' | 'turbo' | 'nano' | 'ammo' | 'cr' | 'frag' | 'sp' | 'core' | 'relic' | 'gun' | 'star';
export const VALUABLE: PickKind[] = ['cr', 'frag', 'sp', 'core', 'relic', 'star'];
/** Wirkung der Fundstücke: Reparatur-Anteil, Turbo (Dauer, Nachladezeit-Faktor), Nanoschild-Leben, Anteil eines Munitionspakets */
export const PICKUP = { repair: 0.35, turbo: 10, turboCd: 0.55, nano: 30, ammo: 0.25 };
export const PICK_NAME: Record<PickKind, string> = { repair: 'Reparatur', over: 'Overdrive', turbo: 'Turbo', nano: 'Nanoschild', ammo: 'Munition', cr: 'Credits', frag: 'Fragment', sp: 'Skillpunkt', core: 'Modul-Kern', relic: 'Relikt', gun: 'Waffenfund', star: 'Waffenkern' };
export const PICK_INFO: Record<PickKind, string> = {
  repair: `repariert ${PICKUP.repair * 100} % Leben`,
  over: `${OVER.t} s doppelter Schaden, Feuertempo ×${String(OVER.rate).replace('.', ',')}`,
  turbo: `${PICKUP.turbo} s Nachladezeit −${Math.round((1 - PICKUP.turboCd) * 100)} %`,
  nano: `Schild sofort bereit, +${PICKUP.nano} Leben`,
  ammo: `${PICKUP.ammo * 100} % eines Pakets für die gewählte Waffe`,
  cr: 'Credits, fliegen per Magnet zu dir',
  frag: 'Fragment für Augmente',
  sp: 'Skillpunkt für den Piloten',
  core: 'gibt sofort ein Modul',
  relic: 'Relikt-Stufe der Welt, dauerhaft',
  gun: 'Waffe für diesen Lauf: drüberlaufen tauscht sie gegen die Waffe ihrer Klasse, die alte bleibt liegen',
  star: '+1 Stern für die gewählte Waffe',
};

/**
 * Waffenfunde im Lauf: Chance je Quelle. fresh = Anteil von Waffen, die nicht ausgerüstet sind (Rest: eine ausgerüstete, gibt +1 Stern).
 * wait = Sekunden, bis eine abgelegte Waffe wieder aufgenommen werden kann. Waffenkern (+1 Stern) aus Tresor und vom Boss.
 */
export const GUN = { crate: 0.03, crate2: 0.08, vault: 0.45, elite: 0.05, fresh: 0.7, wait: 1.5, life: 45 };

/** Ein Wurf auf eine Tabelle */
export type Drop = 'none' | 'repair' | 'boost' | 'ammo' | 'frag' | 'sp' | 'core';
type Table = [number, Drop][];

export interface CrateLoot {
  /** Credits-Spanne vor Tiefe und Boni */
  cr: [number, number];
  /** so oft wird auf die Tabelle gewürfelt */
  rolls: number;
  table: Table;
  /** immer dabei */
  always: Drop[];
}

export const CRATE_LOOT: Record<CrateKind, CrateLoot> = {
  crate: {
    cr: [15, 40],
    rolls: 1,
    always: [],
    table: [
      [46, 'none'],
      [20, 'ammo'],
      [12, 'repair'],
      [12, 'frag'],
      [6, 'sp'],
      [4, 'boost'],
    ],
  },
  crate2: {
    cr: [45, 95],
    rolls: 2,
    always: [],
    table: [
      [22, 'none'],
      [22, 'ammo'],
      [16, 'repair'],
      [24, 'frag'],
      [9, 'sp'],
      [7, 'boost'],
    ],
  },
  vault: {
    cr: [140, 260],
    rolls: 3,
    always: ['frag', 'frag', 'core'],
    table: [
      [30, 'frag'],
      [22, 'sp'],
      [18, 'boost'],
      [15, 'repair'],
      [15, 'ammo'],
    ],
  },
};

/** Beute von Gegnern: Chancen je Wurf (Rest = nichts) */
export const FOE_LOOT = {
  normal: { repair: 0.03, boost: 0.03, ammo: 0.05 },
  elite: { repair: 0.15, boost: 0.1, ammo: 0.08 },
  /** Fragment-Chance von Elite, in der Lage "Elite-Trupp" höher */
  eliteFrag: 0.35,
  eliteFragAnom: 0.5,
  /** nach so vielen Elite ohne Fragment kommt sicher eins */
  fragPity: 5,
};

/** Kisten-Stufe beim Betreten eines Raums: tiefer und mit Glück öfter besser */
export function crateOdds(idx: number, luck: number, lootRoom: boolean): { vault: number; crate2: number } {
  const L = 1 + 0.2 * luck;
  return { vault: Math.min(0.14, 0.025 + idx * 0.002) * L * (lootRoom ? 2 : 1), crate2: Math.min(0.42, 0.18 + idx * 0.004) * L };
}
export function crateTier(idx: number, luck: number, lootRoom: boolean, r: () => number): CrateKind {
  const o = crateOdds(idx, luck, lootRoom);
  const q = r();
  return q < o.vault ? 'vault' : q < o.vault + o.crate2 ? 'crate2' : 'crate';
}

/** Fragmente vom Boss: 2, je 10 Räume Tiefe eins mehr. Dazu Reparatur, Munition, Relikt und ein Modul. */
export const bossFrags = (i: number): number => 2 + Math.floor(i / 10);

/** Ein Wurf auf eine Tabelle; Glück senkt das Gewicht von "nichts" */
export function roll(t: Table, luck: number, r: () => number): Drop {
  const w = t.map(([v, d]) => (d === 'none' ? v * Math.max(0.25, 1 - 0.15 * luck) : v));
  let q = r() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < t.length; i++) {
    q -= w[i]!;
    if (q <= 0) return t[i]![1];
  }
  return 'none';
}

/** Credits in Chips aufteilen: höchstens 6 Stück */
export function chips(v: number): number[] {
  const n = Math.max(1, Math.min(6, Math.floor(v / 14) + 1));
  const out: number[] = [];
  let left = v;
  for (let i = 0; i < n; i++) {
    const c = i === n - 1 ? left : Math.round(v / n);
    out.push(c);
    left -= c;
  }
  return out.filter((c) => c > 0);
}
