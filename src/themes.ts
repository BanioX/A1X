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
  /** Glut im Abgrund, gedämpft und wabernd (Säure, Schmelze, Kühlmittel, Daten) */
  glow: RGB;
  fog: RGB;
  part?: { c: RGB; vz: number; ch: string };
  places: string[];
  of: string[];
  deco: Deco[];
  mats: [number, number, number, number];
  /** Bodenfarbe als RGB (Minimap) */
  floorRGB: RGB;
  /** Welt-Relikt: fällt beim Boss am Ende des Abschnitts, dauerhaft, bis Stufe 10 */
  relic?: { name: string; info: string };
  /** Name der Welt */
  world: string;
}

/** Höchste Relikt-Stufe je Welt */
export const RELIC_MAX = 10;

const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];

export const THEMES: Theme[] = [
  {
    id: 'fabrik',
    world: 'Fabrik',
    relic: { name: 'Presskolben', info: '+10 Leben je Stufe' },
    cols: ['#7c8088', '#4c5058', '#3a3e48', '#9aa0aa'],
    amb: [0.26, 0.27, 0.32],
    light: [1.1, 0.7, 0.35],
    glow: [255, 130, 40],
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
    world: 'Reaktor',
    relic: { name: 'Brennstab', info: 'Verwandlung +0,25 s je Stufe' },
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
    world: 'Schrottplatz',
    relic: { name: 'Rostmagnet', info: '+5 % Credits je Stufe' },
    cols: ['#7a6a5a', '#4e4236', '#3a3028', '#968470'],
    amb: [0.3, 0.24, 0.18],
    light: [1.1, 0.8, 0.5],
    glow: [215, 190, 50],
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
    world: 'Labor',
    relic: { name: 'Nanokultur', info: 'repariert 0,1 % Leben pro Sekunde je Stufe' },
    cols: ['#b8c0c8', '#6a7480', '#4a525e', '#d0d8e0'],
    amb: [0.32, 0.36, 0.42],
    light: [0.8, 0.95, 1.2],
    glow: [60, 210, 230],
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
    world: 'Serverhalle',
    relic: { name: 'Taktchip', info: '+3 % Feuertempo je Stufe' },
    cols: ['#2e3648', '#1c2230', '#161a26', '#3e4860'],
    amb: [0.14, 0.18, 0.3],
    light: [0.4, 0.7, 1.3],
    glow: [60, 120, 255],
    fog: [6, 10, 24],
    part: { c: [120, 200, 255], vz: 5, ch: '+' },
    places: ['Serverhalle', 'Rechenzentrum', 'Datenkern', 'Kühlgang'],
    of: ['des Gitters', 'Cluster 9', 'des Netzes', 'Omega'],
    deco: [['server', 4, true], ['server', 4, true], ['console', 4, true], ['column', 5, false], ['pipe', 0, false]],
    mats: [0, 0, 0, 0],
    floorRGB: [0, 0, 0],
  },
  {
    id: 'neon',
    world: 'Neonviertel',
    relic: { name: 'Leuchtsplitter', info: '+2 % Chance auf doppelten Schaden je Stufe' },
    cols: ['#34323e', '#1e1c26', '#16141c', '#46445a'],
    amb: [0.16, 0.12, 0.24],
    light: [1.3, 0.35, 1.0],
    glow: [255, 60, 180],
    fog: [16, 6, 22],
    part: { c: [150, 180, 255], vz: -60, ch: '.' },
    places: ['Hinterhof', 'Hochbahnbogen', 'Markthalle', 'Parkdeck'],
    of: ['im Regen', 'der Leuchtreklame', 'der Unterstadt', 'Block 12'],
    deco: [['lamp', 0, true], ['console', 4, true], ['crate', 5, false], ['barrel', 4, false], ['pipe', 0, false], ['scrap', 6, false]],
    mats: [0, 0, 0, 0],
    floorRGB: [0, 0, 0],
  },
  {
    id: 'orbit',
    world: 'Orbitalstation',
    relic: { name: 'Sternenkompass', info: 'Schild +0,2 s je Stufe' },
    cols: ['#5e6676', '#2c323e', '#1e222c', '#7e889a'],
    amb: [0.2, 0.24, 0.34],
    light: [0.7, 0.9, 1.35],
    glow: [40, 70, 160],
    fog: [4, 6, 16],
    part: { c: [220, 232, 255], vz: 2, ch: '.' },
    places: ['Andockring', 'Hangarbucht', 'Schleusendeck', 'Sonnensegel'],
    of: ['im Orbit', 'Deck 5', 'der Station', 'über den Wolken'],
    deco: [['column', 5, false], ['console', 4, true], ['server', 4, true], ['generator', 6, true], ['crate', 5, false]],
    mats: [0, 0, 0, 0],
    floorRGB: [0, 0, 0],
  },
  {
    id: 'brut',
    world: 'Brutnest',
    relic: { name: 'Giftdrüse', info: '+8 % Schaden durch Säure, Feuer und Gift je Stufe' },
    cols: ['#4a3a4e', '#2e2232', '#22182a', '#604c64'],
    amb: [0.22, 0.13, 0.26],
    light: [0.9, 0.4, 1.25],
    glow: [190, 80, 255],
    fog: [20, 8, 26],
    part: { c: [200, 140, 255], vz: 5, ch: '.' },
    places: ['Brutkammer', 'Eierhalle', 'Schleimgang', 'Nest'],
    of: ['der Weber', 'unter dem Labor', 'Tiefe 9', 'der Königin'],
    deco: [['vat', 5, true], ['scrap', 6, false], ['wreck', 7, false], ['generator', 6, true], ['tire', 0, false]],
    mats: [0, 0, 0, 0],
    floorRGB: [0, 0, 0],
  },
  // Welten aus Erfolgen (feats.ts): erst danach in der Reihenfolge der Läufe
  {
    id: 'eis',
    world: 'Kühlwerk',
    relic: { name: 'Kühlrippe', info: 'Ausweichen lädt 3 % schneller je Stufe' },
    cols: ['#a8c4d4', '#5e7a8c', '#465e6e', '#c8e0ec'],
    amb: [0.3, 0.38, 0.48],
    light: [0.6, 0.9, 1.3],
    glow: [120, 220, 255],
    fog: [10, 18, 28],
    part: { c: [220, 240, 255], vz: -14, ch: '*' },
    places: ['Kühlhalle', 'Frostkammer', 'Verdichter', 'Eiskanal'],
    of: ['Block K', 'der Kältemaschinen', 'Kreislauf 3', 'des Nordflügels'],
    deco: [['pipe', 0, false], ['vat', 5, true], ['column', 5, false], ['generator', 6, true], ['crate', 5, false]],
    mats: [0, 0, 0, 0],
    floorRGB: [0, 0, 0],
  },
  {
    id: 'giesserei',
    world: 'Giesserei',
    relic: { name: 'Gussform', info: '+2 % Schaden je Stufe' },
    cols: ['#5a4a42', '#34282a', '#261c1c', '#76625a'],
    amb: [0.3, 0.18, 0.12],
    light: [1.4, 0.6, 0.25],
    glow: [255, 150, 40],
    fog: [30, 12, 4],
    part: { c: [255, 190, 90], vz: 24, ch: '.' },
    places: ['Giesshalle', 'Schmelzofen', 'Formerei', 'Abstichrinne'],
    of: ['der Hochöfen', 'Schicht 2', 'des Glutstroms', 'Ofen 9'],
    deco: [['vat', 5, true], ['barrel', 4, false], ['scrap', 6, false], ['generator', 6, true], ['column', 5, false], ['tire', 0, false]],
    mats: [0, 0, 0, 0],
    floorRGB: [0, 0, 0],
  },
  {
    id: 'grube',
    world: 'Kristallgrube',
    relic: { name: 'Fokuskristall', info: '+3 % Reichweite je Stufe' },
    cols: ['#4a4258', '#2a2434', '#1e1a26', '#625a74'],
    amb: [0.26, 0.2, 0.36],
    light: [1.0, 0.6, 1.3],
    glow: [200, 110, 255],
    fog: [16, 8, 26],
    part: { c: [220, 160, 255], vz: 10, ch: '.' },
    places: ['Kristallstollen', 'Abbaukammer', 'Grubenhalle', 'Erzschacht'],
    of: ['der Tiefsohle', 'Flöz 7', 'des Kristallbruchs', 'Sohle 4'],
    deco: [['crystal', 5, true], ['crystal', 5, true], ['column', 5, false], ['scrap', 6, false], ['generator', 6, true], ['crate', 5, false]],
    mats: [0, 0, 0, 0],
    floorRGB: [0, 0, 0],
  },
  {
    id: 'kern',
    world: 'Kernschacht',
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

// Materialnummern ab 64: darunter liegen die Materialien der Modelle
THEMES.forEach((t, i) => {
  t.floorRGB = hex(t.cols[0]);
  t.cols.forEach((c, j) => {
    const id = 64 + i * 4 + j;
    MATS[id] = { c: hex(c), g: '#', p: 0, em: 0 };
    t.mats[j] = id;
  });
});

export const theme = (id?: string): Theme => THEMES.find((t) => t.id === id) ?? THEMES[0]!;
