// Silver: acht Zauberkugeln, jede mit drei Wirkweisen (auf einen Gegner, auf dich selbst, auf die Fläche rundum).
// Silver zahlt mit Mana statt mit Munition, als einziger Mech. Gewählt wird im Ringmenü.
// Hommage an das Lieblingsspiel des Entwicklers: die Mechanik ist übernommen, Namen, Wirkungen und Bilder sind eigen.
export type OrbId = 'fire' | 'ice' | 'heal' | 'bolt' | 'earth' | 'acid' | 'time' | 'light';
export type CastMode = 'foe' | 'self' | 'area';

/** Reihenfolge im Ringmenü (im Uhrzeigersinn ab oben) und für die Tasten 1 bis 8 */
export const ORB_IDS: OrbId[] = ['fire', 'ice', 'heal', 'bolt', 'earth', 'acid', 'time', 'light'];
export const MODES: CastMode[] = ['foe', 'self', 'area'];
export const MODE_NAME: Record<CastMode, string> = { foe: 'Gegner', self: 'Selbst', area: 'Fläche' };

export interface OrbDef {
  name: string;
  c: [number, number, number];
  /** höchste Stufe: 3, Licht nur 1 */
  max: number;
  /** Manakosten auf Stufe 1, je Wirkweise */
  cost: Record<CastMode, number>;
  foe: string;
  self: string;
  area: string;
}

export const ORBS: Record<OrbId, OrbDef> = {
  fire: { name: 'Feuer', c: [255, 120, 40], max: 3, cost: { foe: 10, self: 18, area: 24 }, foe: 'Feuerball: explodiert beim Aufschlag und lässt Glut liegen', self: 'Flammenmantel: verbrennt alles, was dir zu nahe kommt', area: 'Feuerring: Explosion rundum' },
  ice: { name: 'Eis', c: [150, 220, 255], max: 3, cost: { foe: 10, self: 16, area: 24 }, foe: 'Frostlanze: friert das Ziel ein, ab Stufe 2 durchbohrend', self: 'Eispanzer: weniger Schaden, Angreifer erstarren', area: 'Frostnova: friert alle rundum ein' },
  heal: { name: 'Heilung', c: [255, 170, 230], max: 3, cost: { foe: 12, self: 22, area: 26 }, foe: 'Lebensraub: der Schaden heilt dich', self: 'Heilen: stellt Leben her, mehr je Stufe', area: 'Heilwelle: heilt dich und trifft alle rundum' },
  bolt: { name: 'Blitz', c: [190, 170, 255], max: 3, cost: { foe: 12, self: 18, area: 26 }, foe: 'Kettenblitz: springt von Ziel zu Ziel', self: 'Ladung: Blitze schlagen in Gegner in deiner Nähe', area: 'Gewitter: Blitze schlagen rundum ein' },
  earth: { name: 'Erde', c: [205, 160, 100], max: 3, cost: { foe: 12, self: 16, area: 24 }, foe: 'Felsbrocken: schwerer Wurf, betäubt rundum', self: 'Steinhaut: fängt Schaden ab, bis sie bricht', area: 'Beben: Felsdornen brechen rundum auf' },
  acid: { name: 'Säure', c: [140, 255, 90], max: 3, cost: { foe: 10, self: 12, area: 22 }, foe: 'Säurekugel: ätzt, das Ziel nimmt mehr Schaden', self: 'Reinigung: löst Lähmung, Gift und Netz, kurz immun', area: 'Säureregen: ätzende Fläche rundum' },
  time: { name: 'Zeit', c: [255, 214, 110], max: 3, cost: { foe: 12, self: 18, area: 26 }, foe: 'Zeitfalle: das Ziel erstarrt', self: 'Hast: schneller fahren, feuern und zaubern', area: 'Zeitlupe: Gegner und ihre Schüsse rundum werden langsam' },
  light: { name: 'Licht', c: [255, 250, 215], max: 1, cost: { foe: 35, self: 45, area: 70 }, foe: 'Lichtlanze: durchbohrt alles in einer Linie', self: 'Strahlenkranz: kurz unverwundbar, heilt', area: 'Lichtflut: trifft alle Gegner im Raum' },
};

/** Mana: Grundwert, plus je Mech-Stufe, Nachladen je Sekunde, je Abschuss, je Munitionsfund; Wartezeit nach einem Zauber (Selbst und Fläche doppelt); Aufpreis je Stufe über 1; Reichweite beim Zielen */
export const MANA = { max: 100, lvl: 6, regen: 7, kill: 2, pick: 30, cast: 0.32, lvCost: 0.25, range: 170 };

/** Werte der Zauber je Stufe L (1 bis 3). Schaden wird noch mit der Kraft des Piloten multipliziert. */
export const SPELL = {
  fireball: (L: number) => ({ dmg: 18 + 14 * L, rad: 14 + 5 * L, ember: 4 + 3 * L }),
  fireCloak: (L: number) => ({ t: 4 + 2 * L, r: 24, dps: 8 + 6 * L }),
  fireRing: (L: number) => ({ r: 40 + 12 * L, dmg: 22 + 14 * L }),
  frost: (L: number) => ({ dmg: 12 + 9 * L, pierce: L - 1 }),
  iceArmor: (L: number) => ({ t: 5 + L, taken: 0.75 - 0.1 * L }),
  nova: (L: number) => ({ r: 44 + 10 * L, dmg: 10 + 8 * L }),
  chain: (L: number) => ({ n: 2 + L, dmg: 16 + 10 * L }),
  charge: (L: number) => ({ t: 5 + L, r: 70 + 10 * L, dmg: 8 + 6 * L, every: 0.4 }),
  storm: (L: number) => ({ n: 3 + 2 * L, r: 130, dmg: 18 + 12 * L }),
  boulder: (L: number) => ({ dmg: 26 + 18 * L, rad: 16 + 4 * L, stun: 0.6 + 0.2 * L }),
  stone: (L: number) => ({ t: 8, hp: 30 + 25 * L }),
  quake: (L: number) => ({ r: 50 + 10 * L, dmg: 16 + 12 * L, stun: 0.6 + 0.2 * L }),
  acidBall: (L: number) => ({ dmg: 10 + 7 * L, amp: 3 + L }),
  cleanse: (L: number) => ({ t: 3 + L, heal: 0.05 + 0.03 * L }),
  acidRain: (L: number) => ({ r: 30 + 6 * L, t: 4, dps: 10 + 8 * L }),
  trap: (L: number) => ({ t: 1.5 + 0.8 * L }),
  haste: (L: number) => ({ t: 4 + 2 * L, speed: 1.35 }),
  slowField: (L: number) => ({ r: 110 + 20 * L, t: 3 + L, shot: 0.35 }),
  drain: (L: number) => ({ dmg: 14 + 10 * L, heal: 0.4 }),
  heal: (L: number) => ({ hp: 0.12 + 0.08 * L }),
  wave: (L: number) => ({ r: 50 + 8 * L, dmg: 12 + 8 * L, hp: 0.06 + 0.04 * L }),
  lance: { dmg: 90, len: 240 },
  halo: { t: 3, hp: 0.2 },
  flood: { dmg: 60, boss: 0.4 },
};

/** Sphärensturm: Silvers Verwandlung, sobald alle acht Kugeln gefunden sind. Zaubern kostet nichts und geht im Takt cd, die Kugeln wechseln sich ab. */
export const STORM = { name: 'Sphärensturm', cd: 0.12 };

/** Kugeln finden: diese drei hat Silver von Anfang an, die anderen bringen Bosse, Wächter und Rivalen in dieser Reihenfolge. Danach steigen die Stufen. Licht kommt zuletzt, wenn die anderen sieben auf Stufe 3 sind. */
export const ORB_START: OrbId[] = ['fire', 'ice', 'heal'];
export const ORB_FIND: OrbId[] = ['bolt', 'earth', 'acid', 'time'];

/** Manakosten einer Kugel auf Stufe L */
export const orbCost = (id: OrbId, m: CastMode, L: number): number => Math.round(ORBS[id].cost[m] * (1 + MANA.lvCost * (L - 1)));
