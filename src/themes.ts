// 6 Themenwelten: Cyber-Distrikt, Neo-Tokyo, Daten-Matrix, New York Metro, Orbital-Ring, Xeno-Labor.
import type { ThemeId } from './arsenal';
import type { FoeKind } from './foes';
import { MATS, type Models, type RGB } from './models';

/** Deko: Modell, Kollisionsradius (0 = begehbar), leuchtet */
export type Deco = [keyof Models, number, boolean];

export interface Theme {
  id: ThemeId;
  name: string;
  icon: string;
  boss: FoeKind;
  /** Boden, Kante, Mauerkrone, Stufe */
  cols: [string, string, string, string];
  amb: RGB;
  /** Farbe der Lampen */
  light: RGB;
  /** Abgrund leuchtet in dieser Farbe (Code-Matrix, Säure, Plasma), sonst dunkle Tiefe */
  glow?: RGB;
  fog: RGB;
  part?: { c: RGB; vz: number; ch: string };
  places: string[];
  of: string[];
  deco: Deco[];
  mats: [number, number, number, number];
}

const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];

export const THEMES: Theme[] = [
  {
    id: 'cyberpunk',
    name: 'Cyber-Distrikt',
    icon: '🟣',
    boss: 'overlord',
    cols: ['#42385c', '#251e38', '#181326', '#9e469a'],
    amb: [0.22, 0.16, 0.34],
    light: [1.25, 0.42, 1.05],
    fog: [14, 7, 26],
    part: { c: [255, 85, 215], vz: -12, ch: '|' },
    places: ['Neon-Boulevard', 'Skywalk-Plaza', 'Synth-Gasse', 'Holodeck-Viertel'],
    of: ['Sektor 9', 'der Unterstadt', 'der Konzerne', 'im Nacht-Netz'],
    deco: [
      ['holo', 4, true],
      ['vending', 4, true],
      ['server', 4, true],
      ['console', 4, true],
      ['lamp', 0, true],
      ['barrel', 4, false],
    ],
    mats: [0, 0, 0, 0],
  },
  {
    id: 'tokyo',
    name: 'Neo-Tokyo',
    icon: '🌸',
    boss: 'ronin',
    cols: ['#525464', '#2e2f3a', '#1e1c26', '#b84852'],
    amb: [0.28, 0.22, 0.28],
    light: [1.25, 0.55, 0.65],
    fog: [16, 10, 20],
    part: { c: [255, 145, 195], vz: -4, ch: '*' },
    places: ['Schrein-Terrasse', 'Shibuya-Kreuzung', 'Klingen-Brücke', 'Sakura-Bezirk'],
    of: ['Neo-Tokyo', 'Ebene Zero', 'der Ronin', 'Akihabara'],
    deco: [
      ['torii', 0, false],
      ['lantern', 3, true],
      ['vending', 4, true],
      ['holo', 4, true],
      ['column', 5, false],
    ],
    mats: [0, 0, 0, 0],
  },
  {
    id: 'matrix',
    name: 'Daten-Matrix',
    icon: '🟢',
    boss: 'nexus',
    cols: ['#1e3024', '#0e1a13', '#09120d', '#30804c'],
    amb: [0.13, 0.3, 0.18],
    light: [0.35, 1.35, 0.55],
    glow: [35, 245, 95],
    fog: [4, 24, 10],
    part: { c: [60, 255, 110], vz: -15, ch: '|' },
    places: ['Daten-Brücke', 'Knotenpunkt', 'Kernel-Insel', 'Speicher-Sektor'],
    of: ['der Matrix', 'Root-Zero', 'des Codes', 'Sub-Routine 8'],
    deco: [
      ['monolith', 4, true],
      ['server', 4, true],
      ['console', 4, true],
      ['column', 5, false],
    ],
    mats: [0, 0, 0, 0],
  },
  {
    id: 'newyork',
    name: 'New York Metro',
    icon: '🚕',
    boss: 'siege',
    cols: ['#565a62', '#643c32', '#332826', '#c49e35'],
    amb: [0.3, 0.27, 0.24],
    light: [1.2, 0.9, 0.45],
    fog: [12, 11, 10],
    part: { c: [210, 215, 225], vz: 9, ch: '.' },
    places: ['Midtown Avenue', 'Subway-Schacht', 'Brooklyn-Brücke', 'Times-Sektor'],
    of: ['New York', 'Manhattan', 'Linie 4', 'Metro-Nord'],
    deco: [
      ['taxi', 6, false],
      ['girder', 4, false],
      ['holo', 4, true],
      ['barrel', 4, false],
      ['wreck', 7, false],
      ['lamp', 0, true],
    ],
    mats: [0, 0, 0, 0],
  },
  {
    id: 'orbital',
    name: 'Orbital-Ring',
    icon: '🛰️',
    boss: 'titan',
    cols: ['#72849a', '#39495e', '#242f40', '#50a8be'],
    amb: [0.24, 0.3, 0.4],
    light: [0.65, 1.05, 1.35],
    glow: [38, 95, 225],
    fog: [6, 10, 28],
    part: { c: [170, 225, 255], vz: 4, ch: '+' },
    places: ['Kommandodeck', 'Andock-Ring', 'Reaktor-Brücke', 'Sternen-Kai'],
    of: ['Orbital-Alpha', 'im Orbit', 'Sektor Zero', 'des Rings'],
    deco: [
      ['cryo', 4, true],
      ['generator', 6, true],
      ['console', 4, true],
      ['column', 5, false],
      ['server', 4, true],
    ],
    mats: [0, 0, 0, 0],
  },
  {
    id: 'xeno',
    name: 'Xeno-Labor',
    icon: '🧬',
    boss: 'queen',
    cols: ['#54665c', '#2e3c34', '#1f2822', '#709868'],
    amb: [0.18, 0.3, 0.22],
    light: [0.55, 1.25, 0.55],
    glow: [95, 255, 70],
    fog: [8, 34, 12],
    part: { c: [150, 255, 110], vz: 7, ch: '.' },
    places: ['Bio-Trakt', 'Klon-Kammer', 'Brut-Steg', 'Quarantäne-Deck'],
    of: ['Xeno-Labor', 'Sektor B', 'der Mutanten', 'Stufe 7'],
    deco: [
      ['vat', 5, true],
      ['pipe', 0, false],
      ['generator', 6, true],
      ['barrel', 4, false],
      ['console', 4, true],
    ],
    mats: [0, 0, 0, 0],
  },
];

THEMES.forEach((t, i) => {
  t.cols.forEach((c, j) => {
    const id = 40 + i * 4 + j;
    MATS[id] = { c: hex(c), g: '#', p: 0, em: 0 };
    t.mats[j] = id;
  });
});

export const theme = (id?: string): Theme => THEMES.find((t) => t.id === id) ?? THEMES[0]!;
