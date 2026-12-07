// Raum-Themen: Farben des Geländes, Licht, Abgründe, Partikel in der Luft, Namen, Deko.
import { MATS, type Models, type RGB } from './models';

/** Deko: Modell, Kollisionsradius (0 = begehbar), leuchtet */
export type Deco = [keyof Models, number, boolean];

export interface Theme {
  id: string;
  /** Boden, Kante, Mauerkrone, Stufe */
  cols: [string, string, string, string];
  amb: RGB;
  /** Farbe der Lampen */
  light: RGB;
  /** Abgrund leuchtet in dieser Farbe (Säure, Glut), sonst schwarze Tiefe */
  glow?: RGB;
  fog: RGB;
  part?: { c: RGB; vz: number; ch: string };
  places: string[];
  of: string[];
  deco: Deco[];
  mats: [number, number, number, number];
  /** Bodenfarbe als RGB (Minimap) */
  floorRGB: RGB;
}

const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];

export const THEMES: Theme[] = [
  {
    id: 'fabrik',
    cols: ['#7c8088', '#4c5058', '#3a3e48', '#9aa0aa'],
    amb: [0.26, 0.27, 0.32],
    light: [1.1, 0.7, 0.35],
    fog: [8, 9, 12],
    part: { c: [255, 170, 80], vz: 10, ch: '.' },
    places: ['Montagehalle', 'Presswerk', 'Fliessband', 'Lagerhalle'],
    of: ['Sektor 7', 'der Nachtschicht', 'Linie B', 'der Stanzen'],
    deco: [['crate', 5, false], ['barrel', 4, false], ['pipe', 0, false], ['column', 5, false], ['lamp', 0, true], ['generator', 6, true]],
    mats: [0, 0, 0, 0],
    floorRGB: [0, 0, 0],
  },
  {
    id: 'reaktor',
    cols: ['#4a5a52', '#2e3a34', '#24302a', '#62766a'],
    amb: [0.16, 0.28, 0.2],
    light: [0.5, 1.2, 0.5],
    glow: [90, 255, 80],
    fog: [10, 40, 12],
    part: { c: [150, 255, 120], vz: 6, ch: '.' },
    places: ['Reaktorkammer', 'Kühlkreislauf', 'Brennstab-Lager', 'Abklingbecken'],
    of: ['Block 3', 'des Kerns', 'der Strahlung', 'Delta'],
    deco: [['generator', 6, true], ['vat', 5, true], ['pipe', 0, false], ['barrel', 4, false], ['console', 4, true]],
    mats: [0, 0, 0, 0],
    floorRGB: [0, 0, 0],
  },
  {
    id: 'schrott',
    cols: ['#7a6a5a', '#4e4236', '#3a3028', '#968470'],
    amb: [0.3, 0.24, 0.18],
    light: [1.1, 0.8, 0.5],
    fog: [14, 10, 8],
    part: { c: [190, 170, 140], vz: -2, ch: '.' },
    places: ['Schrottplatz', 'Presse', 'Halde', 'Ausschlachterei'],
    of: ['der alten Mechs', 'Nord', 'der Wracks', 'des Rosts'],
    deco: [['scrap', 6, false], ['scrap', 6, false], ['tire', 0, false], ['wreck', 7, false], ['barrel', 4, false], ['lamp', 0, true]],
    mats: [0, 0, 0, 0],
    floorRGB: [0, 0, 0],
  },
  {
    id: 'labor',
    cols: ['#b8c0c8', '#6a7480', '#4a525e', '#d0d8e0'],
    amb: [0.32, 0.36, 0.42],
    light: [0.8, 0.95, 1.2],
    fog: [6, 8, 12],
    part: { c: [160, 230, 255], vz: 4, ch: '+' },
    places: ['Labor', 'Prüfstand', 'Klonhalle', 'Testkammer'],
    of: ['Projekt A1', 'der Prototypen', 'Ebene 4', 'der KI'],
    deco: [['vat', 5, true], ['console', 4, true], ['column', 5, false], ['crate', 5, false], ['server', 4, true]],
    mats: [0, 0, 0, 0],
    floorRGB: [0, 0, 0],
  },
  {
    id: 'server',
    cols: ['#2e3648', '#1c2230', '#161a26', '#3e4860'],
    amb: [0.14, 0.18, 0.3],
    light: [0.4, 0.7, 1.3],
    fog: [6, 10, 24],
    part: { c: [120, 200, 255], vz: 5, ch: '+' },
    places: ['Serverhalle', 'Rechenzentrum', 'Datenkern', 'Kühlgang'],
    of: ['der Matrix', 'Cluster 9', 'des Netzes', 'Omega'],
    deco: [['server', 4, true], ['server', 4, true], ['console', 4, true], ['column', 5, false], ['pipe', 0, false]],
    mats: [0, 0, 0, 0],
    floorRGB: [0, 0, 0],
  },
  {
    id: 'kern',
    cols: ['#3a3438', '#241e22', '#1a1618', '#4e4448'],
    amb: [0.3, 0.14, 0.14],
    light: [1.3, 0.4, 0.3],
    glow: [255, 70, 30],
    fog: [40, 8, 4],
    part: { c: [255, 120, 80], vz: 8, ch: '.' },
    places: ['Kernschacht'],
    of: ['des Kolosses'],
    deco: [['column', 5, false], ['generator', 6, true], ['scrap', 6, false]],
    mats: [0, 0, 0, 0],
    floorRGB: [0, 0, 0],
  },
];

THEMES.forEach((t, i) => {
  t.floorRGB = hex(t.cols[0]);
  t.cols.forEach((c, j) => {
    const id = 40 + i * 4 + j;
    MATS[id] = { c: hex(c), g: '#', p: 0, em: 0 };
    t.mats[j] = id;
  });
});

export const theme = (id?: string): Theme => THEMES.find((t) => t.id === id) ?? THEMES[0]!;
