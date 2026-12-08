// Silver: acht Zauberkugeln, jede mit drei Wirkweisen (auf einen Gegner, auf dich selbst, auf die Fläche rundum).
// Silver zahlt mit Mana statt mit Munition, als einziger Mech. Gewählt wird im Ringmenü.
// Hommage an das Lieblingsspiel des Entwicklers: die Mechanik ist übernommen, Namen, Wirkungen und Bilder sind eigen.
// Jede Stufe bringt eine neue Wendung, zwei Kugeln auf demselben Ziel lösen eine Reaktion aus, mit allen acht wird die Verwandlung zum Opus.
export type OrbId = 'fire' | 'ice' | 'heal' | 'bolt' | 'earth' | 'acid' | 'time' | 'light';
export type CastMode = 'foe' | 'self' | 'area';

/** Reihenfolge im Ringmenü (im Uhrzeigersinn ab oben) und für die Tasten 1 bis 8 */
export const ORB_IDS: OrbId[] = ['fire', 'ice', 'heal', 'bolt', 'earth', 'acid', 'time', 'light'];
export const MODES: CastMode[] = ['foe', 'self', 'area'];
export const MODE_NAME: Record<CastMode, string> = { foe: 'Gegner', self: 'Selbst', area: 'Fläche' };

export interface OrbDef {
  name: string;
  /** Farbe der Kugel (Schein, Partikel, Flächen); Zeichen in src/orbart.ts */
  c: [number, number, number];
  /** höchste Stufe: 3, Licht nur 1 */
  max: number;
  /** Manakosten auf Stufe 1, je Wirkweise */
  cost: Record<CastMode, number>;
  foe: string;
  self: string;
  area: string;
  /** was Stufe 2 und Stufe 3 je Wirkweise dazubringen */
  up?: Record<CastMode, [string, string]>;
}

export const ORBS: Record<OrbId, OrbDef> = {
  fire: { name: 'Feuer', c: [255, 136, 32], max: 3, cost: { foe: 10, self: 18, area: 24 }, foe: 'Feuerball: explodiert beim Aufschlag und lässt Glut liegen', self: 'Flammenmantel: verbrennt alles, was dir zu nahe kommt', area: 'Feuerring: Explosion rundum', up: { foe: ['grössere Glut, die länger brennt', 'zerplatzt in drei kleine Feuerbälle'], self: ['wer dich trifft, fängt Feuer', 'endet mit einer Explosion'], area: ['ein zweiter, weiterer Ring folgt', 'ein Flammenkreis bleibt stehen'] } },
  ice: { name: 'Eis', c: [206, 220, 236], max: 3, cost: { foe: 10, self: 16, area: 24 }, foe: 'Frostlanze: friert das Ziel ein, ab Stufe 2 durchbohrend', self: 'Eispanzer: weniger Schaden, Angreifer erstarren', area: 'Frostnova: friert alle rundum ein', up: { foe: ['durchbohrt ein Ziel mehr', 'zieht eine Eisspur, durchbohrt zwei'], self: ['Angreifer frieren sofort ein', 'zerspringt am Ende zur Frostnova'], area: ['friert länger und weiter', 'ein Eisfeld bleibt liegen'] } },
  heal: { name: 'Heilung', c: [238, 48, 62], max: 3, cost: { foe: 12, self: 22, area: 26 }, foe: 'Lebensraub: der Schaden heilt dich', self: 'Heilen: stellt Leben her, mehr je Stufe', area: 'Heilwelle: heilt dich und trifft alle rundum', up: { foe: ['heilt mehr', 'springt auf zwei weitere Gegner'], self: ['heilt danach noch vier Sekunden nach', 'löst alle Lähmungen, kurz unverwundbar'], area: ['stösst Gegner kräftig zurück', 'eine Heilquelle bleibt am Boden'] } },
  bolt: { name: 'Blitz', c: [58, 142, 255], max: 3, cost: { foe: 12, self: 18, area: 26 }, foe: 'Kettenblitz: springt von Ziel zu Ziel', self: 'Ladung: Blitze schlagen in Gegner in deiner Nähe', area: 'Gewitter: Blitze schlagen rundum ein', up: { foe: ['springt einmal mehr', 'jeder Sprung lähmt länger'], self: ['schlägt schneller zu', 'Ausweichen entlädt einen Blitzring'], area: ['mehr Einschläge', 'jeder Einschlag springt weiter'] } },
  earth: { name: 'Erde', c: [168, 114, 68], max: 3, cost: { foe: 12, self: 16, area: 24 }, foe: 'Felsbrocken: schwerer Wurf, betäubt rundum', self: 'Steinhaut: fängt Schaden ab, bis sie bricht', area: 'Beben: Felsdornen brechen rundum auf', up: { foe: ['grösserer Brocken, betäubt länger', 'rollt durch drei Gegner'], self: ['Angreifer prallen an Dornen ab', 'bricht als Felsdornen rundum'], area: ['Brocken fallen auf die nächsten Gegner', 'ein Nachbeben folgt'] } },
  acid: { name: 'Säure', c: [96, 214, 52], max: 3, cost: { foe: 10, self: 12, area: 22 }, foe: 'Säurekugel: ätzt, das Ziel nimmt mehr Schaden', self: 'Reinigung: löst Lähmung, Gift und Netz, kurz immun', area: 'Säureregen: ätzende Fläche rundum', up: { foe: ['spritzt auf Gegner daneben', 'zerfrisst Barrieren'], self: ['frisst feindliche Schüsse in deiner Nähe', 'Säurehaut: wer dich trifft, verätzt'], area: ['wandert mit dir', 'wer im Regen steht, nimmt mehr Schaden'] } },
  time: { name: 'Zeit', c: [222, 124, 70], max: 3, cost: { foe: 12, self: 18, area: 26 }, foe: 'Zeitfalle: das Ziel erstarrt', self: 'Hast: schneller fahren, feuern und zaubern', area: 'Zeitlupe: Gegner und ihre Schüsse rundum werden langsam', up: { foe: ['erfasst auch Gegner daneben', 'Zeitschuld: Schaden in der Falle kommt am Ende nochmals'], self: ['Mana lädt doppelt so schnell', 'Schild und Ausweichen laden doppelt so schnell'], area: ['feindliche Schüsse stehen fast still', 'feindliche Schüsse kehren um'] } },
  light: { name: 'Licht', c: [255, 255, 250], max: 1, cost: { foe: 35, self: 45, area: 70 }, foe: 'Lichtlanze: durchbohrt alles in einer Linie, löst Barrieren auf', self: 'Strahlenkranz: kurz unverwundbar, heilt, blendet Gegner rundum', area: 'Lichtflut: trifft alle Gegner im Raum, löscht feindliche Schüsse' },
};

/**
 * Mana: Grundwert, plus je Mech-Stufe, Nachladen je Sekunde, je Abschuss, je Manakristall (Munitionsfund der anderen); Wartezeit nach einem Zauber (Selbst und Fläche doppelt);
 * Aufpreis je Stufe über 1; Reichweite beim Zielen. Silver hat keine Waffen: Waffenkern und Kugelsegen geben ihm mehr Höchstmana im Lauf (core, bless, bis coreMax).
 */
export const MANA = { max: 100, lvl: 6, regen: 7, kill: 2, pick: 30, cast: 0.32, lvCost: 0.25, range: 170, core: 10, bless: 20, coreMax: 60 };

/** Werte der Zauber je Stufe L (1 bis 3). Schaden wird noch mit der Kraft des Piloten multipliziert. */
export const SPELL = {
  fireball: (L: number) => ({ dmg: 18 + 14 * L, rad: 14 + 5 * L, ember: 4 + 3 * L, emberR: 10 + 4 * L, emberT: 1.5 + L, split: L >= 3 ? 3 : 0 }),
  fireCloak: (L: number) => ({ t: 4 + 2 * L, r: 24, dps: 8 + 6 * L, burn: L >= 2 ? 6 + 2 * L : 0, boom: L >= 3 ? { r: 46, dmg: 44 } : null }),
  fireRing: (L: number) => ({ r: 40 + 12 * L, dmg: 22 + 14 * L, second: L >= 2, wall: L >= 3 ? { w: 9, t: 3, dps: 14 } : null }),
  frost: (L: number) => ({ dmg: 12 + 9 * L, pierce: L - 1, trail: L >= 3 }),
  iceArmor: (L: number) => ({ t: 5 + L, taken: 0.75 - 0.1 * L, chill: L >= 2 ? 1 : 0.6, nova: L >= 3 }),
  nova: (L: number) => ({ r: 44 + 10 * L, dmg: 10 + 8 * L, chill: L >= 2 ? 1.6 : 1.2, field: L >= 3 ? { t: 4, chill: 0.45 } : null }),
  chain: (L: number) => ({ n: 2 + L, dmg: 16 + 10 * L, stun: L >= 3 ? 0.55 : 0.2 }),
  charge: (L: number) => ({ t: 5 + L, r: 70 + 10 * L, dmg: 8 + 6 * L, every: L >= 2 ? 0.28 : 0.4, dash: L >= 3 ? { r: 46, dmg: 30 } : null }),
  storm: (L: number) => ({ n: 3 + 2 * L, r: 130, dmg: 18 + 12 * L, fork: L >= 3 ? 2 : 0 }),
  boulder: (L: number) => ({ dmg: 26 + 18 * L, rad: 16 + 4 * L, stun: 0.6 + 0.2 * L, roll: L >= 3 ? 3 : 0 }),
  stone: (L: number) => ({ t: 8, hp: 30 + 25 * L, thorns: L >= 2 ? 0.5 : 0, burst: L >= 3 ? { r: 38, dmg: 34, stun: 0.8 } : null }),
  quake: (L: number) => ({ r: 50 + 10 * L, dmg: 16 + 12 * L, stun: 0.6 + 0.2 * L, rocks: L >= 2 ? 4 : 0, after: L >= 3 }),
  acidBall: (L: number) => ({ dmg: 10 + 7 * L, amp: 3 + L, splash: L >= 2 ? 34 : 0, strip: L >= 3 }),
  cleanse: (L: number) => ({ t: 3 + L, heal: 0.05 + 0.03 * L, eat: L >= 2 ? 44 : 0, skin: L >= 3 ? { dmg: 20, amp: 3 } : null }),
  acidRain: (L: number) => ({ r: 30 + 6 * L, t: 4, dps: 10 + 8 * L, follow: L >= 2, amp: L >= 3 }),
  trap: (L: number) => ({ t: 1.5 + 0.8 * L, near: L >= 2 ? 34 : 0, debt: L >= 3 ? 0.6 : 0 }),
  haste: (L: number) => ({ t: 4 + 2 * L, speed: 1.35, mana: L >= 2 ? 2 : 1, cool: L >= 3 ? 2 : 1 }),
  slowField: (L: number) => ({ r: 110 + 20 * L, t: 3 + L, shot: L >= 2 ? 0.12 : 0.35, turn: L >= 3 }),
  drain: (L: number) => ({ dmg: 14 + 10 * L, heal: L >= 2 ? 0.6 : 0.4, jump: L >= 3 ? 2 : 0 }),
  heal: (L: number) => ({ hp: 0.12 + 0.08 * L, regen: L >= 2 ? { t: 4, hp: 0.025 } : null, pure: L >= 3 ? 1 : 0 }),
  wave: (L: number) => ({ r: 50 + 8 * L, dmg: 12 + 8 * L, hp: 0.06 + 0.04 * L, push: L >= 2 ? 260 : 0, spring: L >= 3 ? { r: 26, t: 5, hp: 0.04 } : null }),
  lance: { dmg: 90, len: 240 },
  halo: { t: 3, hp: 0.2, blind: 1.2, r: 70 },
  flood: { dmg: 60, boss: 0.4 },
};

/**
 * Reaktionen: ein Zauber markiert sein Ziel für einige Sekunden mit seiner Kugel. Trifft eine andere Kugel das markierte
 * Ziel, entsteht eine Reaktion, die Markierung ist dann verbraucht. Zeit, Heilung und Licht reagieren mit jeder Kugel.
 */
export type ReactId = 'steam' | 'ignite' | 'magma' | 'plasma' | 'shatter' | 'conduct' | 'magnet' | 'permafrost' | 'erode' | 'echo' | 'spark' | 'purge';
export interface ReactDef {
  id: ReactId;
  a: OrbId;
  /** zweite Kugel, '*' = jede andere */
  b: OrbId | '*';
  name: string;
  info: string;
}
export const REACT_T = 4;
export const REACTS: ReactDef[] = [
  { id: 'steam', a: 'fire', b: 'ice', name: 'Dampfstoss', info: 'heisser Dampf verbrüht und betäubt rundum' },
  { id: 'ignite', a: 'fire', b: 'acid', name: 'Entzündung', info: 'die Säure fängt Feuer und explodiert' },
  { id: 'magma', a: 'fire', b: 'earth', name: 'Magma', info: 'eine glühende Lache bleibt liegen' },
  { id: 'plasma', a: 'fire', b: 'bolt', name: 'Plasma', info: 'eine Plasmakugel platzt und lähmt' },
  { id: 'shatter', a: 'bolt', b: 'ice', name: 'Zersplittern', info: 'das Ziel nimmt anderthalbfachen Schaden, Eissplitter fliegen' },
  { id: 'conduct', a: 'bolt', b: 'acid', name: 'Leiter', info: 'der Strom fliesst in alle Gegner rundum' },
  { id: 'magnet', a: 'bolt', b: 'earth', name: 'Magnetsog', info: 'zieht Gegner rundum zum Ziel' },
  { id: 'permafrost', a: 'earth', b: 'ice', name: 'Permafrost', info: 'friert alles rundum ein' },
  { id: 'erode', a: 'acid', b: 'earth', name: 'Erosion', info: 'Barriere weg, das Ziel nimmt lange mehr Schaden' },
  { id: 'echo', a: 'time', b: '*', name: 'Echo', info: 'der Treffer wiederholt sich' },
  { id: 'spark', a: 'heal', b: '*', name: 'Lebensfunke', info: 'heilt dich und gibt Mana' },
  { id: 'purge', a: 'light', b: '*', name: 'Läuterung', info: 'doppelter Schaden, Barriere weg' },
];
/** Werte der Reaktionen; Schaden mal Kraft des Piloten, plus 15 % je Stufe über 1 der beiden Kugeln */
export const RV = {
  steam: { r: 30, dmg: 30, stun: 0.6 },
  ignite: { r: 38, dmg: 46 },
  magma: { r: 22, t: 4, dps: 16 },
  plasma: { r: 26, dmg: 34, stun: 0.9 },
  shatter: { k: 0.5, n: 6, dmg: 12 },
  conduct: { r: 70, dmg: 22, n: 5 },
  magnet: { r: 80, v: 220 },
  permafrost: { r: 46 },
  erode: { amp: 6 },
  echo: { k: 0.8, t: 0.6 },
  spark: { hp: 0.03, mana: 8 },
  purge: { k: 1 },
};
/** Reaktion zweier Kugeln: zuerst feste Paare, dann Zeit, Heilung, Licht mit jeder */
export const reactOf = (m: OrbId, o: OrbId): ReactDef | null => {
  if (m === o) return null;
  return REACTS.find((r) => (r.a === m && r.b === o) || (r.a === o && r.b === m)) ?? REACTS.find((r) => r.b === '*' && (r.a === m || r.a === o)) ?? null;
};

/**
 * Opus: Silvers Verwandlung, sobald alle acht Kugeln gefunden sind. Alle Kugeln kreisen, Zaubern kostet nichts und geht
 * im Takt cd, die Kugeln wechseln sich ab. Jeder Zauber, jede Reaktion und jeder Abschuss füllt das Werk. Voll vollendet
 * es sich zum Grossen Werk: alle Gegner rundum werden von allen acht Kugeln getroffen, wer daran stirbt oder schwach ist, wird zu Silber
 * (doppelte Credits), Bosse verlieren einen Teil ihres Lebens. Danach beginnt das Werk von vorn.
 */
export const OPUS = {
  name: 'Opus',
  /** Takt: auf Gegner, auf die Fläche */
  cd: 0.12,
  cdArea: 0.2,
  need: 100,
  cast: 2,
  react: 4,
  kill: 3,
  /** Grosses Werk: Reichweite, Schaden je Kugel, unter diesem Lebensanteil zu Silber, Credits mal, Bosse verlieren Anteil */
  r: 220,
  dmg: 16,
  gold: 0.35,
  cr: 2,
  boss: 0.05,
  /** Stufen des Werks mit Farbe */
  stages: [
    { name: 'Nigredo', c: [150, 110, 200] as [number, number, number] },
    { name: 'Albedo', c: [235, 242, 255] as [number, number, number] },
    { name: 'Rubedo', c: [255, 96, 72] as [number, number, number] },
  ],
};

/** Kugeln finden: Silver beginnt mit einer Kugel, die anderen bringen Bosse, Wächter und Rivalen in dieser Reihenfolge. Danach steigen die Stufen. Licht kommt zuletzt, wenn die anderen sieben auf Stufe 3 sind. */
export const ORB_START: OrbId[] = ['fire'];
export const ORB_FIND: OrbId[] = ['ice', 'heal', 'bolt', 'earth', 'acid', 'time'];

/** Manakosten einer Kugel auf Stufe L */
export const orbCost = (id: OrbId, m: CastMode, L: number): number => Math.round(ORBS[id].cost[m] * (1 + MANA.lvCost * (L - 1)));
