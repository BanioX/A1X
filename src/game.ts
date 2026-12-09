// Spielzustand und Regeln: ein Schiff im offenen Sektor, 9 Waffen (eine feuert, in der Verwandlung zwei), Verwandlung, Schild, Gegner mit Elite-Eigenschaften, Wächter, Beute, Sektoren ohne Ende.
import { Q, Z, dir, type Model, type Models, type RGB } from './models';
import { BRACE, BURROW, EVO, EVOS, FIRE_PACE, FROST, PRISM, TURRET, KILL_DMG, KILL_MAX, KILL_STEP, KILL_WINDOW, MECHS, MECH_LVL, OVER, PARRY, PLAYER, SHIELD, STAR, SYS, ULT, WEAPONS, MAIN_IDS, formOf, isEvo, lvlCap, lvlMul, rangeK, tierOf, type MechDef, type MechId, type WeaponId, SHOVE } from './arsenal';
import { AFFIXES, AFFIX_IDS, CORE, DEBUFF, DIRECTOR, ELITE, FOE_DMG, FOE_HP, FOES, PACK, SHOT_C, SHOT_SP, SMART, SCALE, crMul, dmgMul, eliteChance, hpMul, xpMul, type AffixId, type FoeDef, type FoeKind, type Shot } from './foes';
import { ANOMALY, pool, roomAt, type Leg } from './gen';
import { SWARM, at, swarmOf } from './swarm';
import { BODY, HOME, stageEnd, stageStart } from './cosmos';
import type { RoomDef } from './rooms';
import { chipK, CHIPS, type ChipId, type ChipK } from './chips';
import { addMxp, arriveAt, augOf, bossBeaten, bossSp, bpWin, calK, compTeam, bossesBeaten, featGot, heatLv, heatNow, featOpen, mastLv, ml as mechLvl, modOpen, relicLvl, save, slotsOf, store, tipOnce, upl, wl } from './meta';
import { MAST_PERK, MASTERY } from './mastery';
import { COMPS, CV, compCd, type CompId } from './companions';
import { CRATE_C, CRATE_LOOT, FOE_LOOT, GUN, PICKUP, bossFrags, PICK_NAME, SIG_C, VALUABLE, chips, crateTier, isCrate, roll, sigOf, type Drop, type PickKind, type Sig } from './loot';
import { MODS, offer, type ModId } from './mods';
import { ocDmg, ocElite, ocHp, ocLoot } from './workshop';
import { sfx } from './sfx';
import { C, Terrain } from './terrain';
import { RELIC_MAX, theme, type Theme } from './themes';
import { HEAT_IDS, HEAT_K, type HeatId } from './heat';
import { ATK_TIP, RIVAL, RIVAL_ATK, rivalLoadout, rivalPick } from './rivals';
import { DEMO, DEMO_ROOMS } from './demo';
import { BLESS_IDS, EVENT, EVENTS, EVENT_IDS, WARES, WARE_IDS, BLESS, warePrice, type EventKind, type Ware } from './events';

export interface Sprite {
  m: Model;
  x: number;
  y: number;
  z: number;
  sh: number;
  /** Bodenhöhe unter dem Objekt (Schatten) */
  g?: number;
  tint?: number;
  /** eigenes Schiff: Leuchtkante */
  hero?: boolean;
}
export interface Light {
  x: number;
  y: number;
  r: number;
  i: number;
  c: RGB;
}
export interface Bolt {
  pts: [number, number, number][];
  t: number;
  life: number;
  c: RGB;
  /** Linienbreite */
  w?: number;
}
export interface Slash {
  x: number;
  y: number;
  a: number;
  t: number;
  life: number;
  c: RGB;
  r: number;
  arc?: number;
}
export type ProjKind = 'bolt' | 'pellet' | 'gat' | 'rocket' | 'lob' | 'drone' | 'blade' | 'orb' | 'e' | 'erocket' | 'needle' | 'crawl' | 'anchor' | 'meteor' | 'mole';
export interface Proj {
  kind: ProjKind;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  t: number;
  dmg: number;
  c: RGB;
  /** Geschoss eines Gegners */
  foe: boolean;
  shot?: Shot;
  /** Explosionsradius */
  rad?: number;
  pierce?: number;
  bounce?: number;
  /** sucht Ziele: Drehtempo rad/s */
  home?: number;
  /** fliegt durch Wände */
  ghost?: boolean;
  /** Bogenwurf: Start, Ziel, Gesamtzeit */
  sx?: number;
  sy?: number;
  tx?: number;
  ty?: number;
  t0?: number;
  /** Wirkung beim Aufschlag */
  fx?: string;
  hit?: number[];
  sz?: number;
  burn?: number;
  stun?: number;
  /** Nadel: Zündung nach dem Treffer, Splitter */
  fuse?: number;
  split?: boolean;
  /** Brandspur: Sekunden bis zur nächsten Feuerfläche */
  trail?: number;
  /** Kettenanker: zieht Gegner, Radius für Mitgezogene, Bluten */
  pull?: number;
  bleed?: boolean;
  /** Zugkette: Herangerissener schlägt mit Druckwelle auf */
  /** Rückstoss beim Treffer (Standard 50), Bremse */
  kb?: number;
  slow?: number;
  /** Spinnling: Säure beim Platzen, Bisse statt Platzen */
  acid?: boolean;
  bite?: number;
  /** Gift springt über */
  plague?: boolean;
  /** Plasmasonne: Sekunden bis zum nächsten Blitz */
  zap?: number;
  /** Kryo: Kälte je Treffer, Schadensfaktor auf Gefrorene, Eisspur statt Brandspur */
  chill?: number;
  brit?: number;
  icy?: boolean;
}
/** Fläche am Boden: Säure, Feuer, Tesla-Feld; Gegner-Säure schadet dir */
export interface Zone {
  x: number;
  y: number;
  r: number;
  t: number;
  max: number;
  dps: number;
  c: RGB;
  kind: 'acid' | 'fire' | 'tesla' | 'eacid' | 'wind' | 'web' | 'eweb' | 'gas' | 'ice';
  tick: number;
  chain?: boolean;
  /** Kältefeld: Kälte je Sekunde, wandert mit dem Schiff, friert am Ende alles ein */
  chill?: number;
  follow?: boolean;
  frz?: boolean;
  /** Windhose: Sog, Blitze. Netz: Bremse, Strom, Verstärkung */
  pull?: number;
  zap?: boolean;
  shock?: boolean;
  amp?: boolean;
}
export interface Mine {
  x: number;
  y: number;
  t: number;
  arm: number;
  dmg: number;
  r: number;
  pull: boolean;
  split: boolean;
  /** haftet an diesem Gegner */
  stick: Foe | null;
  /** Magnetgranate: zieht, dann knallt sie */
  magnet?: boolean;
}
export type { PickKind };
export interface Pickup {
  kind: PickKind;
  x: number;
  y: number;
  t: number;
  /** Wert: Credits, Fragmente */
  v?: number;
  /** Magnet: Tempo zum Schiff, eingesogen */
  s?: number;
  vac?: boolean;
  /** Wurf beim Fallen */
  vx?: number;
  vy?: number;
  /** Relikt: aus welcher Welt */
  theme?: string;
  /** Waffenfund: welche Waffe, Sekunden bis man sie aufnehmen kann */
  w?: WeaponId;
  wait?: number;
  /** abgelegte Waffe: erst aufnehmbar, wenn du einmal weg warst */
  away?: boolean;
}
/** Stachel aus dem Boden (Fels oder Kristall), steigt auf und sinkt wieder */
export interface Spike {
  x: number;
  y: number;
  t: number;
  life: number;
  /** Felsstachel (Bohrer) */
  rock?: boolean;
  /** Kristallstachel des Kristallherzens */
  crys?: boolean;
}
/** Bastion: Wachturm (oder Geschützplattform aus dem Durchbruch) */
export interface Turret {
  x: number;
  y: number;
  a: number;
  t: number;
  cd: number;
  dmg: number;
  aug: number;
  ext: boolean;
  evo: boolean;
}
/** Bastion: Schutzwall, a = Blickrichtung (Normale), len = Breite */
export interface Wall {
  x: number;
  y: number;
  a: number;
  len: number;
  t: number;
  max: number;
  dmg: number;
  aug: number;
  tick: number;
}
/** Begleiter im Einsatz: Platz 0 mit Knopf, Platz 1 löst von selbst aus */
export interface Comp {
  id: CompId;
  lv: number;
  slot: 0 | 1;
  /** Abklingzeit der Fähigkeit, Höchstwert, Takt der Daueraktion, kurzes Leuchten nach dem Auslösen */
  cd: number;
  max: number;
  t: number;
  act: number;
  x: number;
  y: number;
}
/** Trugbild des Köders: zieht Gegner im Umkreis auf sich */
export interface Lure {
  x: number;
  y: number;
  t: number;
  max: number;
  hp: number;
  dmg: number;
  r: number;
}
/** Hakenzug des Greifhakens */
interface HookPull {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  t: number;
  max: number;
  dmg: number;
}
/** Prisma: Spiegeldrohne kreist um das Schiff */
export interface Mirror {
  a: number;
  t: number;
  dmg: number;
  ext: boolean;
  aug: number;
  hitCD: Map<number, number>;
}
export interface Ring {
  x: number;
  y: number;
  r: number;
  t: number;
  life: number;
  c: RGB;
}
export interface Part {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  t: number;
  ch: string;
  c: RGB;
  fl?: boolean;
}
/** Rauch oder Feuerball: Kreis, der wächst, steigt und verblasst */
export interface Puff {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  r: number;
  /** Wachstum je Sekunde */
  gr: number;
  t: number;
  life: number;
  /** 0 Rauch dunkel, 1 Rauch hell, 2 Feuer */
  k: 0 | 1 | 2;
}
/** Obergrenze für Rauch und Feuer; Spuren weichen zuerst */
const PUFF_MAX = 260;
/** Gegner-Wegweiser: so viele Sekunden ohne Gegner auf dem Bild, dann zeigt eine rote Linie zum nächsten (höchstens steps Punkte) */
const HUNT = { delay: 4, steps: 60 };
/** Rudel des Spielleiters: so weit vom Schiff taucht es höchstens auf */
const PACK_R = 180;
/** Zielhilfe: so viel näher darf Geleit sein, bevor das Bordgeschütz vom Wächter ablässt */
const AIM_BOSS = 40;
/** Farbe eines Sprungs: Ankündigung und Auftauchen einer Welle */
const WARP_C: RGB = [150, 200, 255];
/** Wächter der Etappen, die sich bewegen: so viel Abstand halten sie zu dir */
const BOSS_WANT = { queen: 55, siege: 120, cruiser: 95 };
export interface Text {
  x: number;
  y: number;
  z: number;
  s: string;
  t: number;
  c: RGB;
  big?: boolean;
}
/** Warnung vor einem Treffer: Linie (Strahl) oder Kreis. friend = dein Orbitalschlag */
export interface Tele {
  kind: 'beam' | 'slam' | 'rocket' | 'snipe' | 'blast' | 'spit' | 'charge' | 'strike' | 'zap' | 'stomp' | 'emp' | 'webshot';
  x: number;
  y: number;
  tx: number;
  ty: number;
  t: number;
  max: number;
  r: number;
  dmg: number;
  c: RGB;
  friend?: boolean;
  from?: Foe;
  track?: boolean;
  /** betäubt dich beim Treffer so lange */
  stun?: number;
}
export interface InputState {
  mx: number;
  my: number;
  fire: boolean;
  /** Zug am Feuerknopf in CSS-Pixeln, null = automatisch zielen */
  drag: { dx: number; dy: number } | null;
  /** Maus in Weltkoordinaten (Rechner) */
  mouse: { x: number; y: number } | null;
  shield: boolean;
  dash: boolean;
  /** Verwandlung auslösen */
  ult: boolean;
  /** Fähigkeit des Begleiters auf Platz 1 */
  comp?: boolean;
}

type FoeState = 'idle' | 'lurk' | 'approach' | 'windup' | 'recover' | 'stagger' | 'charge';
export interface Foe {
  id: number;
  /** Nummer des Ausweichschritts, der ihn zuletzt gestossen hat */
  shoved?: number;
  kind: FoeKind;
  def: FoeDef;
  x: number;
  y: number;
  a: number;
  vx: number;
  vy: number;
  hp: number;
  max: number;
  st: FoeState;
  t: number;
  cd: number;
  dead: boolean;
  done: boolean;
  tp: number;
  slow: number;
  stun: number;
  burn: number;
  burnD: number;
  /** Überspannung: nimmt mehr Schaden */
  amp: number;
  /** Elite-Eigenschaften */
  elite: AffixId[];
  /** Barriere (Elite) */
  bar: number;
  barMax: number;
  /** Sekunden seit dem letzten Treffer */
  hitT: number;
  /** Schadens- und Tempo-Faktor */
  mul: number;
  spd: number;
  /** stirbt in Säure mit Kettenreaktion */
  chain: boolean;
  /** Boss: Ziel des Ansturms */
  cx: number;
  cy: number;
  /** sieht den Helden (freie Schusslinie), alle 0.3 s neu geprüft */
  sees: boolean;
  losT: number;
  /** Angriffe gezählt (Stampfer), Fähigkeit lädt (Netz), Ausweichen lädt */
  n: number;
  sk: number;
  dodge: number;
  /** Asteroid mit Beute: Inhalt schon ausgewürfelt, Leuchtfarbe danach */
  drops?: Drop[];
  sig?: Sig | null;
  /** Zeitschloss: Sekunden bis zur Selbstzerstörung */
  lock?: number;
  /** Kryo: aufgebaute Kälte (1 = friert ein), Sekunden gefroren */
  chill?: number;
  frz?: number;
  /** zielt gerade auf das Trugbild; Störfeld: lädt nicht nach */
  lure?: boolean;
  /** Kreuzer: Flughöhe, sinkt beim Landen */
  lift?: number;
  jam?: number;
  /** Rivale im Duell */
  rv?: RivalState;
  /** zählt zur Quote des Sektors */
  q?: boolean;
  /** Sekunden weit weg vom Schiff: dann springt die Sonde hinterher */
  far?: number;
}
/** Angekündigter Sprung: eine Welle taucht auf, oder eine verlorene Sonde (foe) springt dem Schiff nach */
interface Warp {
  x: number;
  y: number;
  t: number;
  kinds: FoeKind[];
  /** Welle zählt zur Quote (Geleit eines Wächters nicht) */
  q: boolean;
  foe?: Foe;
}
/** Rivale: sein Schiff, seine Waffen, Schild, Ausweichen, Verwandlung */
export interface RivalState {
  mech: MechId;
  wpn: WeaponId[];
  /** Waffe für den nächsten Angriff */
  k: number;
  intro: number;
  shield: number;
  shCd: number;
  dash: number;
  dashCd: number;
  da: number;
  ult: number;
  ulted: boolean;
  side: number;
  sideT: number;
}

/** Ereignis im Sektor: Ring zum Hineinstellen (q = Ladung), Händler mit Feldern */
export interface RunEvent {
  kind: EventKind;
  x: number;
  y: number;
  q: number;
  done: boolean;
  /** Fluch-Altar: ausgelöst, Belohnung beim Räumen */
  armed?: boolean;
  pads?: { x: number; y: number; ware: Ware; price: number; q: number; sold: boolean }[];
}
/** Zufall aus einem Startwert (Ereignisse sind im Tageslauf für alle gleich) */
const rngOf = (seed: number): (() => number) => {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export type Phase = 'hangar' | 'play' | 'dead' | 'debrief' | 'arrived';

export interface RunStats {
  start: number;
  rooms: number;
  kills: number;
  cr: number;
  xp: number;
  frags: number;
  sp: number;
  bosses: number;
  /** Wächter besiegt */
  minis: number;
  /** Duelle gewonnen, Baupläne bekommen */
  duels: number;
  bp: number;
  /** gewählter Chip (leer = keiner) */
  chip: ChipId | '';
  crates: number;
  daily: boolean;
  mods: Partial<Record<ModId, number>>;
  /** Durchbrüche und ausgelöste Ereignisse in diesem Lauf */
  evos: number;
  events: number;
  /** Meisterschaft: Erfahrung des Schiffs in diesem Lauf, erreichte Stufen */
  mxp: number;
  mup: number[];
  /** Reiseziel dieser Etappe (id aus cosmos.ts, leer = Lauf ohne Ziel), geschaffte Etappen, neu entdeckte Orte */
  dest: string;
  legs: number;
  found: string[];
}
const freshRun = (start: number, daily = false): RunStats => ({ start, rooms: 0, kills: 0, cr: 0, xp: 0, frags: 0, sp: 0, bosses: 0, minis: 0, duels: 0, bp: 0, chip: '', crates: 0, daily, mods: {}, evos: 0, events: 0, mxp: 0, mup: [], dest: '', legs: 0, found: [] });

/** Startwert des Tageslaufs: für alle gleich an einem Tag */
export const dailySeed = (d = new Date()): number => {
  const s = `${d.getFullYear()}${d.getMonth() + 1}${d.getDate()}`;
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h | 0;
};
export const today = (d = new Date()): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const angDiff = (a: number, b: number) => {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
};
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

const PICK_C: Record<PickKind, RGB> = { repair: [90, 255, 120], over: [255, 80, 60], turbo: [255, 220, 60], nano: [90, 210, 255], cr: [255, 194, 58], frag: [200, 140, 255], sp: [255, 242, 160], core: [95, 232, 255], relic: [255, 214, 120], gun: [255, 95, 180], star: [255, 214, 90] };
/** Leuchtfarbe der Verwandlung */
/** Seltenheit der Module: Standard, Selten, Episch */
const RARITY_C: RGB[] = [[200, 214, 230], [110, 190, 255], [200, 140, 255]];
/** Tempo beim Ausweichen */
const DASH_V: Record<MechId, number> = { android: 185, rover: 160, hover: 210, falcon: 240, weaver: 200, breaker: 150, driller: 135, bastion: 170, cryo: 215, prism: 0 };
const ULT_C: Record<MechId, RGB> = { android: [120, 220, 255], rover: [255, 170, 70], hover: [140, 200, 255], falcon: [255, 236, 150], weaver: [190, 120, 255], breaker: [255, 120, 50], driller: [255, 200, 110], bastion: [150, 255, 130], cryo: [170, 235, 255], prism: [255, 150, 240] };
/**
 * Flug: Schub mit Trägheit. accel mal grip = wie schnell das Schiff den gewünschten Kurs annimmt (je Sekunde),
 * coast: ohne Schub gleitet es so viel länger aus. jet/boost: Funken je Sekunde aus dem Triebwerk bei vollem Schub und im Ausweich-Schub.
 * lift/bob: Flughöhe und sanftes Wiegen im Bild. flick: Bilder je Sekunde, mit denen das Triebwerk des Schiffs flackert, spin: Takt der Sonden-Bilder.
 */
const FLIGHT = { accel: 14.5, coast: 0.6, jet: 34, boost: 110, lift: 6, bob: 1.5, flick: 12, spin: 9 };
/**
 * Kamera: folgt dem Schiff auf beiden Achsen. look: Sekunden Vorausblick in Flugrichtung (höchstens lead Einheiten), rate: Nachziehen je Sekunde.
 * Am Feldrand gibt sie weich nach: ab edge Einheiten vor dem Rand folgt sie nur noch mit dem Anteil give, das Schiff klebt so nie am Bildrand.
 * boss: so weit rückt das Bild höchstens zum Wächter.
 */
const CAM = { look: 0.22, lead: 18, rate: 5, edge: 48, give: 0.35, boss: 26, up: 10, view: [150, 300, 240] };
/** Wurmloch: Umkreis und Stärke des Sogs, sobald es offen ist (das Schiff kommt jederzeit dagegen an) */
const WORM = { r: 46, pull: 420 };
/** Raster über dem Treibgut: Zellgrösse, und so viel Radius darf ein Suchender haben */
const GRID = { cell: 32, reach: 30 };
interface Solid {
  x: number;
  y: number;
  r: number;
}
/** Farben: Eis, Fels, Licht */
const ICE: RGB = [170, 230, 255];
const ROCK: RGB = [200, 165, 115];
const STONE: RGB[] = [[158, 156, 168], [104, 100, 112]];
const LIGHT: RGB = [222, 246, 255];
/** Feld-Waffen: violett */
const FELD: RGB = [190, 130, 255];

export class Game {
  phase: Phase = 'hangar';
  seed = 1;
  roomIndex = 0;
  room!: RoomDef;
  mechId: MechId = 'android';
  mech: MechDef = MECHS.android;
  hero = { x: 0, y: 0, a: -Math.PI / 2, b: -Math.PI / 2, vx: 0, vy: 0, mvx: 0, mvy: 0, hp: 100, max: 100, inv: 0, dash: 0, da: 0, shield: 0, shieldCD: 0, parry: 0, slow: 0, burn: 0, stun: 0, stunImm: 0, jam: 0, web: 0, reflex: 0, over: 0, turbo: 0, firing: 0, gz: 0, ult: 0, ultMax: 8, ultCD: 0, ultCDMax: 26, kc: 0, kcT: 0 };
  /** Platz 0: Bordgeschütz auf dem Feuerknopf. Platz 1 bis 3: die Systeme des Schiffs, sie feuern von selbst. */
  slots: WeaponId[] = slotsOf('android');
  /** Abklingzeit je Platz und ihr letzter voller Wert (Ring in der Anzeige) */
  cds = [0, 0, 0, 0];
  cdMax = [1, 1, 1, 1];
  dashCD = 0;
  heat = 0;
  overheat = false;
  /** Spielleiter: Druck, Rekord beim Start, verlorenes Leben im Sektor, Ruhe seit dem letzten Treffer, Rudel im Sektor */
  press = 0;
  best0 = 0;
  lost = 0;
  calmT = 0;
  packN = 0;
  /** Schild im Sektor benutzt (für Erfolge), Erfolge, die schon gemeldet sind */
  usedShield = false;
  featSeen = new Set<string>();
  plasmaN = 0;
  lmgN = 0;
  /** Zähler für Durchbrüche (jeder n-te Schuss) */
  evoN = 0;
  blades: { t: number; max: number; r: number; n: number; a: number; dmg: number; aug: number; hitCD: Map<number, number> } | null = null;
  lance: { t: number; foe: Foe; dmg: number; tick: number } | null = null;
  delayed: { t: number; fn: () => void }[] = [];
  /** Meisterschafts-Erfahrung, die beim nächsten Räumen gutgeschrieben wird */
  private mxpPend = 0;
  foes: Foe[] = [];
  projs: Proj[] = [];
  zones: Zone[] = [];
  mines: Mine[] = [];
  turrets: Turret[] = [];
  walls: Wall[] = [];
  mirrors: Mirror[] = [];
  /** Begleiter, Trugbild, Taktsprung, Hakenzug */
  comps: Comp[] = [];
  lure: Lure | null = null;
  buffT = 0;
  private hook: HookPull | null = null;
  /** Bastion: Sekunden im Stillstand. Bohrer: Stösse gezählt. Kryo: Eisspur. Prisma: Brennglas-Ziel und Hitze. */
  private still = 0;
  private drillN = 0;
  private iceT = 0;
  private lensId = -1;
  private lensK = 1;
  pickups: Pickup[] = [];
  rings: Ring[] = [];
  tele: Tele[] = [];
  bolts: Bolt[] = [];
  slashes: Slash[] = [];
  parts: Part[] = [];
  puffs: Puff[] = [];
  /** Brandflecken gibt es im Sektor nicht mehr: bleibt leer, bis der Renderer die Liste nicht mehr liest */
  scorchQ: { x: number; y: number; r: number }[] = [];
  texts: Text[] = [];
  flashes: Light[] = [];
  gateOpen = false;
  gateAnim = 0;
  /** Demo: durch das Wurmloch des letzten Demo-Sektors geflogen, der Lauf ist zu Ende */
  demoDone = false;
  wave = 0;
  /** Schwarm des Sektors (Daten in swarm.ts): Quote, noch zu schicken, Grenze der Lebenden, Wellen; guard = Sektor eines Wächters mit Geleit */
  swarm = { quota: 0, toSend: 0, cap: 0, wave: 0, gap: 0, t: 0, age: 0, side: 0, rot: 0, leashT: 0, eliteP: 0, rush: 0, guard: false };
  private warps: Warp[] = [];
  cam = { x: 0, y: 0 };
  shake = 0;
  time = 0;
  phaseT = 0;
  msg = { text: '', t: 0 };
  run: RunStats = freshRun(0);
  /** Etappe zum Reiseziel: Farbwelt und Sektornamen (undefined = Lauf ohne Ziel) */
  leg?: Leg;
  /** gerade angekommen: Ort und Belohnung der ersten Ankunft, bis Weiterreisen oder Rasten gewählt ist */
  arrival: { id: string; first: boolean; cr: number; frags: number } | null = null;
  /** Lauf-Waffen: Sterne und Zerstörungen je Waffe, geliehene Stufe (Funde, Durchbrüche) */
  stars = new Map<WeaponId, number>();
  private wkills = new Map<WeaponId, number>();
  private loan = new Map<WeaponId, number>();
  /** Härtegrade dieses Laufs (im Tageslauf keine) und ihre Punkte */
  hk: Partial<Record<HeatId, number>> = {};
  /** Faktoren des Chips in diesem Lauf */
  ck: ChipK = chipK('');
  heatP = 0;
  /** Ereignisse im aktuellen Sektor */
  events: RunEvent[] = [];
  /** Lauf-Module: Stufe je Modul */
  mods: Partial<Record<ModId, number>> = {};
  revives = 0;
  spikes: Spike[] = [];
  /** kurzes Anhalten bei grossen Treffern */
  hitStop = 0;
  /** Zeitlupe nach einer Parade (echte Sekunden) */
  slowT = 0;
  private parried = false;
  /** Leerengreifer: Sekunden, in denen sein Kern offen liegt (doppelter Schaden) */
  coreOpen = 0;
  private crAcc = 0;
  private crAccT = 0;
  private regenAcc = 0;
  terr: Terrain | null = null;
  hz = 0;
  th: Theme = theme();
  /** Linie vom Schiff zum offenen Wurmloch (Wegweiser und Minimap) */
  exitPath: [number, number][] = [];
  /** Linie zum nächsten Gegner, wenn länger keiner zu sehen war */
  huntPath: [number, number][] = [];
  huntFoe: Foe | null = null;
  /** Spielzeit, zu der zuletzt ein Gegner auf dem Bild war (setzt der Renderer) */
  foeSeen = 0;
  private huntT = 0;
  /** Zielpunkt der aktuellen Waffe (für die Zielhilfe) */
  aimPt: { x: number; y: number; foe: Foe | null } | null = null;
  /** Treibgut mit Kollision im aktuellen Sektor und ein grobes Raster darüber (schnelle Suche bei vielen Gegnern und Schüssen) */
  private solidList: Solid[] = [];
  private solidGrid: Solid[][] = [];
  private solidCols = 1;
  /** Triebwerk: Zeit bis zum nächsten Funken */
  private jetT = 0;
  /** Schub gerade (0 bis 1, im Schubstoss mehr): Triebwerkslicht */
  private thrust = 0;
  private saveT = 0;
  private sawT = 0;
  /** Verwandlung: Zeit bis zum nächsten Schlag der Dauerattacke */
  private ultTick = 0;
  /** Torpedoschacht */
  private podCD = 0;
  /** Ausweichen lief im letzten Bild (Weber-Sprung, Brecher-Stampfer) */
  private wasDash = false;
  /** zählt Ausweichschritte, damit ein Rammstoss je Schritt nur einmal wirkt */
  private dashN = 0;
  /** Welt des letzten normalen Sektors: deren Relikt fällt beim Boss */
  private world = 'fabrik';
  /** eigene Geschosse in der Luft (Obergrenze für flüssige Bilder) */
  private ownShots = 0;

  constructor(private md: Models) {}

  gz(x: number, y: number): number {
    return this.terr ? this.terr.z(x, y) : 0;
  }
  get dark(): boolean {
    return this.room?.anomaly === 'dark';
  }

  // ---------- Lauf ----------
  /** Hintergrund im Hangar: ein ruhiger Sektor mit dem gewählten Schiff */
  preview(): void {
    this.spikes = [];
    this.mechId = save.mech;
    this.mech = MECHS[this.mechId];
    this.slots = slotsOf(this.mechId);
    this.resetGuns();
    this.hero.ult = 0;
    this.seed = (Math.random() * 1e9) | 0;
    // Raststätte: der Hangar steht in der Farbwelt des Orts, an dem das Schiff rastet
    this.leg = { world: BODY[save.at]?.theme ?? HOME.theme };
    this.arrival = null;
    this.enterRoom(0);
    this.msg.t = 0;
    this.phase = 'hangar';
  }

  /** Lauf starten. Mit dest geht er zu diesem Reiseziel: seine fünf Sektoren, am Ende der Wächter. Tageslauf: fester Startwert des Tages, immer ab Sektor 1 */
  startRun(startIdx: number, daily = false, dest = ''): void {
    const goal = daily ? undefined : BODY[dest];
    if (goal) startIdx = stageStart(goal);
    this.leg = goal ? { world: goal.theme, sites: goal.sites } : undefined;
    this.arrival = null;
    this.mechId = save.mech;
    this.mech = MECHS[this.mechId];
    this.slots = slotsOf(this.mechId);
    // Verwandlung vorab bauen, sonst stockt das erste Auslösen
    this.md.hero(this.mechId, true, tierOf(mechLvl(this.mechId)));
    this.seed = daily ? dailySeed() : (Math.random() * 1e9) | 0;
    if (daily) startIdx = 0;
    this.run = freshRun(startIdx, daily);
    this.run.dest = goal?.id ?? '';
    this.resetGuns();
    this.mxpPend = 0;
    this.mirrors = [];
    this.comps = compTeam().map((c) => ({ ...c, cd: 0, max: compCd(c.id, c.lv) * (daily ? 1 : chipK(save.chip).comp), t: 1 + c.slot, act: 0, x: 0, y: 0 }));
    this.buffT = 0;
    this.still = 0;
    this.lensK = 1;
    this.lensId = -1;
    // Meisterschaft 15: die Systeme starten mit Stern
    if (mastLv(this.mechId) >= MAST_PERK.stars.lvl) for (const w of this.mech.uniq) this.stars.set(w, MAST_PERK.stars.n);
    this.hk = daily ? {} : Object.fromEntries(HEAT_IDS.map((id) => [id, heatLv(id)]));
    this.run.chip = daily ? '' : save.chip;
    this.ck = chipK(this.run.chip);
    this.heatP = daily ? 0 : heatNow();
    if (daily) save.stats.daily++;
    this.featSeen = new Set(featOpen().map((f) => f.id));
    this.mods = this.run.mods;
    this.revives = upl('revive');
    this.demoDone = false;
    save.stats.runs++;
    const h = this.hero;
    h.max = this.maxHp();
    h.hp = h.max;
    h.shield = 0;
    h.shieldCD = 0;
    h.parry = 0;
    this.slowT = 0;
    h.over = h.turbo = h.slow = h.burn = h.stun = h.stunImm = h.jam = h.web = 0;
    this.press = this.ht('pressure') ? HEAT_K.press : 0;
    this.best0 = save.best;
    h.ult = 0;
    h.ultCD = 0;
    h.kc = h.kcT = 0;
    this.ultTick = 0;
    this.podCD = 1;
    this.cds.fill(0);
    this.heat = 0;
    this.overheat = false;
    this.enterRoom(startIdx);
    this.phase = 'play';
    const cid = this.run.chip;
    if (cid) this.delayed.push({ t: 0.6, fn: () => this.say(`Chip ${CHIPS[cid].name}: ${CHIPS[cid].up}, ${CHIPS[cid].down}`, 3) });
    if (upl('start')) this.delayed.push({ t: 1.2, fn: () => this.grantMod(false, 'Startmodul') });
  }

  // ---------- Ereignisse ----------
  /** Ein Ereignis je Sektor, mit Glück: Ort im freien Sektor, weg vom Start und vom Wurmloch */
  private placeEvent(i: number): void {
    this.events = [];
    const r = this.room;
    if (r.boss || r.duel || i < EVENT.from) return;
    const R = rngOf(this.seed ^ Math.imul(i + 1, 2654435761));
    if (R() > EVENT.chance) return;
    let q = R() * EVENT_IDS.reduce((a, k) => a + EVENTS[k].w, 0),
      kind: EventKind = 'shrine';
    for (const k of EVENT_IDS) if ((q -= EVENTS[k].w) <= 0) {
      kind = k;
      break;
    }
    const free = (x: number, y: number) => x > 16 && y > 28 && x < r.w - 16 && y < r.h - 16 && !this.solidList.some((s) => Math.hypot(s.x - x, s.y - y) < s.r + 10);
    for (let t = 0; t < 80; t++) {
      // nicht am äussersten Rand: das Ereignis soll auf dem Weg durchs Feld zu finden sein
      const x = r.w * (0.15 + R() * 0.7),
        y = r.h * (0.12 + R() * 0.7);
      if (!free(x, y) || Math.hypot(x - r.start.x, y - r.start.y) < 60 || Math.hypot(x - r.gateX, y) < 50 || this.foes.some((f) => Math.hypot(f.x - x, f.y - y) < 20)) continue;
      if (kind === 'trader') {
        const px = [-20, 0, 20].map((o) => [x + o, y + 20] as const);
        if (!px.every(([a, b]) => free(a, b))) continue;
        const wares = [...WARE_IDS].sort(() => R() - 0.5).slice(0, 3);
        this.events.push({ kind, x, y, q: 0, done: false, pads: px.map(([a, b], k) => ({ x: a, y: b, ware: wares[k]!, price: warePrice(wares[k]!, i), q: 0, sold: false })) });
      } else if (kind === 'cache') {
        const n2 = EVENT.cache.n[0] + Math.floor(R() * (EVENT.cache.n[1] - EVENT.cache.n[0] + 1));
        for (let k = 0; k < n2; k++)
          for (let t2 = 0; t2 < 12; t2++) {
            const b = (k / n2) * Math.PI * 2 + R() * 1.2,
              rr = 12 + R() * 22;
            const cx = x + Math.cos(b) * rr,
              cy = y + Math.sin(b) * rr * 0.8;
            if (!free(cx, cy) || this.foes.some((f) => f.lock !== undefined && Math.hypot(f.x - cx, f.y - cy) < 12)) continue;
            const f = this.spawn(R() < 0.25 ? 'vault' : 'crate2', cx, cy);
            this.fillCrate(f);
            f.lock = EVENT.cache.t;
            break;
          }
        this.events.push({ kind, x, y, q: 0, done: true });
        this.delayed.push({ t: 3.8, fn: () => this.say(`Zeitschloss: Die Geoden zerfallen in ${EVENT.cache.t} s`, 2.5) });
      } else this.events.push({ kind, x, y, q: 0, done: false });
      return;
    }
  }
  /** Hineinstellen lädt den Ring, Weggehen entlädt ihn */
  private updateEvents(dt: number): void {
    const h = this.hero;
    for (const e of this.events) {
      if (e.pads) {
        for (const p of e.pads) {
          if (p.sold) continue;
          if (Math.hypot(h.x - p.x, h.y - p.y) < 8) {
            p.q += dt;
            if (p.q >= EVENT.hold) this.buy(e, p);
          } else p.q = Math.max(0, p.q - dt * 2);
        }
        continue;
      }
      if (e.done) continue;
      // Fluch-Altar: nur solange der Sektor nicht geräumt ist
      if (e.kind === 'altar' && this.gateOpen) {
        e.done = true;
        continue;
      }
      if (Math.hypot(h.x - e.x, h.y - e.y) < EVENT.r) {
        e.q += dt;
        if (Math.random() < dt * 20) this.part(e.x + rnd(-EVENT.r, EVENT.r) * 0.7, e.y + rnd(-EVENT.r, EVENT.r) * 0.5, 1, 20, '.', EVENTS[e.kind].c);
        if (e.q >= EVENT.hold) this.trigger(e);
      } else e.q = Math.max(0, e.q - dt * 2);
    }
    // Geoden des Zeitschlosses zerfallen
    for (const f of this.foes) {
      if (f.dead || f.lock === undefined) continue;
      f.lock -= dt;
      if (f.lock <= 0) {
        f.dead = true;
        f.done = true;
        for (let k = 0; k < 12; k++) this.part(f.x, f.y, 4, 50, '*', EVENTS.cache.c);
        this.rings.push({ x: f.x, y: f.y, r: 16, t: 0.3, life: 0.3, c: EVENTS.cache.c });
        sfx.hiss();
      }
    }
  }
  /** Schrein oder Altar löst aus */
  private trigger(e: RunEvent): void {
    const h = this.hero,
      c = EVENTS[e.kind].c;
    e.done = true;
    this.rings.push({ x: e.x, y: e.y, r: 34, t: 0.5, life: 0.5, c });
    this.flashes.push({ x: e.x, y: e.y, r: 90, i: 1.6, c: [c[0] / 180, c[1] / 180, c[2] / 180] });
    for (let k = 0; k < 20; k++) this.part(e.x, e.y, rnd(2, 20), 60, '*', c);
    if (e.kind === 'shrine') {
      const b = BLESS_IDS[Math.floor(Math.random() * BLESS_IDS.length)]!;
      if (b === 'stars') for (const w of this.slots) if (this.lv(w) > 0 && !isEvo(w)) this.starUp(w, true);
      if (b === 'mod') this.grantMod(false, BLESS.mod.name);
      if (b === 'over') {
        h.hp = Math.max(h.hp, h.max * this.repK());
        h.over = OVER.t * 1.5;
      }
      if (b === 'gun') for (let k = 0; k < 2; k++) this.gunDrop(e.x + (k ? 10 : -10), e.y + 8);
      const B = BLESS[b];
      this.texts.push({ x: h.x, y: h.y, z: 50, s: B.name.toUpperCase(), t: 2, c, big: true });
      this.say(`${EVENTS.shrine.name}: ${B.name}, ${B.info}`, 3);
      this.run.events++;
      save.stats.events++;
      sfx.relic();
    } else if (e.kind === 'altar') {
      // Elite-Truppe aus der Nähe des Altars
      const A = EVENT.altar.n,
        n = A[0] + Math.floor(Math.random() * (A[1] - A[0] + 1)) + Math.floor(this.roomIndex / 20);
      for (let k = 0; k < n; k++) {
        const b = (k / n) * Math.PI * 2;
        const f = this.spawn(PACK[Math.floor(Math.random() * PACK.length)]!, e.x + Math.cos(b) * 24, e.y + Math.sin(b) * 18);
        this.makeElite(f);
        f.st = 'lurk';
        // der Fluch gehört zum Sektor: erst wenn auch sie zerstört sind, öffnet das Wurmloch
        f.q = !this.swarm.guard;
      }
      e.armed = true;
      this.texts.push({ x: h.x, y: h.y, z: 50, s: 'FLUCH', t: 2, c, big: true });
      this.say(`${EVENTS.altar.name}: Elite-Truppe! Räum den Sektor für einen epischen Fund.`, 3);
      this.shake = Math.max(this.shake, 0.25);
      this.run.events++;
      save.stats.events++;
      sfx.alarm();
    }
  }
  /** Sektor geräumt: Belohnung des Altars */
  private eventClear(): void {
    for (const e of this.events)
      if (e.kind === 'altar' && e.armed) {
        e.armed = false;
        this.delayed.push({
          t: 1,
          fn: () => {
            this.grantMod(true, 'Fluch gebrochen');
            this.gunDrop(e.x, e.y);
            for (let k = 0; k < EVENT.altar.frags; k++) this.dropLoot('frag', e.x, e.y);
            this.say('Fluch gebrochen: Modul, Waffenfund und Fragmente', 2.6);
            save.stats.curses++;
            this.featCheck();
          },
        });
      }
  }
  /** Händler: kaufen mit Credits */
  private buy(e: RunEvent, p: NonNullable<RunEvent['pads']>[number]): void {
    const h = this.hero;
    if (save.credits < p.price) {
      p.q = -1.5;
      this.say(`${WARES[p.ware].name}: ${p.price} Credits nötig`, 1.4);
      sfx.click();
      return;
    }
    save.credits -= p.price;
    p.sold = true;
    save.stats.events++;
    if (p.ware === 'star') this.starUp(this.starLeast());
    if (p.ware === 'repair') h.hp = Math.min(h.max, h.hp + h.max * 0.5 * this.repK());
    if (p.ware === 'core') this.grantMod(true, WARES.core.name);
    if (p.ware === 'gun') this.gunDrop(p.x, p.y + 10);
    if (p.ware === 'frag') {
      save.frags++;
      this.run.frags++;
    }
    this.texts.push({ x: h.x, y: h.y, z: 44, s: `${WARES[p.ware].name.toUpperCase()} −${p.price}`, t: 1.6, c: EVENTS.trader.c });
    this.rings.push({ x: p.x, y: p.y, r: 12, t: 0.3, life: 0.3, c: EVENTS.trader.c });
    if (e.pads!.every((q) => q.sold)) e.done = true;
    sfx.chime();
  }

  /** Stufe eines Härtegrads in diesem Lauf */
  ht(id: HeatId): number {
    return this.hk[id] ?? 0;
  }
  /** Ab welchem Sektor eine Störung kommt: mit Frühe Störungen ab Sektor 1 */
  private from(n: number): number {
    return this.ht('early') ? 0 : n;
  }
  /** Härte: mehr Credits und EXP */
  heatLoot(): number {
    return 1 + HEAT_K.loot * this.heatP;
  }
  /** Härte: weniger Reparatur */
  private repK(): number {
    return 1 - HEAT_K.repair * this.ht('scarce');
  }
  /** Stufe eines Lauf-Moduls */
  mk(id: ModId): number {
    return this.mods[id] ?? 0;
  }
  maxHp(): number {
    return Math.round((this.mech.hp * PLAYER.hp + 10 * relicLvl('fabrik')) * (1 + MECH_LVL.hp * (mechLvl(this.mechId) - 1)) * (1 + 0.1 * save.skills.armor) * (1 + calK('hp')) * this.ck.hp * (1 + 0.15 * this.mk('hp')));
  }
  /** Verwandlung: Dauer und Abklingzeit mit Wandlungskern und Brennstab */
  ultDur(): number {
    return this.mech.ult.dur + 0.5 * upl('ultCore') + 0.25 * relicLvl('reaktor');
  }
  ultCdMax(): number {
    return Math.max(10, this.mech.ult.cd - 1.5 * upl('ultCore')) * (mastLv(this.mechId) >= MAST_PERK.ult.lvl ? MAST_PERK.ult.k : 1) * (1 - calK('cd')) * this.ck.ult;
  }
  /** Meisterschaft: gesammelte Erfahrung gutschreiben, neue Stufen nach t Sekunden melden */
  private mastFlush(t = 0): void {
    const n = Math.round(this.mxpPend);
    this.mxpPend = 0;
    if (n <= 0 || this.phase === 'hangar') return;
    this.run.mxp += n;
    for (const { lvl, r } of addMxp(this.mechId, n)) {
      this.run.mup.push(lvl);
      const what = r.paint ? 'Meisterlack frei' : r.title ? 'Titel frei' : r.perk === 'stars' ? 'eigene Waffen starten mit Stern' : r.perk === 'ult' ? 'Verwandlung lädt schneller' : r.cr ? `+${r.cr} Credits` : `+${r.frags} Fragment${r.frags === 1 ? '' : 'e'}`;
      const fn = (): void => {
        this.say(`Meisterschaft ${lvl}: ${what}`, 2.6);
        sfx.chime();
      };
      if (t > 0) this.delayed.push({ t, fn });
      else fn();
      t += 0.6;
    }
  }
  /** Kill-Kombo-Stufe: je 10 Abschüsse in Folge +3 % Schaden, bis +15 % */
  kcLvl(): number {
    return Math.min(KILL_MAX, Math.floor(this.hero.kc / KILL_STEP));
  }
  /** Lauf-Modul ohne Pause: zufällig gewürfelt, sofort aktiv, kurz eingeblendet */
  private grantMod(boss: boolean, why: string): void {
    const id = offer(this.mods, boss, upl('luck'), 1, modOpen)[0];
    const h = this.hero;
    if (!id) {
      // alles voll: stattdessen Reparatur
      h.hp = h.max;
      return;
    }
    const lv = this.mk(id) + 1;
    this.mods[id] = lv;
    if (id === 'hp') {
      const old = h.max;
      h.max = this.maxHp();
      h.hp += h.max - old;
    }
    if (id === 'second') this.revives++;
    const M = MODS[id];
    this.texts.push({ x: h.x, y: h.y, z: 44, s: `${M.name.toUpperCase()}${lv > 1 ? ` ${lv}` : ''}`, t: 1.8, c: RARITY_C[M.rare], big: true });
    this.say(`${why}: ${M.name} (${M.info})`, 2.2);
    sfx.chime();
  }
  /** Sammelradius für Wertsachen */
  magnet(): number {
    return 22 * (1 + 0.2 * upl('magnet')) * (1 + 0.6 * this.mk('magnet'));
  }
  /** Credits-Faktor aus Werkstatt, Modulen und Übertaktung */
  private crK(): number {
    return (1 + 0.06 * upl('credit') + 0.05 * relicLvl('schrott')) * (1 + 0.15 * this.mk('credit')) * (1 + calK('cr')) * this.ck.cr * ocLoot(save.oc) * this.heatLoot();
  }
  /** Abklingzeit-Faktor für den Schild */
  private shieldK(): number {
    return (1 - 0.15 * this.mk('shield')) * (1 - calK('cd')) * this.ck.shield;
  }

  enterRoom(i: number): void {
    this.roomIndex = i;
    const src = roomAt(i, this.seed, this.leg);
    this.terr = new Terrain(src.hmap);
    this.room = { ...src, w: this.terr.w, h: this.terr.h };
    this.th = theme(src.theme);
    const rw = this.th.rel ?? (this.th.relic ? this.th.id : '');
    if (rw) this.world = rw;
    this.indexSolids();
    const r = this.room,
      h = this.hero;
    Object.assign(h, { x: r.start.x, y: r.start.y, a: -Math.PI / 2, b: -Math.PI / 2, vx: 0, vy: 0, mvx: 0, mvy: 0, inv: 1, dash: 0, slow: 0, burn: 0, stun: 0, stunImm: 0, jam: 0, web: 0 });
    this.lost = 0;
    this.calmT = 0;
    this.packN = 0;
    this.usedShield = false;
    save.stats.press = Math.max(save.stats.press, Math.floor(this.pressure() / 0.5 + 1e-6));
    h.gz = this.gz(h.x, h.y);
    this.projs = [];
    this.zones = [];
    this.mines = [];
    this.turrets = [];
    this.walls = [];
    this.lure = null;
    this.hook = null;
    for (const c of this.comps) {
      c.x = h.x + (c.slot ? 13 : -13);
      c.y = h.y + 6;
    }
    this.pickups = [];
    this.rings = [];
    this.delayed = [];
    this.coreOpen = 0;
    this.blades = null;
    this.lance = null;
    this.foes = [];
    this.tele = [];
    // Im Schwarm sind es viel mehr Sonden: die Chance je Sonde sinkt, damit je Sektor etwa gleich viele Elite kommen
    const eliteP = (Math.min(ELITE.max, eliteChance(i, ocElite(save.oc), r.anomaly === 'elite') * this.ck.elite + DIRECTOR.elite * this.pressure()) + HEAT_K.elite * this.ht('elite')) * SWARM.elite.k;
    // Bergung: zusätzliche Erzasteroiden im freien Sektor
    const extra: { kind: FoeKind; x: number; y: number }[] = [];
    if (!r.boss)
      for (let k = 0; k < upl('salvage'); k++)
        for (let t = 0; t < 40; t++) {
          const x = rnd(24, r.w - 24),
            y = rnd(32, r.h - 24);
          if (Math.hypot(x - r.start.x, y - r.start.y) > 50 && !this.solidList.some((s) => Math.hypot(s.x - x, s.y - y) < s.r + 8) && !r.guards.some((g) => Math.hypot(g.x - x, g.y - y) < 14)) {
            extra.push({ kind: 'crate', x, y });
            break;
          }
        }
    for (const g0 of [...r.guards, ...extra]) {
      const g = g0.kind === 'crate' && !r.boss ? { ...g0, kind: crateTier(i, upl('luck'), r.anomaly === 'loot', Math.random) as FoeKind } : g0;
      const f = this.spawn(g.kind, g.x, g.y);
      if (isCrate(f.kind)) this.fillCrate(f);
      if (f.kind === 'rival') this.initRival(f);
      if (f.def.ai !== 'boss' && !f.def.loot) {
        // was schon da ist, greift gleich an: kein Warten, bis du nah genug bist
        f.st = f.def.ai === 'bomber' ? 'approach' : 'lurk';
        f.cd = rnd(SWARM.rest[0], SWARM.rest[1]) + 0.6;
        if (Math.random() < eliteP && this.elites() < SWARM.elite.live) this.makeElite(f);
      }
      // Bosse ab der zweiten Runde mit einer Elite-Eigenschaft
      if (f.def.ai === 'boss' && i >= 14) {
        const af = (['armored', 'fast', 'barrier', 'repair'] as AffixId[])[Math.floor(Math.random() * 4)];
        f.elite = [af];
        this.applyAffix(f, af, true);
      }
    }
    this.placeEvent(i);
    this.wave = 0;
    // Schwarm: was schon da ist, zählt zur Quote, der Rest springt in Wellen herein. Beim Wächter kommt nur Geleit.
    const S = this.swarm,
      sw = swarmOf(i, r.anomaly),
      guard = !!(r.boss || r.mini),
      E = SWARM.escort[r.boss ? 'boss' : 'mini'];
    let here = 0;
    for (const f of this.foes)
      if (!f.def.loot && f.def.ai !== 'boss') {
        f.q = !guard;
        here++;
      }
    const quota = guard ? 0 : Math.max(here, sw.quota);
    Object.assign(S, { quota, toSend: guard ? Math.round(E.budget + E.deep * i) : quota - here, cap: guard ? E.live : sw.cap, wave: guard ? E.n : sw.wave, gap: guard ? E.gap : sw.gap, t: guard ? E.t0 : SWARM.t0, age: 0, side: 0, rot: rnd(0, 6.28), leashT: 1, eliteP, rush: r.wave && !guard ? Math.round(quota * SWARM.rush) : 0, guard });
    this.warps = [];
    this.exitPath = [];
    this.huntPath = [];
    this.huntFoe = null;
    this.foeSeen = this.time;
    this.gateOpen = false;
    this.gateAnim = 0;
    this.hz = h.gz;
    this.cam.x = this.camAt(h.x, r.w);
    this.cam.y = this.camAt(h.y, r.h) - CAM.up;
    this.bolts = [];
    this.slashes = [];
    this.parts = [];
    this.puffs = [];
    this.scorchQ = [];
    this.texts = [];
    this.flashes = [];
    const an = ANOMALY[r.anomaly];
    this.say(an.name ? `${an.name}: ${an.info}` : r.task, 3.5);
    if (r.boss || r.mini) sfx.alarm();
  }

  spawn(kind: FoeKind, x: number, y: number): Foe {
    const def = FOES[kind],
      i = this.roomIndex;
    let hp = def.hp * hpMul(i) * ocHp(save.oc) * FOE_HP;
    // Schwarm-Sonden sind einzeln schwächer als die Grundwerte, Wächter haben ihre eigene Kurve (swarm.ts)
    const big = def.ai === 'boss',
      dk = at(big ? SWARM.boss.dmg : SWARM.dmg, i);
    if (big) hp *= SCALE.boss * at(SWARM.boss.hp, i);
    else if (!def.loot) hp *= at(SWARM.hp, i) * this.grow();
    if (this.room.anomaly === 'swarm' && !def.loot) hp *= SCALE.swarm;
    if (def.loot) hp = def.hp * (1 + i * SCALE.crate);
    else hp *= (1 + HEAT_K.hp * this.ht('tough')) * this.ck.foeHp;
    const over = this.room.anomaly === 'overload';
    const f: Foe = { id: this.foes.length, kind, def, x, y, a: Math.PI / 2, vx: 0, vy: 0, hp, max: hp, st: 'idle', t: 0, cd: 0, dead: false, done: false, tp: 0, slow: 0, stun: 0, burn: 0, burnD: 0, amp: 0, elite: [], bar: 0, barMax: 0, hitT: 9, mul: dmgMul(i) * ocDmg(save.oc) * FOE_DMG * dk * (1 + HEAT_K.dmg * this.ht('harsh')) * this.ck.foeDmg, spd: (over ? 1.3 : 1) * (1 + HEAT_K.speed * this.ht('swift')), chain: false, cx: 0, cy: 0, sees: false, losT: Math.random() * 0.3, n: 0, sk: 2 + Math.random() * 3, dodge: 0 };
    this.foes.push(f);
    return f;
  }

  private makeElite(f: Foe): void {
    const n = 1 + (this.roomIndex > 15 && Math.random() < 0.4 ? 1 : 0) + (this.roomIndex > 35 && Math.random() < 0.4 ? 1 : 0);
    const pool = AFFIX_IDS.filter((a) => !(a === 'splitter' && (f.kind === 'spider' || f.kind === 'mite' || f.kind === 'carrier')));
    while (f.elite.length < n) {
      const a = pool[Math.floor(Math.random() * pool.length)];
      if (!f.elite.includes(a)) f.elite.push(a);
    }
    // Elite misst sich an den Grundwerten, nicht an der Schwarm-Härte: sie bleibt ein einzelner, zäher Gegner
    f.hp = f.max = (f.max / at(SWARM.hp, this.roomIndex) / this.grow()) * at(SWARM.elite.hp, this.roomIndex) * 2.2;
    f.mul *= 1.25;
    for (const a of f.elite) this.applyAffix(f, a, false);
  }
  private applyAffix(f: Foe, a: AffixId, boss: boolean): void {
    if (a === 'armored') f.hp = f.max = f.max * (boss ? 1.3 : 1.6);
    if (a === 'fast') f.spd *= 1.45;
    if (a === 'barrier') f.bar = f.barMax = f.max * (boss ? 0.25 : 0.4);
  }
  has(f: Foe, a: AffixId): boolean {
    return f.elite.includes(a);
  }
  /** So viele Sonden dürfen noch dazukommen (Brut, Teilung), bevor die harte Grenze der Lebenden erreicht ist; beim Wächter ohne Grenze */
  private room4(): number {
    return this.swarm.guard ? 99 : Math.max(0, Math.round(this.swarm.cap * SWARM.over) - this.live().length);
  }
  /** Der Schwarm wächst mit jedem Sektor, den du in diesem Lauf geräumt hast: hält mit Sternen und Modulen Schritt */
  private grow(): number {
    return 1 + Math.min(SWARM.grow.max, SWARM.grow.hp * this.run.rooms);
  }
  /** lebende Elite-Sonden */
  private elites(): number {
    let n = 0;
    for (const f of this.foes) if (!f.dead && f.elite.length && f.def.ai !== 'boss') n++;
    return n;
  }

  say(text: string, t = 2.6): void {
    this.msg = { text, t };
  }

  // ---------- Kollision ----------
  /** Treibgut mit Kollision: Liste und Raster einmal je Sektor */
  private indexSolids(): void {
    const r = this.room,
      g = GRID.cell;
    this.solidList = r.props.filter((p) => p.r).map((p) => ({ x: p.x, y: p.y, r: p.r ?? 0 }));
    this.solidCols = Math.ceil(r.w / g) + 1;
    this.solidGrid = Array.from({ length: this.solidCols * (Math.ceil(r.h / g) + 1) }, () => []);
    for (const s of this.solidList) {
      const q = s.r + GRID.reach;
      for (let cy = Math.max(0, Math.floor((s.y - q) / g)); cy <= (s.y + q) / g; cy++)
        for (let cx = Math.max(0, Math.floor((s.x - q) / g)); cx <= Math.min(this.solidCols - 1, (s.x + q) / g); cx++) this.solidGrid[cy * this.solidCols + cx]?.push(s);
    }
  }
  /** Treibgut nahe einem Punkt: alles, was ein Körper bis GRID.reach Radius dort berühren kann */
  private solidsAt(x: number, y: number): Solid[] {
    const g = GRID.cell;
    return this.solidGrid[Math.max(0, Math.floor(y / g)) * this.solidCols + Math.max(0, Math.min(this.solidCols - 1, Math.floor(x / g)))] ?? [];
  }
  /** Steckt der Punkt in einem Stück Treibgut? */
  private inSolid(x: number, y: number): boolean {
    for (const s of this.solidsAt(x, y)) if (Math.hypot(s.x - x, s.y - y) < s.r) return true;
    return false;
  }

  /** Körper aus dem Treibgut schieben und im Feld halten; ist das Wurmloch offen, bleibt oben die Lücke */
  private collide(o: { x: number; y: number }, rad: number, gateGap: boolean): void {
    for (const s of this.solidsAt(o.x, o.y)) {
      const dx = o.x - s.x,
        dy = o.y - s.y,
        d = Math.hypot(dx, dy),
        mn = s.r + rad;
      if (d < mn && d > 0.001) {
        o.x = s.x + (dx / d) * mn;
        o.y = s.y + (dy / d) * mn;
      }
    }
    const r = this.room;
    o.x = Math.max(8, Math.min(r.w - 8, o.x));
    const top = gateGap && Math.abs(o.x - r.gateX) < 10 ? -6 : 9;
    o.y = Math.max(top, Math.min(r.h - 5, o.y));
  }

  /** Hält einen Schuss auf: Feldrand oder Treibgut */
  private stops(x: number, y: number): boolean {
    const r = this.room,
      T = this.terr;
    return y < 4 || x < 3 || x > r.w - 3 || y > r.h || (!!T && T.isWall(T.cell(x, y))) || this.inSolid(x, y);
  }
  /** freie Schusslinie zwischen zwei Punkten: kein Treibgut dazwischen */
  private losFrom(x0: number, y0: number, x: number, y: number): boolean {
    const dx = x - x0,
      dy = y - y0,
      L2 = dx * dx + dy * dy || 1;
    for (const s of this.solidList) {
      const t = Math.max(0, Math.min(1, ((s.x - x0) * dx + (s.y - y0) * dy) / L2));
      if (Math.hypot(x0 + dx * t - s.x, y0 + dy * t - s.y) < s.r) return false;
    }
    return true;
  }
  /** freie Schusslinie vom Schiff zu einem Punkt */
  private los(x: number, y: number): boolean {
    return this.losFrom(this.hero.x, this.hero.y, x, y);
  }

  // ---------- Treffer ----------
  /** für Minimap und Anzeige: Getarnte nur nah sichtbar */
  seen(f: Foe): boolean {
    return this.visible(f);
  }
  private visible(f: Foe): boolean {
    if (!this.has(f, 'cloak')) return true;
    return Math.hypot(f.x - this.hero.x, f.y - this.hero.y) < 50 || f.hitT < 1 || f.st === 'windup';
  }

  hitFoe(f: Foe, dmg: number, kx: number, ky: number, o: { stun?: number; slow?: number; burn?: number; pierce?: boolean; from?: number; proc?: boolean; chill?: number; brit?: number } = {}): void {
    if (f.dead) return;
    // Rivale: Schild und Ausweichen halten alles ab
    if (f.rv && (f.rv.shield > 0 || f.rv.dash > 0)) {
      f.hitT = 0;
      if (Math.random() < 0.35) this.texts.push({ x: f.x + rnd(-3, 3), y: f.y, z: f.def.top, s: f.rv.shield > 0 ? 'SCHILD' : 'AUSGEWICHEN', t: 0.5, c: [255, 150, 160] });
      if (f.rv.shield > 0) this.part(f.x, f.y, 12, 30, '*', [255, 110, 130]);
      return;
    }
    // Lauf-Module: kritische Treffer, Funkenkette, Nanosauger
    let crit = false;
    if (o.proc !== false && !f.def.loot) {
      if (Math.random() < 0.07 * this.mk('crit') + 0.04 * upl('crit') + 0.02 * relicLvl('neon')) {
        dmg *= 2;
        crit = true;
      }
      if (this.mk('arc') && Math.random() < 0.08 * this.mk('arc')) {
        for (const n of this.nearFoes(f.x, f.y, 50, [f]).slice(0, 2)) {
          this.bolts.push(this.makeBolt([f.x, f.y, f.def.ht], [n.x, n.y, n.def.ht], [150, 210, 255], 0.2));
          this.hitFoe(n, dmg * 0.5, 0, 0, { proc: false, stun: 0.2 });
        }
      }
      if (this.mk('leech')) {
        const h = this.hero;
        h.hp = Math.min(h.max, h.hp + dmg * 0.015 * this.mk('leech'));
      }
      if (this.mk('exec') && f.hp < f.max * 0.3) dmg *= 1 + 0.2 * this.mk('exec');
      if (this.mk('frost') && Math.random() < 0.06 * this.mk('frost')) this.chillFoe(f, 0.25);
    }
    // Schild-Android: Treffer von vorne prallen ab (ausser durchschlagende Waffen oder Lähmung)
    if (f.def.shield && !o.pierce && f.stun <= 0 && o.from !== undefined && angDiff(f.a, o.from + Math.PI) < 1.0) {
      this.texts.push({ x: f.x, y: f.y, z: f.def.top, s: 'BLOCK', t: 0.5, c: [140, 190, 255] });
      for (let k = 0; k < 4; k++) this.part(f.x + Math.cos(f.a) * 7, f.y + Math.sin(f.a) * 7, 12, 30, '*', [150, 200, 255]);
      return;
    }
    if (f.amp > 0) dmg *= 1.5;
    // Gefrorene sind spröde
    if ((f.frz ?? 0) > 0) dmg *= FROST.brittle * (o.brit ?? 1);
    if ((f.kind === 'abyss' || f.kind === 'core' || f.kind === 'cruiser') && this.coreOpen > 0) {
      dmg *= 2;
      this.part(f.x, f.y + 6, 40, 40, '*', [110, 220, 255]);
    }
    f.hitT = 0;
    if (f.bar > 0) {
      const ab = Math.min(f.bar, dmg);
      f.bar -= ab;
      dmg -= ab;
      if (f.bar <= 0) for (let k = 0; k < 10; k++) this.part(f.x, f.y, 12, 40, '*', [90, 180, 255]);
    }
    f.hp -= dmg;
    const boss = f.def.ai === 'boss',
      heavy = boss || f.def.loot || f.def.ai === 'static';
    if (!heavy) {
      const k = f.kind === 'heavy' ? 0.4 : 1;
      f.vx += kx * k;
      f.vy += ky * k;
    }
    if (o.stun && !boss) f.stun = Math.max(f.stun, o.stun);
    if (o.slow) f.slow = Math.max(f.slow, o.slow);
    if (o.burn) {
      f.burn = Math.max(f.burn, 2.5);
      f.burnD = Math.max(f.burnD, o.burn * (1 + 0.08 * relicLvl('brut')));
    }
    if (o.chill && !f.def.loot) this.chillFoe(f, o.chill);
    if (dmg >= 1 && (crit || this.texts.length < 36)) this.texts.push({ x: f.x + rnd(-3, 3), y: f.y, z: f.def.top + (f.def.float ?? 0), s: crit ? `${Math.round(dmg)}!` : String(Math.round(dmg)), t: crit ? 0.9 : 0.7, c: crit ? [255, 214, 60] : f.amp > 0 ? [120, 220, 255] : [255, 236, 190], big: crit });
    for (let k = 0; k < 3; k++) this.part(f.x, f.y, f.def.ht, 30, '.', f.def.loot ? [255, 190, 60] : [255, 200, 120]);
    if (f.hp <= 0) {
      this.kill(f);
      return;
    }
    if (!heavy && f.st !== 'windup' && f.st !== 'charge' && dmg > f.max * 0.08) {
      if (f.st === 'idle') f.st = 'lurk';
      f.st = 'stagger';
      f.t = 0.18;
    }
    if (f.st === 'idle' && !f.def.loot) f.st = 'lurk';
  }

  /** Kryo: Kälte aufbauen, bei 1 friert der Gegner ein (Bosse kürzer und schwerer) */
  private chillFoe(f: Foe, c: number): void {
    if (f.dead || (f.frz ?? 0) > 0) return;
    const boss = f.def.ai === 'boss';
    f.chill = (f.chill ?? 0) + c * (boss ? FROST.boss : 1);
    f.slow = Math.max(f.slow, 0.8);
    if (f.chill < 1) return;
    f.chill = 0;
    f.frz = boss ? FROST.bossFreeze : FROST.freeze;
    if (!boss) f.stun = Math.max(f.stun, f.frz);
    this.rings.push({ x: f.x, y: f.y, r: f.def.r + 6, t: 0.3, life: 0.3, c: ICE });
    for (let k = 0; k < 8; k++) this.part(f.x, f.y, f.def.ht * 0.6, 40, '*', k % 2 ? ICE : [255, 255, 255]);
  }
  /** Gefrorener Gegner zerspringt: Eissplitter fliegen rundum und kühlen weiter */
  private shatter(f: Foe): void {
    const n = FROST.shards,
      d = this.autoDmg(FROST.shardDmg);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + rnd(-0.2, 0.2);
      this.projs.push({ kind: 'pellet', x: f.x, y: f.y, z: this.gz(f.x, f.y) + f.def.ht * 0.6, vx: Math.cos(a) * 210, vy: Math.sin(a) * 210, t: 0.3, dmg: d, c: ICE, foe: false, hit: [f.id], chill: FROST.shardChill });
    }
    for (let k = 0; k < 14; k++) this.part(f.x, f.y, f.def.ht * 0.5, 70, k % 3 ? '*' : '.', k % 2 ? ICE : [255, 255, 255]);
    this.flashes.push({ x: f.x, y: f.y, r: 50, i: 1.2, c: [0.7, 1, 1.4] });
    sfx.zap(0);
  }

  private kill(f: Foe): void {
    f.dead = true;
    if ((f.frz ?? 0) > 0 && !f.def.loot) this.shatter(f);
    const big = f.def.ai === 'boss';
    if (!f.def.loot && !f.def.blast) this.killCombo(big || f.elite.length ? 1 : SWARM.tick);
    if (f.def.loot) this.crumble(f);
    else for (let k = 0; k < (big ? 80 : 20); k++) this.part(f.x + rnd(-f.def.r, f.def.r) * 0.6, f.y, rnd(2, f.def.ht), big ? 90 : 55, '*.'[k % 2], k % 3 ? [255, 170, 70] : [200, 200, 210]);
    this.flashes.push({ x: f.x, y: f.y, r: big ? 140 : 40, i: big ? 2 : 1, c: f.def.loot ? [1.2, 0.9, 0.3] : [1.2, 0.6, 0.25] });
    if (!f.def.loot) this.blast(f.x, f.y, big ? 44 : f.def.r * 1.8);
    if (big) this.shake = 0.6;
    sfx.boom(big ? 2 : f.def.loot ? 0 : 1);
    this.reward(f);
    if (f.def.blast) this.delayed.push({ t: 0.1, fn: () => this.barrel(f) });
    if (this.has(f, 'volatile')) this.tele.push({ kind: 'blast', x: f.x, y: f.y, tx: f.x, ty: f.y, t: 0.9, max: 0.9, r: 28, dmg: 16 * f.mul, c: [255, 120, 40] });
    if (this.has(f, 'toxic') || (f.kind === 'sapper' && this.roomIndex >= this.from(DEBUFF.gas.from))) this.gas(f.x, f.y, f.mul);
    if (f.def.brood) this.brood(f, f.def.brood);
    if (this.has(f, 'splitter') && this.room4() >= 2)
      for (const s of [-1, 1]) {
        const c = this.spawn('spider', f.x + s * 7, f.y + s * 3);
        c.st = 'lurk';
        c.vx = s * 80;
      }
    // Säure mit Kettenreaktion: Sterbende explodieren
    if (f.chain && !f.def.loot) this.explode(f.x, f.y, 20, f.max * 0.25 + 20, [120, 255, 90], {});
    else if (!f.def.loot && !big && this.mk('boom') && Math.random() < 0.12 * this.mk('boom')) this.explode(f.x, f.y, 22, f.max * 0.3 + 15, [255, 150, 60], {});
    this.checkClear();
  }

  /** Asteroid bricht auf: Gesteinssplitter treiben auseinander, dazwischen glüht das Erz in der Farbe der Beute, Staub bleibt kurz stehen */
  private crumble(f: Foe): void {
    const glow: RGB = f.def.blast ? [255, 150, 60] : f.sig ? SIG_C[f.sig] : isCrate(f.kind) ? CRATE_C[f.kind] : ROCK,
      n = f.kind === 'vault' ? 30 : 18,
      z0 = this.gz(f.x, f.y);
    for (let k = 0; k < n; k++) {
      const a = rnd(0, 6.28),
        v = rnd(14, 62),
        o = rnd(0, f.def.r * 0.7);
      this.parts.push({ x: f.x + Math.cos(a) * o, y: f.y + Math.sin(a) * o, z: z0 + rnd(2, f.def.ht + 4), vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rnd(-12, 16), t: rnd(0.6, 1.3), ch: k % 3 ? '*' : '.', c: k % 4 === 0 ? glow : STONE[k % 2]! });
    }
    for (let k = 0; k < 4; k++) this.puff(f.x, f.y, z0 + 4, 2.5, 7, 0.8, 1, 2, 12);
    this.rings.push({ x: f.x, y: f.y, r: f.def.r + 8, t: 0.3, life: 0.3, c: glow });
  }

  /** Splitterträger platzt: Splitterlinge laufen in alle Richtungen los */
  private brood(f: Foe, n0: number): void {
    const n = Math.min(n0, this.room4());
    for (let k = 0; k < n; k++) {
      const b = (k / n) * Math.PI * 2 + rnd(0, 1);
      const c = this.spawn('mite', f.x + Math.cos(b) * 5, f.y + Math.sin(b) * 4);
      c.st = 'lurk';
      c.cd = 0.5;
      c.vx = Math.cos(b) * 90;
      c.vy = Math.sin(b) * 90;
    }
    for (let k = 0; k < 12; k++) this.part(f.x, f.y, 5, 50, k % 2 ? '*' : '.', [150, 230, 70]);
  }

  /** Kill-Kombo: Abschüsse in Folge zählen, jede 10er-Stufe lädt die Verwandlung nach */
  /** tk: Anteil einer Schwarm-Sonde an dem, was früher je Gegner zählte (Nanoreparatur, Verwandlung laden) */
  private killCombo(tk = 1): void {
    const h = this.hero;
    h.kc++;
    h.kcT = KILL_WINDOW;
    if (h.kc > save.stats.combo) save.stats.combo = h.kc;
    if (upl('repair')) h.hp = Math.min(h.max, h.hp + h.max * 0.008 * upl('repair') * tk);
    if (h.ult <= 0 && h.ultCD > 0) h.ultCD = Math.max(0, h.ultCD - (0.15 + 0.3 * upl('ultCharge')) * tk);
    if (h.kc % KILL_STEP === 0) {
      const lv = this.kcLvl();
      h.ultCD = Math.max(0, h.ultCD - 2);
      this.texts.push({ x: h.x, y: h.y, z: 42, s: `KOMBO ${h.kc}${lv <= KILL_MAX && h.kc <= KILL_STEP * KILL_MAX ? ` · +${Math.round(lv * KILL_DMG * 100)} %` : ''}`, t: 1.3, c: [150, 210, 255], big: true });
      this.rings.push({ x: h.x, y: h.y, r: 22, t: 0.3, life: 0.3, c: [150, 210, 255] });
      sfx.combo();
    }
  }

  /** Gasbrocken: die Gastasche zündet und trifft Sonden, Asteroiden, andere Gasbrocken (Kettenreaktion) und dich */
  private barrel(f: Foe): void {
    const R = f.def.blast ?? 30,
      h = this.hero;
    this.explode(f.x, f.y, R, 55 * hpMul(this.roomIndex), [255, 120, 40], { burn: 4 });
    const d = Math.hypot(h.x - f.x, h.y - f.y);
    if (d < R + 4) this.hitHero(16 * f.mul, ((h.x - f.x) / (d || 1)) * 220, ((h.y - f.y) / (d || 1)) * 220, { burn: 2 });
    this.hitStop = Math.max(this.hitStop, 0.05);
  }

  /** Credits, EXP, Fragmente und Beute. Wertsachen fallen als Chips und fliegen per Magnet zum Schiff. */
  /** Inhalt eines Asteroiden beim Einflug würfeln, damit seine Adern zeigen können, was drin ist */
  private fillCrate(f: Foe): void {
    if (!isCrate(f.kind)) return;
    const L = CRATE_LOOT[f.kind];
    const d: Drop[] = [...L.always];
    for (let k = 0; k < L.rolls + (this.mk('loot') ? 1 : 0); k++) d.push(roll(L.table, upl('luck'), Math.random));
    f.drops = d;
    f.sig = sigOf(d);
  }

  private reward(f: Foe): void {
    const i = this.roomIndex,
      D = f.def,
      an = this.room.anomaly,
      luck = upl('luck');
    if (D.blast) return;
    if (isCrate(f.kind)) {
      const L = CRATE_LOOT[f.kind];
      const lootK = 1 + 0.4 * this.mk('loot');
      this.dropCr(Math.round((L.cr[0] + Math.random() * (L.cr[1] - L.cr[0])) * crMul(i) * this.crK() * lootK * this.ck.crateCr), f.x, f.y);
      let got = f.drops;
      if (!got) {
        got = [...L.always];
        for (let k = 0; k < L.rolls + (this.mk('loot') ? 1 : 0); k++) got.push(roll(L.table, luck, Math.random));
      }
      for (const d of got) this.dropLoot(d, f.x, f.y);
      if (Math.random() < GUN[f.kind] * this.ck.gun) this.gunDrop(f.x, f.y);
      if (f.kind === 'vault') this.drop('star', f.x, f.y, 1);
      this.run.crates++;
      save.stats.crates++;
      if (f.kind === 'vault') {
        save.stats.vaults++;
        this.hitStop = Math.max(this.hitStop, 0.06);
        this.rings.push({ x: f.x, y: f.y, r: 34, t: 0.5, life: 0.5, c: CRATE_C.vault });
        this.say('Geode aufgebrochen!', 1.4);
      }
      return;
    }
    this.run.kills++;
    save.stats.kills++;
    const el = f.elite.length > 0;
    // Schwarm: eine Sonde ist weniger wert als früher ein einzelner Gegner, Elite und Wächter zählen voll
    const full = el || D.ai === 'boss',
      w = full ? 1 : at(SWARM.worth.cr, i),
      wx = full ? 1 : at(SWARM.worth.xp, i),
      tk = full ? 1 : SWARM.tick;
    this.starKill(full ? 1 : SWARM.star);
    this.mxpPend += (D.ai === 'boss' ? MASTERY.boss : el ? MASTERY.elite : MASTERY.kill * wx) * this.heatLoot();
    if (el) save.stats.elites++;
    let cr = D.cr * crMul(i) * (el ? SCALE.eliteCr : 1) * this.crK() * w;
    if (an === 'dark') cr *= 1.3;
    if (an === 'overload') cr *= 1.4;
    this.dropCr(Math.round(cr), f.x, f.y);
    const xp = Math.max(1, Math.round(D.xp * xpMul(i) * (el ? SCALE.eliteXp : 1) * ocLoot(save.oc) * this.heatLoot() * wx));
    save.exp += xp;
    this.run.xp += xp;
    if (f.rv) {
      // Rivale: Baupläne, Fragmente, Reparatur, Stern; beim ersten Sieg je Sektor ein Skillpunkt
      const name = MECHS[f.rv.mech].name,
        n = bpWin(i, 'duel');
      for (let k = 0; k < 1 + Math.floor(i / 10); k++) this.dropLoot('frag', f.x, f.y);
      this.dropLoot('repair', f.x - 10, f.y + 10);
      this.drop('star', f.x + 12, f.y - 6, 1);
      this.run.duels++;
      this.run.bp += n;
      this.hitStop = Math.max(this.hitStop, 0.14);
      for (let k = 0; k < 24; k++) this.part(f.x, f.y, 14, 80, '*', [255, 80, 100]);
      this.texts.push({ x: f.x, y: f.y, z: 46, s: `+${n} BAUPLAN${n > 1 ? 'E' : ''}`, t: 2.2, c: [106, 180, 255], big: true });
      this.say(`Duell gewonnen: ${name} besiegt! +${n} Bauplan${n > 1 ? 'e' : ''}`, 2.6);
      if (bossSp(i, true)) this.delayed.push({ t: 2.2, fn: () => this.say('+1 Skillpunkt für Begleiter und Pilot', 2.4) });
      return;
    }
    if (D.mini) {
      // Wächter: Fragmente, Reparatur, Waffenfund, Stern; beim ersten Sieg je Sektor ein Skillpunkt
      for (let k = 0; k < 1 + Math.floor(i / 10); k++) this.dropLoot('frag', f.x, f.y);
      this.dropLoot('repair', f.x - 10, f.y + 10);
      this.gunDrop(f.x, f.y - 10);
      this.drop('star', f.x + 12, f.y - 6, 1);
      this.run.minis++;
      this.hitStop = Math.max(this.hitStop, 0.1);
      this.say(`Wächter ${D.name} zerstört!`, 2);
      if (bossSp(i, true)) this.delayed.push({ t: 1.6, fn: () => this.say('+1 Skillpunkt für Begleiter und Pilot', 2.4) });
      return;
    }
    if (D.ai === 'boss') {
      for (let k = 0; k < bossFrags(i); k++) this.dropLoot('frag', f.x, f.y);
      this.dropLoot('repair', f.x - 10, f.y + 10);
      this.gunDrop(f.x, f.y - 10);
      this.drop('star', f.x + 12, f.y - 6, 1);
      // Relikt der Welt, die der Boss bewacht hat
      if (relicLvl(this.world) < RELIC_MAX) this.pickups.push({ kind: 'relic', x: f.x, y: f.y + 12, t: 90, theme: this.world, vx: 0, vy: 30 });
      if (f.kind === 'quartz')
        for (const o of this.foes)
          if (!o.dead && o.kind === 'pylon') {
            o.dead = true;
            for (let k = 0; k < 8; k++) this.part(o.x, o.y, 10, 40, '*', [210, 140, 255]);
          }
      this.run.bosses++;
      save.stats.bosses++;
      this.hitStop = Math.max(this.hitStop, 0.14);
      const n = bpWin(i, f.kind === 'core' ? 'core' : 'boss');
      if (n) {
        this.run.bp += n;
        this.texts.push({ x: f.x, y: f.y, z: 54, s: `+${n} BAUPLAN${n > 1 ? 'E' : ''}`, t: 2.4, c: [106, 180, 255], big: true });
      }
      return;
    }
    if (el) {
      // Fragment-Garantie: nach einigen Elite ohne Fragment kommt sicher eins
      const pf = an === 'elite' ? FOE_LOOT.eliteFragAnom : FOE_LOOT.eliteFrag;
      if (Math.random() < pf || save.pity + 1 >= FOE_LOOT.fragPity) {
        this.dropLoot('frag', f.x, f.y);
        save.pity = 0;
      } else save.pity++;
      this.hitStop = Math.max(this.hitStop, 0.04);
      if (Math.random() < GUN.elite * this.ck.gun) this.gunDrop(f.x, f.y);
    }
    const t = el ? FOE_LOOT.elite : FOE_LOOT.normal,
      q = Math.random();
    if (q < t.repair * tk) this.dropLoot('repair', f.x, f.y);
    else if (q < (t.repair + t.boost) * tk) this.dropLoot('boost', f.x, f.y);
  }
  /** Credits als Chips verstreuen */
  private dropCr(n: number, x: number, y: number): void {
    for (const v of chips(n)) this.drop('cr', x, y, v);
  }
  private dropLoot(d: Drop, x: number, y: number): void {
    if (d === 'none') return;
    if (d === 'boost') this.drop((['over', 'turbo', 'nano'] as PickKind[])[Math.floor(Math.random() * 3)]!, x, y);
    else this.drop(d, x, y, 1);
  }
  private drop(kind: PickKind, x: number, y: number, v?: number): void {
    const a = Math.random() * Math.PI * 2,
      sp = rnd(20, 55);
    this.pickups.push({ kind, x: x + rnd(-2, 2), y: y + rnd(-2, 2), t: VALUABLE.includes(kind) ? 60 : 18, v, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.8 });
  }
  /** Wertsache gutschreiben */
  private collect(p: Pickup): void {
    const h = this.hero;
    if (p.kind === 'cr') {
      const n = p.v ?? 0;
      save.credits += n;
      this.run.cr += n;
      this.crAcc += n;
      this.crAccT = 0.25;
      sfx.tick();
    } else if (p.kind === 'frag') {
      save.frags += 1;
      this.run.frags += 1;
      this.texts.push({ x: h.x, y: h.y, z: 40, s: '+1 FRAGMENT', t: 1.6, c: PICK_C.frag, big: true });
      sfx.chime();
    } else if (p.kind === 'sp') {
      save.spBonus++;
      this.run.sp++;
      this.texts.push({ x: h.x, y: h.y, z: 46, s: '+1 SKILLPUNKT', t: 1.8, c: PICK_C.sp, big: true });
      sfx.chime();
    } else if (p.kind === 'relic') {
      const t = theme(p.theme ?? this.world),
        lv = Math.min(RELIC_MAX, relicLvl(t.id) + 1);
      save.relics[t.id] = lv;
      if (t.id === 'fabrik') {
        const old = h.max;
        h.max = this.maxHp();
        h.hp += h.max - old;
      }
      this.texts.push({ x: h.x, y: h.y, z: 48, s: `${t.relic?.name.toUpperCase() ?? 'RELIKT'} ${lv}`, t: 2.2, c: PICK_C.relic, big: true });
      this.say(`Relikt: ${t.relic?.name} Stufe ${lv} (${t.relic?.info})`, 3);
      this.hitStop = Math.max(this.hitStop, 0.1);
      sfx.relic();
      store();
    } else if (p.kind === 'star') {
      this.starUp(this.starLeast());
    } else if (p.kind === 'gun') {
      this.takeGun(p);
    } else if (p.kind === 'core') {
      this.texts.push({ x: h.x, y: h.y, z: 46, s: 'MODUL-KERN', t: 1.6, c: PICK_C.core, big: true });
      this.grantMod(true, 'Modul-Kern');
      sfx.chime();
    } else this.pickup(p);
  }

  /** Parade gelungen: Funken, beim ersten Mal je Schild Zeitlupe und schnellere Ladezeit */
  private parryFx(x: number, y: number): void {
    const h = this.hero;
    for (let k = 0; k < 8; k++) this.part(x, y, 10, 70, '*', [255, 236, 150]);
    this.rings.push({ x, y, r: 16, t: 0.25, life: 0.25, c: [255, 236, 150] });
    if (this.parried) return;
    this.parried = true;
    this.slowT = PARRY.slow;
    h.shieldCD = h.shield + (h.shieldCD - h.shield) * (1 - PARRY.refund);
    this.texts.push({ x: h.x, y: h.y, z: 34, s: 'PARADE', t: 1.2, c: [255, 236, 150], big: true });
    this.shake = Math.max(this.shake, 0.25);
    save.stats.parries++;
    sfx.chime();
  }

  hitHero(dmg: number, kx: number, ky: number, o: { slow?: number; burn?: number; stun?: number; jam?: number; src?: Foe } = {}): void {
    const h = this.hero;
    if (this.phase !== 'play') return;
    if (h.shield > 0) {
      const f = o.src;
      if (h.parry > 0 && f && !f.dead) {
        // Parade gegen Nahkampf: Angreifer taumelt zurück
        const d = Math.hypot(f.x - h.x, f.y - h.y) || 1;
        this.hitFoe(f, Math.max(dmg * PARRY.melee, PARRY.minDmg * this.pw()), ((f.x - h.x) / d) * 260, ((f.y - h.y) / d) * 260, { stun: f.def.ai === 'boss' ? 0 : PARRY.stun });
        this.parryFx(f.x, f.y);
      } else this.texts.push({ x: h.x, y: h.y, z: 28, s: 'SCHILD', t: 0.5, c: [120, 220, 255] });
      return;
    }
    if (h.inv > 0) return;
    dmg = Math.max(1, Math.round(dmg * (this.mech.armor ?? 1) * (h.ult > 0 ? ULT.taken : 1) * (this.braced() ? BRACE.taken : 1)));
    // Dornenpanzer: Nahkämpfer nehmen einen Teil zurück
    if (o.src && this.mk('thorns') && (o.src.def.ai === 'melee' || o.src.def.ai === 'flyer' || o.src.def.ai === 'boss')) this.hitFoe(o.src, dmg * 0.4 * this.mk('thorns'), 0, 0, { proc: false });
    h.hp -= dmg;
    h.inv = 0.35;
    h.vx += kx;
    h.vy += ky;
    if (o.slow) h.slow = Math.max(h.slow, o.slow);
    if (o.burn) h.burn = Math.max(h.burn, o.burn);
    const cool = 1 - 0.25 * this.mk('cool');
    if (o.stun && h.stunImm <= 0) {
      h.stun = o.stun * cool;
      h.stunImm = o.stun + DEBUFF.stunImm;
      this.texts.push({ x: h.x, y: h.y, z: 40, s: 'BETÄUBT', t: 1, c: [255, 220, 90], big: true });
    }
    if (o.jam) {
      h.jam = Math.max(h.jam, o.jam * cool);
      this.texts.push({ x: h.x, y: h.y, z: 40, s: 'GESTÖRT', t: 1.2, c: [90, 230, 255], big: true });
    }
    this.lost += dmg;
    this.calmT = 0;
    if (o.src && this.has(o.src, 'vampire')) o.src.hp = Math.min(o.src.max, o.src.hp + dmg * 3);
    this.shake = Math.max(this.shake, 0.22);
    this.texts.push({ x: h.x, y: h.y, z: 28, s: String(dmg), t: 0.9, c: [255, 100, 100] });
    sfx.hurt();
    try {
      navigator.vibrate?.(35);
    } catch {
      /* nicht überall erlaubt */
    }
    if (h.hp <= 0) this.die();
  }
  /** Runde freiwillig beenden: Beute ist schon gesichert, weiter zur Auswertung im Hangar. Nach der Ankunft heisst das Rasten. */
  endRun(): void {
    if (this.phase !== 'play' && this.phase !== 'arrived') return;
    this.mastFlush();
    store();
    this.phase = 'debrief';
  }
  /** Ziel dieser Etappe: der Sektor mit dem Wächter davor ist ihr letzter */
  get goal() {
    return this.run.dest ? BODY[this.run.dest] : undefined;
  }
  /** steht das Schiff im letzten Sektor der Etappe? */
  private atGoal(): boolean {
    const g = this.goal;
    return !!g && this.roomIndex === stageEnd(g);
  }
  /** Nach der Ankunft gleich weiter zum nächsten Ziel: Module, Sterne und Leben bleiben, wie sie sind */
  travel(dest: string): void {
    const g = BODY[dest];
    if (this.phase !== 'arrived' || !g || g === HOME) return;
    this.run.dest = g.id;
    this.leg = { world: g.theme, sites: g.sites };
    this.arrival = null;
    this.seed = (Math.random() * 1e9) | 0;
    this.phase = 'play';
    this.enterRoom(stageStart(g));
  }
  private die(): void {
    const h = this.hero;
    if (this.phase !== 'play') return;
    // Reserve-Kern oder Notstrom: weiter mit halbem Leben
    if (this.revives > 0) {
      this.revives--;
      h.hp = h.max * 0.5;
      h.inv = 2;
      this.pulse(h.x, h.y, 70, 20, 2, false);
      this.say('Reserve-Kern: Systeme neu gestartet', 2);
      this.hitStop = 0.2;
      sfx.shield();
      return;
    }
    h.hp = 0;
    this.mastFlush();
    store();
    this.phase = 'dead';
    this.phaseT = 1.8;
    for (let k = 0; k < 60; k++) this.part(h.x, h.y, rnd(2, 16), 80, '*.'[k % 2], k % 2 ? [255, 160, 60] : [180, 190, 210]);
    this.flashes.push({ x: h.x, y: h.y, r: 120, i: 2, c: [1.3, 0.6, 0.3] });
    sfx.boom(2);
    store();
  }

  private part(x: number, y: number, z: number, sp: number, ch: string, c: RGB): void {
    const a = Math.random() * Math.PI * 2,
      s = sp * (0.4 + Math.random() * 0.6);
    this.parts.push({ x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: rnd(-18, 30), t: 0.5 + Math.random() * 0.4, ch, c });
  }

  private puff(x: number, y: number, z: number, r: number, gr: number, life: number, k: 0 | 1 | 2, vz: number, sp = 0): void {
    if (this.puffs.length >= PUFF_MAX) return;
    const a = Math.random() * Math.PI * 2;
    this.puffs.push({ x, y, z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz, r, gr, t: 0, life, k });
  }
  /** Explosion sichtbar machen: Feuerball, Trümmerwolke und Funken breiten sich nach allen Seiten aus, nichts steigt auf, nichts brennt sich in einen Boden */
  blast(x: number, y: number, r: number, fire = true): void {
    const z0 = this.gz(x, y),
      n0 = Math.min(9, 3 + Math.floor(r / 8)),
      n = this.puffs.length > 140 ? Math.ceil(n0 / 2) : n0;
    if (this.puffs.length > PUFF_MAX - 30) this.puffs.splice(0, 30);
    if (fire) for (let k = 0; k < n; k++) this.puff(x + rnd(-r, r) * 0.25, y + rnd(-r, r) * 0.25, z0 + rnd(2, 6), r * rnd(0.16, 0.28), r * 0.7, rnd(0.22, 0.38), 2, rnd(-3, 8), r * 0.8);
    for (let k = 0; k < n; k++) this.puff(x + rnd(-r, r) * 0.3, y + rnd(-r, r) * 0.3, z0 + rnd(3, 8), r * rnd(0.12, 0.2), r * 0.35, rnd(1, 1.8), k % 3 ? 0 : 1, rnd(-2, 6), r * 0.45);
    for (let k = 0; k < 6 + r / 4; k++) this.part(x, y, z0 + 4, r * 4, '*', k % 2 ? [255, 230, 150] : [255, 150, 60]);
  }

  private explode(x: number, y: number, r: number, dmg: number, c: RGB, o: { stun?: number; burn?: number }): void {
    for (const f of this.foes) {
      if (f.dead) continue;
      const d = Math.hypot(f.x - x, f.y - y);
      if (d < r + f.def.r * 0.5) {
        const dd = d || 1;
        this.hitFoe(f, dmg, ((f.x - x) / dd) * 120, ((f.y - y) / dd) * 120, { stun: o.stun ?? 0.2, burn: o.burn });
      }
    }
    this.rings.push({ x, y, r, t: 0.3, life: 0.3, c });
    this.flashes.push({ x, y, r: Math.min(r * 3, 160), i: 1.5, c: [c[0] / 200, c[1] / 200, c[2] / 200] });
    for (let k = 0; k < 8 + r / 2; k++) this.part(x, y, 4, r * 2.5, '*', c);
    this.blast(x, y, r);
    this.shake = Math.max(this.shake, Math.min(0.3, r / 100));
    sfx.boom(r > 30 ? 2 : 1);
  }

  // ---------- Waffen ----------
  /** Bordgeschütz */
  weapon(): WeaponId {
    return this.slots[0]!;
  }
  /** Stufe im Lauf: die aus dem Hangar, sonst die geliehene (Fund, Durchbruch) */
  lv(id: WeaponId): number {
    return wl(id) || (this.loan.get(id) ?? 0);
  }
  /** Lauf-Sterne einer Waffe */
  starOf(id: WeaponId): number {
    return this.stars.get(id) ?? 0;
  }
  /** Geliehen: nur in diesem Lauf (Fund oder Durchbruch) */
  loaned(id: WeaponId): boolean {
    return !wl(id) && this.loan.has(id);
  }
  /** Stufe, Form und Augment der Waffe */
  wstate(id: WeaponId): { L: number; form: 0 | 1 | 2; A: number } {
    const L = this.lv(id),
      aug = wl(id) ? augOf(id) : 0,
      form = formOf(L, aug);
    return { L, form, A: form === 2 ? aug : 0 };
  }
  private resetGuns(): void {
    this.stars.clear();
    this.wkills.clear();
    this.loan.clear();
  }
  /** Zerstörung zählt für alle vier Waffen: das Bordgeschütz voll, die Systeme zum Teil */
  private starKill(tk = 1): void {
    for (let s = 0; s < 4; s++) {
      const w = this.slots[s]!;
      if (this.lv(w) < 1) continue;
      const n = (this.wkills.get(w) ?? 0) + (s ? STAR.sys : 1) * tk;
      this.wkills.set(w, n);
      const st = this.starOf(w);
      if (st < STAR.max && n >= STAR.kills[st]!) this.starUp(w);
    }
  }
  /** Die Waffe mit den wenigsten Sternen: dorthin geht ein geschenkter Stern */
  private starLeast(): WeaponId | undefined {
    let best: WeaponId | undefined;
    for (const w of this.slots) if (this.lv(w) > 0 && !isEvo(w) && this.starOf(w) < STAR.max && (!best || this.starOf(w) < this.starOf(best))) best = w;
    return best;
  }
  /** +1 Stern, mit Anzeige */
  private starUp(w: WeaponId | undefined, quiet = false): void {
    if (!w) return;
    const st = Math.min(STAR.max, this.starOf(w) + 1);
    if (st === this.starOf(w)) return;
    this.stars.set(w, st);
    this.wkills.set(w, Math.max(this.wkills.get(w) ?? 0, STAR.kills[st - 1]!));
    if (quiet && st < STAR.max) return;
    const h = this.hero;
    this.texts.push({ x: h.x, y: h.y, z: 44, s: `${WEAPONS[w].name.toUpperCase()}: ${st} ${st === 1 ? 'STERN' : 'STERNE'}`, t: 1.6, c: [255, 214, 90], big: st === STAR.max });
    if (st === STAR.max) this.say(this.evoOf(w) ? `${WEAPONS[w].name} hat 5 Sterne. Durchbruch, sobald der Sektor geräumt ist.` : `${WEAPONS[w].name} hat 5 Sterne.`, 2.6);
    sfx.chime();
  }
  /** Durchbruch einer Waffe: nur für das Bordgeschütz und das erste System */
  private evoOf(w: WeaponId): (typeof EVOS)[number] | undefined {
    const i = this.slots.indexOf(w);
    return i === 0 || i === 1 ? EVOS.find((e) => e.a === w) : undefined;
  }
  /** Beim Sektoren: Bordgeschütz und erstes System mit 5 Sternen werden zu ihrer Durchbruch-Waffe */
  private evolve(): void {
    for (const i of [0, 1]) {
      const a = this.slots[i]!,
        e = this.evoOf(a);
      if (!e || this.starOf(a) < STAR.max) continue;
      this.slots[i] = e.id;
      this.loan.set(e.id, this.lv(a));
      this.stars.set(e.id, STAR.max);
      this.cds[i] = 0;
      this.run.evos++;
      const neu = !save.evos.includes(e.id);
      if (neu) save.evos.push(e.id);
      const h = this.hero,
        c: RGB = [255, 95, 180];
      this.texts.push({ x: h.x, y: h.y, z: 52, s: `DURCHBRUCH: ${e.name.toUpperCase()}`, t: 2.6, c, big: true });
      this.say(`${WEAPONS[a].name} wird ${e.name}${neu ? ' (neu entdeckt)' : ''}: ${e.info}`, 4);
      this.rings.push({ x: h.x, y: h.y, r: 40, t: 0.6, life: 0.6, c });
      this.flashes.push({ x: h.x, y: h.y, r: 120, i: 1.8, c: [1.6, 0.6, 1.1] });
      for (let k = 0; k < 30; k++) this.part(h.x, h.y, rnd(4, 24), 80, '*', k % 2 ? c : [255, 214, 90]);
      this.hitStop = Math.max(this.hitStop, 0.12);
      sfx.ult();
      this.featCheck();
    }
  }
  /** Leihstufe für Funde, die du im Hangar noch nicht hast */
  private loanLvl(): number {
    let best = 1;
    for (const w of this.slots) best = Math.max(best, wl(w));
    return Math.max(1, Math.min(lvlCap(bossesBeaten()), best - 2));
  }
  /** Waffenfund würfeln: meist ein anderes Bordgeschütz, sonst das eigene für einen Stern */
  private gunDrop(x: number, y: number): void {
    const main = this.slots[0]!;
    const fresh = isEvo(main) ? [] : MAIN_IDS.filter((w) => w !== main);
    const w = fresh.length && (Math.random() < GUN.fresh || this.starOf(main) >= STAR.max) ? fresh[Math.floor(Math.random() * fresh.length)]! : isEvo(main) ? EVO[main].a : main;
    this.pickups.push({ kind: 'gun', x, y, t: GUN.life, w, wait: 0.6, vx: rnd(-25, 25), vy: rnd(10, 30) });
    if (this.phase === 'play' && tipOnce('gun')) this.say('Waffenfund: drüberfliegen ersetzt dein Bordgeschütz für diesen Lauf, das alte bleibt kurz liegen. Das gleiche Geschütz gibt +1 Stern.', 5);
  }
  /** Was ein Waffenfund bringt, für die Schrift unter dem Namen */
  gunTag(w: WeaponId): string {
    const old = this.slots[0]!;
    if (old === w || isEvo(old)) return '+1 Stern';
    return !wl(w) && !this.loan.has(w) ? 'leihen, nur dieser Lauf' : `statt ${WEAPONS[old].name}`;
  }
  /** Waffenfund aufnehmen: gleiches Geschütz = +1 Stern, sonst ersetzt er das Bordgeschütz; das alte bleibt liegen */
  private takeGun(p: Pickup): void {
    const w = p.w!,
      h = this.hero,
      old = this.slots[0]!;
    if (old === w || isEvo(old)) {
      this.starUp(old === w && this.starOf(w) < STAR.max ? w : this.starLeast());
      return;
    }
    this.slots[0] = w;
    this.cds[0] = 0.2;
    if (!wl(w) && !this.loan.has(w)) this.loan.set(w, this.loanLvl());
    // das alte Geschütz bleibt liegen, wenn es benutzbar war
    if (this.lv(old) > 0) {
      const a = Math.random() * Math.PI * 2;
      this.pickups.push({ kind: 'gun', x: h.x, y: h.y, t: GUN.life, w: old, wait: GUN.wait, away: true, vx: Math.cos(a) * 60, vy: Math.sin(a) * 45 });
    }
    this.texts.push({ x: h.x, y: h.y, z: 44, s: `${WEAPONS[w].name.toUpperCase()}${this.loaned(w) ? ' (GELIEHEN)' : ''}`, t: 1.8, c: PICK_C.gun, big: true });
    this.say(`${WEAPONS[w].name} statt ${WEAPONS[old].name}. Drüberfliegen tauscht zurück.`, 2.6);
    sfx.chime();
  }
  /** Ab welcher Entfernung zum nächsten Ziel ein System auslöst */
  private sysReach(w: WeaponId): number {
    const r = this.rangeOf(w);
    // Aufgestelltes und Kreisendes soll stehen, bevor die Sonden da sind
    if (w === 'mirror' || w === 'wall' || w === 'mines') return Math.max(r, 110);
    if (w === 'blades') return r + 30;
    return w === 'shock' || w === 'emp' || w === 'hammer' || w === 'drill' || w === 'quake' || w === 'mill' ? r : r * 1.15;
  }
  /** Ziel eines Systems: die nächste sichtbare Sonde in Reichweite, sonst keins */
  private sysTarget(reach: number): { x: number; y: number; foe: Foe | null; a: number } | null {
    const h = this.hero;
    let best: Foe | null = null,
      bd = Infinity;
    for (const f of this.foes) {
      if (f.dead || f.def.loot || !this.visible(f)) continue;
      const d = Math.hypot(f.x - h.x, f.y - h.y) - f.def.r;
      if (d < reach && d < bd) {
        bd = d;
        best = f;
      }
    }
    return best ? { x: best.x, y: best.y, foe: best, a: Math.atan2(best.y - h.y, best.x - h.x) } : null;
  }

  /** Reichweite wächst mit der Stufe */
  rangeOf(id: WeaponId): number {
    return WEAPONS[id].range * rangeK(this.lv(id)) * (1 + 0.03 * relicLvl('grube'));
  }
  /** Waffenkern-Skill und der Grundfaktor deines Schiffs */
  private pw(): number {
    return (1 + 0.05 * save.skills.power) * (1 + calK('dmg')) * this.ck.dmg * PLAYER.dmg * (1 + 0.02 * relicLvl('giesserei')) * (this.hero.reflex > 0 ? 1 + 0.2 * this.mk('reflex') : 1) * (1 + this.pulseDmg());
  }
  /** Schilddauer mit Skill und Sternenkompass */
  shieldDur(): number {
    return this.mech.shield + 0.3 * save.skills.shield + 0.2 * relicLvl('orbit');
  }
  /** Zielhilfe: Reichweite des Bordgeschützes */
  private aimRange(): number {
    return this.rangeOf(this.slots[0]!) || 100;
  }
  /** Grundschaden für Verwandlung und Torpedoschacht: wächst mit der besten der vier Waffen */
  private autoDmg(base: number): number {
    let L = 1;
    for (const w of this.slots) L = Math.max(L, this.lv(w));
    return base * lvlMul(L) * this.pw() * (1 + 0.12 * this.mk('dmg'));
  }
  /** Leuchtfarbe der Verwandlung je Schiff */
  ultC(): RGB {
    return ULT_C[this.mechId];
  }

  // ---------- Verwandlung ----------
  private updateUlt(dt: number, inp: InputState): void {
    const h = this.hero;
    if (h.ult > 0) {
      h.ult -= dt;
      this.heat = 0;
      this.overheat = false;
      this.ultTick -= dt;
      if (this.ultTick <= 0) {
        this.ultTick = this.mech.ult.tick;
        this.ultAttack();
      }
      if (Math.random() < dt * 10) this.parts.push({ x: h.x + rnd(-6, 6), y: h.y + rnd(-4, 4), z: this.hz + rnd(4, 20), vx: 0, vy: 0, vz: 22, t: 0.4, ch: '.', c: this.ultC(), fl: true });
      if (h.ult <= 0) {
        h.ult = 0;
        h.ultCD = h.ultCDMax;
        this.rings.push({ x: h.x, y: h.y, r: 26, t: 0.3, life: 0.3, c: this.ultC() });
      }
    } else h.ultCD = Math.max(0, h.ultCD - dt);
    if (!inp.ult || h.ult > 0 || h.stun > 0) return;
    if (h.ultCD > 0) {
      this.say(`Verwandlung lädt: ${Math.ceil(h.ultCD)} s`, 0.9);
      return;
    }
    h.ultMax = this.ultDur();
    h.ult = h.ultMax;
    h.ultCDMax = this.ultCdMax();
    this.ultTick = 0.2;
    const c = this.ultC();
    this.wave2(h.x, h.y, 48, this.autoDmg(26), 0.6, true);
    this.flashes.push({ x: h.x, y: h.y, r: 110, i: 1.8, c: [c[0] / 180, c[1] / 180, c[2] / 180] });
    this.rings.push({ x: h.x, y: h.y, r: 48, t: 0.45, life: 0.45, c });
    this.texts.push({ x: h.x, y: h.y, z: 40, s: this.ultName().toUpperCase(), t: 1.6, c, big: true });
    for (let k = 0; k < 24; k++) this.part(h.x, h.y, rnd(4, 20), 70, '*', c);
    this.hitStop = Math.max(this.hitStop, 0.08);
    this.shake = Math.max(this.shake, 0.3);
    save.stats.ults++;
    sfx.ult();
  }
  ultName(): string {
    return this.mech.ult.name;
  }

  /** Dauerattacke der Verwandlung, je Schiff eigen */
  private ultAttack(): void {
    const h = this.hero,
      c = this.ultC();
    const near = this.nearFoes(h.x, h.y, 140).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y));
    const f = near[0];
    switch (this.mechId) {
      case 'android':
        if (f) this.chain(f, 3, this.autoDmg(13), 0.2);
        break;
      case 'rover':
        if (f) this.lob(f.x + rnd(-6, 6), f.y + rnd(-6, 6), 0.5, this.autoDmg(22), [255, 170, 80], 'gren0', 20);
        break;
      case 'hover':
        for (const s of [-1, 1]) this.shoot('drone', h.a + s * 1.2, 110, this.autoDmg(12), [120, 220, 255], { t: 3, home: 5, ghost: true, hit: [] });
        break;
      case 'falcon':
        for (const n of near.slice(0, 3)) this.shoot('needle', Math.atan2(n.y - h.y, n.x - h.x) + rnd(-0.1, 0.1), 240, this.autoDmg(6), c, { t: 0.8, fuse: 0.5, rad: 12, hit: [] });
        break;
      case 'weaver':
        this.shoot('crawl', f ? Math.atan2(f.y - h.y, f.x - h.x) : h.a + rnd(-1, 1), 80, this.autoDmg(16), c, { t: 4, home: 6, rad: 14, hit: [] });
        break;
      case 'breaker':
        this.wave2(h.x, h.y, 38, this.autoDmg(18), 0.5, false);
        this.rings.push({ x: h.x, y: h.y, r: 38, t: 0.3, life: 0.3, c });
        this.shake = Math.max(this.shake, 0.15);
        sfx.thump();
        break;
      case 'driller':
        for (const n of near.slice(0, 2)) this.rockBurst(n.x, n.y, 14, this.autoDmg(16), 0.5);
        this.shake = Math.max(this.shake, 0.12);
        break;
      case 'bastion':
        for (const n of near.slice(0, 2)) this.lob(n.x + rnd(-5, 5), n.y + rnd(-5, 5), 0.7, this.autoDmg(22), [255, 200, 120], 'mortar0', 22);
        break;
      case 'cryo':
        for (const n of this.nearFoes(h.x, h.y, 70)) this.hitFoe(n, this.autoDmg(6), 0, 0, { chill: 0.45 });
        this.rings.push({ x: h.x, y: h.y, r: 70, t: 0.4, life: 0.4, c });
        for (let k = 0; k < 6; k++) {
          const b = (k / 6) * Math.PI * 2 + this.time;
          this.shoot('pellet', b, 200, this.autoDmg(8), ICE, { t: 0.4, chill: 0.2, hit: [] });
        }
        break;
      case 'prism':
        for (const n of near.slice(0, 3)) {
          const z = this.hz + 13;
          this.hitFoe(n, this.autoDmg(10), 0, 0, { pierce: true });
          this.bolts.push({ pts: [[h.x, h.y, z + 4], [n.x, n.y, this.gz(n.x, n.y) + n.def.ht * 0.6]], t: 0.16, life: 0.16, c, w: 2 });
        }
        if (near.length) this.redirect(this.autoDmg(10), c);
        break;
    }
  }
  /** Tunnelmine bricht aus: Explosion mit Felsen, als Kette dreimal, mit Erdsog zieht sie vorher zusammen */
  private moleBurst(p: Proj): void {
    const A = Number((p.fx ?? 'mole0').slice(-1)),
      R = p.rad ?? 20,
      x = p.x,
      y = p.y,
      d = p.dmg;
    p.t = 0;
    if (A === 2) {
      this.mines.push({ x, y, t: 0.45, arm: 0, dmg: d, r: R + 4, pull: false, split: false, stick: null, magnet: true });
      this.rings.push({ x, y, r: 46, t: 0.45, life: 0.45, c: ROCK });
      this.delayed.push({ t: 0.45, fn: () => this.rockSpikes(x, y, R, 8) });
      return;
    }
    this.explode(x, y, R, d, ROCK, { stun: 0.5 });
    this.rockSpikes(x, y, R, 8);
    if (A === 1)
      for (const t of [0.3, 0.6])
        this.delayed.push({
          t,
          fn: () => {
            this.explode(x, y, R * 0.8, d * 0.6, ROCK, { stun: 0.4 });
            this.rockSpikes(x, y, R * 0.8, 6);
          },
        });
  }
  /** Schutzwall an dieser Stelle (Abstand zur Wandlinie unter tol, innerhalb der Breite) */
  private wallAt(x: number, y: number, tol: number): Wall | null {
    for (const w of this.walls) {
      const nx = Math.cos(w.a),
        ny = Math.sin(w.a);
      const v = (x - w.x) * nx + (y - w.y) * ny,
        u = (x - w.x) * -ny + (y - w.y) * nx;
      if (Math.abs(v) < tol && Math.abs(u) < w.len / 2) return w;
    }
    return null;
  }
  /** Türme, Schutzwälle, Spiegeldrohnen */
  private updateGadgets(dt: number): void {
    const h = this.hero;
    for (const t of this.turrets) {
      t.t -= dt;
      t.cd -= dt * (h.ult > 0 ? 2 : 1);
      if (t.cd > 0) continue;
      const near = this.nearFoes(t.x, t.y, TURRET.range).filter((f) => this.visible(f));
      if (!near.length) {
        t.cd = 0.2;
        continue;
      }
      near.sort((p, q) => Math.hypot(p.x - t.x, p.y - t.y) - Math.hypot(q.x - t.x, q.y - t.y));
      const f = near[0]!,
        a = Math.atan2(f.y - t.y, f.x - t.x);
      t.a = a;
      t.cd = t.evo ? 0.5 : t.ext ? TURRET.cdExt : TURRET.cd;
      const z = this.gz(t.x, t.y) + 9,
        own = (o: Partial<Proj>): void => {
          if (this.ownShots++ < 220) this.projs.push({ kind: 'bolt', x: t.x + Math.cos(a) * 5, y: t.y + Math.sin(a) * 5, z, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, t: 0.5, dmg: t.dmg, c: [200, 245, 255], foe: false, hit: [], ...o });
        };
      if (t.evo)
        for (const o of [-3, 3]) own({ x: t.x + Math.cos(a) * 5 - Math.sin(a) * o, y: t.y + Math.sin(a) * 5 + Math.cos(a) * o, pierce: 3, c: [225, 250, 255] });
      else if (t.aug === 1) own({ rad: 12, c: [255, 200, 120] });
      else if (t.aug === 2) own({ kind: 'rocket', vx: Math.cos(a) * 130, vy: Math.sin(a) * 130, t: 1.4, home: 5, rad: 11, sz: 0.7, dmg: t.dmg * 1.4 });
      else own({});
      this.flashes.push({ x: t.x + Math.cos(a) * 6, y: t.y + Math.sin(a) * 6, r: 18, i: 0.6, c: [0.8, 1.1, 1.3] });
      if (Math.random() < 0.5) sfx.shot(0);
    }
    this.turrets = this.turrets.filter((t) => t.t > 0);
    for (const w of this.walls) {
      w.t -= dt;
      w.tick -= dt;
      const nx = Math.cos(w.a),
        ny = Math.sin(w.a);
      for (const f of this.foes) {
        if (f.dead || f.def.loot || f.def.ai === 'boss' || f.def.ai === 'static') continue;
        const v = (f.x - w.x) * nx + (f.y - w.y) * ny,
          u = (f.x - w.x) * -ny + (f.y - w.y) * nx,
          r = f.def.r + 2;
        if (Math.abs(u) > w.len / 2 || Math.abs(v) > r) continue;
        // auf die Seite schieben, von der er kam
        const sd = v >= 0 ? 1 : -1;
        f.x += nx * (sd * r - v);
        f.y += ny * (sd * r - v);
        if (w.aug === 1 && w.tick <= 0) this.hitFoe(f, w.dmg, nx * sd * 60, ny * sd * 60, { proc: false });
      }
      if (w.tick <= 0) w.tick = 0.4;
    }
    this.walls = this.walls.filter((w) => w.t > 0);
    for (const m of this.mirrors) {
      m.t -= dt;
      m.a += dt * PRISM.spin;
      for (const [k, v] of m.hitCD) m.hitCD.set(k, v - dt);
    }
    for (const [mx, my, m] of this.mirrorPos()) {
      if (m.ext)
        for (const f of this.nearFoes(mx, my, 10)) {
          if ((m.hitCD.get(f.id) ?? 0) > 0) continue;
          m.hitCD.set(f.id, 0.3);
          this.hitFoe(f, m.dmg * 0.5, (f.x - h.x) * 2, (f.y - h.y) * 2, {});
        }
      if (m.t <= 0 && m.aug === 2)
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          this.projs.push({ kind: 'blade', x: mx, y: my, z: this.hz + 13, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, t: 0.5, dmg: m.dmg, c: LIGHT, foe: false, pierce: 2, hit: [] });
        }
    }
    this.mirrors = this.mirrors.filter((m) => m.t > 0);
  }

  /** Torpedoschacht: Mini-Torpedos auf das nächste Ziel */
  private updatePod(dt: number): void {
    const L = upl('pod');
    if (!L) return;
    this.podCD -= dt;
    if (this.podCD > 0) return;
    const h = this.hero;
    const near = this.nearFoes(h.x, h.y, 150);
    if (!near.length) {
      this.podCD = 0.3;
      return;
    }
    this.podCD = Math.max(0.6, 2.4 - 0.3 * L) / (h.ult > 0 ? 1.5 : 1);
    const n = 1 + Math.floor(L / 3),
      f = near[0]!,
      a = Math.atan2(f.y - h.y, f.x - h.x);
    for (let k = 0; k < n; k++) this.shoot('rocket', a + (k - (n - 1) / 2) * 0.5, 120, this.autoDmg(7 + 2 * L), [255, 190, 90], { t: 1.6, home: 5, rad: 11, sz: 0.7 });
    sfx.rocket();
  }

  /** Ist das dein Bordgeschütz? */
  mainIs(id: WeaponId): boolean {
    return this.slots[0] === id;
  }
  private dmgOf(id: WeaponId): number {
    const s = this.wstate(id),
      h = this.hero;
    const kc = 1 + KILL_DMG * this.kcLvl();
    return WEAPONS[id].dmg * lvlMul(s.L) * this.pw() * (1 + 0.12 * this.mk('dmg')) * (h.over > 0 ? OVER.dmg : 1) * kc * (h.ult > 0 ? ULT.dmg : 1) * (1 + STAR.dmg * this.starOf(id)) * (this.braced() ? BRACE.dmg : 1);
  }
  /** Bastion: verankert, wenn er kurz stillsteht */
  braced(): boolean {
    return this.mechId === 'bastion' && this.still >= BRACE.t && this.phase === 'play';
  }
  /** Bohrer unter der Erde */
  burrowed(): boolean {
    return this.mechId === 'driller' && this.hero.dash > 0;
  }

  /** Ziel: Maus, Zug am Knopf oder nächster sichtbarer Gegner */
  private target(range: number, inp: InputState, through = false): { x: number; y: number; foe: Foe | null; a: number } {
    const h = this.hero,
      r = this.room;
    if (inp.mouse) {
      const a = Math.atan2(inp.mouse.y - h.y, inp.mouse.x - h.x);
      const d = Math.min(range, Math.hypot(inp.mouse.x - h.x, inp.mouse.y - h.y));
      const x = h.x + Math.cos(a) * d,
        y = h.y + Math.sin(a) * d;
      return { x, y, foe: this.foeNear(x, y, 14), a };
    }
    if (inp.drag && Math.hypot(inp.drag.dx, inp.drag.dy) > 16) {
      const a = Math.atan2(inp.drag.dy / Q, inp.drag.dx);
      const len = Math.hypot(inp.drag.dx, inp.drag.dy);
      const d = Math.max(20, Math.min(range, range * Math.min(1, (len - 16) / 70)));
      const x = Math.max(4, Math.min(r.w - 4, h.x + Math.cos(a) * d)),
        y = Math.max(4, Math.min(r.h - 4, h.y + Math.sin(a) * d));
      // Kegel: Gegner nah an der Richtung wird anvisiert
      let best: Foe | null = null,
        bs = Infinity;
      for (const f of this.foes) {
        if (f.dead || !this.visible(f)) continue;
        const fd = Math.hypot(f.x - h.x, f.y - h.y),
          ad = angDiff(Math.atan2(f.y - h.y, f.x - h.x), a);
        if (fd > range * 1.1 || ad > 0.35) continue;
        const sc = fd * 0.4 + ad * 120;
        if (sc < bs) {
          bs = sc;
          best = f;
        }
      }
      if (best) return { x: best.x, y: best.y, foe: best, a: Math.atan2(best.y - h.y, best.x - h.x) };
      return { x, y, foe: null, a };
    }
    let best: Foe | null = null,
      bs = Infinity;
    for (const f of this.foes) {
      if (f.dead || !this.visible(f)) continue;
      const d = Math.hypot(f.x - h.x, f.y - h.y);
      // es zählt der Rumpf: grosse Wächter sind in Reichweite, sobald ihr Rand es ist
      if (d - f.def.r > range * 1.15 - 7) continue;
      // Asteroiden nur, wenn sonst nichts da ist; frei sichtbare zuerst
      // ein Wächter in Reichweite geht vor, solange ihn kein Schild deckt: sein Geleit lenkt das Bordgeschütz sonst dauernd ab
      const sc = d + (f.def.loot ? 200 : 0) + (through || this.los(f.x, f.y) ? 0 : 150) - (f.def.ai === 'boss' && f.bar <= 0 ? AIM_BOSS : 0);
      if (sc < bs) {
        bs = sc;
        best = f;
      }
    }
    if (best) return { x: best.x, y: best.y, foe: best, a: Math.atan2(best.y - h.y, best.x - h.x) };
    const a = h.a;
    return { x: h.x + Math.cos(a) * range * 0.7, y: h.y + Math.sin(a) * range * 0.7, foe: null, a };
  }
  private foeNear(x: number, y: number, r: number): Foe | null {
    let best: Foe | null = null,
      bd = r;
    for (const f of this.foes) {
      if (f.dead) continue;
      const d = Math.hypot(f.x - x, f.y - y) - f.def.r;
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    return best;
  }
  private nearFoes(x: number, y: number, r: number, skip: Foe[] = []): Foe[] {
    return this.foes.filter((f) => !f.dead && !f.def.loot && !skip.includes(f) && Math.hypot(f.x - x, f.y - y) < r);
  }

  private shoot(kind: ProjKind, a: number, speed: number, dmg: number, c: RGB, o: Partial<Proj> = {}, off = 0): Proj {
    const h = this.hero;
    const px = -Math.sin(a) * off,
      py = Math.cos(a) * off;
    const p: Proj = { kind, x: h.x + Math.cos(a) * 6 + px, y: h.y + Math.sin(a) * 6 + py, z: this.hz + 12, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, t: 1, dmg, c, foe: false, ...o };
    // Obergrenze für eigene Schüsse, damit das Bild flüssig bleibt
    if (this.ownShots++ < 220) this.projs.push(p);
    return p;
  }
  private lob(x: number, y: number, t0: number, dmg: number, c: RGB, fx: string, rad: number): void {
    const h = this.hero;
    this.projs.push({ kind: 'lob', x: h.x, y: h.y, z: this.hz + 14, vx: 0, vy: 0, t: t0, t0, sx: h.x, sy: h.y, tx: x, ty: y, dmg, c, foe: false, fx, rad, ghost: true });
  }

  /** Platz 0 feuert auf Knopfdruck mit Zielhilfe. Platz 1 bis 3 sind Systeme: sie bekommen ihr Ziel (sys) und drehen das Schiff nicht. */
  private fire(slot: number, inp: InputState, sys?: { x: number; y: number; foe: Foe | null; a: number }): void {
    const id = this.slots[slot]!,
      W = WEAPONS[id],
      h = this.hero;
    const { form, A } = this.wstate(id);
    if (id === 'gatling' && this.overheat) return;
    const ext = form >= 1;
    const rate = FIRE_PACE * (h.ult > 0 ? ULT.rate : 1) * (h.over > 0 ? OVER.rate : 1) * (1 + 0.03 * relicLvl('server')) * (1 + STAR.rate * this.starOf(id)) * (this.buffT > 0 ? 1 + CV.pulse.rate(this.compLv('pulse')) : 1);
    let cd = (W.cd * (sys ? SYS.cd : 1) * (h.turbo > 0 ? PICKUP.turboCd : 1) * (1 - 0.07 * this.mk('rate')) * (sys ? 1 - 0.08 * this.mk('ammo') : 1)) / rate;
    const dmg = this.dmgOf(id) * (sys ? SYS.dmg : 1),
      RG = this.rangeOf(id);
    const tg = sys ?? this.target(RG, inp, id === 'rocket' || id === 'hive');
    if (!sys) {
      this.aimPt = tg;
      h.a = tg.a;
      h.firing = 0.25;
    }
    const a = tg.a;
    // Richtung für Nachschüsse: Systeme bleiben bei ihrem Ziel, das Bordgeschütz folgt dem Bug
    const aimA = (): number => (sys ? a : this.hero.a);
    switch (id) {
      // ---------- Klassen-Basis ----------
      case 'pistol': {
        // Basis 1 Impuls; erweitert 2 kurz nacheinander; Dreifachimpuls 3
        const n = A === 1 ? 3 : ext ? 2 : 1,
          k = n === 3 ? 0.7 : n === 2 ? 0.8 : 1;
        const o = (): Partial<Proj> => ({ t: RG / 240, pierce: A === 2 ? 2 : 0, stun: A === 2 ? 0.2 : 0, hit: [] });
        const C: RGB = [200, 245, 255];
        this.shoot('bolt', a, 240, dmg * k, C, o());
        for (let j = 1; j < n; j++) this.delayed.push({ t: j * 0.09, fn: () => (this.shoot('bolt', this.hero.a, 240, dmg * k, C, o()), sfx.shot(0)) });
        this.flashes.push({ x: h.x + Math.cos(a) * 8, y: h.y + Math.sin(a) * 8, r: 22, i: 0.6, c: [0.8, 1.1, 1.3] });
        sfx.shot(0);
        break;
      }
      case 'slug': {
        // ein Projektil mit Wucht; erweitert 3 eng; Wuchtkern; Thermitkern
        const C: RGB = A === 2 ? [255, 140, 50] : [255, 196, 100];
        if (A === 1) this.shoot('pellet', a, 230, dmg * 1.6, C, { t: RG / 230, kb: 260, stun: 0.4, sz: 2, hit: [] });
        else if (ext) for (const d of [-0.12, 0, 0.12]) this.shoot('pellet', a + d, rnd(220, 240), dmg * 0.55, C, { t: RG / 230, kb: 110, stun: 0.25, burn: A === 2 ? dmg * 0.3 : 0, hit: [] });
        else this.shoot('pellet', a, 230, dmg, C, { t: RG / 230, kb: 140, hit: [] });
        h.vx -= Math.cos(a) * 22;
        h.vy -= Math.sin(a) * 22;
        this.flashes.push({ x: h.x + Math.cos(a) * 8, y: h.y + Math.sin(a) * 8, r: 32, i: 0.8, c: [1.2, 0.9, 0.5] });
        sfx.shot(1);
        break;
      }
      case 'lmg': {
        // streut; erweitert weniger Streuung und durchschlägt 1; Heisse Ionen: jeder 4. überhitzt; Schwere Ionen bremsen
        this.lmgN++;
        const sp = ext ? 0.04 : 0.09,
          tr = A === 1 && this.lmgN % 4 === 0;
        this.shoot('gat', a + rnd(-sp, sp), 250, dmg * (A === 2 ? 1.4 : 1), tr ? [255, 120, 50] : [190, 130, 255], { t: RG / 250, pierce: ext ? 1 : 0, burn: tr ? dmg * 1.5 : 0, slow: A === 2 ? 0.6 : 0, hit: [] });
        sfx.shot(2);
        break;
      }
      case 'rifle': {
        // weit und schnell; erweitert durchschlägt 1 und feuert schneller; Splittermantel; Wolframkern
        if (ext) cd *= 0.85;
        this.shoot('bolt', a, 330, dmg * (A === 2 ? 1.2 : 1), [255, 206, 120], { t: RG / 330, pierce: A === 2 ? 3 : ext ? 1 : 0, split: A === 1, hit: [] });
        this.flashes.push({ x: h.x + Math.cos(a) * 9, y: h.y + Math.sin(a) * 9, r: 20, i: 0.5, c: [1.2, 1, 0.7] });
        sfx.shot(0);
        break;
      }
      case 'sniper': {
        // ein schwerer Schuss mit Leuchtspur; erweitert durchschlägt 3; Resonanz; Zerfallskern
        if (ext) cd *= 0.8;
        const crit = A === 1 && Math.random() < 0.25;
        const p = this.shoot('bolt', a, 560, dmg * (crit ? 3 : 1), crit ? [255, 120, 90] : [205, 150, 255], { t: RG / 560, pierce: A === 2 ? 0 : ext ? 3 : 0, rad: A === 2 ? 24 : 0, stun: 0.3, kb: 120, hit: [] });
        this.bolts.push({ pts: [[p.x, p.y, this.hz + 12], [h.x + Math.cos(a) * RG, h.y + Math.sin(a) * RG, this.hz + 12]], t: 0.08, life: 0.08, c: crit ? [255, 140, 110] : [215, 170, 255], w: 1 });
        if (crit) this.texts.push({ x: h.x, y: h.y, z: 40, s: 'RESONANZ', t: 0.9, c: [255, 140, 110] });
        h.vx -= Math.cos(a) * 30;
        h.vy -= Math.sin(a) * 30;
        this.flashes.push({ x: h.x + Math.cos(a) * 10, y: h.y + Math.sin(a) * 10, r: 40, i: 1, c: [1.1, 0.8, 1.4] });
        this.shake = Math.max(this.shake, 0.1);
        sfx.rail();
        break;
      }
      // ---------- Varianten ----------
      case 'saw': {
        const R = ext ? 30 : 24,
          arc = ext ? 1.1 : 0.75;
        let first: Foe | null = null;
        for (const f of this.foes) {
          if (f.dead) continue;
          const d = Math.hypot(f.x - h.x, f.y - h.y);
          if (d < R + f.def.r - 3 && angDiff(Math.atan2(f.y - h.y, f.x - h.x), a) < arc) {
            this.hitFoe(f, dmg, Math.cos(a) * (A === 2 ? -30 : 25), Math.sin(a) * (A === 2 ? -30 : 25), { slow: ext ? 1 : 0, from: a });
            first = first ?? f;
            if (A === 2) h.hp = Math.min(h.max, h.hp + h.max * 0.004);
          }
        }
        if (A === 2)
          for (const f of this.nearFoes(h.x, h.y, 48))
            if (angDiff(Math.atan2(f.y - h.y, f.x - h.x), a) < 1) {
              const d = Math.hypot(f.x - h.x, f.y - h.y) || 1;
              f.vx -= ((f.x - h.x) / d) * 60;
              f.vy -= ((f.y - h.y) / d) * 60;
            }
        if (A === 1 && first) {
          const src = first;
          for (const o of this.nearFoes(src.x, src.y, 45, [src]).slice(0, 2)) {
            this.bolts.push(this.makeBolt([src.x, src.y, 10], [o.x, o.y, o.def.ht], [255, 200, 90], 0.15));
            this.hitFoe(o, dmg * 0.5, 0, 0, {});
          }
        }
        this.slashes.push({ x: h.x, y: h.y, a: a + rnd(-0.3, 0.3), t: 0.1, life: 0.1, c: [130, 255, 110], r: R * 0.8, arc: arc * 0.6 });
        if (first) for (let k = 0; k < 3; k++) this.part(h.x + Math.cos(a) * 14, h.y + Math.sin(a) * 14, 11, 50, '*', [130, 255, 110]);
        this.sawT -= W.cd;
        if (this.sawT <= 0) {
          sfx.saw();
          this.sawT = 0.2;
        }
        break;
      }
      case 'shotgun': {
        const n = ext ? 9 : 6;
        for (let k = 0; k < n; k++) {
          const aa = a + (k / (n - 1) - 0.5) * 0.55 + rnd(-0.04, 0.04);
          this.shoot('pellet', aa, rnd(220, 250), dmg, A === 2 ? [255, 140, 50] : [255, 200, 110], { t: RG / 230, stun: ext ? 0.3 : 0, bounce: A === 1 ? 1 : 0, pierce: A === 1 ? 1 : 0, burn: A === 2 ? dmg * 0.5 : 0, hit: [] });
        }
        h.vx -= Math.cos(a) * 30;
        h.vy -= Math.sin(a) * 30;
        this.flashes.push({ x: h.x + Math.cos(a) * 8, y: h.y + Math.sin(a) * 8, r: 40, i: 0.9, c: [1.2, 0.9, 0.5] });
        sfx.shot(1);
        break;
      }
      case 'plasma': {
        this.plasmaN++;
        const G: RGB = [110, 255, 90];
        if (A === 2 && this.plasmaN % 4 === 0) {
          this.shoot('orb', a, 140, dmg * 2.5, G, { t: RG / 140, pierce: 99, rad: 24, fx: 'boom', sz: 2.4, hit: [] });
          sfx.zap(2);
          break;
        }
        const o: Partial<Proj> = { t: RG / 200, pierce: ext ? 1 : 0, fx: A === 1 ? 'acid' : '', hit: [] };
        if (ext) {
          this.shoot('bolt', a, 200, dmg * 0.75, G, o, -2.2);
          this.shoot('bolt', a, 200, dmg * 0.75, G, { ...o, hit: [] }, 2.2);
        } else this.shoot('bolt', a, 200, dmg, G, o);
        sfx.shot(0);
        break;
      }
      case 'gatling': {
        const k = A === 1 ? 1 + this.heat * 1.2 : 1;
        const o: Partial<Proj> = { t: RG / 260, pierce: A === 2 ? 2 : 0, hit: [] };
        const sp = rnd(-0.06, 0.06);
        if (ext) {
          this.shoot('gat', a + sp, 260, dmg * 0.7 * k, [170, 240, 255], o, -2);
          this.shoot('gat', a - sp, 260, dmg * 0.7 * k, [170, 240, 255], { ...o, hit: [] }, 2);
        } else this.shoot('gat', a + sp, 260, dmg * k, [170, 240, 255], o);
        if (A !== 2) {
          this.heat += ext ? 0.022 : 0.034;
          if (this.heat >= 1) {
            this.heat = 1;
            this.overheat = true;
            this.say('Überhitzt!', 1);
            sfx.hiss();
          }
        }
        sfx.shot(2);
        break;
      }
      case 'rocket': {
        const n = A === 1 ? 7 : A === 2 ? 1 : ext ? 3 : 1;
        for (let k = 0; k < n; k++) {
          const aa = a + (n > 1 ? (k / (n - 1) - 0.5) * 1.4 : 0);
          this.shoot('rocket', aa, A === 2 ? 95 : 120, A === 1 ? dmg * 0.55 : A === 2 ? dmg * 3.2 : dmg, [255, 186, 90], { t: 2.4, home: A === 2 ? 2 : 3.5, rad: A === 2 ? 42 : A === 1 ? 13 : 18, sz: A === 2 ? 2 : 1, stun: A === 2 ? 1 : 0.2 });
        }
        sfx.rocket();
        break;
      }
      case 'rail': {
        if (ext) cd *= 0.75;
        const lines = A === 1 ? [-5, 5] : [0];
        for (const off of lines) this.rail(a, off, A === 1 ? dmg * 0.8 : dmg, ext, A === 2);
        h.vx -= Math.cos(a) * 40;
        h.vy -= Math.sin(a) * 40;
        this.shake = Math.max(this.shake, 0.15);
        sfx.rail();
        break;
      }
      case 'grenade': {
        const d = Math.min(RG, Math.hypot(tg.x - h.x, tg.y - h.y));
        this.lob(h.x + Math.cos(a) * d, h.y + Math.sin(a) * d, 0.55, dmg, [255, 170, 80], `gren${ext ? 'x' : ''}${A}`, 22);
        sfx.thump();
        break;
      }
      case 'shock': {
        const R = ext ? 58 : 44;
        this.wave2(h.x, h.y, R, dmg, ext ? 1 : 0.2, A === 2, FELD);
        if (A === 1)
          for (const [t, k] of [
            [0.35, 1.2],
            [0.7, 1.4],
          ] as const)
            this.delayed.push({ t, fn: () => this.wave2(this.hero.x, this.hero.y, R * k, dmg * 0.6, ext ? 0.6 : 0.2, false, FELD) });
        break;
      }
      case 'acid': {
        const d = Math.min(RG, Math.hypot(tg.x - h.x, tg.y - h.y));
        const x = h.x + Math.cos(a) * d,
          y = h.y + Math.sin(a) * d;
        if (A === 2)
          for (let k = 0; k < 4; k++) {
            const b = (k / 4) * Math.PI * 2;
            this.lob(x + Math.cos(b) * 20, y + Math.sin(b) * 16, 0.7 + k * 0.08, dmg, [120, 255, 90], `acid${ext ? 'x' : ''}`, 16);
          }
        else this.lob(x, y, 0.75, dmg, [120, 255, 90], `acid${ext ? 'x' : ''}${A === 1 ? 'c' : ''}`, ext ? 30 : 22);
        sfx.thump();
        break;
      }
      case 'tesla': {
        const first = tg.foe && Math.hypot(tg.foe.x - h.x, tg.foe.y - h.y) < RG * 1.15 ? tg.foe : null;
        if (!first) {
          this.bolts.push(this.makeBolt([h.x, h.y, this.hz + 14], [tg.x, tg.y, this.gz(tg.x, tg.y) + 2], [185, 140, 255], 0.2));
          sfx.zap(0);
          break;
        }
        this.chain(first, A === 1 ? 8 : ext ? 4 : 2, dmg, ext ? 0.45 : 0);
        if (A === 2) this.zones.push({ x: first.x, y: first.y, r: 28, t: 3, max: 3, dps: dmg * 0.5, c: [170, 130, 255], kind: 'tesla', tick: 0 });
        sfx.zap(1);
        break;
      }
      case 'blades': {
        this.blades = { t: ext ? 5 : 3, max: ext ? 5 : 3, r: ext ? 26 : 18, n: ext ? 4 : 3, a: 0, dmg, aug: A, hitCD: new Map() };
        sfx.swish();
        break;
      }
      case 'orbital': {
        const fx = tg.foe;
        const x = tg.x,
          y = tg.y;
        if (A === 1 && fx) {
          this.lance = { t: 2, foe: fx, dmg: dmg * 0.35, tick: 0 };
        } else if (A === 2) {
          for (let k = 0; k < 6; k++) {
            const b = Math.random() * Math.PI * 2,
              rr = Math.random() * 30;
            this.tele.push({ kind: 'strike', x: x + Math.cos(b) * rr, y: y + Math.sin(b) * rr * 0.8, tx: 0, ty: 0, t: 0.6 + k * 0.12, max: 0.6 + k * 0.12, r: 12, dmg: dmg * 0.55, c: [200, 245, 255], friend: true });
          }
        } else {
          this.tele.push({ kind: 'strike', x, y, tx: 0, ty: 0, t: 0.7, max: 0.7, r: 16, dmg, c: [200, 245, 255], friend: true });
          if (ext) this.tele.push({ kind: 'strike', x: x + rnd(-10, 10), y: y + rnd(-8, 8), tx: 0, ty: 0, t: 1.05, max: 1.05, r: 16, dmg, c: [200, 245, 255], friend: true });
        }
        sfx.zap(1);
        break;
      }
      case 'mines': {
        if (A === 2) {
          const f = tg.foe && Math.hypot(tg.foe.x - h.x, tg.foe.y - h.y) < RG * 1.5 ? tg.foe : null;
          this.mines.push({ x: f ? f.x : tg.x, y: f ? f.y : tg.y, t: 1.2, arm: 0, dmg: dmg * 1.2, r: 24, pull: false, split: false, stick: f });
        } else {
          const n = ext ? 2 : 1;
          for (let k = 0; k < n; k++) this.mines.push({ x: h.x - Math.cos(h.a) * 8 + (n > 1 ? (k ? 6 : -6) * -Math.sin(h.a) : 0), y: h.y - Math.sin(h.a) * 8 + (n > 1 ? (k ? 6 : -6) * Math.cos(h.a) : 0), t: 25, arm: 0.5, dmg, r: 24, pull: ext, split: A === 1, stick: null });
          if (this.mines.length > 10) this.mines.shift();
        }
        sfx.click();
        break;
      }
      case 'emp': {
        const R = ext ? 78 : 60;
        this.pulse(h.x, h.y, R, dmg, ext ? 2.5 : 1.5, A === 1);
        if (A === 2) this.delayed.push({ t: 1, fn: () => this.pulse(this.hero.x, this.hero.y, R, dmg, ext ? 2.5 : 1.5, false) });
        break;
      }
      case 'swarm': {
        const n = ext ? 6 : 4;
        for (let k = 0; k < n; k++) {
          const aa = a + (k / n - 0.5) * 2.4;
          this.shoot('drone', aa, 110, A === 2 ? dmg * 1.4 : dmg, [255, 204, 120], { t: A === 1 ? 6 : 3, home: 5, ghost: true, pierce: A === 1 ? 3 : 0, rad: A === 2 ? 16 : 0, hit: [] });
        }
        sfx.swarm();
        break;
      }
      // ---------- Falke ----------
      case 'needle': {
        const n = ext ? 7 : 5;
        const salvo = () => {
          const b = aimA();
          for (let k = 0; k < n; k++) this.shoot('needle', b + (k / (n - 1) - 0.5) * 0.6, 240, dmg, [255, 236, 150], { t: RG / 240, fuse: 0.8, rad: ext ? 16 : 12, split: A === 2, hit: [] });
          sfx.shot(1);
        };
        salvo();
        if (A === 1) this.delayed.push({ t: 0.16, fn: salvo });
        break;
      }
      case 'gust': {
        const d = Math.min(RG, Math.max(30, Math.hypot(tg.x - h.x, tg.y - h.y)));
        const x = h.x + Math.cos(a) * d,
          y = h.y + Math.sin(a) * d;
        const add = (xx: number, yy: number) => this.zones.push({ x: xx, y: yy, r: ext ? 30 : 24, t: ext ? 3 : 2, max: ext ? 3 : 2, dps: dmg * 0.7, c: [185, 140, 255], kind: 'wind', tick: 0, pull: ext ? 170 : 110, zap: A === 2 });
        if (A === 1) {
          add(x - Math.sin(a) * 22, y + Math.cos(a) * 22);
          add(x + Math.sin(a) * 22, y - Math.cos(a) * 22);
        } else add(x, y);
        sfx.swish();
        break;
      }
      case 'carpet': {
        const n = ext ? 8 : 5;
        const d = Math.min(RG, Math.max(50, Math.hypot(tg.x - h.x, tg.y - h.y)));
        for (let k = 0; k < n; k++) {
          const q = (k + 1) / n,
            side = ext ? (k % 2 ? 7 : -7) : 0;
          this.lob(h.x + Math.cos(a) * d * q - Math.sin(a) * side, h.y + Math.sin(a) * d * q + Math.cos(a) * side, 0.35 + k * 0.08, dmg, [255, 190, 90], `bomb${A}`, ext ? 18 : 15);
        }
        sfx.thump();
        break;
      }
      // ---------- Weber ----------
      case 'net': {
        const d = Math.min(RG, Math.hypot(tg.x - h.x, tg.y - h.y));
        this.lob(h.x + Math.cos(a) * d, h.y + Math.sin(a) * d, 0.4, dmg, [205, 170, 255], `net${ext ? 'x' : ''}${A}`, ext ? 28 : 22);
        sfx.swish();
        break;
      }
      case 'brood': {
        const V: RGB = [190, 255, 90];
        if (A === 2) this.shoot('crawl', a, 70, dmg * 1.3, V, { t: 6, home: 6, bite: 0.35, pierce: 99, sz: 1.8, hit: [] });
        else {
          const n = ext ? 5 : 3;
          for (let k = 0; k < n; k++) this.shoot('crawl', a + (k / (n - 1) - 0.5) * 1.6, rnd(70, 85), dmg, V, { t: 4, home: 6, rad: 14, acid: A === 1, hit: [] });
        }
        sfx.swarm();
        break;
      }
      case 'venom': {
        const n = ext ? 3 : 1;
        for (let k = 0; k < n; k++) this.shoot('blade', a + (n > 1 ? (k / (n - 1) - 0.5) * 0.4 : 0), 260, dmg, [150, 255, 110], { t: RG / 260, pierce: 99, burn: dmg * 0.5, stun: A === 1 ? 1 : 0, plague: A === 2, hit: [] });
        sfx.shot(0);
        break;
      }
      // ---------- Brecher ----------
      case 'hammer': {
        const R = ext ? 34 : 28,
          arc = ext ? 1 : 0.75;
        const smash = (mul: number) => {
          const hh = this.hero;
          const hit = new Set<number>();
          for (const f of this.foes) {
            if (f.dead) continue;
            const d = Math.hypot(f.x - hh.x, f.y - hh.y);
            if (d < R + f.def.r && angDiff(Math.atan2(f.y - hh.y, f.x - hh.x), a) < arc) {
              this.hitFoe(f, dmg * mul, Math.cos(a) * 220, Math.sin(a) * 220, { stun: 0.5, from: a, pierce: true });
              hit.add(f.id);
            }
          }
          // Druckwelle nach vorn
          if (ext)
            for (const f of this.nearFoes(hh.x, hh.y, 64))
              if (!hit.has(f.id) && angDiff(Math.atan2(f.y - hh.y, f.x - hh.x), a) < 0.45) this.hitFoe(f, dmg * mul * 0.4, Math.cos(a) * 160, Math.sin(a) * 160, { stun: 0.2 });
          this.slashes.push({ x: hh.x, y: hh.y, a, t: 0.16, life: 0.16, c: [255, 210, 150], r: R, arc });
          for (let k = 0; k < 8; k++) this.part(hh.x + Math.cos(a) * R * 0.8, hh.y + Math.sin(a) * R * 0.8, 2, 60, '*', [230, 200, 160]);
          this.shake = Math.max(this.shake, 0.16);
          sfx.boom(0);
        };
        smash(1);
        if (A === 2) this.delayed.push({ t: 0.3, fn: () => smash(0.8) });
        if (A === 1)
          for (let s = 14; s <= 70; s += 14) {
            const x = h.x + Math.cos(a) * s,
              y = h.y + Math.sin(a) * s;
            this.delayed.push({ t: s / 220, fn: () => this.explode(x, y, 10, dmg * 0.5, [210, 170, 120], { stun: 0.3 }) });
          }
        if (!sys) {
          h.vx += Math.cos(a) * 25;
          h.vy += Math.sin(a) * 25;
        }
        break;
      }
      case 'anchor': {
        if (A === 1) this.blades = { t: 1, max: 1, r: 28, n: 1, a, dmg: dmg * 0.9, aug: 0, hitCD: new Map() };
        else this.shoot('anchor', a, 230, dmg, [235, 200, 140], { t: RG / 230, pull: ext ? 24 : 1, bleed: A === 2, hit: [] });
        sfx.shot(2);
        break;
      }
      case 'meteor': {
        const offs = A === 2 ? [-0.35, 0, 0.35] : [0];
        for (const o of offs) this.shoot('meteor', a + o, 70, A === 2 ? dmg * 0.6 : dmg, [255, 120, 40], { t: RG / 70, pierce: 99, rad: A === 1 ? 48 : ext ? 30 : 24, sz: A === 2 ? 1.6 : ext ? 2.6 : 2.2, trail: 0, burn: dmg * 0.3, hit: [] });
        sfx.rocket();
        break;
      }
      // ---------- Bohrer ----------
      case 'drill':
      case 'mill': {
        const mill = id === 'mill',
          R = mill ? 34 : ext ? 30 : 24,
          arc = mill ? 0.8 : ext ? 0.6 : 0.45;
        for (const f of this.foes) {
          if (f.dead) continue;
          const d = Math.hypot(f.x - h.x, f.y - h.y);
          if (d < R + f.def.r && angDiff(Math.atan2(f.y - h.y, f.x - h.x), a) < arc) {
            this.hitFoe(f, dmg, Math.cos(a) * 30, Math.sin(a) * 30, { slow: 0.4, burn: A === 2 && !mill ? dmg * 0.5 : 0, pierce: true, from: a });
            if (ext || mill) f.amp = Math.max(f.amp, 0.4);
          }
        }
        const tx = h.x + Math.cos(a) * R * 0.7,
          ty = h.y + Math.sin(a) * R * 0.7;
        for (let k = 0; k < 2; k++) this.parts.push({ x: tx, y: ty, z: this.hz + 10, vx: Math.cos(a + rnd(-1, 1)) * 50, vy: Math.sin(a + rnd(-1, 1)) * 50, vz: 30, t: 0.3, ch: k ? '*' : '.', c: k ? [255, 220, 150] : ROCK });
        this.drillN++;
        if (mill && this.drillN % 2 === 0) this.shoot('pellet', a + rnd(-0.25, 0.25), 220, dmg * 0.8, ROCK, { t: 0.55, kb: 110, sz: 1.6, hit: [] });
        if (!mill && A === 1 && this.drillN % 5 === 0) this.shoot('blade', a, 200, dmg * 3, ROCK, { t: 0.6, pierce: 99, sz: 1.6, hit: [] });
        if (this.drillN % 3 === 0) sfx.saw();
        break;
      }
      case 'spike': {
        const d = Math.max(40, Math.min(RG, Math.hypot(tg.x - h.x, tg.y - h.y)));
        const line = (b: number): void => {
          for (let st = 16; st <= d; st += 13) {
            const x = h.x + Math.cos(b) * st,
              y = h.y + Math.sin(b) * st;
            this.delayed.push({ t: st / 300, fn: () => this.rockBurst(x, y, 11, dmg, 0.5) });
          }
        };
        if (A === 1)
          for (const [rr, t] of [
            [28, 0],
            [48, 0.22],
          ] as const)
            for (let k = 0; k < 10; k++) {
              const b = (k / 10) * Math.PI * 2 + rr;
              const x = h.x + Math.cos(b) * rr,
                y = h.y + Math.sin(b) * rr * 0.85;
              this.delayed.push({ t, fn: () => this.rockBurst(x, y, 10, dmg * 0.8, 0.5) });
            }
        else if (ext) {
          line(a - 0.22);
          line(a + 0.22);
        } else line(a);
        if (A === 2) {
          const x = h.x + Math.cos(a) * d,
            y = h.y + Math.sin(a) * d;
          this.delayed.push({ t: d / 300 + 0.1, fn: () => this.rockBurst(x, y, 20, dmg * 1.4, 3) });
        }
        sfx.thump();
        break;
      }
      case 'tmine': {
        const n = ext ? 2 : 1;
        for (let k = 0; k < n; k++) this.shoot('mole', a + (k - (n - 1) / 2) * 0.5, 95, dmg, [175, 135, 255], { t: 3, home: 6, ghost: true, rad: ext ? 26 : 20, fx: `mole${A}`, hit: [] });
        sfx.thump();
        break;
      }
      // ---------- Bastion ----------
      case 'turret':
      case 'battery': {
        const evo = id === 'battery';
        const max = evo || ext ? TURRET.maxExt : TURRET.max;
        while (this.turrets.length >= max) this.turrets.shift();
        const x = h.x + Math.cos(a) * 12,
          y = h.y + Math.sin(a) * 12;
        this.turrets.push({ x, y, a, t: evo ? 16 : TURRET.life, cd: 0.4, dmg, aug: evo ? 0 : A, ext, evo });
        for (let k = 0; k < 10; k++) this.part(x, y, 2, 40, '.', [190, 200, 170]);
        this.rings.push({ x, y, r: 12, t: 0.3, life: 0.3, c: [200, 245, 255] });
        sfx.click();
        break;
      }
      case 'mortar': {
        const d = Math.max(40, Math.min(RG, Math.hypot(tg.x - h.x, tg.y - h.y)));
        const x = h.x + Math.cos(a) * d,
          y = h.y + Math.sin(a) * d;
        const C: RGB = [255, 200, 120];
        if (A === 2)
          for (let k = 0; k < 8; k++) {
            const b = Math.random() * Math.PI * 2,
              rr = Math.sqrt(Math.random()) * 34;
            this.lob(x + Math.cos(b) * rr, y + Math.sin(b) * rr * 0.85, 0.8 + k * 0.07, dmg * 0.4, C, 'mortar0', 13);
          }
        else if (ext)
          for (const o of [-1, 0, 1]) this.lob(x - Math.sin(a) * o * 20, y + Math.cos(a) * o * 20, 0.9 + Math.abs(o) * 0.1, dmg * 0.75, C, `mortar${A}`, 22);
        else this.lob(x, y, 0.9, dmg, C, `mortar${A}`, 26);
        this.flashes.push({ x: h.x, y: h.y, r: 30, i: 0.8, c: [1.2, 1, 0.6] });
        sfx.thump();
        break;
      }
      case 'wall': {
        while (this.walls.length >= 2) this.walls.shift();
        const t = ext ? 9 : 6;
        this.walls.push({ x: h.x + Math.cos(a) * 16, y: h.y + Math.sin(a) * 16, a, len: ext ? 50 : 36, t, max: t, dmg, aug: A, tick: 0 });
        sfx.shield();
        break;
      }
      // ---------- Kryo ----------
      case 'frost': {
        const sp = ext ? 300 : 240;
        this.shoot('blade', a, sp, dmg, ICE, { t: RG / sp, pierce: ext ? 99 : 2, chill: 0.45, brit: A === 1 ? 3 / FROST.brittle : undefined, trail: A === 2 ? 0 : undefined, icy: A === 2, sz: 1.4, hit: [] });
        this.flashes.push({ x: h.x + Math.cos(a) * 8, y: h.y + Math.sin(a) * 8, r: 26, i: 0.7, c: [0.7, 1, 1.4] });
        sfx.shot(0);
        break;
      }
      case 'shard': {
        const n = ext ? 11 : 7;
        const fan = (): void => {
          const b = aimA();
          for (let k = 0; k < n; k++) this.shoot('pellet', b + (k / (n - 1) - 0.5) * 0.9, rnd(200, 230), dmg, ICE, { t: RG / 210, chill: A === 2 ? 0.24 : 0.12, bounce: ext ? 1 : 0, hit: [] });
          sfx.shot(1);
        };
        fan();
        if (A === 1) this.delayed.push({ t: 0.15, fn: fan });
        break;
      }
      case 'cold': {
        const d = Math.min(RG, Math.hypot(tg.x - h.x, tg.y - h.y));
        const x = A === 1 ? h.x : h.x + Math.cos(a) * d,
          y = A === 1 ? h.y : h.y + Math.sin(a) * d;
        const t = ext ? 6 : 4;
        this.zones.push({ x, y, r: ext ? 34 : 26, t, max: t, dps: dmg * 0.6, c: ICE, kind: 'ice', tick: 0, chill: 0.5, follow: A === 1, frz: A === 2 });
        this.rings.push({ x, y, r: ext ? 34 : 26, t: 0.35, life: 0.35, c: ICE });
        sfx.swish();
        break;
      }
      case 'glacier': {
        this.beamHit(h.x, h.y, a, RG, dmg, ICE, { pierce: true, chill: 1.2, w: 4, life: 0.3 });
        for (let st = 16; st < RG && this.zones.length < 60; st += 18) {
          const x = h.x + Math.cos(a) * st,
            y = h.y + Math.sin(a) * st;
          const T = this.terr;
          if (T && T.isWall(T.cell(x, y))) break;
          this.zones.push({ x, y, r: 8, t: 2.5, max: 2.5, dps: dmg * 0.1, c: ICE, kind: 'ice', tick: 0, chill: 0.6 });
        }
        this.shake = Math.max(this.shake, 0.12);
        sfx.rail();
        break;
      }
      // ---------- Prisma ----------
      case 'beam': {
        const offs = A === 1 ? [-4, 4] : [0];
        for (const o of offs) this.beamHit(h.x - Math.sin(a) * o, h.y + Math.cos(a) * o, a, RG, dmg, LIGHT, { pierce: ext, stun: A === 2 ? 1 : 0, w: 2 });
        this.redirect(dmg, LIGHT);
        sfx.shot(0);
        break;
      }
      case 'spectrum': {
        const r = this.beamHit(h.x, h.y, a, RG, dmg, LIGHT, { w: 3 });
        if (r.foe) {
          const f = r.foe;
          for (const o of [-0.45, 0, 0.45]) {
            const C: RGB = o < 0 ? [255, 120, 160] : o > 0 ? [120, 200, 255] : [200, 255, 140];
            this.beamHit(f.x + Math.cos(a) * (f.def.r + 2), f.y + Math.sin(a) * (f.def.r + 2), a + o, RG * 0.7, dmg * 0.6, C, { pierce: true, w: 2 });
          }
        }
        this.redirect(dmg, LIGHT);
        sfx.shot(0);
        break;
      }
      case 'mirror': {
        const max = ext ? PRISM.maxExt : PRISM.max;
        if (this.mirrors.length >= max) {
          // die älteste Drohne frisch laden statt eine neue bauen
          const o = this.mirrors.reduce((p, q) => (q.t < p.t ? q : p));
          o.t = PRISM.life;
          o.dmg = dmg;
          o.ext = ext;
          o.aug = A;
        } else this.mirrors.push({ a: this.mirrors.length ? this.mirrors[0]!.a + (Math.PI * 2 * this.mirrors.length) / max : a, t: PRISM.life, dmg, ext, aug: A, hitCD: new Map() });
        this.flashes.push({ x: h.x, y: h.y, r: 36, i: 1, c: [1.3, 0.9, 1.3] });
        sfx.swish();
        break;
      }
      case 'lens': {
        const f = tg.foe && Math.hypot(tg.foe.x - h.x, tg.foe.y - h.y) < RG * 1.1 ? tg.foe : null;
        if (!f) {
          this.lensK = 1;
          this.lensId = -1;
          break;
        }
        if (f.id === this.lensId) this.lensK = Math.min(PRISM.heatMax, this.lensK + (ext ? PRISM.heatExt : PRISM.heat));
        else {
          this.lensK = 1;
          this.lensId = f.id;
        }
        const k = this.lensK,
          z = this.hz + 13,
          C: RGB = [255, Math.round(240 - 50 * (k - 1)), Math.round(200 - 80 * (k - 1))];
        this.hitFoe(f, dmg * k, 0, 0, { burn: ext ? dmg * 0.5 : 0, from: a, pierce: true });
        this.bolts.push({ pts: [[h.x + Math.cos(a) * 6, h.y + Math.sin(a) * 6, z], [f.x, f.y, this.gz(f.x, f.y) + f.def.ht * 0.6]], t: 0.12, life: 0.12, c: C, w: 1 + k * 0.7 });
        if (A === 1 && this.drillN++ % 6 === 0 && this.zones.length < 60) this.zones.push({ x: f.x, y: f.y, r: 10, t: 2, max: 2, dps: dmg * k * 0.8, c: [255, 150, 60], kind: 'fire', tick: 0 });
        if (A === 2) {
          const n = this.nearFoes(f.x, f.y, 50, [f])[0];
          if (n) {
            this.hitFoe(n, dmg * k * 0.6, 0, 0, { pierce: true });
            this.bolts.push({ pts: [[f.x, f.y, this.gz(f.x, f.y) + f.def.ht * 0.6], [n.x, n.y, this.gz(n.x, n.y) + n.def.ht * 0.6]], t: 0.12, life: 0.12, c: C, w: 1 });
          }
        }
        if (this.mirrors.length) this.redirect(dmg * k * 0.7, C, 1);
        if (Math.random() < 0.3) sfx.zap(0);
        break;
      }
      // ---------- Durchbrüche ----------
      case 'hail': {
        const C: RGB = [200, 245, 255];
        for (let j = 0; j < 4; j++) this.delayed.push({ t: j * 0.06, fn: () => (this.shoot('bolt', this.hero.a + rnd(-0.08, 0.08), 250, dmg, C, { t: RG / 250, home: 4, pierce: 1, hit: [] }), sfx.shot(0)) });
        this.flashes.push({ x: h.x + Math.cos(a) * 8, y: h.y + Math.sin(a) * 8, r: 26, i: 0.8, c: [0.8, 1.1, 1.3] });
        break;
      }
      case 'thunder': {
        this.shoot('bolt', a, 240, dmg, [255, 170, 80], { t: RG / 240, rad: 18, split: true, kb: 300, stun: 0.4, sz: 2, hit: [] });
        h.vx -= Math.cos(a) * 34;
        h.vy -= Math.sin(a) * 34;
        this.flashes.push({ x: h.x + Math.cos(a) * 8, y: h.y + Math.sin(a) * 8, r: 44, i: 1.1, c: [1.4, 0.9, 0.4] });
        this.shake = Math.max(this.shake, 0.12);
        sfx.shot(1);
        break;
      }
      case 'storm': {
        this.evoN++;
        if (this.evoN % 8 === 0) {
          this.shoot('rocket', a, 140, dmg * 3, [255, 150, 60], { t: 1.6, home: 4, rad: 14, sz: 0.8, stun: 0.2 });
          sfx.rocket();
        }
        this.shoot('gat', a, 280, dmg, [190, 130, 255], { t: RG / 280, pierce: 2, hit: [] });
        sfx.shot(2);
        break;
      }
      case 'eagle': {
        this.evoN++;
        const crit = this.evoN % 5 === 0;
        this.shoot('bolt', a, 380, dmg * (crit ? 3 : 1), crit ? [255, 140, 110] : [255, 212, 130], { t: RG / 380, pierce: 3, hit: [] });
        if (crit) this.texts.push({ x: h.x, y: h.y, z: 40, s: 'VOLLTREFFER', t: 0.8, c: [255, 140, 110] });
        sfx.shot(0);
        break;
      }
      case 'lance': {
        this.rail(a, 0, dmg, true, true, RG, [215, 170, 255]);
        h.vx -= Math.cos(a) * 40;
        h.vy -= Math.sin(a) * 40;
        this.shake = Math.max(this.shake, 0.16);
        sfx.rail();
        break;
      }
      case 'shredder': {
        const R = 32,
          arc = 1.2;
        for (const f of this.foes) {
          if (f.dead) continue;
          if (Math.hypot(f.x - h.x, f.y - h.y) < R + f.def.r - 3 && angDiff(Math.atan2(f.y - h.y, f.x - h.x), a) < arc) this.hitFoe(f, dmg, Math.cos(a) * 25, Math.sin(a) * 25, { slow: 1, from: a });
        }
        const B = this.blades;
        if (!B || B.t < 0.3) this.blades = { t: 1.2, max: 1.2, r: 26, n: 2, a: B?.a ?? 0, dmg: dmg * 1.5, aug: 0, hitCD: B?.hitCD ?? new Map() };
        this.slashes.push({ x: h.x, y: h.y, a: a + rnd(-0.3, 0.3), t: 0.1, life: 0.1, c: [130, 255, 110], r: R * 0.8, arc: arc * 0.6 });
        this.sawT -= W.cd;
        if (this.sawT <= 0) {
          sfx.saw();
          this.sawT = 0.2;
        }
        break;
      }
      case 'dragon': {
        for (let k = 0; k < 10; k++) {
          const aa = a + (k / 9 - 0.5) * 0.7 + rnd(-0.04, 0.04);
          this.shoot('pellet', aa, rnd(200, 240), dmg, [255, 130, 50], { t: RG / 220, burn: dmg * 0.6, stun: 0.2, hit: [] });
        }
        const d = Math.min(RG, 40);
        if (this.zones.length < 60) this.zones.push({ x: h.x + Math.cos(a) * d, y: h.y + Math.sin(a) * d, r: 14, t: 2, max: 2, dps: dmg * 0.8, c: [255, 120, 40], kind: 'fire', tick: 0 });
        h.vx -= Math.cos(a) * 30;
        h.vy -= Math.sin(a) * 30;
        this.flashes.push({ x: h.x + Math.cos(a) * 10, y: h.y + Math.sin(a) * 10, r: 50, i: 1.2, c: [1.5, 0.7, 0.3] });
        sfx.shot(1);
        break;
      }
      case 'sun': {
        this.shoot('orb', a, 80, dmg, [150, 255, 110], { t: RG / 80, pierce: 99, rad: 30, fx: 'boom', sz: 2.8, zap: 0.15, hit: [] });
        sfx.zap(2);
        break;
      }
      case 'inferno': {
        const o: Partial<Proj> = { t: RG / 270, pierce: 2, burn: dmg * 0.4, hit: [] };
        const sp = rnd(-0.05, 0.05);
        this.shoot('gat', a + sp, 270, dmg, [255, 110, 40], o, -2);
        this.shoot('gat', a - sp, 270, dmg, [255, 110, 40], { ...o, hit: [] }, 2);
        sfx.shot(2);
        break;
      }
      case 'hive': {
        for (let k = 0; k < 6; k++) {
          const aa = a + (k / 5 - 0.5) * 1.6;
          this.delayed.push({ t: k * 0.05, fn: () => this.shoot('rocket', aa, 125, dmg, [255, 150, 60], { t: 2.4, home: 4.5, rad: 13, sz: 0.8, stun: 0.2 }) });
        }
        sfx.rocket();
        break;
      }
      case 'rift': {
        for (const [o, k] of [
          [0, 1],
          [-0.22, 0.5],
          [0.22, 0.5],
        ] as const)
          this.rail(a + o, 0, dmg * k, true, false, RG, [210, 150, 255]);
        h.vx -= Math.cos(a) * 40;
        h.vy -= Math.sin(a) * 40;
        this.shake = Math.max(this.shake, 0.16);
        sfx.rail();
        break;
      }
      case 'front': {
        const first = tg.foe && Math.hypot(tg.foe.x - h.x, tg.foe.y - h.y) < RG * 1.15 ? tg.foe : null;
        if (!first) {
          this.bolts.push(this.makeBolt([h.x, h.y, this.hz + 14], [tg.x, tg.y, this.gz(tg.x, tg.y) + 2], [185, 140, 255], 0.2));
          sfx.zap(0);
          break;
        }
        this.chain(first, 8, dmg, 0.45);
        for (const f of [first, ...this.nearFoes(first.x, first.y, 50, [first]).slice(0, 2)]) if (this.zones.length < 60) this.zones.push({ x: f.x, y: f.y, r: 22, t: 2, max: 2, dps: dmg * 0.4, c: [170, 130, 255], kind: 'tesla', tick: 0 });
        sfx.zap(2);
        break;
      }
      case 'cluster': {
        const d = Math.min(RG, Math.hypot(tg.x - h.x, tg.y - h.y));
        const x = h.x + Math.cos(a) * d,
          y = h.y + Math.sin(a) * d;
        this.lob(x, y, 0.55, dmg, [255, 170, 80], 'grenx1', 24);
        for (let k = 0; k < 3; k++) {
          const b = (k / 3) * Math.PI * 2 + 0.5;
          this.delayed.push({ t: 0.75 + k * 0.07, fn: () => this.explode(x + Math.cos(b) * 26, y + Math.sin(b) * 20, 13, dmg * 0.4, [255, 200, 120], { stun: 0.2 }) });
        }
        sfx.thump();
        break;
      }
      case 'minefield': {
        const d = Math.min(RG, Math.hypot(tg.x - h.x, tg.y - h.y));
        const x = h.x + Math.cos(a) * d,
          y = h.y + Math.sin(a) * d;
        for (let k = 0; k < 5; k++) {
          const b = (k / 5) * Math.PI * 2;
          this.mines.push({ x: x + Math.cos(b) * 20, y: y + Math.sin(b) * 16, t: 20, arm: 0.4, dmg, r: 24, pull: true, split: false, stick: null });
        }
        while (this.mines.length > 15) this.mines.shift();
        this.rings.push({ x, y, r: 24, t: 0.3, life: 0.3, c: [127, 212, 255] });
        sfx.click();
        break;
      }
      case 'tempest': {
        for (let k = 0; k < 12; k++) this.shoot('needle', a + (k / 12) * Math.PI * 2, 230, dmg, [255, 236, 150], { t: RG / 230, fuse: 0.6, rad: 14, hit: [] });
        sfx.shot(1);
        break;
      }
      case 'snare': {
        const d = Math.min(RG, Math.hypot(tg.x - h.x, tg.y - h.y));
        const x = h.x + Math.cos(a) * d,
          y = h.y + Math.sin(a) * d,
          R = 32;
        this.delayed.push({
          t: 0.35,
          fn: () => {
            for (const f of this.nearFoes(x, y, R + 4)) {
              this.hitFoe(f, dmg, 0, 0, { stun: 2.5, slow: 3 });
              f.amp = Math.max(f.amp, 4);
            }
            this.zones.push({ x, y, r: R, t: 2.5, max: 2.5, dps: dmg * 0.8, c: [205, 170, 255], kind: 'web', tick: 0, shock: true, amp: true });
            this.rings.push({ x, y, r: R, t: 0.3, life: 0.3, c: [205, 170, 255] });
            sfx.zap(1);
          },
        });
        this.bolts.push(this.makeBolt([h.x, h.y, this.hz + 14], [x, y, this.gz(x, y) + 2], [205, 170, 255], 0.3));
        break;
      }
      case 'quake': {
        for (const f of this.foes) {
          if (f.dead) continue;
          if (Math.hypot(f.x - h.x, f.y - h.y) < 34 + f.def.r && angDiff(Math.atan2(f.y - h.y, f.x - h.x), a) < 0.9) this.hitFoe(f, dmg, Math.cos(a) * 220, Math.sin(a) * 220, { stun: 0.6, from: a, pierce: true });
        }
        this.slashes.push({ x: h.x, y: h.y, a, t: 0.18, life: 0.18, c: [255, 190, 120], r: 34, arc: 0.9 });
        for (let s = 16; s <= 96; s += 16) {
          const x = h.x + Math.cos(a) * s,
            y = h.y + Math.sin(a) * s;
          this.delayed.push({ t: s / 260, fn: () => this.explode(x, y, 13, dmg * 0.6, [220, 160, 100], { stun: 0.6 }) });
        }
        this.shake = Math.max(this.shake, 0.2);
        sfx.boom(1);
        break;
      }
    }
    // Zwillingskammer: manchmal sofort wieder bereit
    if (upl('twin') && Math.random() < 0.06 * upl('twin')) cd *= 0.15;
    this.cds[slot] = cd;
    this.cdMax[slot] = cd;
  }

  /** Prisma: Lichtsprung in Richtung a, nie aus dem Feld und nie in einen Brocken */
  private lightJump(a: number): void {
    const h = this.hero;
    const x0 = h.x,
      y0 = h.y;
    let bx = h.x,
      by = h.y;
    for (let s = 4; s <= PRISM.blink; s += 4) {
      const x = x0 + Math.cos(a) * s,
        y = y0 + Math.sin(a) * s;
      if (x < 8 || y < 10 || x > this.room.w - 8 || y > this.room.h - 6) break;
      if (this.solidsAt(x, y).some((o) => Math.hypot(o.x - x, o.y - y) < o.r + 4)) break;
      bx = x;
      by = y;
    }
    const n = Math.max(3, Math.round(Math.hypot(bx - x0, by - y0) / 6));
    for (let k = 0; k <= n; k++) this.parts.push({ x: x0 + ((bx - x0) * k) / n, y: y0 + ((by - y0) * k) / n, z: this.hz + rnd(4, 18), vx: 0, vy: 0, vz: 6, t: 0.35, ch: '*', c: k % 2 ? LIGHT : [255, 150, 240], fl: true });
    this.flashes.push({ x: x0, y: y0, r: 40, i: 1, c: [1.3, 0.8, 1.3] });
    this.flashes.push({ x: bx, y: by, r: 50, i: 1.3, c: [1.4, 1.1, 1.4] });
    h.x = bx;
    h.y = by;
    h.mvx = h.mvy = 0;
    sfx.zap(0);
  }
  // ---------- Begleiter ----------
  compOf(id: CompId): Comp | undefined {
    return this.comps.find((c) => c.id === id);
  }
  private compLv(id: CompId): number {
    return this.compOf(id)?.lv ?? 0;
  }
  /** Taktgeber: Dauer-Schaden, im Taktsprung mehr */
  private pulseDmg(): number {
    const L = this.compLv('pulse');
    return L ? CV.pulse.dmg(L) + (this.buffT > 0 ? CV.pulse.bdmg(L) : 0) : 0;
  }
  /** nächster sichtbarer Gegner (kein Asteroid) */
  private nearFoe(x: number, y: number, r: number): Foe | null {
    let best: Foe | null = null,
      bd = r;
    for (const f of this.foes) {
      if (f.dead || f.def.loot || !this.visible(f)) continue;
      const d = Math.hypot(f.x - x, f.y - y);
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    return best;
  }
  private nearCount(r: number): number {
    const h = this.hero;
    let n = 0;
    for (const f of this.foes) if (!f.dead && !f.def.loot && Math.hypot(f.x - h.x, f.y - h.y) < r) n++;
    return n;
  }
  /** gerader Strahl vom Begleiter zu einem Punkt */
  private compBeam(c: Comp, x: number, y: number, w = 1): void {
    this.bolts.push({ pts: [[c.x, c.y, this.hz + 13], [x, y, this.gz(x, y) + 3]], t: 0.25, life: 0.25, c: COMPS[c.id].c, w });
  }

  /** Begleiter folgen dir, Daueraktion im Takt, Fähigkeit auf Knopfdruck (Platz 1) oder von selbst (Platz 2) */
  private updateComps(dt: number, inp: InputState): void {
    const h = this.hero;
    this.buffT = Math.max(0, this.buffT - dt);
    for (const c of this.comps) {
      const k = Math.min(1, dt * 6);
      c.x += (h.x + (c.slot ? 13 : -13) - c.x) * k;
      c.y += (h.y + 6 - c.y) * k;
      c.cd = Math.max(0, c.cd - dt);
      c.act = Math.max(0, c.act - dt);
      c.t -= dt;
      if (c.t <= 0) this.compPassive(c);
      if (c.slot === 0 && inp.comp && c.cd > 0) this.say(`${COMPS[c.id].name} lädt: ${Math.ceil(c.cd)} s`, 0.8);
      if (c.cd > 0 || h.stun > 0 || !(c.slot === 0 ? inp.comp : this.compAuto(c))) continue;
      if (this.compActive(c, inp)) {
        c.cd = c.max;
        c.act = 0.6;
        this.texts.push({ x: c.x, y: c.y, z: 30, s: COMPS[c.id].act.toUpperCase(), t: 1, c: COMPS[c.id].c });
      }
    }
    this.updateLure(dt);
  }

  private compPassive(c: Comp): void {
    const L = c.lv;
    switch (c.id) {
      case 'collector': {
        c.t = CV.collector.every(L);
        let best: Pickup | null = null,
          bd = CV.collector.r(L);
        for (const p of this.pickups) {
          if (p.vac || !VALUABLE.includes(p.kind)) continue;
          const d = Math.hypot(p.x - c.x, p.y - c.y);
          if (d < bd) {
            bd = d;
            best = p;
          }
        }
        if (best) {
          best.vac = true;
          this.compBeam(c, best.x, best.y);
        }
        break;
      }
      case 'disrupt': {
        c.t = CV.disrupt.every;
        const f = this.nearFoe(c.x, c.y, CV.disrupt.near);
        if (!f) break;
        this.bolts.push(this.makeBolt([c.x, c.y, this.hz + 13], [f.x, f.y, this.gz(f.x, f.y) + f.def.ht * 0.6], COMPS.disrupt.c, 0.25));
        this.hitFoe(f, this.autoDmg(CV.disrupt.zap(L)), 0, 0, { stun: 0.3, proc: false });
        sfx.zap(0);
        break;
      }
      case 'frostbot': {
        c.t = CV.frostbot.every;
        const f = this.nearFoe(c.x, c.y, CV.frostbot.near);
        if (!f) break;
        const a = Math.atan2(f.y - c.y, f.x - c.x);
        this.projs.push({ kind: 'pellet', x: c.x, y: c.y, z: this.hz + 8, vx: Math.cos(a) * 240, vy: Math.sin(a) * 240, t: 0.6, dmg: this.autoDmg(4), c: ICE, foe: false, hit: [], chill: CV.frostbot.chill(L) });
        break;
      }
      default:
        c.t = 9;
    }
  }

  /** Platz 2: wann der Begleiter von selbst auslöst */
  private compAuto(c: Comp): boolean {
    const h = this.hero,
      L = c.lv;
    switch (c.id) {
      case 'collector': {
        let n = 0;
        for (const p of this.pickups) if (!p.vac && VALUABLE.includes(p.kind)) n++;
        return n >= 4 || this.foes.some((f) => !f.dead && f.def.loot && !f.def.blast && Math.hypot(f.x - h.x, f.y - h.y) < CV.collector.crate(L));
      }
      case 'decoy':
        return this.nearCount(90) >= 3;
      case 'disrupt': {
        let n = 0;
        for (const p of this.projs) if (p.foe && !p.ghost && Math.hypot(p.x - h.x, p.y - h.y) < 60) n++;
        return n >= 3 || this.nearCount(CV.disrupt.r(L)) >= 3;
      }
      case 'pulse':
        return h.firing > 0 && (!!this.boss() || this.nearCount(150) >= 3);
      case 'hook':
        return h.hp < h.max * 0.35 && this.nearCount(60) >= 2;
      case 'frostbot': {
        const b = this.boss();
        return this.nearCount(CV.frostbot.r(L)) >= 3 || (!!b && Math.hypot(b.x - h.x, b.y - h.y) < CV.frostbot.r(L) + b.def.r);
      }
    }
  }

  /** Fähigkeit auslösen; false = ging nicht (keine Abklingzeit) */
  private compActive(c: Comp, inp: InputState): boolean {
    const h = this.hero,
      L = c.lv,
      col = COMPS[c.id].c;
    switch (c.id) {
      case 'collector': {
        for (const p of this.pickups) if (VALUABLE.includes(p.kind)) p.vac = true;
        const R = CV.collector.crate(L);
        for (const f of this.foes)
          if (!f.dead && f.def.loot && !f.def.blast && Math.hypot(f.x - h.x, f.y - h.y) < R) {
            this.compBeam(c, f.x, f.y, 2);
            this.hitFoe(f, f.hp + 1, 0, 0, { proc: false });
          }
        this.rings.push({ x: h.x, y: h.y, r: R, t: 0.5, life: 0.5, c: col });
        sfx.chime();
        break;
      }
      case 'decoy': {
        let x = h.x + Math.cos(h.a) * 34,
          y = h.y + Math.sin(h.a) * 34;
        if (x < 10 || y < 12 || x > this.room.w - 10 || y > this.room.h - 8 || this.inSolid(x, y)) {
          x = h.x;
          y = h.y;
        }
        const t = CV.decoy.t(L);
        this.lure = { x, y, t, max: t, hp: CV.decoy.hp(L) * dmgMul(this.roomIndex) * FOE_DMG, dmg: this.autoDmg(CV.decoy.blast(L)), r: CV.decoy.r };
        this.rings.push({ x, y, r: CV.decoy.r, t: 0.6, life: 0.6, c: col });
        for (let k = 0; k < 12; k++) this.part(x, y, 8, 40, '*', col);
        sfx.swish();
        break;
      }
      case 'disrupt': {
        const R = CV.disrupt.r(L),
          T = CV.disrupt.t(L);
        this.projs = this.projs.filter((p) => !(p.foe && !p.ghost && Math.hypot(p.x - h.x, p.y - h.y) < R));
        for (const f of this.foes) {
          if (f.dead || f.def.loot || Math.hypot(f.x - h.x, f.y - h.y) > R + f.def.r) continue;
          const boss = f.def.ai === 'boss';
          f.jam = Math.max(f.jam ?? 0, boss ? T / 2 : T);
          if (!boss) {
            if (f.st === 'windup') f.st = 'lurk';
            this.tele = this.tele.filter((w) => w.from !== f);
          }
          for (let k = 0; k < 4; k++) this.part(f.x, f.y, f.def.ht * 0.6, 30, '+', col);
        }
        this.rings.push({ x: h.x, y: h.y, r: R, t: 0.5, life: 0.5, c: col });
        this.flashes.push({ x: h.x, y: h.y, r: R * 1.4, i: 1.1, c: [0.5, 1, 1.3] });
        sfx.zap(2);
        break;
      }
      case 'pulse':
        this.buffT = CV.pulse.t;
        this.dashCD = 0;
        this.rings.push({ x: h.x, y: h.y, r: 26, t: 0.4, life: 0.4, c: col });
        this.flashes.push({ x: h.x, y: h.y, r: 60, i: 1, c: [0.6, 1.3, 0.7] });
        sfx.combo();
        break;
      case 'hook': {
        let a = h.a;
        if (c.slot === 1) {
          // weg von den Gegnern in der Nähe
          let sx = 0,
            sy = 0;
          for (const f of this.foes) if (!f.dead && !f.def.loot && Math.hypot(f.x - h.x, f.y - h.y) < 90) {
            sx += f.x - h.x;
            sy += f.y - h.y;
          }
          a = Math.atan2(-sy, -sx);
        } else if (Math.hypot(inp.mx, inp.my) > 0.12) a = Math.atan2(inp.my, inp.mx);
        return this.hookPull(c, a);
      }
      case 'frostbot': {
        const R = CV.frostbot.r(L);
        for (const f of this.foes) {
          if (f.dead || f.def.loot || Math.hypot(f.x - h.x, f.y - h.y) > R + f.def.r) continue;
          this.chillFoe(f, 9);
          if (f.def.ai !== 'boss' && f.frz) {
            f.frz = Math.max(f.frz, CV.frostbot.frz(L));
            f.stun = Math.max(f.stun, f.frz);
          }
        }
        this.rings.push({ x: h.x, y: h.y, r: R, t: 0.5, life: 0.5, c: ICE });
        for (let k = 0; k < 24; k++) {
          const b = (k / 24) * Math.PI * 2;
          this.part(h.x + Math.cos(b) * R * 0.7, h.y + Math.sin(b) * R * 0.6, 3, 30, '*', k % 2 ? ICE : [255, 255, 255]);
        }
        this.flashes.push({ x: h.x, y: h.y, r: R * 1.4, i: 1.2, c: [0.7, 1, 1.4] });
        sfx.zap(1);
        break;
      }
    }
    return true;
  }

  /** Greifhaken: weitester freier Halt in Richtung a, auch hinter Brocken */
  private hookPull(c: Comp, a: number): boolean {
    const h = this.hero;
    let bx = NaN,
      by = NaN;
    for (let s = CV.hook.range(c.lv); s >= 16; s -= 4) {
      const x = h.x + Math.cos(a) * s,
        y = h.y + Math.sin(a) * s;
      if (x < 8 || y < 10 || x > this.room.w - 8 || y > this.room.h - 6) continue;
      if (this.solidsAt(x, y).some((o) => Math.hypot(o.x - x, o.y - y) < o.r + 6)) continue;
      bx = x;
      by = y;
      break;
    }
    if (Number.isNaN(bx)) {
      if (c.slot === 0) this.say('Greifhaken: kein Halt in dieser Richtung', 1);
      return false;
    }
    const d = Math.hypot(bx - h.x, by - h.y);
    this.hook = { x0: h.x, y0: h.y, x1: bx, y1: by, t: 0, max: 0.16 + d / 520, dmg: this.autoDmg(CV.hook.hit(c.lv)) };
    h.inv = Math.max(h.inv, this.hook.max + 0.2);
    h.dash = 0;
    sfx.swish();
    return true;
  }
  /** Hakenzug: du fliegst am Seil zum Halt, am Ende ein Stoss */
  private hookStep(dt: number): void {
    const h = this.hero,
      P = this.hook!;
    P.t += dt;
    const k = Math.min(1, P.t / P.max),
      e = 1 - (1 - k) * (1 - k);
    h.x = P.x0 + (P.x1 - P.x0) * e;
    h.y = P.y0 + (P.y1 - P.y0) * e;
    h.vx = h.vy = h.mvx = h.mvy = 0;
    this.dashCD -= dt;
    this.bolts.push({ pts: [[h.x, h.y, this.hz + 12], [P.x1, P.y1, this.gz(P.x1, P.y1) + 2]], t: 0.04, life: 0.04, c: COMPS.hook.c, w: 1 });
    if (Math.random() < 0.6) this.part(h.x, h.y, this.hz + 6, 20, '.', COMPS.hook.c);
    if (k < 1) return;
    this.hook = null;
    this.wave2(h.x, h.y, 30, P.dmg, 0.4, false);
    this.rings.push({ x: h.x, y: h.y, r: 30, t: 0.3, life: 0.3, c: COMPS.hook.c });
    for (let k2 = 0; k2 < 10; k2++) this.part(h.x, h.y, 1, 50, '.', [200, 190, 170]);
    this.shake = Math.max(this.shake, 0.15);
    sfx.thump();
  }

  /** Trugbild: läuft ab oder wird zerstört, dann explodiert es */
  private updateLure(dt: number): void {
    const L = this.lure;
    if (!L) return;
    L.t -= dt;
    if (Math.random() < dt * 2.5) this.rings.push({ x: L.x, y: L.y, r: 14, t: 0.4, life: 0.4, c: COMPS.decoy.c });
    if (L.t <= 0) this.lureEnd();
  }
  private hitLure(dmg: number): void {
    const L = this.lure;
    if (!L) return;
    L.hp -= dmg;
    for (let k = 0; k < 3; k++) this.part(L.x, L.y, 10, 30, '*', COMPS.decoy.c);
    if (L.hp <= 0) this.lureEnd();
  }
  private lureEnd(): void {
    const L = this.lure;
    if (!L) return;
    this.lure = null;
    this.explode(L.x, L.y, 40, L.dmg, COMPS.decoy.c, {});
    sfx.boom(1);
  }

  /** Felsstacheln als Bild (Bohrer) */
  private rockSpikes(x: number, y: number, R: number, n: number): void {
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + rnd(-0.3, 0.3),
        r = R * Math.sqrt(0.2 + 0.8 * Math.random());
      if (this.spikes.length < 120) this.spikes.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.85, t: 0.55 + Math.random() * 0.2, life: 0.75, rock: true });
    }
    for (let k = 0; k < n + 4; k++) this.part(x, y, 2, R * 1.6, k % 2 ? '.' : '*', ROCK);
  }
  /** Felsen brechen aus dem Boden: Schaden, wirft hoch, lähmt */
  private rockBurst(x: number, y: number, R: number, dmg: number, stun: number): void {
    for (const f of this.foes) {
      if (f.dead || Math.hypot(f.x - x, (f.y - y) / 0.85) > R + f.def.r * 0.5) continue;
      this.hitFoe(f, dmg, 0, 0, { stun, pierce: true });
    }
    this.rockSpikes(x, y, R, Math.round(3 + R / 4));
    this.shake = Math.max(this.shake, 0.1);
    if (Math.random() < 0.5) sfx.thump();
  }
  /** Lichtstrahl von (x0, y0): bis zur Wand, ohne Durchschlag nur bis zum ersten Gegner. Gibt Endpunkt und ersten Treffer. */
  private beamHit(x0: number, y0: number, a: number, len: number, dmg: number, c: RGB, o: { pierce?: boolean; stun?: number; burn?: number; chill?: number; w?: number; life?: number } = {}): { x: number; y: number; foe: Foe | null } {
    const ux = Math.cos(a),
      uy = Math.sin(a),
      T = this.terr;
    let L = len;
    for (let s = 4; s < L; s += 3)
      if (T && T.isWall(T.cell(x0 + ux * s, y0 + uy * s))) {
        L = s;
        break;
      }
    const hits: { f: Foe; t: number }[] = [];
    for (const f of this.foes) {
      if (f.dead) continue;
      const t = (f.x - x0) * ux + (f.y - y0) * uy;
      if (t < 0 || t > L) continue;
      if (Math.abs((f.x - x0) * -uy + (f.y - y0) * ux) < f.def.r + 3) hits.push({ f, t });
    }
    hits.sort((p, q) => p.t - q.t);
    const list = o.pierce ? hits : hits.slice(0, 1);
    if (!o.pierce && list[0]) L = list[0].t;
    for (const { f } of list) this.hitFoe(f, dmg, ux * 40, uy * 40, { stun: o.stun, burn: o.burn, chill: o.chill, from: a, pierce: true });
    const z = this.hz + 13,
      life = o.life ?? 0.18;
    const ex = x0 + ux * L,
      ey = y0 + uy * L;
    this.bolts.push({ pts: [[x0 + ux * 5, y0 + uy * 5, z], [ex, ey, z]], t: life, life, c, w: o.w ?? 2 });
    if (this.flashes.length < 40) this.flashes.push({ x: ex, y: ey, r: 30, i: 0.8, c: [c[0] / 200, c[1] / 200, c[2] / 200] });
    return { x: ex, y: ey, foe: list[0]?.f ?? null };
  }
  /** Prisma: jede Spiegeldrohne lenkt den Strahl auf die nächsten Gegner um */
  private redirect(dmg: number, c: RGB, w = 2): void {
    const h = this.hero;
    for (const [mx, my, m] of this.mirrorPos()) {
      const n = m.aug === 1 ? 2 : 1;
      const near = this.nearFoes(mx, my, 130)
        .sort((p, q) => Math.hypot(p.x - mx, p.y - my) - Math.hypot(q.x - mx, q.y - my))
        .slice(0, n);
      const z = this.hz + 13;
      this.bolts.push({ pts: [[h.x, h.y, z], [mx, my, z]], t: 0.12, life: 0.12, c, w: 1 });
      for (const f of near) {
        this.hitFoe(f, dmg * (m.ext ? PRISM.redirectExt : PRISM.redirect), 0, 0, { from: Math.atan2(f.y - my, f.x - mx), pierce: true });
        this.bolts.push({ pts: [[mx, my, z], [f.x, f.y, this.gz(f.x, f.y) + f.def.ht * 0.6]], t: 0.16, life: 0.16, c, w });
      }
    }
  }
  /** Lage der Spiegeldrohnen */
  mirrorPos(): [number, number, Mirror][] {
    const h = this.hero;
    return this.mirrors.map((m): [number, number, Mirror] => [h.x + Math.cos(m.a) * PRISM.orbit, h.y + Math.sin(m.a) * PRISM.orbit * 0.85, m]);
  }

  /** Schienenkanone: Linie bis zur Mauer, alles darin wird getroffen */
  private rail(a: number, off: number, dmg: number, pierce: boolean, trail: boolean, len = WEAPONS.rail.range, c: RGB = [255, 212, 130]): void {
    const h = this.hero,
      ux = Math.cos(a),
      uy = Math.sin(a),
      px = -uy * off,
      py = ux * off;
    const x0 = h.x + px,
      y0 = h.y + py;
    let L = len;
    for (let s = 6; s < L; s += 3) {
      const T = this.terr;
      if (T && T.isWall(T.cell(x0 + ux * s, y0 + uy * s))) {
        L = s;
        break;
      }
    }
    for (const f of this.foes) {
      if (f.dead) continue;
      const t = (f.x - x0) * ux + (f.y - y0) * uy;
      if (t < 0 || t > L) continue;
      const d = Math.abs((f.x - x0) * -uy + (f.y - y0) * ux);
      if (d < f.def.r + 3) this.hitFoe(f, dmg, ux * 90, uy * 90, { pierce, stun: 0.3, from: a });
    }
    const z = this.hz + 12;
    this.bolts.push({ pts: [[x0 + ux * 6, y0 + uy * 6, z], [x0 + ux * L, y0 + uy * L, z]], t: 0.35, life: 0.35, c, w: 3 });
    this.flashes.push({ x: x0 + ux * L * 0.5, y: y0 + uy * L * 0.5, r: 90, i: 1.2, c: [c[0] / 200, c[1] / 200, c[2] / 200] });
    if (trail)
      for (let s = 14; s < L; s += 13) this.zones.push({ x: x0 + ux * s, y: y0 + uy * s, r: 8, t: 3, max: 3, dps: dmg * 0.2, c: [255, 130, 40], kind: 'fire', tick: 0 });
  }

  /** Schockwelle: Ring um einen Punkt */
  private wave2(x: number, y: number, R: number, dmg: number, stun: number, reflect: boolean, c: RGB = [150, 210, 255]): void {
    for (const f of this.nearFoes(x, y, R + 6)) {
      const d = Math.hypot(f.x - x, f.y - y) || 1;
      this.hitFoe(f, dmg, ((f.x - x) / d) * 240, ((f.y - y) / d) * 240, { stun });
    }
    for (const f of this.foes) if (!f.dead && f.def.loot && Math.hypot(f.x - x, f.y - y) < R) this.hitFoe(f, dmg, 0, 0);
    if (reflect)
      for (const p of this.projs)
        if (p.foe && Math.hypot(p.x - x, p.y - y) < R) {
          p.foe = false;
          p.vx = -p.vx * 1.4;
          p.vy = -p.vy * 1.4;
          p.dmg *= 2.5;
          p.kind = 'bolt';
          p.c = [120, 230, 255];
          p.t = 1;
          p.hit = [];
        }
    this.rings.push({ x, y, r: R, t: 0.4, life: 0.4, c });
    this.shake = Math.max(this.shake, 0.2);
    sfx.boom(1);
  }

  /** EMP: lähmt, löscht Geschosse */
  private pulse(x: number, y: number, R: number, dmg: number, stun: number, amp: boolean): void {
    for (const f of this.foes) {
      if (f.dead || Math.hypot(f.x - x, f.y - y) > R) continue;
      this.hitFoe(f, dmg, 0, 0, { stun });
      if (amp) f.amp = 4;
    }
    this.projs = this.projs.filter((p) => !(p.foe && Math.hypot(p.x - x, p.y - y) < R));
    this.tele = this.tele.filter((w) => !(w.kind === 'rocket' && Math.hypot(w.x - x, w.y - y) < R * 0.6));
    this.rings.push({ x, y, r: R, t: 0.5, life: 0.5, c: FELD });
    this.flashes.push({ x, y, r: R * 1.6, i: 1.2, c: [0.9, 0.6, 1.4] });
    sfx.zap(2);
  }

  /** Tesla: springt von Gegner zu Gegner */
  private chain(first: Foe, n: number, dmg: number, stun: number): void {
    const h = this.hero;
    let from: [number, number, number] = [h.x + Math.cos(h.a) * 6, h.y + Math.sin(h.a) * 6, this.hz + 14];
    const hit: Foe[] = [];
    let cur: Foe | null = first,
      k = 1;
    for (let j = 0; j <= n && cur; j++) {
      const to: [number, number, number] = [cur.x, cur.y, this.gz(cur.x, cur.y) + cur.def.ht + (cur.def.float ?? 0)];
      this.bolts.push(this.makeBolt(from, to, [185, 140, 255], 0.3));
      this.flashes.push({ x: cur.x, y: cur.y, r: 50, i: 1, c: [0.9, 0.6, 1.4] });
      this.hitFoe(cur, dmg * k, 0, 0, { stun });
      hit.push(cur);
      k *= 0.85;
      from = to;
      const near = this.nearFoes(cur.x, cur.y, 50, hit);
      near.sort((p, q) => Math.hypot(p.x - cur!.x, p.y - cur!.y) - Math.hypot(q.x - cur!.x, q.y - cur!.y));
      cur = near[0] ?? null;
    }
  }

  private makeBolt(a: [number, number, number], b: [number, number, number], c: RGB, life: number): Bolt {
    const n = 8,
      pts: [number, number, number][] = [];
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      len = Math.hypot(dx, dy) || 1;
    const px = -dy / len,
      py = dx / len;
    for (let k = 0; k <= n; k++) {
      const t = k / n,
        j = k === 0 || k === n ? 0 : (Math.random() - 0.5) * 8 * Math.sin(Math.PI * t);
      pts.push([a[0] + dx * t + px * j, a[1] + dy * t + py * j, a[2] + (b[2] - a[2]) * t + (Math.random() - 0.5) * 3]);
    }
    return { pts, t: life, life, c };
  }

  /** Gerade Linie als Punkte im Abstand einer Zelle (für die Pfeile des Wegweisers und die Minimap) */
  private line(x0: number, y0: number, x1: number, y1: number, max: number): [number, number][] {
    const L = Math.hypot(x1 - x0, y1 - y0),
      n = Math.min(max, Math.floor(L / C)),
      out: [number, number][] = [];
    for (let k = 1; k <= n; k++) out.push([x0 + ((x1 - x0) * k * C) / L, y0 + ((y1 - y0) * k * C) / L]);
    return out;
  }
  /** Gegner-Wegweiser: nach HUNT.delay Sekunden ohne Gegner auf dem Bild zeigt eine Linie zum nächsten */
  private hunt(dt: number): void {
    if (this.gateOpen || this.time - this.foeSeen < HUNT.delay) {
      this.huntPath = [];
      this.huntFoe = null;
      return;
    }
    this.huntT -= dt;
    const h = this.hero;
    if (this.huntT <= 0 || !this.huntFoe || this.huntFoe.dead) {
      this.huntT = 0.5;
      let best: Foe | null = null,
        bd = Infinity;
      for (const f of this.live()) {
        const d = Math.hypot(f.x - h.x, f.y - h.y);
        if (d < bd) {
          bd = d;
          best = f;
        }
      }
      this.huntFoe = best;
    }
    const f = this.huntFoe;
    this.huntPath = f ? this.line(h.x, h.y, f.x, f.y, HUNT.steps) : [];
  }

  /** Lebende Gegner, die zum Räumen zählen */
  private live(): Foe[] {
    return this.foes.filter((f) => !f.dead && !f.def.loot);
  }
  /** Was von der Quote übrig ist: noch nicht geschickt, im Sprung, am Leben */
  quotaLeft(): number {
    let n = this.swarm.guard ? 0 : this.swarm.toSend;
    for (const w of this.warps) if (w.q) n += w.kinds.length;
    for (const f of this.foes) if (f.q && !f.dead) n++;
    return n;
  }
  private checkClear(): void {
    if (this.gateOpen) return;
    // Sektor eines Wächters: nur er zählt. Sonst: die Quote des Schwarms.
    const open = this.swarm.guard ? !this.foes.some((f) => !f.dead && f.def.ai === 'boss') : this.quotaLeft() <= 0;
    if (open) {
      this.collapse();
      this.gateOpen = true;
      this.judge();
      this.eventClear();
      const core = this.room.boss && this.foes.some((f) => f.kind === 'core');
      const goal = this.atGoal() ? this.goal : undefined;
      this.say(goal ? `Wächter zerstört. Wurmloch offen: ${goal.name}` : core ? 'Leitkern zerstört! Ab hier geht es endlos weiter.' : this.room.boss || this.room.mini ? 'Wächter zerstört. Wurmloch offen.' : 'Schwarm zerschlagen. Wurmloch offen.', goal || core ? 4 : 2.4);
      if (this.room.boss) {
        save.bossBest = Math.max(save.bossBest, this.roomIndex + 1);
        bossBeaten();
        if (bossSp(this.roomIndex)) this.delayed.push({ t: 2.2, fn: () => this.say('+1 Skillpunkt für Begleiter und Pilot', 2.4) });
        this.hero.hp = Math.min(this.hero.max, this.hero.hp + this.hero.max * 0.4 * this.repK());
        save.stats.heat = Math.max(save.stats.heat, this.heatP);
      }
      // treibende Beute fliegt zum Schiff
      for (const p of this.pickups) if (VALUABLE.includes(p.kind)) p.vac = true;
      this.delayed.push({ t: 0.6, fn: () => this.grantMod(!!this.room.boss || !!this.room.mini, this.room.boss ? 'Wächter der Etappe besiegt' : this.room.duel ? 'Rivale besiegt' : this.room.mini ? 'Wächter besiegt' : 'Sektor frei') });
      this.delayed.push({ t: 1.4, fn: () => this.evolve() });
      this.mxpPend += MASTERY.room;
      this.mastFlush(2.4);
      store();
      sfx.gate();
    }
  }

  // ---------- Schwarm ----------
  /** Schwarm gebrochen: was noch lebt (Geleit, Brut, Rudel), erstarrt und vergeht der Reihe nach, ohne Beute */
  private collapse(): void {
    this.warps = [];
    const h = this.hero,
      rest = this.live().sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y));
    rest.forEach((f, k) => {
      f.stun = 9;
      this.delayed.push({
        t: 0.25 + k * 0.07,
        fn: () => {
          if (f.dead) return;
          f.dead = true;
          for (let j = 0; j < 12; j++) this.part(f.x, f.y, rnd(2, f.def.ht), 55, '*.'[j % 2]!, j % 3 ? [255, 170, 70] : [200, 200, 210]);
          this.flashes.push({ x: f.x, y: f.y, r: 40, i: 1, c: [1.2, 0.6, 0.25] });
          this.blast(f.x, f.y, f.def.r * 1.8);
          sfx.boom(1);
        },
      });
    });
  }
  /** Punkt für einen Sprung: vom Schiff aus in Richtung a (zum Feldrand hin), im Feld und nicht im Treibgut. Liegt der Rand zu nah, auf der Gegenseite. */
  private warpSpot(a: number): [number, number] {
    const h = this.hero,
      r = this.room;
    let x = h.x,
      y = h.y;
    for (let t = 0; t < 8; t++) {
      const d = rnd(SWARM.dist[0], SWARM.dist[1]);
      x = Math.max(20, Math.min(r.w - 20, h.x + Math.cos(a) * d));
      y = Math.max(28, Math.min(r.h - 20, h.y + Math.sin(a) * d));
      if (Math.hypot(x - h.x, y - h.y) >= SWARM.dist[0] * 0.8 && !this.inSolid(x, y)) break;
      a += t ? 0.8 : Math.PI;
    }
    return [x, y];
  }
  /** Ein Sprung kündigt sich an: Ring, Lichtblitz und Funken dort, wo gleich etwas auftaucht */
  private announce(x: number, y: number, r: number): void {
    this.rings.push({ x, y, r: r + 10, t: SWARM.warn, life: SWARM.warn, c: WARP_C });
    this.flashes.push({ x, y, r: 70, i: 1.1, c: [0.5, 0.8, 1.4] });
    for (let k = 0; k < 10; k++) this.parts.push({ x: x + rnd(-r, r), y: y + rnd(-r, r) * 0.7, z: this.hz + rnd(2, 18), vx: 0, vy: 0, vz: rnd(8, 26), t: SWARM.warn, ch: k % 2 ? '+' : '.', c: WARP_C, fl: true });
  }
  /** Eine Welle ankündigen: n Sonden aus dem Vorrat P, jede Welle aus der Richtung eines anderen Feldrands (gate: durch das Wurmloch) */
  private sendWave(n: number, P: FoeKind[], q: boolean, gate = false): void {
    const S = this.swarm,
      [x, y] = gate ? [this.room.gateX, 34] : this.warpSpot(S.rot + [0, 2, 1, 3][S.side++ % 4]! * (Math.PI / 2) + rnd(-0.5, 0.5));
    this.announce(x, y, SWARM.spread);
    // Kleinzeug und Sonden aus dem Vorrat der Tiefe gemischt. Fernkämpfer nur bis zu ihrem Anteil an der Grenze: ein Feld voller Sonden, die Abstand halten, ist kein Schwarm.
    const isFar = (k: FoeKind) => FOES[k].want >= SWARM.far.want || FOES[k].ai === 'static';
    let far = 0;
    for (const f of this.foes) if (!f.dead && !f.def.loot && isFar(f.kind)) far++;
    // dauert der Sektor schon lange, dünnt der Schwarm aus: nur noch Kleinzeug
    const small = gate ? 0 : S.age > SWARM.tire ? n : Math.round(n * SWARM.mix);
    const kinds = Array.from({ length: n }, (_, j) => {
      const L = j < small ? SWARM.fodder : P;
      let k = L[Math.floor(Math.random() * L.length)]!;
      if (isFar(k) && ++far > S.cap * SWARM.far.share) k = SWARM.fodder[Math.floor(Math.random() * SWARM.fodder.length)]!;
      return k;
    });
    this.warps.push({ x, y, t: SWARM.warn, kinds, q });
  }
  /** Der Sprung endet: die Welle taucht auf, oder die verlorene Sonde ist wieder beim Schiff */
  private warpIn(w: Warp): void {
    const h = this.hero,
      r = this.room;
    this.flashes.push({ x: w.x, y: w.y, r: 80, i: 1.3, c: [0.5, 0.8, 1.4] });
    this.rings.push({ x: w.x, y: w.y, r: SWARM.spread + 6, t: 0.25, life: 0.25, c: WARP_C });
    if (w.foe) {
      const f = w.foe;
      if (f.dead) return;
      this.rings.push({ x: f.x, y: f.y, r: 12, t: 0.3, life: 0.3, c: WARP_C });
      Object.assign(f, { x: w.x, y: w.y, vx: 0, vy: 0, far: 0 });
      f.cd = Math.max(f.cd, SWARM.rest[0]);
      return;
    }
    let el = this.elites();
    w.kinds.forEach((kind, k) => {
      const a = (k / w.kinds.length) * 6.28 + rnd(0, 0.6),
        d = k ? rnd(7, SWARM.spread) : 0;
      let x = Math.max(12, Math.min(r.w - 12, w.x + Math.cos(a) * d)),
        y = Math.max(20, Math.min(r.h - 12, w.y + Math.sin(a) * d));
      if (this.inSolid(x, y)) [x, y] = [w.x, w.y];
      const f = this.spawn(kind, x, y);
      f.q = w.q;
      f.st = f.def.ai === 'bomber' ? 'approach' : 'lurk';
      f.a = Math.atan2(h.y - y, h.x - x);
      // fair: nach dem Sprung feuert keine Sonde sofort
      f.cd = rnd(SWARM.rest[0], SWARM.rest[1]);
      if (el < SWARM.elite.live && Math.random() < this.swarm.eliteP) {
        this.makeElite(f);
        el++;
      }
      for (let j = 0; j < 4; j++) this.part(x, y, this.hz + rnd(2, f.def.ht), 40, '.', WARP_C);
    });
  }
  /** Wellen des Schwarms: bis zur Grenze der Lebenden nachschicken, bis die Quote geschickt ist. Beim Wächter kommt Geleit, solange er lebt. */
  private updateSwarm(dt: number): void {
    const S = this.swarm,
      h = this.hero;
    let coming = 0;
    for (const w of this.warps) {
      w.t -= dt;
      if (w.t <= 0) this.warpIn(w);
      else coming += w.kinds.length;
    }
    if (this.warps.length) this.warps = this.warps.filter((w) => w.t > 0);
    if (this.gateOpen || this.phase !== 'play') return;
    S.age += dt;
    // Sonden, die das Schiff verloren haben, springen hinterher
    S.leashT -= dt;
    if (S.leashT <= 0) {
      S.leashT = 1;
      for (const f of this.foes) {
        if (f.dead || f.def.loot || f.def.ai === 'boss' || f.kind === 'pylon') continue;
        if (Math.hypot(f.x - h.x, f.y - h.y) < SWARM.leash.far) f.far = 0;
        else if ((f.far = (f.far ?? 0) + 1) >= SWARM.leash.lost && !this.warps.some((w) => w.foe === f)) {
          const [x, y] = this.warpSpot(Math.random() * 6.28);
          this.announce(x, y, 6);
          this.warps.push({ x, y, t: SWARM.warn, kinds: [], q: false, foe: f });
        }
      }
    }
    if (S.toSend <= 0) return;
    const alive = this.live().length + coming - (S.guard ? 1 : 0);
    S.t -= dt;
    // fast leer: die nächste Welle wartet nicht
    if (!S.guard && alive < S.cap * SWARM.refill) S.t = Math.min(S.t, 0.25);
    if (S.t > 0 || alive >= S.cap) return;
    S.t = S.gap;
    // Lage „Nachschub“: ein grosser Schub durch das Wurmloch, sobald die Hälfte der Quote geschickt ist
    if (S.rush && S.toSend <= S.quota / 2) {
      const n = Math.min(S.toSend, S.rush, Math.max(2, Math.round(S.cap * SWARM.over) - alive));
      S.rush = 0;
      S.toSend -= n;
      this.sendWave(n, this.room.wave ?? PACK, true, true);
      this.say('Nachschub durch das Wurmloch!', 2);
      sfx.alarm();
      return;
    }
    const n = Math.min(S.toSend, S.cap - alive, Math.max(1, Math.round(S.wave * (1 + SWARM.press * this.pressure()) + rnd(-1, 1))));
    S.toSend -= n;
    this.sendWave(n, S.guard ? PACK : this.room.anomaly === 'swarm' ? SWARM.weak : pool(this.roomIndex), !S.guard);
  }

  // ---------- Gegner ----------
  private updateFoes(dt: number): void {
    const h = this.hero;
    for (const f of this.foes) {
      if (f.dead) continue;
      f.hitT += dt;
      // Zustände
      if (f.burn > 0) {
        f.burn -= dt;
        f.hp -= f.burnD * dt;
        if (Math.random() < dt * 12) this.parts.push({ x: f.x + rnd(-3, 3), y: f.y, z: f.def.ht, vx: 0, vy: 0, vz: 20, t: 0.4, ch: '^', c: [255, 140, 40], fl: true });
        if (f.hp <= 0) {
          this.kill(f);
          continue;
        }
      }
      f.amp = Math.max(0, f.amp - dt);
      if (f.frz) {
        f.frz = Math.max(0, f.frz - dt);
        if (Math.random() < dt * 6) this.parts.push({ x: f.x + rnd(-4, 4), y: f.y, z: rnd(2, f.def.ht), vx: 0, vy: 0, vz: 6, t: 0.4, ch: '.', c: ICE, fl: true });
      }
      if (f.chill) f.chill = Math.max(0, f.chill - dt * 0.15);
      if (f.barMax && this.has(f, 'barrier') && f.hitT > 2.5) f.bar = Math.min(f.barMax, f.bar + f.barMax * 0.15 * dt);
      if (this.has(f, 'repair')) {
        // unter Beschuss heilt sie sich nicht, und zwei Selbstheilende heilen einander nicht: sonst kommt im Schwarm kein Feuer mehr dagegen an
        if (f.hitT > 2) f.hp = Math.min(f.max, f.hp + f.max * 0.03 * dt);
        // andere: höchstens SWARM.aura beschädigte Sonden zugleich, und keine, die gerade getroffen wird
        let n = SWARM.aura;
        for (const o of this.foes) {
          if (n <= 0) break;
          if (o.dead || o === f || o.def.loot || o.hp >= o.max || o.hitT < 1 || this.has(o, 'repair') || Math.hypot(o.x - f.x, o.y - f.y) > 50) continue;
          o.hp = Math.min(o.max, o.hp + o.max * 0.03 * dt);
          n--;
        }
      }
      if (this.has(f, 'cloak') && !this.visible(f) && Math.random() < dt * 3) this.parts.push({ x: f.x + rnd(-4, 4), y: f.y, z: rnd(4, f.def.ht), vx: 0, vy: 0, vz: 4, t: 0.4, ch: '.', c: [150, 150, 190], fl: true });
      if (f.def.loot) {
        // Asteroiden taumeln langsam um sich selbst
        f.a += (f.id % 2 ? 1 : -1) * (0.3 + (f.id % 5) * 0.09) * dt;
        continue;
      }
      // Trugbild in der Nähe: Gegner (ausser Bossen) greifen es statt dich an
      const lu = this.lure && f.def.ai !== 'boss' && Math.hypot(this.lure.x - f.x, this.lure.y - f.y) < this.lure.r ? this.lure : null;
      f.lure = !!lu;
      const tg = lu ?? h;
      if (f.jam) f.jam = Math.max(0, f.jam - dt);
      const dx = tg.x - f.x,
        dy = tg.y - f.y,
        d = Math.hypot(dx, dy),
        toHero = Math.atan2(dy, dx);
      f.cd = Math.max(0, f.cd - dt * f.spd * (1 + DIRECTOR.cd * this.pressure()) * (f.jam ? 0 : 1));
      f.sk -= dt;
      f.dodge -= dt;
      if (f.def.ai === 'boss') {
        this.bossAI(f, dt, d, toHero);
        continue;
      }
      f.slow = Math.max(0, f.slow - dt);
      if (f.stun > 0) {
        f.stun -= dt;
        if (Math.random() < dt * 8) this.parts.push({ x: f.x + rnd(-4, 4), y: f.y, z: f.def.ht + 4, vx: 0, vy: 0, vz: 10, t: 0.3, ch: '+', c: [140, 200, 255], fl: true });
        if (f.st === 'windup') f.st = 'lurk';
        this.moveFoe(f, 0, 0, 0, dt, d, dx, dy);
        continue;
      }
      const slowK = (f.slow > 0 ? 0.5 : 1) * f.spd;
      let mx = 0,
        my = 0,
        sp = 0;
      const D = f.def;
      const away = (want: number) => {
        const side = f.id % 2 ? 1 : -1;
        mx = (-dx / (d || 1)) * (want - d) * 0.06 + (-dy / (d || 1)) * side * 0.35;
        my = (-dy / (d || 1)) * (want - d) * 0.06 + (dx / (d || 1)) * side * 0.35;
      };
      switch (f.st) {
        case 'idle':
          if (d < D.sense || f.hitT < 1) {
            f.st = D.ai === 'bomber' ? 'approach' : 'lurk';
            f.cd = 0.4 + (f.id % 3) * 0.3;
          }
          if (D.ai === 'static' && d < D.sense) f.a = toHero;
          break;
        case 'lurk':
          f.a = toHero;
          if (D.ai === 'medic') {
            this.medic(f, dt);
            mx = Math.cos(f.a);
            my = Math.sin(f.a);
            sp = D.speed;
            if (d < 50) {
              mx = -dx / (d || 1);
              my = -dy / (d || 1);
            }
            break;
          }
          if (D.ai !== 'static') {
            // Störsender rückt zum Impuls nah heran, sonst Abstand
            away(D.ai === 'jammer' && f.cd <= 0 ? 45 : D.want);
            sp = D.ai === 'flyer' ? D.speed : D.ai === 'melee' ? 20 : D.speed * 0.8;
          }
          // Spinnen-Bot spuckt ein Netz an deine Stelle
          if (!f.lure && f.kind === 'spider' && this.roomIndex >= this.from(DEBUFF.web.from) && f.sk <= 0 && f.sees && d > 40 && d < 120) {
            this.webShot(f);
            break;
          }
          // Ausweichen: wer im Visier steht, springt zur Seite
          if (D.ai !== 'melee' && D.ai !== 'static' && f.dodge <= 0 && this.roomIndex >= SMART.dodgeFrom && h.firing > 0 && d < 170 && angDiff(h.a, toHero + Math.PI) < 0.22) {
            f.dodge = SMART.dodgeCd * (this.has(f, 'fast') ? 0.6 : 1);
            if (Math.random() < SMART.dodge + 0.3 * Math.min(1, this.pressure())) {
              const side = Math.random() < 0.5 ? 1 : -1;
              f.vx += (-dy / (d || 1)) * side * SMART.dodgeV;
              f.vy += (dx / (d || 1)) * side * SMART.dodgeV;
              for (let k = 0; k < 5; k++) this.part(f.x, f.y, 2, 25, '.', [190, 190, 200]);
            }
          }
          if (D.ai !== 'melee' && f.cd <= 0 && d < (D.ai === 'jammer' ? DEBUFF.jam.r * 0.85 : D.sense * 1.4)) {
            if (D.ai === 'caster' && d < 32 && f.tp <= 0) {
              this.blink(f);
              break;
            }
            f.st = 'windup';
            f.t = D.windup * (this.has(f, 'fast') ? 0.7 : 1);
            if (D.ai === 'jammer') {
              f.t = DEBUFF.jam.warn;
              this.tele.push({ kind: 'emp', x: f.x, y: f.y, tx: f.x, ty: f.y, t: f.t, max: f.t, r: DEBUFF.jam.r, dmg: D.dmg * f.mul, c: [90, 230, 255], from: f });
              sfx.charge();
            }
            if (D.ai === 'sniper') this.tele.push({ kind: 'snipe', x: f.x, y: f.y, tx: h.x, ty: h.y, t: f.t, max: f.t, r: 5, dmg: D.dmg * f.mul, c: [255, 60, 60], from: f, track: true });
          }
          if (D.ai === 'caster') f.tp = Math.max(0, f.tp - dt);
          break;
        case 'approach':
          f.a = toHero;
          mx = dx / (d || 1);
          my = dy / (d || 1);
          sp = D.speed;
          if (d < D.trig) {
            f.st = 'windup';
            f.t = D.windup * (this.has(f, 'fast') ? 0.7 : 1);
            f.n++;
            if (this.stomps(f)) {
              f.t = DEBUFF.stomp.warn;
              this.tele.push({ kind: 'stomp', x: f.x, y: f.y, tx: f.x, ty: f.y, t: f.t, max: f.t, r: DEBUFF.stomp.r, dmg: D.dmg * f.mul * DEBUFF.stomp.dmg, c: [255, 200, 80], from: f, stun: DEBUFF.stomp.stun });
            }
          }
          break;
        case 'windup':
          f.t -= dt * slowK;
          if (D.ai !== 'bomber') f.a = toHero;
          if (f.t <= 0) this.release(f, d, toHero);
          break;
        case 'recover':
          f.t -= dt;
          if (D.ai === 'flyer' && !f.done && d < D.r + 6) {
            f.done = true;
            if (f.lure) this.hitLure(D.dmg * f.mul);
            else this.hitHero(D.dmg * f.mul, Math.cos(f.a) * 120, Math.sin(f.a) * 120, { src: f });
          }
          if (f.t <= 0) {
            f.st = 'lurk';
            f.cd = (D.ai === 'melee' ? 1.3 : D.recover) * (this.has(f, 'fast') ? 0.6 : 1);
          }
          break;
        case 'stagger':
          f.t -= dt;
          if (f.t <= 0) f.st = D.ai === 'melee' || D.ai === 'bomber' ? 'approach' : 'lurk';
          break;
        case 'charge':
          f.st = 'lurk';
          break;
      }
      // Nahkämpfer greifen an, wenn sie nah sind
      if (D.ai === 'melee' && f.st === 'lurk' && f.cd <= 0 && d < 70) f.st = 'approach';
      // Sicht prüfen: Treibgut zwischen euch nimmt die Schusslinie
      f.losT -= dt;
      if (f.losT <= 0) {
        f.losT = 0.3;
        f.sees = this.losFrom(f.x, f.y, tg.x, tg.y);
      }
      const ranged = D.ai === 'ranged' || D.ai === 'caster' || D.ai === 'sniper' || D.ai === 'rocket';
      // Offenes Feld: Nahkämpfer und Schützen ohne Schusslinie fliegen direkt auf dich zu (um Treibgut lenkt moveFoe)
      if (!D.float && sp > 0 && d > C && f.st === 'lurk' && (D.ai === 'melee' || (ranged && !f.sees && d > 30))) {
        mx = dx / d;
        my = dy / d;
        sp = Math.max(sp, D.speed * 0.8);
      }
      // Nahkämpfer mit freier Sicht kommen von der Seite statt in einer Reihe
      if (D.ai === 'melee' && f.st === 'approach' && f.sees && d > 34 && d < 140) {
        const side = f.id % 2 ? 1 : -1,
          k = SMART.flank * Math.min(1, (d - 34) / 60);
        mx += (-dy / d) * side * k;
        my += (dx / d) * side * k;
      }
      this.moveFoe(f, mx, my, sp * slowK, dt, d, dx, dy);
    }
    this.director(dt);
    this.updateSwarm(dt);
  }

  /** Schwerer Android stampft statt zu schlagen (ab Sektor stomp.from, jeder zweite Angriff) */
  private stomps(f: Foe): boolean {
    return f.kind === 'heavy' && this.roomIndex >= this.from(DEBUFF.stomp.from) && f.n % DEBUFF.stomp.every === 0;
  }

  /** Netzklumpen: fliegt im Bogen an deine Stelle und wird dort zum Netz */
  private webShot(f: Foe): void {
    const h = this.hero,
      W = DEBUFF.web;
    f.sk = W.cd + Math.random() * 2;
    const x = h.x + h.mvx * W.warn * 0.6,
      y = h.y + h.mvy * W.warn * 0.6;
    this.tele.push({ kind: 'webshot', x, y, tx: f.x, ty: f.y, t: W.warn, max: W.warn, r: W.r, dmg: 0, c: [255, 205, 215] });
    this.projs.push({ kind: 'erocket', x: f.x, y: f.y, z: this.gz(f.x, f.y) + 6, vx: 0, vy: 0, t: W.warn, t0: W.warn, sx: f.x, sy: f.y, tx: x, ty: y, dmg: 0, c: [255, 205, 215], foe: true, ghost: true });
    sfx.swish();
  }

  /** Giftwolke am Boden */
  private gas(x: number, y: number, mul: number): void {
    if (this.zones.length >= 60) return;
    const G = DEBUFF.gas;
    this.zones.push({ x, y, r: G.r, t: G.life, max: G.life, dps: 3 * mul, c: [150, 230, 70], kind: 'gas', tick: 0 });
  }

  /** Spielleiter: Druck aus dem Lauf, dazu Druck je Sektor über deinem Rekord */
  pressure(): number {
    const rec = Math.min(DIRECTOR.recMax, Math.max(0, this.roomIndex + 1 - this.best0) * DIRECTOR.record);
    return Math.min(DIRECTOR.max, this.press + rec);
  }
  /** Lange keinen Treffer kassiert und genug Druck: ein Rudel kommt */
  private director(dt: number): void {
    if (this.gateOpen || this.room.boss || this.phase !== 'play') return;
    this.calmT += dt;
    const alive = this.live().length;
    if (this.calmT < DIRECTOR.calm || this.packN >= DIRECTOR.packs || this.pressure() < DIRECTOR.packFrom || !alive || alive >= this.swarm.cap) return;
    this.calmT = 0;
    this.packN++;
    const r = this.room,
      h = this.hero,
      P = DIRECTOR.pack;
    const n = Math.round(P[0] + (P[1] - P[0]) * Math.min(1, this.pressure() / DIRECTOR.max)) + Math.floor(this.roomIndex / 15);
    // aus Richtung Wurmloch (bist du schon dort: aus Richtung Start), höchstens PACK_R entfernt
    const atGate = Math.hypot(h.x - r.gateX, h.y - 14) > 90;
    const gx = atGate ? r.gateX : r.start.x,
      gy = atGate ? 14 : r.start.y,
      gd = Math.hypot(gx - h.x, gy - h.y) || 1,
      L = Math.min(PACK_R, gd);
    const x0 = h.x + ((gx - h.x) / gd) * L,
      y0 = h.y + ((gy - h.y) / gd) * L;
    for (let k = 0; k < n; k++) {
      const f = this.spawn(PACK[Math.floor(Math.random() * PACK.length)]!, Math.max(12, Math.min(r.w - 12, x0 + rnd(-14, 14))), Math.max(14, Math.min(r.h - 10, y0 + rnd(-14, 14))));
      f.st = f.def.ai === 'bomber' ? 'approach' : 'lurk';
      f.spd *= 1.1;
    }
    this.say('Ein Rudel kommt!', 2);
    sfx.alarm();
  }
  /** Neu erreichte Erfolge im Lauf melden (abholen im Hangar) */
  private featCheck(): void {
    const neu = featOpen().filter((f) => !this.featSeen.has(f.id) && !featGot(f.id));
    if (!neu.length) return;
    for (const f of neu) this.featSeen.add(f.id);
    const h = this.hero;
    this.delayed.push({
      t: 1.2,
      fn: () => {
        this.texts.push({ x: h.x, y: h.y, z: 50, s: 'ERFOLG', t: 2, c: [255, 194, 58], big: true });
        this.say(`Erfolg: ${neu.map((f) => f.name).join(', ')}. Abholen im Hangar.`, 3);
        sfx.chime();
      },
    });
  }
  /** Nach dem Sektoren: Druck rauf, wenn es zu leicht war, runter, wenn es eng wurde */
  private judge(): void {
    const h = this.hero,
      q = this.lost / h.max,
      before = this.press;
    // Zähler für Erfolge
    if (this.lost <= 0) save.stats.perfect++;
    save.stats.packs += this.packN;
    if (this.room.boss) {
      if (!this.usedShield) save.stats.noShield++;
      if (this.lost <= 0) save.stats.noHit++;
      if (this.foes.some((f) => f.kind === 'core')) save.stats.core++;
    }
    this.featCheck();
    if (q > DIRECTOR.hard || h.hp / h.max < DIRECTOR.low) this.press = Math.max(this.ht('pressure') ? HEAT_K.pressMin : 0, this.press - DIRECTOR.down);
    else if (q < DIRECTOR.easy) this.press = Math.min(DIRECTOR.max, this.press + DIRECTOR.up);
    const lv = (p: number) => Math.floor(p / 0.5 + 1e-6);
    if (lv(this.press) > lv(before)) this.delayed.push({ t: 2.6, fn: () => this.say('Druck steigt: mehr Elite, Rudel, schnellere Angriffe', 2.6) });
    else if (lv(this.press) < lv(before)) this.delayed.push({ t: 2.6, fn: () => this.say('Druck lässt nach', 2) });
  }

  /** Kurs um Treibgut herum: liegt ein Stück knapp voraus, lenkt der Gegner seitlich daran vorbei */
  private steer(f: Foe, mx: number, my: number): [number, number] {
    const look = 30,
      rf = f.def.r;
    let ax = 0,
      ay = 0;
    for (const s of this.solidsAt(f.x + mx * 14, f.y + my * 14)) {
      const vx = s.x - f.x,
        vy = s.y - f.y,
        fwd = vx * mx + vy * my;
      if (fwd < -2 || fwd > look + s.r) continue;
      // seitlicher Abstand der Flugbahn zur Mitte des Stücks
      const lat = mx * vy - my * vx,
        need = s.r + rf + 2;
      if (Math.abs(lat) >= need) continue;
      // liegt es genau voraus, entscheidet die Nummer des Gegners die Seite
      const side = Math.abs(lat) < 0.5 ? (f.id % 2 ? 1 : -1) : lat > 0 ? -1 : 1,
        w = (1 - Math.abs(lat) / need) * (1 - Math.max(0, fwd) / (look + s.r)) * 2.4;
      ax += -my * side * w;
      ay += mx * side * w;
    }
    if (!ax && !ay) return [mx, my];
    const L = Math.hypot(mx + ax, my + ay) || 1;
    return [(mx + ax) / L, (my + ay) / L];
  }

  private moveFoe(f: Foe, mx: number, my: number, sp: number, dt: number, d: number, dx: number, dy: number): void {
    const ml = Math.hypot(mx, my);
    if (ml > 1) {
      mx /= ml;
      my /= ml;
    }
    if (f.def.ai === 'static') sp = 0;
    // Schwebende fliegen über das Treibgut hinweg, alle anderen lenken darum herum
    if (!f.def.float && sp > 0 && ml > 0.3) [mx, my] = this.steer(f, mx, my);
    f.x += (mx * sp + f.vx) * dt;
    f.y += (my * sp + f.vy) * dt;
    const k = Math.exp(-8 * dt);
    f.vx *= k;
    f.vy *= k;
    for (const o of this.foes) {
      if (o === f || o.dead) continue;
      const ox = f.x - o.x,
        oy = f.y - o.y,
        od = Math.hypot(ox, oy),
        mn = f.def.r + o.def.r - 1;
      if (od < mn && od > 0.01) {
        const w = o.def.ai === 'boss' || o.def.loot || o.def.ai === 'static' ? 1 : 0.5;
        f.x += (ox / od) * (mn - od) * w;
        f.y += (oy / od) * (mn - od) * w;
      }
    }
    const mnH = f.def.r + 4;
    if (d < mnH && d > 0.01 && !f.def.float) {
      f.x -= (dx / d) * (mnH - d);
      f.y -= (dy / d) * (mnH - d);
    }
    if (!f.def.float) this.collide(f, f.def.r - 2, false);
    else {
      f.x = Math.max(6, Math.min(this.room.w - 6, f.x));
      f.y = Math.max(8, Math.min(this.room.h - 4, f.y));
    }
  }

  /** Werkstattdrohne: fliegt zum am stärksten beschädigten Verbündeten und repariert ihn */
  private medic(f: Foe, dt: number): void {
    if (f.def.ward) return this.ward(f, f.def.ward, dt);
    let best: Foe | null = null,
      bs = 0.98;
    for (const o of this.foes) {
      if (o.dead || o === f || o.def.loot) continue;
      const q = o.hp / o.max;
      if (q < bs && Math.hypot(o.x - f.x, o.y - f.y) < 140) {
        bs = q;
        best = o;
      }
    }
    if (!best) best = this.foes.find((o) => !o.dead && o !== f && !o.def.loot) ?? null;
    if (!best) return;
    const d = Math.hypot(best.x - f.x, best.y - f.y);
    f.a = d > 22 ? Math.atan2(best.y - f.y, best.x - f.x) : f.a + dt;
    if (f.cd <= 0 && d < 60 && best.hp < best.max) {
      best.hp = Math.min(best.max, best.hp + best.max * 0.15);
      this.bolts.push(this.makeBolt([f.x, f.y, (f.def.float ?? 0) + 4 + this.gz(f.x, f.y)], [best.x, best.y, best.def.ht + this.gz(best.x, best.y)], [90, 255, 140], 0.3));
      this.texts.push({ x: best.x, y: best.y, z: best.def.top, s: '+', t: 0.6, c: [90, 255, 140] });
      f.cd = f.def.recover;
    }
  }

  /** Schirmdrohne: fliegt zum Verbündeten mit der schwächsten Barriere und lädt sie auf (Bosse nur ein Zehntel) */
  private ward(f: Foe, k: number, dt: number): void {
    let best: Foe | null = null,
      bs = 0.99;
    for (const o of this.foes) {
      if (o.dead || o === f || o.def.loot || o.def.ward || Math.hypot(o.x - f.x, o.y - f.y) > 160) continue;
      const q = o.bar / (o.max * k * (o.def.ai === 'boss' ? 0.1 : 1));
      if (q < bs) {
        bs = q;
        best = o;
      }
    }
    if (!best) return;
    const d = Math.hypot(best.x - f.x, best.y - f.y);
    f.a = d > 26 ? Math.atan2(best.y - f.y, best.x - f.x) : f.a + dt;
    if (f.cd > 0 || d > 70) return;
    const cap = best.max * k * (best.def.ai === 'boss' ? 0.1 : 1);
    best.barMax = Math.max(best.barMax, cap);
    best.bar = Math.min(best.barMax, best.bar + cap);
    const C: RGB = [110, 190, 255];
    this.bolts.push(this.makeBolt([f.x, f.y, (f.def.float ?? 0) + 4 + this.gz(f.x, f.y)], [best.x, best.y, best.def.ht + this.gz(best.x, best.y)], C, 0.35));
    this.rings.push({ x: best.x, y: best.y, r: best.def.r + 5, t: 0.35, life: 0.35, c: C });
    f.cd = f.def.recover;
  }

  /** Ende des Ausholens: Schlag, Schuss, Salve, Ansturm oder Explosion */
  private release(f: Foe, d: number, toHero: number): void {
    const D = f.def,
      h = this.hero;
    f.st = 'recover';
    f.t = D.ai === 'melee' ? D.recover : D.ai === 'flyer' ? 0.5 : 0.4;
    const gz = this.gz(f.x, f.y);
    switch (D.ai) {
      case 'melee':
        if (this.stomps(f)) break;
        this.slashes.push({ x: f.x, y: f.y, a: f.a, t: 0.2, life: 0.2, c: [255, 120, 90], r: D.reach * 0.72 });
        if (d < D.reach && angDiff(toHero, f.a) < 1.1) {
          if (f.lure) this.hitLure(D.dmg * f.mul);
          else this.hitHero(D.dmg * f.mul, Math.cos(f.a) * 140, Math.sin(f.a) * 140, { src: f });
        }
        sfx.swish();
        break;
      case 'ranged':
      case 'static':
        this.eshot(f, D.shot ?? 'red', this.aim(f, SHOT_SP[D.shot ?? 'red']), gz + 13);
        if (this.roomIndex > 12 && D.ai === 'static') this.delayed.push({ t: 0.15, fn: () => !f.dead && this.eshot(f, D.shot ?? 'red', f.a, gz + 13) });
        break;
      case 'caster':
        this.eshot(f, 'violet', f.lure ? toHero : this.aim(f, 0, true), gz + 16);
        break;
      case 'sniper':
        // Strahl ist in updateTele
        break;
      case 'rocket': {
        const n = Math.min(6, 3 + Math.floor(this.roomIndex / 10));
        for (let k = 0; k < n; k++) {
          const b = Math.random() * Math.PI * 2,
            rr = k === 0 ? 0 : rnd(10, 34);
          const x = h.x + Math.cos(b) * rr + h.mvx * 0.5,
            y = h.y + Math.sin(b) * rr * 0.8 + h.mvy * 0.5;
          const t = 1 + k * 0.12;
          this.tele.push({ kind: 'rocket', x, y, tx: f.x, ty: f.y, t, max: t, r: 13, dmg: D.dmg * f.mul, c: [255, 70, 40], from: f });
          this.projs.push({ kind: 'erocket', x: f.x, y: f.y, z: gz + 10, vx: 0, vy: 0, t, t0: t, sx: f.x, sy: f.y, tx: x, ty: y, dmg: 0, c: [255, 150, 60], foe: true, ghost: true });
        }
        sfx.rocket();
        break;
      }
      case 'flyer':
        f.done = false;
        f.vx = Math.cos(f.a) * 230;
        f.vy = Math.sin(f.a) * 230;
        break;
      case 'bomber':
        f.dead = true;
        if (d < D.reach) {
          if (f.lure) this.hitLure(D.dmg * f.mul);
          else this.hitHero(D.dmg * f.mul, Math.cos(toHero) * 180, Math.sin(toHero) * 180, { src: f });
        }
        this.rings.push({ x: f.x, y: f.y, r: D.reach, t: 0.3, life: 0.3, c: [255, 150, 60] });
        for (let k = 0; k < 16; k++) this.part(f.x, f.y, 4, 70, '*', [255, 170, 80]);
        this.flashes.push({ x: f.x, y: f.y, r: 80, i: 1.5, c: [1.3, 0.7, 0.3] });
        this.blast(f.x, f.y, D.reach);
        sfx.boom(1);
        this.reward(f);
        this.checkClear();
        break;
    }
  }

  /** Zielen mit Vorhalten: tiefer und mit mehr Druck genauer auf deinen Weg */
  private aim(f: Foe, sp: number, noLead = false): number {
    if (f.lure && this.lure) return Math.atan2(this.lure.y - f.y, this.lure.x - f.x);
    // Köder: ein Teil der Schüsse gilt ihm
    const dec = this.compOf('decoy');
    if (dec && Math.random() < CV.decoy.lure(dec.lv)) return Math.atan2(dec.y - f.y, dec.x - f.x);
    if (noLead) return Math.atan2(this.hero.y - f.y, this.hero.x - f.x);
    const h = this.hero,
      L = Math.min(1, (this.roomIndex >= SMART.leadFrom ? SMART.lead : 0) + DIRECTOR.lead * Math.min(1, this.pressure())),
      t = (Math.hypot(h.x - f.x, h.y - f.y) / sp) * L;
    return Math.atan2(h.y + h.mvy * t - f.y, h.x + h.mvx * t - f.x);
  }

  /** Plasma eines Gegners: rot schnell, grün Säure, blau bremst, violett sucht */
  private eshot(f: Foe, s: Shot, a: number, z: number): void {
    const sp = SHOT_SP[s];
    this.projs.push({ kind: 'e', x: f.x + Math.cos(a) * 6, y: f.y + Math.sin(a) * 6, z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: s === 'violet' ? 3.5 : 1.4, dmg: f.def.dmg * f.mul, c: SHOT_C[s], foe: true, shot: s, home: s === 'violet' ? 1.6 : 0 });
    sfx.eshot(s);
  }

  /** Plasmadrohne springt weg, wenn das Schiff zu nah kommt */
  private blink(f: Foe): void {
    const h = this.hero,
      r = this.room;
    for (let k = 0; k < 10; k++) this.part(f.x, f.y, 12, 30, '.', [200, 110, 255]);
    const a = Math.random() * Math.PI * 2;
    f.x = Math.max(14, Math.min(r.w - 14, h.x + Math.cos(a) * 75));
    f.y = Math.max(16, Math.min(r.h - 10, h.y + Math.sin(a) * 60));
    f.tp = 4;
    f.cd = 0.6;
    for (let k = 0; k < 10; k++) this.part(f.x, f.y, 12, 30, '.', [200, 110, 255]);
    sfx.swish();
  }

  // ---------- Bosse ----------
  private bossAI(f: Foe, dt: number, d: number, toHero: number): void {
    const h = this.hero,
      rage = f.hp < f.max / 2,
      D = f.def;
    const adds = this.live().length - 1;
    if (D.rival) {
      this.rivalAI(f, dt, d, toHero, adds);
      return;
    }
    const fixed = f.kind === 'titan' || f.kind === 'abyss' || f.kind === 'core';
    if (f.kind === 'cruiser') {
      if (this.coreOpen > 0) this.coreOpen -= dt;
      f.lift = (f.lift ?? D.float ?? 30) + ((this.coreOpen > 0 ? 5 : (D.float ?? 30)) - (f.lift ?? D.float ?? 30)) * Math.min(1, dt * 4);
      // kreist um dich; dreht er bei, steht er still
      if (this.coreOpen <= 0) this.orbit(f, dt, d, toHero, BOSS_WANT.cruiser);
      else if (Math.random() < dt * 20) this.part(f.x + rnd(-30, 30), f.y + rnd(-8, 12), 1, 20, '.', [200, 190, 170]);
    }
    if (f.kind === 'quartz') {
      f.a = Math.PI / 2;
      this.quartzShield(f, dt);
    } else if (fixed) {
      // die Schweren stehen im Feld und drehen sich langsam mit
      let dA = toHero - f.a;
      while (dA > Math.PI) dA -= Math.PI * 2;
      while (dA < -Math.PI) dA += Math.PI * 2;
      f.a += Math.max(-1.2 * dt, Math.min(1.2 * dt, dA));
    } else if (f.st !== 'charge') f.a = toHero;
    if (f.kind === 'core') this.corePhase(f);
    if (f.kind === 'abyss' || f.kind === 'core') {
      if (this.coreOpen > 0) this.coreOpen -= dt;
      if (Math.random() < dt * 26) this.part(f.x + rnd(-34, 34), f.y + rnd(-6, 8), 2, 5, '~', [140, 200, 235]);
    }
    // Bewegung: Muttersonde kreist eng um dich (aus der Ferne holt sie schnell auf), Belagerer hält Abstand
    if (f.kind === 'queen' && f.st !== 'charge') {
      const want = BOSS_WANT.queen,
        side = Math.sin(this.time * 0.6) > 0 ? 1 : -1,
        pull = Math.max(-2.5, Math.min(2.5, (want - d) * 0.05));
      const mx = (-Math.cos(toHero) * pull - Math.sin(toHero) * side * 0.6) * D.speed * f.spd,
        my = (-Math.sin(toHero) * pull + Math.cos(toHero) * side * 0.6) * D.speed * f.spd;
      f.x += mx * dt;
      f.y += my * dt;
      this.collide(f, D.r - 4, false);
    }
    // Wächter: wacht auf, wenn du nah kommst oder triffst; dann Abstand halten und seitlich kreisen
    if (D.mini) {
      if (f.st === 'idle') {
        if (d > 130 && f.hitT >= 1) return;
        f.st = 'recover';
        f.cd = 1.2;
        this.say(`Wächter: ${D.name}!`, 1.6);
        sfx.alarm();
      }
      if (f.st !== 'charge' && !(f.st === 'windup' && f.kind === 'ram')) this.orbit(f, dt, d, toHero, D.want);
    }
    if (f.kind === 'siege') this.orbit(f, dt, d, toHero, BOSS_WANT.siege);
    if (f.st === 'charge') {
      f.t -= dt;
      const a = Math.atan2(f.cy - f.y, f.cx - f.x);
      f.x += Math.cos(a) * 230 * dt;
      f.y += Math.sin(a) * 230 * dt;
      this.collide(f, D.r - 4, false);
      if (!f.done && d < D.r + 6) {
        f.done = true;
        this.hitHero(D.dmg * f.mul, Math.cos(a) * 200, Math.sin(a) * 200, { src: f });
      }
      if (f.t <= 0 || Math.hypot(f.cx - f.x, f.cy - f.y) < 8) {
        f.st = 'recover';
        f.cd = 0.8;
      }
      return;
    }
    if (f.kind === 'titan' && Math.random() < dt * 20) this.part(f.x + rnd(-25, 25), f.y + rnd(-5, 5), 2, 6, '~', [255, 110, 70]);
    if (f.st === 'idle' || f.st === 'lurk' || f.st === 'stagger') f.st = 'recover';
    if (f.st === 'windup') {
      f.t -= dt;
      if (f.t <= 0) {
        f.st = 'recover';
        f.cd = (rage ? 1.1 : 1.8) * (f.kind === 'queen' ? 0.9 : D.mini ? 1.3 : 1);
      }
    }
    if (f.cd > 0 || f.st === 'windup') return;
    let pick = Math.random();
    const M = f.mul;
    f.st = 'windup';
    f.t = D.windup;
    const n = rage ? 2 : 1;
    // Leitkern: Angriffe der vier Wächter je nach Phase. Er steht fest im Feld, daher ohne Brut, Selbstzerstörer und Ansturm.
    const K = f.kind === 'core' ? this.coreKind(f) : f.kind;
    if (f.kind === 'core' && K === 'queen') pick = 0.2 + Math.random() * 0.4;
    if (f.kind === 'core' && K === 'siege') pick = 0.2 + Math.random() * 0.8;
    if (D.mini) this.miniAttack(f, pick, rage, adds, d);
    else if (K === 'abyss') this.abyssAttack(f, pick, rage, adds);
    else if (K === 'cruiser') this.cruiserAttack(f, pick, rage, adds);
    else if (K === 'quartz') this.quartzAttack(f, pick, rage);
    else if (K === 'titan') {
      if (pick < 0.15 && adds < 3) {
        this.say('Das Schmelzwerk baut Verstärkung!', 1.5);
        for (const s of [-1, 1]) {
          const k = this.spawn(Math.random() < 0.5 ? 'soldier' : 'drone', Math.max(30, Math.min(this.room.w - 30, h.x + s * 40)), Math.max(20, h.y - 10));
          k.st = 'lurk';
        }
        sfx.alarm();
      } else if (pick < 0.55) {
        for (let k = 0; k < n; k++) this.tele.push({ kind: 'slam', x: h.x + (k ? rnd(-25, 25) : 0), y: h.y + (k ? rnd(-15, 15) : 0), tx: 0, ty: 0, t: 1.3, max: 1.3, r: 24, dmg: 26 * M, c: [255, 90, 50], stun: k === 0 && this.roomIndex >= this.from(DEBUFF.bossStun.from) ? DEBUFF.bossStun.t : 0 });
      } else {
        for (let k = 0; k < n; k++) {
          const off = k ? (Math.random() < 0.5 ? -26 : 26) : 0;
          this.tele.push({ kind: 'beam', x: f.x, y: f.y, tx: h.x + off, ty: h.y, t: 1.0 + k * 0.4, max: 1.0 + k * 0.4, r: 8, dmg: 30 * M, c: [255, 60, 40] });
        }
      }
    } else if (K === 'queen') {
      if (pick < 0.2 && adds < 4) {
        this.say('Die Muttersonde setzt Zangensonden frei!', 1.5);
        for (let k = 0; k < 3; k++) {
          const s = this.spawn('spider', f.x + rnd(-20, 20), f.y + rnd(5, 15));
          s.st = 'approach';
        }
        sfx.alarm();
      } else if (pick < 0.6) {
        for (let k = 0; k < (rage ? 5 : 3); k++) {
          const x = h.x + (k ? rnd(-30, 30) : h.mvx * 0.4),
            y = h.y + (k ? rnd(-22, 22) : h.mvy * 0.4);
          this.tele.push({ kind: 'spit', x, y, tx: f.x, ty: f.y, t: 0.9 + k * 0.1, max: 0.9 + k * 0.1, r: 14, dmg: 10 * M, c: [120, 255, 80] });
          this.projs.push({ kind: 'erocket', x: f.x, y: f.y, z: 20, vx: 0, vy: 0, t: 0.9 + k * 0.1, t0: 0.9 + k * 0.1, sx: f.x, sy: f.y, tx: x, ty: y, dmg: 0, c: [120, 255, 80], foe: true, ghost: true });
        }
        sfx.thump();
      } else {
        const a = Math.atan2(h.y - f.y, h.x - f.x),
          L = Math.min(150, d + 30);
        f.cx = Math.max(20, Math.min(this.room.w - 20, f.x + Math.cos(a) * L));
        f.cy = Math.max(20, Math.min(this.room.h - 20, f.y + Math.sin(a) * L));
        this.tele.push({ kind: 'charge', x: f.x, y: f.y, tx: f.cx, ty: f.cy, t: 0.8, max: 0.8, r: 12, dmg: 0, c: [255, 90, 60], from: f });
      }
    } else {
      if (pick < 0.2 && adds < 3) {
        this.say('Der Belagerer setzt Suchminen aus!', 1.5);
        for (const s of [-1, 1]) {
          const k = this.spawn('sapper', f.x + s * 22, f.y + 14);
          k.st = 'approach';
        }
      } else if (pick < 0.65) {
        const cnt = rage ? 10 : 6;
        for (let k = 0; k < cnt; k++) {
          const b = Math.random() * Math.PI * 2,
            rr = k === 0 ? 0 : rnd(12, 44);
          const x = h.x + Math.cos(b) * rr,
            y = h.y + Math.sin(b) * rr * 0.8;
          const t = 1 + k * 0.1;
          this.tele.push({ kind: 'rocket', x, y, tx: f.x, ty: f.y, t, max: t, r: 14, dmg: 14 * M, c: [255, 70, 40] });
          this.projs.push({ kind: 'erocket', x: f.x, y: f.y, z: 30, vx: 0, vy: 0, t, t0: t, sx: f.x, sy: f.y, tx: x, ty: y, dmg: 0, c: [255, 150, 60], foe: true, ghost: true });
        }
        sfx.rocket();
      } else {
        for (let k = 0; k < n; k++) this.tele.push({ kind: 'beam', x: f.x, y: f.y, tx: h.x + (k ? rnd(-25, 25) : 0), ty: h.y, t: 1.1 + k * 0.35, max: 1.1 + k * 0.35, r: 9, dmg: 26 * M, c: [255, 60, 40] });
      }
    }
  }

  // ---------- Rivale im Duell ----------
  /** Rivale: Schiff nach Sektor und Sammlung (zuerst die, die du nicht hast), Leben nach seinem Schiff, volles Loadout */
  private initRival(f: Foe): void {
    const i = this.roomIndex,
      m = rivalPick(i, this.mechId, save.mechs),
      Mx = MECHS[m];
    f.max = f.hp = f.max * (RIVAL.hpBase + (1 - RIVAL.hpBase) * (Mx.hp / 120));
    f.rv = { mech: m, wpn: rivalLoadout(m, i), k: 0, intro: 1.8, shield: 0, shCd: 4, dash: 0, dashCd: 2, da: 0, ult: 0, ulted: false, side: Math.random() < 0.5 ? 1 : -1, sideT: 2 };
  }
  /** Schiff des Rivalen im Sektor (für Anzeige und Balken) */
  rival(): Foe | null {
    return this.foes.find((f) => f.rv && !f.dead) ?? null;
  }
  /** fliegt gerade ein Schuss von dir auf ihn zu? */
  private shotAt(f: Foe): boolean {
    const R2 = RIVAL.dodgeR * RIVAL.dodgeR;
    for (const p of this.projs) {
      if (p.foe) continue;
      const dx = f.x - p.x,
        dy = f.y - p.y;
      if (dx * dx + dy * dy < R2 && p.vx * dx + p.vy * dy > 0) return true;
    }
    return false;
  }
  /** Rivale: hält Abstand nach seiner Waffe, kreist, weicht Schüssen aus, zieht den Schild, verwandelt sich bei halbem Leben */
  private rivalAI(f: Foe, dt: number, d: number, toHero: number, adds: number): void {
    const R = f.rv!,
      Mx = MECHS[R.mech];
    f.a = R.dash > 0 ? R.da : toHero;
    if (R.intro > 0) {
      R.intro = f.hitT < 0.1 ? 0 : R.intro - dt;
      if (R.intro <= 0) {
        f.st = 'recover';
        f.cd = 0.8;
        this.say(`Duell gegen ${Mx.name}: ${R.wpn.map((w) => WEAPONS[w].name).join(', ')}`, 3);
        sfx.alarm();
      }
      return;
    }
    R.shield = Math.max(0, R.shield - dt);
    R.shCd -= dt;
    R.dashCd -= dt;
    R.ult = Math.max(0, R.ult - dt);
    f.slow = Math.max(0, f.slow - dt);
    // Verwandlung bei halbem Leben
    if (!R.ulted && f.hp < f.max * RIVAL.ultAt) {
      R.ulted = true;
      R.ult = RIVAL.ultT;
      this.say(`${Mx.name} verwandelt sich!`, 1.8);
      this.rings.push({ x: f.x, y: f.y, r: 40, t: 0.4, life: 0.4, c: [255, 60, 80] });
      this.flashes.push({ x: f.x, y: f.y, r: 90, i: 1.6, c: [1.4, 0.3, 0.4] });
      for (let k = 0; k < 20; k++) this.part(f.x, f.y, 14, 70, '*', [255, 70, 90]);
      sfx.ult();
    }
    // Schild, wenn er unter Beschuss steht
    if (R.shCd <= 0 && R.shield <= 0 && f.hitT < 0.2 && f.hp < f.max * RIVAL.shieldAt) {
      R.shield = Mx.shield || 2.5;
      R.shCd = RIVAL.shieldCd;
      this.texts.push({ x: f.x, y: f.y, z: f.def.top, s: 'SCHILD', t: 0.8, c: [255, 120, 140], big: true });
      sfx.shield();
    }
    // Ausweichen: vor einem Schuss, sonst ab und zu
    if (R.dash <= 0 && R.dashCd <= 0 && f.st !== 'charge' && (this.shotAt(f) || Math.random() < dt * 0.2)) {
      R.da = toHero + (Math.random() < 0.5 ? 1 : -1) * (Math.PI / 2) + rnd(-0.35, 0.35);
      R.dash = RIVAL.dashT;
      R.dashCd = Mx.dashCD * RIVAL.dashCd;
      sfx.dash();
    }
    // Ansturm (Klingen, Anker, Bohrer)
    if (f.st === 'charge') {
      f.t -= dt;
      const a = Math.atan2(f.cy - f.y, f.cx - f.x);
      f.x += Math.cos(a) * 230 * dt;
      f.y += Math.sin(a) * 230 * dt;
      this.collide(f, f.def.r - 2, false);
      if (!f.done && d < f.def.r + 8) {
        f.done = true;
        this.hitHero(20 * f.mul * (R.ult > 0 ? RIVAL.ultDmg : 1), Math.cos(a) * 200, Math.sin(a) * 200, { src: f });
      }
      if (f.t <= 0 || Math.hypot(f.cx - f.x, f.cy - f.y) < 8) {
        f.st = 'recover';
        f.cd = 0.6;
      }
      return;
    }
    if ((f.frz ?? 0) <= 0) {
      let vx: number, vy: number;
      if (R.dash > 0) {
        R.dash -= dt;
        vx = Math.cos(R.da) * RIVAL.dashV;
        vy = Math.sin(R.da) * RIVAL.dashV;
        if (Math.random() < 0.7) this.parts.push({ x: f.x, y: f.y, z: this.gz(f.x, f.y) + 2 + Math.random() * 10, vx: 0, vy: 0, vz: 0, t: 0.25, ch: ':', c: [255, 80, 100], fl: true });
      } else {
        R.sideT -= dt;
        if (R.sideT <= 0) {
          R.side = -R.side;
          R.sideT = rnd(1.6, 3.2);
        }
        const w = R.wpn[R.k]!,
          at = RIVAL_ATK[w] ?? 'bolt',
          want = at === 'charge' || at === 'stomp' ? 34 : Math.max(50, Math.min(115, WEAPONS[w].range * 0.6));
        const c = Math.cos(toHero),
          s = Math.sin(toHero),
          k = Math.max(-1, Math.min(1, (d - want) / 40)),
          sp = Mx.speed * RIVAL.spd * f.spd * (R.ult > 0 ? RIVAL.ultSpd : 1) * (f.slow > 0 ? 0.6 : 1);
        vx = (c * k - s * R.side * 0.6) * sp;
        vy = (s * k + c * R.side * 0.6) * sp;
      }
      f.x += vx * dt;
      f.y += vy * dt;
      this.collide(f, f.def.r - 2, false);
    }
    if (R.shield > 0 && Math.random() < dt * 8) this.rings.push({ x: f.x, y: f.y, r: 14, t: 0.25, life: 0.25, c: [255, 120, 150] });
    if (R.ult > 0 && Math.random() < dt * 14) this.parts.push({ x: f.x + rnd(-4, 4), y: f.y, z: this.gz(f.x, f.y) + rnd(4, 20), vx: 0, vy: 0, vz: 12, t: 0.4, ch: '.', c: [255, 70, 90], fl: true });
    if (f.st === 'windup') {
      f.t -= dt;
      if (f.t <= 0) {
        f.st = 'recover';
        f.cd = rnd(RIVAL.cd[0], RIVAL.cd[1]) * (R.ult > 0 ? RIVAL.ultCd : 1);
      }
    }
    if (f.cd > 0 || f.st === 'windup' || R.dash > 0 || (f.frz ?? 0) > 0) return;
    const w = R.wpn[R.k]!;
    R.k = Math.floor(Math.random() * R.wpn.length);
    f.st = 'windup';
    f.t = f.def.windup;
    this.texts.push({ x: f.x, y: f.y, z: f.def.top + 6, s: WEAPONS[w].name, t: 0.9, c: [255, 150, 160] });
    this.rivalAttack(f, w, d, adds);
  }
  /** Schuss des Rivalen: Plasma in seiner Farbe */
  private rshot(f: Foe, a: number, k: number, s: Shot = 'red', delay = 0): void {
    const go = () => {
      if (f.dead) return;
      const sp = SHOT_SP[s],
        R = f.rv!;
      this.projs.push({ kind: 'e', x: f.x + Math.cos(a) * 6, y: f.y + Math.sin(a) * 6, z: this.gz(f.x, f.y) + 12, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: s === 'violet' ? 3.5 : 1.4, dmg: f.def.dmg * f.mul * k * (R.ult > 0 ? RIVAL.ultDmg : 1), c: SHOT_C[s], foe: true, shot: s, home: s === 'violet' ? 1.6 : 0 });
      sfx.eshot(s);
    };
    if (delay > 0) this.delayed.push({ t: delay, fn: go });
    else go();
  }
  /** Angriff des Rivalen je nach Waffe (siehe RIVAL_ATK) */
  private rivalAttack(f: Foe, w: WeaponId, d: number, adds: number): void {
    const h = this.hero,
      R = f.rv!,
      M = f.mul * (R.ult > 0 ? RIVAL.ultDmg : 1),
      more = R.ult > 0 ? 1 : 0;
    let at = RIVAL_ATK[w] ?? 'bolt';
    if (at === 'stomp' && d > 60) at = 'charge';
    if (at === 'emp' && d > 75) at = 'zap';
    if (at === 'summon' && adds >= 3) at = 'burst';
    if (at === 'guard' && R.shield > 0) at = 'burst';
    const shot: Shot = w === 'frost' || w === 'cold' || w === 'shard' ? 'blue' : w === 'venom' || w === 'acid' ? 'green' : 'red';
    const aimA = () => this.aim(f, SHOT_SP[shot]);
    switch (at) {
      case 'bolt':
        for (let k = 0; k < 3 + more; k++) this.delayed.push({ t: k * 0.15, fn: () => this.rshot(f, aimA(), 1, shot) });
        break;
      case 'burst':
        for (let k = 0; k < 5 + more * 2; k++) this.delayed.push({ t: k * 0.09, fn: () => this.rshot(f, aimA() + rnd(-0.08, 0.08), 0.7, shot) });
        break;
      case 'spread': {
        const a = aimA(),
          n = 5 + more * 2;
        for (let k = 0; k < n; k++) this.rshot(f, a + (k / (n - 1) - 0.5) * 0.8, 0.8, shot);
        break;
      }
      case 'snipe':
        this.tele.push({ kind: 'snipe', x: f.x, y: f.y, tx: h.x, ty: h.y, t: 0.9, max: 0.9, r: 5, dmg: 24 * M, c: [255, 60, 80], from: f, track: true });
        f.t = 0.9;
        break;
      case 'lob':
        for (let k = 0; k < 2 + more; k++) {
          const x = h.x + (k ? rnd(-26, 26) : h.mvx * 0.4),
            y = h.y + (k ? rnd(-20, 20) : h.mvy * 0.4),
            t = 1 + k * 0.15;
          this.tele.push({ kind: 'rocket', x, y, tx: f.x, ty: f.y, t, max: t, r: 15, dmg: 15 * M, c: [255, 70, 80] });
          this.projs.push({ kind: 'erocket', x: f.x, y: f.y, z: 20, vx: 0, vy: 0, t, t0: t, sx: f.x, sy: f.y, tx: x, ty: y, dmg: 0, c: [255, 120, 120], foe: true, ghost: true });
        }
        sfx.thump();
        break;
      case 'strike':
        for (let k = 0; k < 3 + more; k++) this.tele.push({ kind: 'strike', x: h.x + (k ? rnd(-30, 30) : 0), y: h.y + (k ? rnd(-24, 24) : 0), tx: 0, ty: 0, t: 1.1 + k * 0.2, max: 1.1 + k * 0.2, r: 16, dmg: 16 * M, c: [255, 90, 90] });
        sfx.charge();
        break;
      case 'carpet': {
        const a = Math.atan2(h.y - f.y, h.x - f.x);
        for (let k = 0; k < 6 + more * 2; k++) {
          const L = 24 + k * 18,
            x = Math.max(12, Math.min(this.room.w - 12, f.x + Math.cos(a) * L)),
            y = Math.max(14, Math.min(this.room.h - 10, f.y + Math.sin(a) * L)),
            t = 0.9 + k * 0.1;
          this.tele.push({ kind: 'rocket', x, y, tx: f.x, ty: f.y, t, max: t, r: 14, dmg: 13 * M, c: [255, 70, 80] });
          this.projs.push({ kind: 'erocket', x: f.x, y: f.y, z: 30, vx: 0, vy: 0, t, t0: t, sx: f.x, sy: f.y, tx: x, ty: y, dmg: 0, c: [255, 120, 120], foe: true, ghost: true });
        }
        sfx.rocket();
        break;
      }
      case 'beam':
        for (let k = 0; k < 1 + more; k++) this.tele.push({ kind: 'beam', x: f.x, y: f.y, tx: h.x + (k ? rnd(-24, 24) : 0), ty: h.y, t: 0.9 + k * 0.35, max: 0.9 + k * 0.35, r: 8, dmg: 22 * M, c: [255, 60, 90] });
        break;
      case 'charge': {
        const a = Math.atan2(h.y - f.y, h.x - f.x),
          L = Math.min(150, d + 30);
        f.cx = Math.max(16, Math.min(this.room.w - 16, f.x + Math.cos(a) * L));
        f.cy = Math.max(16, Math.min(this.room.h - 12, f.y + Math.sin(a) * L));
        this.tele.push({ kind: 'charge', x: f.x, y: f.y, tx: f.cx, ty: f.cy, t: 0.7, max: 0.7, r: 11, dmg: 0, c: [255, 80, 100], from: f });
        break;
      }
      case 'stomp':
        this.tele.push({ kind: 'stomp', x: f.x, y: f.y, tx: f.x, ty: f.y, t: 0.8, max: 0.8, r: 40 + more * 10, dmg: 16 * M, c: [255, 120, 120], from: f, stun: w === 'cold' ? 0 : 0.4 });
        f.t = 0.8;
        break;
      case 'spit':
        for (let k = 0; k < 3 + more; k++) {
          const x = h.x + (k ? rnd(-28, 28) : h.mvx * 0.4),
            y = h.y + (k ? rnd(-20, 20) : h.mvy * 0.4),
            t = 0.9 + k * 0.1;
          this.tele.push({ kind: 'spit', x, y, tx: f.x, ty: f.y, t, max: t, r: 14, dmg: 9 * M, c: [120, 255, 80] });
          this.projs.push({ kind: 'erocket', x: f.x, y: f.y, z: 20, vx: 0, vy: 0, t, t0: t, sx: f.x, sy: f.y, tx: x, ty: y, dmg: 0, c: [120, 255, 80], foe: true, ghost: true });
        }
        sfx.thump();
        break;
      case 'emp':
        this.tele.push({ kind: 'emp', x: f.x, y: f.y, tx: f.x, ty: f.y, t: 1, max: 1, r: 70, dmg: 6 * M, c: [90, 230, 255], from: f });
        f.t = 1;
        break;
      case 'web':
        for (let k = 0; k < 2 + more; k++) {
          const x = h.x + (k ? rnd(-26, 26) : 0),
            y = h.y + (k ? rnd(-20, 20) : 0);
          this.tele.push({ kind: 'webshot', x, y, tx: f.x, ty: f.y, t: 0.8, max: 0.8, r: 16, dmg: 0, c: [255, 205, 215] });
          this.projs.push({ kind: 'erocket', x: f.x, y: f.y, z: this.gz(f.x, f.y) + 6, vx: 0, vy: 0, t: 0.8, t0: 0.8, sx: f.x, sy: f.y, tx: x, ty: y, dmg: 0, c: [255, 205, 215], foe: true, ghost: true });
        }
        this.rshot(f, aimA(), 1, shot, 0.5);
        sfx.swish();
        break;
      case 'zap': {
        let ox = f.x,
          oy = f.y;
        for (let k = 0; k < 3 + more; k++) {
          const x = h.x + (k ? rnd(-30, 30) : 0),
            y = h.y + (k ? rnd(-24, 24) : 0),
            t = 0.7 + k * 0.18;
          this.tele.push({ kind: 'zap', x, y, tx: ox, ty: oy, t, max: t, r: 13, dmg: 13 * M, c: [120, 220, 255], from: f });
          ox = x;
          oy = y;
        }
        break;
      }
      case 'summon': {
        const kind: FoeKind = w === 'turret' ? 'turret' : 'mite';
        for (const s of [-1, 1]) {
          const o = this.spawn(kind, f.x + s * 18, f.y + 10);
          o.hp = o.max = o.max * 0.6;
          o.st = 'approach';
        }
        this.say(`${MECHS[R.mech].name} ruft Helfer!`, 1.4);
        sfx.alarm();
        break;
      }
      case 'mines':
        for (let k = 0; k < 4 + more; k++) {
          const b = Math.random() * Math.PI * 2,
            rr = rnd(26, 60),
            x = Math.max(14, Math.min(this.room.w - 14, h.x + Math.cos(b) * rr)),
            y = Math.max(16, Math.min(this.room.h - 10, h.y + Math.sin(b) * rr * 0.8));
          this.tele.push({ kind: 'rocket', x, y, tx: f.x, ty: f.y, t: 2.2, max: 2.2, r: 13, dmg: 14 * M, c: [255, 170, 60] });
        }
        sfx.click();
        break;
      case 'seek':
        for (let k = 0; k < 3 + more; k++) this.rshot(f, aimA() + (k - 1) * 0.5, 0.9, 'violet', k * 0.12);
        break;
      case 'guard':
        R.shield = 1.6;
        this.texts.push({ x: f.x, y: f.y, z: f.def.top, s: 'SCHUTZWALL', t: 0.9, c: [255, 120, 140], big: true });
        this.rings.push({ x: f.x, y: f.y, r: 22, t: 0.4, life: 0.4, c: [255, 90, 110] });
        sfx.shield();
        break;
    }
  }
  /** Was der Rivale mitbringt, für den Hinweis im Hangar und im Duell */
  rivalTip(f: Foe): string {
    return f.rv ? f.rv.wpn.map((w) => `${WEAPONS[w].name} (${ATK_TIP[RIVAL_ATK[w] ?? 'bolt']})`).join(', ') : '';
  }

  /** Wächter halten den Abstand want zu dir und kreisen dabei; aus der Ferne kommen sie heran */
  private orbit(f: Foe, dt: number, d: number, toHero: number, want: number): void {
    const D = f.def;
    f.slow = Math.max(0, f.slow - dt);
    if ((f.frz ?? 0) > 0) return;
    const side = Math.sin(this.time * 0.5 + f.id) > 0 ? 1 : -1,
      c = Math.cos(toHero),
      s = Math.sin(toHero),
      k = Math.max(-1, Math.min(1, (d - want) / 40));
    const mx = c * k - s * side * 0.5,
      my = s * k + c * side * 0.5,
      sp = D.speed * f.spd * (f.slow > 0 ? 0.6 : 1);
    f.x += mx * sp * dt;
    f.y += my * sp * dt;
    if (D.float) {
      f.x = Math.max(12, Math.min(this.room.w - 12, f.x));
      f.y = Math.max(14, Math.min(this.room.h - 8, f.y));
    } else this.collide(f, D.r - 4, false);
  }
  /** Wächter-Angriffe: Rammbock stürmt und stampft, Haubitze feuert Salven und Ringe, Schaltknoten ruft Drohnen, schirmt ab, wirft suchende Kugeln */
  private miniAttack(f: Foe, pick: number, rage: boolean, adds: number, d: number): void {
    const h = this.hero,
      M = f.mul,
      W = this.room.w,
      H = this.room.h;
    if (f.kind === 'ram') {
      if (d < 60 && pick < 0.55) {
        this.tele.push({ kind: 'stomp', x: f.x, y: f.y, tx: f.x, ty: f.y, t: 1, max: 1, r: rage ? 52 : 42, dmg: 18 * M, c: [255, 170, 80], from: f, stun: 0.5 });
        f.t = 1;
        sfx.charge();
      } else {
        const a = Math.atan2(h.y - f.y, h.x - f.x),
          L = Math.min(170, d + 40);
        f.cx = Math.max(16, Math.min(W - 16, f.x + Math.cos(a) * L));
        f.cy = Math.max(16, Math.min(H - 12, f.y + Math.sin(a) * L));
        this.tele.push({ kind: 'charge', x: f.x, y: f.y, tx: f.cx, ty: f.cy, t: 0.8, max: 0.8, r: 13, dmg: 0, c: [255, 120, 60], from: f });
        // in Wut: am Ende des Ansturms ein Stampfer
        if (rage)
          this.delayed.push({
            t: 1.5,
            fn: () => {
              if (!f.dead) this.tele.push({ kind: 'stomp', x: f.x, y: f.y, tx: f.x, ty: f.y, t: 0.6, max: 0.6, r: 40, dmg: 14 * M, c: [255, 170, 80], from: f, stun: 0.4 });
            },
          });
      }
      return;
    }
    if (f.kind === 'howitzer') {
      const shoot = (x: number, y: number, t: number, dmg: number) => {
        this.tele.push({ kind: 'rocket', x, y, tx: f.x, ty: f.y, t, max: t, r: 14, dmg, c: [255, 70, 40] });
        this.projs.push({ kind: 'erocket', x: f.x, y: f.y, z: 22, vx: 0, vy: 0, t, t0: t, sx: f.x, sy: f.y, tx: x, ty: y, dmg: 0, c: [255, 150, 60], foe: true, ghost: true });
      };
      if (d < 42) {
        // zu nah: Rückstoss rundum
        this.tele.push({ kind: 'stomp', x: f.x, y: f.y, tx: f.x, ty: f.y, t: 0.8, max: 0.8, r: 40, dmg: 12 * M, c: [255, 150, 60], from: f, stun: 0 });
        sfx.charge();
      } else if (pick < 0.45) {
        const n = rage ? 8 : 5;
        for (let k = 0; k < n; k++) {
          const b = Math.random() * Math.PI * 2,
            rr = k === 0 ? 0 : rnd(12, 40);
          shoot(h.x + Math.cos(b) * rr, h.y + Math.sin(b) * rr * 0.8, 1 + k * 0.1, 13 * M);
        }
        sfx.rocket();
      } else if (pick < 0.8) {
        // Ring um dich: in der Mitte bleiben oder hinausspringen
        const n = rage ? 10 : 8,
          R = 46,
          o = Math.random();
        for (let k = 0; k < n; k++) {
          const b = ((k + o) / n) * Math.PI * 2;
          shoot(Math.max(8, Math.min(W - 8, h.x + Math.cos(b) * R)), Math.max(10, Math.min(H - 6, h.y + Math.sin(b) * R * 0.85)), 1.2 + k * 0.04, 14 * M);
        }
        this.say('Raketenring!', 1);
        sfx.rocket();
      } else {
        for (let k = 0; k < (rage ? 2 : 1); k++) this.tele.push({ kind: 'beam', x: f.x, y: f.y, tx: h.x + (k ? rnd(-24, 24) : 0), ty: h.y, t: 1 + k * 0.35, max: 1 + k * 0.35, r: 8, dmg: 22 * M, c: [255, 90, 40] });
      }
      return;
    }
    // Schaltknoten
    const z = (f.def.float ?? 0) + 6;
    if (pick < 0.25 && adds < 3) {
      this.say('Der Relaisknoten ruft Drohnen!', 1.4);
      for (const s of [-1, 1]) {
        const k = this.spawn(this.roomIndex > 10 && Math.random() < 0.5 ? 'mite' : 'drone', Math.max(20, Math.min(W - 20, f.x + s * 24)), Math.max(20, Math.min(H - 12, f.y + 10)));
        k.st = 'lurk';
      }
      sfx.alarm();
    } else if (pick < 0.5 && adds > 0) {
      for (const o of this.foes) {
        if (o.dead || o.def.loot || Math.hypot(o.x - f.x, o.y - f.y) > 130) continue;
        const q = o.max * (o === f ? 0.15 : 0.3);
        o.barMax = Math.max(o.barMax, q);
        o.bar = Math.max(o.bar, q);
        if (o !== f) this.bolts.push(this.makeBolt([f.x, f.y, this.gz(f.x, f.y) + z], [o.x, o.y, this.gz(o.x, o.y) + o.def.ht * 0.6], [110, 220, 255], 0.3));
      }
      this.rings.push({ x: f.x, y: f.y, r: 130, t: 0.5, life: 0.5, c: [110, 220, 255] });
      this.say('Der Relaisknoten schirmt ab!', 1.2);
      sfx.zap(1);
    } else {
      const n = rage ? 5 : 3,
        a0 = Math.atan2(h.y - f.y, h.x - f.x);
      for (let k = 0; k < n; k++) this.eshot(f, 'violet', a0 + (k - (n - 1) / 2) * 0.35, z);
    }
  }

  /** Kreuzer: Bombenteppich, Laserfächer, Plasmasalve, Drohnen; bei jedem vierten Angriff dreht er bei, die Triebwerke liegen offen */
  private cruiserAttack(f: Foe, pick: number, rage: boolean, adds: number): void {
    const h = this.hero,
      M = f.mul,
      W = this.room.w,
      H = this.room.h;
    f.n++;
    if (f.n % 4 === 0) {
      this.coreOpen = 3.5;
      f.t = 3.5;
      this.say('Der Kreuzer dreht bei: Triebwerke offen, doppelter Schaden!', 1.6);
      this.shake = Math.max(this.shake, 0.25);
      this.delayed.push({ t: 0.5, fn: () => (f.dead ? undefined : this.rings.push({ x: f.x, y: f.y, r: 40, t: 0.4, life: 0.4, c: [255, 200, 120] })) });
      sfx.thump();
      return;
    }
    if (pick < 0.15 && adds < 3) {
      this.say('Der Kreuzer setzt Drohnen ab!', 1.4);
      for (const s of [-1, 1]) {
        const k = this.spawn(rage ? 'sdrone' : 'drone', Math.max(24, Math.min(W - 24, f.x + s * 30)), Math.min(H - 20, f.y + 20));
        k.st = 'lurk';
      }
      sfx.alarm();
    } else if (pick < 0.55) {
      // Bombenteppich: eine Linie durch deine Stelle, Bombe um Bombe
      const n = rage ? 11 : 8,
        a = Math.random() * Math.PI,
        c = Math.cos(a),
        s = Math.sin(a) * 0.85;
      let k2 = 0;
      for (let k = 0; k < n; k++) {
        const o = (k - (n - 1) / 2) * 20,
          x = h.x + c * o,
          y = h.y + s * o;
        if (x < 10 || x > W - 10 || y < 14 || y > H - 8) continue;
        const t = 0.9 + k2++ * 0.09;
        this.tele.push({ kind: 'rocket', x, y, tx: f.x, ty: f.y, t, max: t, r: 15, dmg: 15 * M, c: [255, 120, 40] });
        this.projs.push({ kind: 'erocket', x: f.x, y: f.y, z: 34, vx: 0, vy: 0, t, t0: t, sx: f.x, sy: f.y, tx: x, ty: y, dmg: 0, c: [255, 170, 80], foe: true, ghost: true });
      }
      sfx.rocket();
    } else if (pick < 0.85) {
      // Laserfächer: Strahlen schwenken nacheinander durchs Feld
      const n = rage ? 7 : 5,
        a0 = Math.atan2(h.y - f.y, h.x - f.x),
        sg = Math.random() < 0.5 ? 1 : -1;
      for (let k = 0; k < n; k++) {
        const a = a0 + (k - (n - 1) / 2) * 0.24 * sg,
          t = 1 + k * 0.16;
        this.tele.push({ kind: 'beam', x: f.x, y: f.y, tx: f.x + Math.cos(a) * 190, ty: f.y + Math.sin(a) * 190, t, max: t, r: 8, dmg: 20 * M, c: [255, 90, 60] });
      }
      sfx.charge();
    } else {
      const n = rage ? 7 : 5,
        a0 = Math.atan2(h.y - f.y, h.x - f.x);
      for (let k = 0; k < n; k++) this.eshot(f, 'red', a0 + (k - (n - 1) / 2) * 0.28, (f.lift ?? 30) + 4);
    }
  }

  /** Kristallherz: Säulen schirmen es ab. Beim Start drei, bei 66 und 33 % Leben neue, und 15 s nachdem alle zerstört sind zwei. */
  private quartzShield(f: Foe, dt: number): void {
    const py = this.foes.filter((o) => !o.dead && o.kind === 'pylon');
    const q = f.hp / f.max,
      ph = q > 0.66 ? 0 : q > 0.33 ? 1 : 2;
    let grow = 0;
    if (!f.done) {
      f.done = true;
      grow = 3;
    } else if (ph > f.n) {
      f.n = ph;
      grow = 2 + ph;
    } else if (!py.length) {
      f.tp += dt;
      if (f.tp > 15) grow = 2;
    }
    if (grow) {
      f.tp = 0;
      // fünf Plätze im Ring um das Herz
      const spots = [0, 1, 2, 3, 4].map((k): [number, number] => [f.x + Math.cos(Math.PI / 2 + k * 1.2566) * 64, f.y + Math.sin(Math.PI / 2 + k * 1.2566) * 54]);
      const free = spots.filter(([x, y]) => !py.some((o) => Math.hypot(o.x - x, o.y - y) < 10));
      for (const [x, y] of free.sort(() => Math.random() - 0.5).slice(0, Math.max(0, Math.min(grow, 4 - py.length)))) {
        const o = this.spawn('pylon', x, y);
        o.st = 'lurk';
        this.rings.push({ x, y, r: 16, t: 0.5, life: 0.5, c: [210, 140, 255] });
        for (let k = 0; k < 10; k++) this.part(x, y, 4, 40, '*', [210, 140, 255]);
      }
      if (f.n || py.length) this.say('Neue Schildkristalle entstehen!', 1.4);
      sfx.chime();
    }
    const n = this.foes.filter((o) => !o.dead && o.kind === 'pylon').length;
    if (n) {
      f.barMax = f.max * 0.2;
      if (f.hitT > 1.5) f.bar = Math.min(f.barMax, f.bar + f.barMax * 0.15 * dt);
      if (Math.random() < dt * 3) {
        const o = this.foes.find((p) => !p.dead && p.kind === 'pylon' && Math.random() < 0.5) ?? this.foes.find((p) => !p.dead && p.kind === 'pylon');
        if (o) this.bolts.push(this.makeBolt([o.x, o.y, this.gz(o.x, o.y) + 16], [f.x, f.y, this.gz(f.x, f.y) + 22], [200, 140, 255], 0.2));
      }
    } else if (f.bar > 0) {
      f.bar = 0;
      this.say('Schild gebrochen!', 1.2);
      for (let k = 0; k < 20; k++) this.part(f.x, f.y, 22, 60, '*', k % 2 ? [210, 140, 255] : [255, 255, 255]);
      this.flashes.push({ x: f.x, y: f.y, r: 90, i: 1.4, c: [1.1, 0.6, 1.5] });
      sfx.zap(2);
    }
  }
  /** Kristallherz: Splitterspirale, Kristallstacheln unter dir und rundum, Kristallstrahl */
  private quartzAttack(f: Foe, pick: number, rage: boolean): void {
    const h = this.hero,
      M = f.mul;
    const col: RGB = [225, 140, 255];
    if (pick < 0.4) {
      const arms = rage ? 4 : 3,
        base = Math.random() * Math.PI * 2,
        sg = Math.random() < 0.5 ? 1 : -1;
      for (let s = 0; s < 10; s++)
        this.delayed.push({
          t: s * 0.12,
          fn: () => {
            if (f.dead) return;
            for (let k = 0; k < arms; k++) {
              const a = base + s * 0.21 * sg + (k * Math.PI * 2) / arms;
              this.projs.push({ kind: 'e', x: f.x + Math.cos(a) * 12, y: f.y + 10 + Math.sin(a) * 10, z: 24, vx: Math.cos(a) * 105, vy: Math.sin(a) * 105, t: 2.6, dmg: 9 * M, c: col, foe: true, shot: 'red', home: 0 });
            }
            if (s % 3 === 0) sfx.eshot('violet');
          },
        });
    } else if (pick < 0.75) {
      const n = rage ? 6 : 4,
        pts: [number, number, number][] = [[h.x + h.mvx * 0.3, h.y + h.mvy * 0.3, 1]];
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + Math.random();
        pts.push([h.x + Math.cos(a) * 34, h.y + Math.sin(a) * 28, 1.15]);
      }
      for (const [x, y, t] of pts) {
        if (x < 10 || x > this.room.w - 10 || y < 14 || y > this.room.h - 8) continue;
        this.tele.push({ kind: 'slam', x, y, tx: 0, ty: 0, t, max: t, r: 13, dmg: 16 * M, c: [220, 130, 255] });
        this.delayed.push({ t, fn: () => this.spikes.push({ x, y, t: 0.9, life: 0.9, crys: true }) });
      }
      sfx.charge();
    } else {
      for (let k = 0; k < (rage ? 2 : 1); k++) {
        const off = k ? (Math.random() < 0.5 ? -26 : 26) : 0;
        this.tele.push({ kind: 'beam', x: f.x, y: f.y, tx: h.x + off, ty: h.y, t: 1.05 + k * 0.4, max: 1.05 + k * 0.4, r: 9, dmg: 26 * M, c: [210, 120, 255] });
      }
    }
  }

  /** Leitkern: welcher Boss gerade angreift (Phase 0 bis 3 aus dem Leben) */
  private coreKind(f: Foe): FoeKind {
    const P: FoeKind[][] = [['titan'], ['titan', 'siege'], ['siege', 'queen', 'abyss'], ['titan', 'queen', 'siege', 'abyss']];
    const L = P[Math.min(3, f.n)]!;
    return L[Math.floor(Math.random() * L.length)]!;
  }
  /** Leitkern: Phasenwechsel bei 75, 50 und 25 % Leben. Störimpuls weit ins Feld, dazu Drohnen. */
  private corePhase(f: Foe): void {
    const q = f.hp / f.max,
      ph = q > 0.75 ? 0 : q > 0.5 ? 1 : q > 0.25 ? 2 : 3;
    if (ph <= f.n) return;
    f.n = ph;
    this.say(`Leitkern: Phase ${ph + 1} von 4. Schild an oder ausweichen!`, 2.4);
    this.tele.push({ kind: 'emp', x: f.x, y: f.y, tx: f.x, ty: f.y, t: CORE.warn, max: CORE.warn, r: CORE.emp, dmg: 8 * f.mul, c: [90, 230, 255] });
    sfx.charge();
    sfx.alarm();
    const W = this.room.w,
      H = this.room.h,
      h = this.hero;
    for (let k = 0; k < CORE.adds + ph; k++) {
      const d = this.spawn(k % 2 ? 'sdrone' : 'drone', Math.max(24, Math.min(W - 24, h.x + (k % 2 ? -1 : 1) * (40 + k * 8))), Math.max(20, Math.min(H - 16, h.y + ((k % 3) - 1) * 14)));
      d.st = 'lurk';
    }
  }

  /** Leerengreifer: Kettenblitz, Kernstrahl, Klauenschlag (danach liegt der Kern offen), Schattendrohnen */
  private abyssAttack(f: Foe, pick: number, rage: boolean, adds: number): void {
    const h = this.hero,
      M = f.mul,
      W = this.room.w,
      H = this.room.h;
    const cyan: RGB = [110, 220, 255];
    if (pick < 0.12 && adds < 3) {
      this.say('Der Leerengreifer ruft Plasmadrohnen!', 1.5);
      for (const s of [-1, 1]) {
        const k = this.spawn('sdrone', Math.max(30, Math.min(W - 30, h.x + s * 45)), Math.max(20, h.y - 20));
        k.st = 'lurk';
      }
      sfx.alarm();
    } else if (pick < 0.42) {
      // Kettenblitz: schlägt zuerst bei dir ein, springt dann weiter
      let x = h.x + h.mvx * 0.3,
        y = h.y + h.mvy * 0.3,
        ox = f.x,
        oy = f.y;
      for (let k = 0; k < (rage ? 5 : 3); k++) {
        const t = 0.9 + k * 0.22;
        this.tele.push({ kind: 'zap', x, y, tx: ox, ty: oy, t, max: t, r: 16, dmg: 18 * M, c: cyan, from: f });
        ox = x;
        oy = y;
        const a = Math.random() * Math.PI * 2;
        x = Math.max(16, Math.min(W - 16, x + Math.cos(a) * 30));
        y = Math.max(16, Math.min(H - 16, y + Math.sin(a) * 24));
      }
      sfx.zap(2);
    } else if (pick < 0.7) {
      for (let k = 0; k < (rage ? 2 : 1); k++) {
        const off = k ? (Math.random() < 0.5 ? -28 : 28) : 0;
        this.tele.push({ kind: 'beam', x: f.x, y: f.y, tx: h.x + off, ty: h.y, t: 1.1 + k * 0.4, max: 1.1 + k * 0.4, r: 10, dmg: 28 * M, c: [90, 220, 255] });
      }
    } else {
      // Klauenschlag: ein Band quer zur Linie zwischen ihm und dir, von einer Seite zur anderen. In Wut ein zweites dahinter.
      const a = Math.atan2(h.y - f.y, h.x - f.x),
        ux = Math.cos(a),
        uy = Math.sin(a),
        left = Math.random() < 0.5;
      for (const back of rage ? [0, 34] : [0])
        for (let k = 0; k < 9; k++) {
          const t = 1.2 + (left ? k : 8 - k) * 0.07,
            x = h.x + ux * back - uy * (k - 4) * 22,
            y = h.y + uy * back + ux * (k - 4) * 22;
          if (x < 10 || x > W - 10 || y < 14 || y > H - 8) continue;
          this.tele.push({ kind: 'slam', x, y, tx: 0, ty: 0, t, max: t, r: 15, dmg: 24 * M, c: [120, 200, 255] });
        }
      this.delayed.push({
        t: 1.9,
        fn: () => {
          if (f.dead) return;
          this.coreOpen = 3;
          this.say('Der Kern liegt offen: doppelter Schaden!', 1.4);
          this.rings.push({ x: f.x, y: f.y + 8, r: 30, t: 0.5, life: 0.5, c: cyan });
        },
      });
    }
  }

  private updateTele(dt: number): void {
    const h = this.hero;
    for (const w of this.tele) {
      // Scharfschütze verliert sein Ziel, wenn er stirbt oder gelähmt wird
      if (w.from && (w.from.dead || w.from.stun > 0) && w.kind !== 'rocket') {
        if (w.kind === 'stomp' || w.kind === 'emp') this.texts.push({ x: w.x, y: w.y, z: 20, s: 'UNTERBROCHEN', t: 0.8, c: [200, 220, 255] });
        w.t = -1;
        w.dmg = 0;
        continue;
      }
      w.t -= dt;
      if (w.kind === 'emp' && w.from) {
        w.x = w.from.x;
        w.y = w.from.y;
      }
      if (w.kind === 'snipe' && w.from) {
        w.x = w.from.x;
        w.y = w.from.y;
        if (w.t > 0.35) {
          w.tx = h.x;
          w.ty = h.y;
        }
      }
      if (w.t > 0) continue;
      const fx = w.kind === 'spit' ? [120, 255, 80] : w.kind === 'slam' && w.c[2] > 200 ? w.c : [255, 140, 60];
      if (w.kind === 'zap') {
        const first = w.from && w.tx === w.from.x && w.ty === w.from.y;
        this.bolts.push(this.makeBolt([w.tx, w.ty, first ? 70 : this.gz(w.tx, w.ty) + 4], [w.x, w.y, this.gz(w.x, w.y) + 2], w.c, 0.3));
        this.rings.push({ x: w.x, y: w.y, r: w.r, t: 0.25, life: 0.25, c: w.c });
        this.flashes.push({ x: w.x, y: w.y, r: 60, i: 1.4, c: [0.5, 1.1, 1.5] });
        this.shake = Math.max(this.shake, 0.15);
        sfx.zap(1);
        if (Math.hypot(h.x - w.x, h.y - w.y) < w.r + 4) this.hitHero(w.dmg, (h.x - w.x) * 5, (h.y - w.y) * 5, { slow: 0.6, src: w.from });
      } else if (w.kind === 'strike') {
        this.bolts.push({ pts: [[w.x, w.y, 160], [w.x, w.y, this.gz(w.x, w.y)]], t: 0.3, life: 0.3, c: [255, 170, 90], w: 3 });
        this.explode(w.x, w.y, w.r, w.dmg, [255, 140, 60], { stun: 0.4 });
      } else if (w.kind === 'slam' || w.kind === 'rocket' || w.kind === 'blast' || w.kind === 'spit') {
        for (let k = 0; k < 18; k++) {
          const a = (k / 18) * Math.PI * 2;
          this.parts.push({ x: w.x + Math.cos(a) * w.r, y: w.y + Math.sin(a) * w.r * 0.9, z: 2, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, vz: 40, t: 0.5, ch: '*', c: fx as RGB });
        }
        this.rings.push({ x: w.x, y: w.y, r: w.r, t: 0.25, life: 0.25, c: fx as RGB });
        this.flashes.push({ x: w.x, y: w.y, r: w.r * 2.5, i: 1.2, c: w.kind === 'spit' ? [0.5, 1.2, 0.4] : [1.3, 0.6, 0.3] });
        this.shake = Math.max(this.shake, w.kind === 'slam' ? 0.35 : 0.12);
        if (w.kind !== 'spit') this.blast(w.x, w.y, w.r, w.kind !== 'slam');
        sfx.boom(w.kind === 'slam' ? 2 : 0);
        if (w.kind === 'spit') this.zones.push({ x: w.x, y: w.y, r: w.r, t: 3, max: 3, dps: w.dmg * 0.8, c: [120, 255, 80], kind: 'eacid', tick: 0 });
        if (Math.hypot(h.x - w.x, h.y - w.y) < w.r + 4) this.hitHero(w.dmg, (h.x - w.x) * 6, (h.y - w.y) * 6, { burn: w.kind === 'spit' ? 2 : 0, stun: w.stun });
        // Explosive Elite und Raketen treffen auch andere Gegner leicht
        if (w.kind === 'blast') for (const f of this.nearFoes(w.x, w.y, w.r)) this.hitFoe(f, w.dmg * 0.5, 0, 0);
      } else if (w.kind === 'stomp') {
        // Stampfer: Bodenwelle, betäubt
        for (let k = 0; k < 16; k++) {
          const a = (k / 16) * Math.PI * 2;
          this.parts.push({ x: w.x + Math.cos(a) * w.r * 0.8, y: w.y + Math.sin(a) * w.r * 0.7, z: 2, vx: Math.cos(a) * 50, vy: Math.sin(a) * 40, vz: 30, t: 0.45, ch: '.', c: [210, 190, 150] });
        }
        this.rings.push({ x: w.x, y: w.y, r: w.r, t: 0.3, life: 0.3, c: w.c });
        this.shake = Math.max(this.shake, 0.3);
        sfx.thump();
        if (Math.hypot(h.x - w.x, h.y - w.y) < w.r + 4) this.hitHero(w.dmg, (h.x - w.x) * 4, (h.y - w.y) * 4, { stun: w.stun, src: w.from });
      } else if (w.kind === 'emp') {
        // Störimpuls: Ring um den Störsender, Waffen laden halb so schnell
        this.rings.push({ x: w.x, y: w.y, r: w.r, t: 0.35, life: 0.35, c: w.c });
        this.flashes.push({ x: w.x, y: w.y, r: w.r * 1.6, i: 1.1, c: [0.4, 1.1, 1.4] });
        sfx.zap(0);
        if (Math.hypot(h.x - w.x, h.y - w.y) < w.r + 4) this.hitHero(w.dmg, (h.x - w.x) * 2, (h.y - w.y) * 2, { jam: DEBUFF.jam.t, src: w.from });
      } else if (w.kind === 'webshot') {
        // Netz landet: bremst, bis es zerfällt
        if (this.zones.filter((z) => z.kind === 'eweb').length < 6) this.zones.push({ x: w.x, y: w.y, r: w.r, t: DEBUFF.web.life, max: DEBUFF.web.life, dps: 0, c: [255, 205, 215], kind: 'eweb', tick: 0 });
        for (let k = 0; k < 8; k++) this.part(w.x, w.y, 2, 30, '.', [255, 205, 215]);
      } else if (w.kind === 'charge') {
        const f = w.from;
        if (f && !f.dead) {
          f.st = 'charge';
          f.t = 1;
          f.done = false;
        }
      } else {
        // Strahl: bis über das Ziel hinaus
        const dx = w.tx - w.x,
          dy = w.ty - w.y,
          L = Math.hypot(dx, dy) || 1,
          ext = w.kind === 'snipe' ? 200 : 60;
        const ex = w.x + (dx / L) * (L + ext),
          ey = w.y + (dy / L) * (L + ext);
        const z0 = w.kind === 'snipe' ? this.gz(w.x, w.y) + 14 : 70;
        this.bolts.push({ pts: [[w.x, w.y, z0], [ex, ey, this.gz(w.tx, w.ty) + 8]], t: 0.35, life: 0.35, c: w.c, w: w.kind === 'snipe' ? 2 : 4 });
        this.flashes.push({ x: w.tx, y: w.ty, r: 55, i: 1.2, c: [1.3, 0.4, 0.3] });
        this.shake = Math.max(this.shake, 0.2);
        sfx.rail();
        const t = Math.max(0, Math.min(1, ((h.x - w.x) * (ex - w.x) + (h.y - w.y) * (ey - w.y)) / ((ex - w.x) ** 2 + (ey - w.y) ** 2)));
        const d = Math.hypot(h.x - (w.x + (ex - w.x) * t), h.y - (w.y + (ey - w.y) * t));
        if (d < w.r) this.hitHero(w.dmg, (dx / L) * 160, (dy / L) * 160, { src: w.from });
      }
    }
    this.tele = this.tele.filter((w) => w.t > 0);
  }

  boss(): Foe | null {
    return this.foes.find((f) => !f.dead && f.def.ai === 'boss') ?? null;
  }
  /** Lebensbalken oben: der Boss, oder ein Wächter, sobald er wach ist */
  bossBar(): Foe | null {
    const b = this.boss();
    return b && (!b.def.mini || b.st !== 'idle') ? b : null;
  }

  // ---------- Geschosse, Flächen, Minen ----------
  private updateShots(dt: number): void {
    const h = this.hero;
    for (const p of this.projs) {
      p.t -= dt;
      if (p.kind === 'lob' || p.kind === 'erocket') {
        const q = 1 - Math.max(0, p.t) / (p.t0 ?? 1);
        p.x = p.sx! + (p.tx! - p.sx!) * q;
        p.y = p.sy! + (p.ty! - p.sy!) * q;
        p.z = this.gz(p.x, p.y) + 6 + Math.sin(Math.PI * q) * (p.kind === 'erocket' ? 60 : 34);
        if (Math.random() < 0.6) this.parts.push({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, t: 0.25, ch: '.', c: p.c, fl: true });
        if (p.t <= 0 && p.kind === 'lob') this.land(p);
        continue;
      }
      if (p.home) {
        // Ziel suchen
        let tx = h.x,
          ty = h.y;
        if (!p.foe) {
          const f = this.foeNear(p.x, p.y, 120);
          if (!f) {
            tx = p.x + p.vx;
            ty = p.y + p.vy;
          } else {
            tx = f.x;
            ty = f.y;
          }
        }
        const want = Math.atan2(ty - p.y, tx - p.x),
          cur = Math.atan2(p.vy, p.vx),
          sp = Math.hypot(p.vx, p.vy);
        let dA = want - cur;
        while (dA > Math.PI) dA -= Math.PI * 2;
        while (dA < -Math.PI) dA += Math.PI * 2;
        const na = cur + Math.max(-p.home * dt, Math.min(p.home * dt, dA));
        p.vx = Math.cos(na) * sp;
        p.vy = Math.sin(na) * sp;
        if (Math.random() < 0.7) this.parts.push({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, t: 0.3, ch: '.', c: p.kind === 'rocket' ? [255, 200, 120] : p.c, fl: true });
        // Rauchspur hinter Raketen; bei vielen Wolken zuerst gespart
        if (p.kind === 'rocket' && this.puffs.length < PUFF_MAX - 60 && Math.random() < dt * 40) this.puff(p.x - p.vx * 0.02, p.y - p.vy * 0.02, p.z, 0.9 * (p.sz ?? 1), 5, 0.55, 1, 4);
      }
      const ox = p.x,
        oy = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const wallHit = !p.ghost && this.stops(p.x, p.y);
      if (p.foe) {
        // Schutzwall hält Schüsse auf oder wirft sie zurück
        const wl = this.walls.length ? this.wallAt(p.x, p.y, 3) : null;
        if (wl) {
          if (wl.aug === 2) {
            p.foe = false;
            p.vx = -p.vx * 1.3;
            p.vy = -p.vy * 1.3;
            p.dmg = wl.dmg * 1.5;
            p.kind = 'bolt';
            p.c = [150, 255, 130];
            p.t = 1;
            p.hit = [];
          } else p.t = 0;
          for (let k = 0; k < 3; k++) this.part(p.x, p.y, p.z - this.hz, 30, '*', [150, 255, 130]);
          continue;
        }
        // Trugbild fängt Geschosse ab
        const lu = this.lure;
        if (lu && !p.ghost && Math.hypot(lu.x - p.x, lu.y - p.y) < 8) {
          this.hitLure(p.dmg);
          p.t = 0;
          continue;
        }
        // Schild schluckt Geschosse; Klingen zerschneiden sie
        if (h.shield > 0 && Math.hypot(h.x - p.x, h.y - p.y) < 14) {
          if (h.parry > 0 && !p.ghost && p.dmg > 0) {
            // Parade: Geschoss fliegt verstärkt zum nächsten Gegner zurück
            const tg = this.nearFoe(h.x, h.y, 220),
              sp = Math.hypot(p.vx, p.vy) * PARRY.spd,
              a = tg ? Math.atan2(tg.y - p.y, tg.x - p.x) : Math.atan2(-p.vy, -p.vx);
            p.foe = false;
            p.vx = Math.cos(a) * sp;
            p.vy = Math.sin(a) * sp;
            p.dmg = Math.max(p.dmg * PARRY.dmg, PARRY.minDmg * this.pw());
            p.kind = 'bolt';
            p.c = [255, 236, 150];
            p.t = 1.2;
            p.hit = [];
            p.home = 0;
            this.parryFx(p.x, p.y);
            continue;
          }
          p.t = 0;
          for (let k = 0; k < 4; k++) this.part(p.x, p.y, p.z - this.hz, 30, '*', [120, 220, 255]);
          continue;
        }
        if (Math.hypot(h.x - p.x, h.y - p.y) < 7 && Math.abs(p.z - this.hz - 12) < 18) {
          const s = p.shot;
          this.hitHero(p.dmg, p.vx * 0.3, p.vy * 0.3, { slow: s === 'blue' ? 2 : 0, burn: s === 'green' ? 2.5 : 0 });
          p.t = 0;
        } else if (wallHit) p.t = 0;
        continue;
      }
      // eigene Geschosse
      // Spinnlinge und Glutkugel bleiben am Boden
      if (p.kind === 'crawl' || p.kind === 'meteor') p.z = this.gz(p.x, p.y) + (p.kind === 'meteor' ? (p.sz ?? 2) * 3 : 2);
      if (p.kind === 'mole') {
        p.z = this.gz(p.x, p.y);
        if (Math.random() < dt * 25) this.parts.push({ x: p.x + rnd(-2, 2), y: p.y + rnd(-2, 2), z: p.z + 1, vx: rnd(-10, 10), vy: rnd(-8, 8), vz: 24, t: 0.35, ch: Math.random() < 0.5 ? '.' : '*', c: ROCK });
        if (p.t <= 0) {
          this.moleBurst(p);
          continue;
        }
      }
      if (p.bite) {
        p.fuse = (p.fuse ?? p.bite) - dt;
        if (p.fuse <= 0) {
          p.fuse = p.bite;
          p.hit = [];
        }
      }
      if (p.trail !== undefined) {
        p.trail -= dt;
        if (p.trail <= 0 && this.zones.length < 60) {
          p.trail = 0.12;
          if (p.icy) {
            p.trail = 0.07;
            this.zones.push({ x: p.x, y: p.y, r: 8, t: 2.5, max: 2.5, dps: p.dmg * 0.15, c: ICE, kind: 'ice', tick: 0, chill: 0.6 });
          } else this.zones.push({ x: p.x, y: p.y, r: (9 * (p.sz ?? 2)) / 2.2, t: 2.5, max: 2.5, dps: p.dmg * 0.25, c: [255, 120, 40], kind: 'fire', tick: 0 });
        }
      }
      // Plasmasonne: blitzt laufend auf die nächsten Gegner
      if (p.zap !== undefined) {
        p.zap -= dt;
        if (p.zap <= 0) {
          p.zap = 0.25;
          for (const n of this.nearFoes(p.x, p.y, 52).slice(0, 2)) {
            this.hitFoe(n, p.dmg * 0.3, 0, 0, { stun: 0.1 });
            this.bolts.push(this.makeBolt([p.x, p.y, p.z], [n.x, n.y, n.def.ht], [150, 255, 110], 0.15));
          }
        }
      }
      const f = this.foeNear(p.x, p.y, p.kind === 'meteor' ? (p.sz ?? 2) * 2 : 1);
      if (f && !(p.hit ?? []).includes(f.id)) {
        const a = Math.atan2(p.vy, p.vx);
        // Nadel steckt fest und zündet gleich
        if (p.fuse && !p.bite) {
          this.hitFoe(f, p.dmg * 0.4, 0, 0, { from: a });
          this.fuseBoom(p, f);
          p.t = 0;
          continue;
        }
        // Glutkugel fliegt weiter, nur Wächter und Asteroiden halten sie auf
        if (p.kind === 'meteor') {
          this.hitFoe(f, p.dmg * 0.6, Math.cos(a) * 120, Math.sin(a) * 120, { burn: p.burn, pierce: true, stun: 0.3 });
          (p.hit ??= []).push(f.id);
          if (f.def.ai === 'boss' || f.def.ai === 'static' || f.def.loot) {
            this.explode(p.x, p.y, p.rad ?? 24, p.dmg, p.c, { burn: 3 });
            p.t = 0;
          }
          continue;
        }
        // Kettenanker reisst den Gegner (und die um ihn herum) zu dir
        if (p.kind === 'anchor') {
          this.hitFoe(f, p.dmg, 0, 0, { stun: 0.5, from: a, burn: p.bleed ? p.dmg * 0.4 : 0 });
          for (const g of [f, ...((p.pull ?? 0) > 1 ? this.nearFoes(f.x, f.y, p.pull!, [f]) : [])]) this.yank(g);
          this.bolts.push({ pts: [[h.x, h.y, this.hz + 12], [f.x, f.y, f.def.ht]], t: 0.2, life: 0.2, c: [190, 200, 215], w: 2 });
          p.t = 0;
          continue;
        }
        if (p.kind === 'mole') {
          this.moleBurst(p);
          continue;
        }
        if (p.rad) {
          this.explode(p.x, p.y, p.rad, p.dmg, p.c, { stun: p.stun });
          if (p.acid) this.zones.push({ x: p.x, y: p.y, r: 14, t: 3, max: 3, dps: p.dmg * 0.4, c: [120, 255, 90], kind: 'acid', tick: 0 });
          // Donnerbüchse: Splitter fliegen nach vorn weiter
          if (p.split)
            for (let k = -2; k <= 2; k++) {
              const sa = a + k * 0.25;
              this.projs.push({ kind: 'pellet', x: p.x, y: p.y, z: p.z, vx: Math.cos(sa) * 240, vy: Math.sin(sa) * 240, t: 0.3, dmg: p.dmg * 0.35, c: p.c, foe: false, hit: [f.id], kb: 120 });
            }
          if (!p.pierce || p.pierce > 50) {
            p.t = 0;
            continue;
          }
        } else this.hitFoe(f, p.dmg, Math.cos(a) * (p.kb ?? 50), Math.sin(a) * (p.kb ?? 50), { stun: p.stun, burn: p.burn, slow: p.slow, from: a, pierce: p.kind === 'orb' || (p.pierce ?? 0) > 50, chill: p.chill, brit: p.brit });
        if (p.fx === 'acid') this.zones.push({ x: f.x, y: f.y, r: 10, t: 2, max: 2, dps: p.dmg * 0.5, c: [120, 255, 90], kind: 'acid', tick: 0 });
        // Seuche: Gift springt über
        if (p.plague)
          for (const n of this.nearFoes(f.x, f.y, 45, [f]).slice(0, 2)) {
            n.burn = Math.max(n.burn, 2.5);
            n.burnD = Math.max(n.burnD, p.burn ?? 0);
            this.bolts.push(this.makeBolt([f.x, f.y, f.def.ht], [n.x, n.y, n.def.ht], [150, 255, 110], 0.2));
          }
        (p.hit ??= []).push(f.id);
        // Splitterbolzen und Splittermantel: beim Treffer 3 Splitter nach vorn
        if (p.split && p.kind === 'bolt') {
          p.split = false;
          for (let k = -1; k <= 1; k++) {
            const sa = a + k * 0.5;
            this.projs.push({ kind: 'pellet', x: p.x, y: p.y, z: p.z, vx: Math.cos(sa) * 260, vy: Math.sin(sa) * 260, t: 0.25, dmg: p.dmg * 0.4, c: p.c, foe: false, hit: [f.id] });
          }
        }
        if ((p.pierce ?? 0) > 0) p.pierce!--;
        else p.t = 0;
        continue;
      }
      if (wallHit) {
        if ((p.bounce ?? 0) > 0) {
          p.bounce!--;
          // abprallen: Achse finden, die frei ist
          if (!this.stops(ox, p.y)) p.vx = -p.vx;
          else p.vy = -p.vy;
          p.x = ox;
          p.y = oy;
        } else {
          if (p.rad || p.fx === 'boom') this.explode(p.x, p.y, p.rad ?? 20, p.dmg, p.c, { stun: p.stun });
          for (let k = 0; k < 4; k++) this.part(p.x, p.y, p.z - this.gz(p.x, p.y), 30, '*', p.c);
          p.t = 0;
        }
      } else if (p.t <= 0 && (p.rad || p.fx === 'boom')) {
        this.explode(p.x, p.y, p.rad ?? 20, p.dmg, p.c, { stun: p.stun });
      }
    }
    this.projs = this.projs.filter((p) => p.t > 0);

    // Flächen (Giftdrüse verstärkt Säure und Feuer)
    const dotK = 1 + 0.08 * relicLvl('brut');
    for (const z of this.zones) {
      z.t -= dt;
      if (z.kind === 'eacid') {
        if (Math.hypot(h.x - z.x, h.y - z.y) < z.r && h.shield <= 0 && !this.mech.acidProof) {
          h.hp -= z.dps * dt;
          this.lost += z.dps * dt;
          if (h.hp <= 0) this.die();
        }
      } else if (z.kind === 'eweb') {
        // Gegner-Netz: bremst, solange du drin bist. Ausweichen reisst durch.
        if (h.dash <= 0 && Math.hypot(h.x - z.x, h.y - z.y) < z.r) {
          h.slow = Math.max(h.slow, 0.15);
          h.web = 0.15;
        }
      } else if (z.kind === 'gas') {
        // Giftwolke: Säure, solange du drin stehst (Schild schützt)
        if (Math.hypot(h.x - z.x, h.y - z.y) < z.r && h.shield <= 0 && !this.mech.acidProof) h.burn = Math.max(h.burn, 0.5);
        if (Math.random() < dt * 8) this.parts.push({ x: z.x + rnd(-z.r, z.r) * 0.6, y: z.y + rnd(-z.r, z.r) * 0.5, z: this.gz(z.x, z.y) + rnd(2, 10), vx: rnd(-6, 6), vy: 0, vz: 8, t: 0.8, ch: '.', c: [150, 230, 70], fl: true });
      } else if (z.kind === 'tesla') {
        z.tick -= dt;
        if (z.tick <= 0) {
          z.tick = 0.3;
          const near = this.nearFoes(z.x, z.y, z.r);
          const f = near[Math.floor(Math.random() * near.length)];
          if (f) {
            this.bolts.push(this.makeBolt([z.x, z.y, 20], [f.x, f.y, f.def.ht], [150, 200, 255], 0.2));
            this.hitFoe(f, z.dps * 0.3, 0, 0, { stun: 0.2 });
          }
        }
      } else if (z.kind === 'wind') {
        // Windhose: saugt an, schadet im Kern, blitzt
        for (const f of this.foes) {
          if (f.dead || f.def.loot) continue;
          const dx = z.x - f.x,
            dy = z.y - f.y,
            d = Math.hypot(dx, dy) || 1;
          if (d > z.r * 1.8) continue;
          if (f.def.ai !== 'boss' && f.def.ai !== 'static') {
            f.vx += (dx / d) * (z.pull ?? 100) * dt * 3;
            f.vy += (dy / d) * (z.pull ?? 100) * dt * 3;
          }
          if (d < z.r) {
            f.hp -= z.dps * dt;
            f.hitT = 0;
            if (f.hp <= 0) this.hitFoe(f, 1, 0, 0);
          }
        }
        if (z.zap) {
          z.tick -= dt;
          if (z.tick <= 0) {
            z.tick = 0.4;
            const near = this.nearFoes(z.x, z.y, z.r * 1.6);
            const f = near[Math.floor(Math.random() * near.length)];
            if (f) {
              this.bolts.push(this.makeBolt([z.x, z.y, this.gz(z.x, z.y) + 18], [f.x, f.y, f.def.ht], [170, 210, 255], 0.2));
              this.hitFoe(f, z.dps * 0.6, 0, 0, { stun: 0.2 });
            }
          }
        }
        if (Math.random() < dt * 24) {
          const a = this.time * 9 + Math.random() * 6.3,
            rr = z.r * (0.3 + Math.random() * 0.7);
          this.parts.push({ x: z.x + Math.cos(a) * rr, y: z.y + Math.sin(a) * rr * 0.8, z: this.gz(z.x, z.y) + Math.random() * 26, vx: -Math.sin(a) * 60, vy: Math.cos(a) * 48, vz: 14, t: 0.4, ch: '.', c: [210, 235, 255], fl: true });
        }
      } else if (z.kind === 'ice') {
        // Kältefeld und Eisspur: kühlt, bremst, schadet leicht; Schneesturm wandert mit, Dauerfrost friert am Ende ein
        if (z.follow) {
          z.x = h.x;
          z.y = h.y;
        }
        for (const f of this.foes)
          if (!f.dead && !f.def.loot && Math.hypot(f.x - z.x, f.y - z.y) < z.r + f.def.r * 0.5) {
            f.slow = Math.max(f.slow, 0.3);
            this.chillFoe(f, (z.chill ?? 0.3) * dt);
            if (z.frz && z.t <= 0) this.chillFoe(f, 1);
            f.hp -= z.dps * dt;
            f.hitT = 0;
            if (f.hp <= 0) this.hitFoe(f, 1, 0, 0);
          }
        if (z.frz && z.t <= 0) this.rings.push({ x: z.x, y: z.y, r: z.r, t: 0.4, life: 0.4, c: [255, 255, 255] });
        if (Math.random() < dt * 8) this.parts.push({ x: z.x + rnd(-z.r, z.r) * 0.7, y: z.y + rnd(-z.r, z.r) * 0.6, z: this.gz(z.x, z.y) + rnd(1, 8), vx: 0, vy: 0, vz: 6, t: 0.5, ch: '*', c: ICE, fl: true });
      } else if (z.kind === 'web') {
        // Netz: bremst, verstärkt, steht unter Strom
        for (const f of this.foes)
          if (!f.dead && !f.def.loot && Math.hypot(f.x - z.x, f.y - z.y) < z.r + f.def.r * 0.5) {
            f.slow = Math.max(f.slow, 0.3);
            if (z.amp) f.amp = Math.max(f.amp, 0.3);
            if (z.shock) {
              f.hp -= z.dps * dt;
              f.hitT = 0;
              if (f.hp <= 0) this.hitFoe(f, 1, 0, 0);
            }
          }
      } else
        for (const f of this.foes)
          if (!f.dead && Math.hypot(f.x - z.x, f.y - z.y) < z.r + f.def.r * 0.5) {
            f.hp -= z.dps * dt * dotK;
            if (z.chain) f.chain = true;
            f.hitT = 0;
            if (f.hp <= 0) this.hitFoe(f, 1, 0, 0);
          }
      if (Math.random() < dt * 10) {
        const a = Math.random() * Math.PI * 2,
          rr = Math.random() * z.r;
        this.parts.push({ x: z.x + Math.cos(a) * rr, y: z.y + Math.sin(a) * rr, z: this.gz(z.x, z.y) + 1, vx: 0, vy: 0, vz: 10, t: 0.5, ch: '.', c: z.c, fl: true });
      }
    }
    this.zones = this.zones.filter((z) => z.t > 0);

    // Minen
    for (const m of this.mines) {
      m.t -= dt;
      m.arm -= dt;
      if (m.stick) {
        if (!m.stick.dead) {
          m.x = m.stick.x;
          m.y = m.stick.y;
        }
        if (m.t <= 0) this.mineBoom(m);
        continue;
      }
      if (m.magnet) {
        for (const f of this.nearFoes(m.x, m.y, 50)) {
          const d = Math.hypot(f.x - m.x, f.y - m.y) || 1;
          f.vx -= ((f.x - m.x) / d) * 240 * dt;
          f.vy -= ((f.y - m.y) / d) * 240 * dt;
        }
        if (m.t <= 0) this.mineBoom(m);
        continue;
      }
      if (m.arm > 0) continue;
      if (m.pull)
        for (const f of this.nearFoes(m.x, m.y, 45)) {
          const d = Math.hypot(f.x - m.x, f.y - m.y) || 1;
          f.vx -= ((f.x - m.x) / d) * 90 * dt;
          f.vy -= ((f.y - m.y) / d) * 90 * dt;
        }
      if (this.nearFoes(m.x, m.y, 14).length || m.t <= 0) this.mineBoom(m);
    }
    this.mines = this.mines.filter((m) => m.t > -9);

    // Klingen
    const B = this.blades;
    if (B) {
      B.t -= dt;
      B.a += dt * 7;
      for (const [k, v] of B.hitCD) B.hitCD.set(k, v - dt);
      for (const [x, y] of this.bladePos()) {
        for (const f of this.foes) {
          if (f.dead || Math.hypot(f.x - x, f.y - y) > f.def.r + 3 || (B.hitCD.get(f.id) ?? 0) > 0) continue;
          B.hitCD.set(f.id, 0.25);
          this.hitFoe(f, B.dmg, (f.x - h.x) * 3, (f.y - h.y) * 3, {});
        }
        if (B.aug === 1) for (const p of this.projs) if (p.foe && Math.hypot(p.x - x, p.y - y) < 6) p.t = 0;
      }
      if (B.t <= 0) {
        if (B.aug === 2)
          for (const [x, y] of this.bladePos()) {
            const a = Math.atan2(y - h.y, x - h.x);
            this.projs.push({ kind: 'blade', x, y, z: this.hz + 12, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, t: 0.8, dmg: B.dmg * 2, c: [220, 235, 255], foe: false, pierce: 2, hit: [], home: 4 });
          }
        this.blades = null;
      }
    }
    // Lanze
    const Ln = this.lance;
    if (Ln) {
      Ln.t -= dt;
      Ln.tick -= dt;
      const f = Ln.foe;
      if (Ln.tick <= 0 && !f.dead) {
        Ln.tick = 0.2;
        this.hitFoe(f, Ln.dmg, 0, 0, { stun: 0.1 });
        this.bolts.push({ pts: [[f.x, f.y, 160], [f.x, f.y, this.gz(f.x, f.y)]], t: 0.22, life: 0.22, c: [255, 160, 80], w: 4 });
      }
      if (Ln.t <= 0 || f.dead) this.lance = null;
    }
  }

  /** Bogenwurf landet: Granate, Säure */
  private land(p: Proj): void {
    const fx = p.fx ?? '';
    // Bombenteppich
    if (fx.startsWith('bomb')) {
      const A = Number(fx.slice(-1));
      this.explode(p.x, p.y, p.rad ?? 15, p.dmg, [255, 190, 90], { stun: 0.2 });
      if (A === 1) this.zones.push({ x: p.x, y: p.y, r: 12, t: 2.5, max: 2.5, dps: p.dmg * 0.3, c: [255, 120, 40], kind: 'fire', tick: 0 });
      if (A === 2)
        for (let k = 0; k < 3; k++) {
          const b = (k / 3) * Math.PI * 2 + Math.random();
          const x = p.x + Math.cos(b) * 13,
            y = p.y + Math.sin(b) * 10;
          this.delayed.push({ t: 0.18 + k * 0.06, fn: () => this.explode(x, y, 9, p.dmg * 0.35, [255, 210, 130], {}) });
        }
      return;
    }
    // Mörser
    if (fx.startsWith('mortar')) {
      const A = Number(fx.slice(-1));
      this.explode(p.x, p.y, p.rad ?? 24, p.dmg, [255, 200, 120], { stun: 0.4 });
      if (A === 1 && this.zones.length < 60) this.zones.push({ x: p.x, y: p.y, r: (p.rad ?? 24) * 0.8, t: 3, max: 3, dps: p.dmg * 0.3, c: [255, 120, 40], kind: 'fire', tick: 0 });
      return;
    }
    // Fangnetz
    if (fx.startsWith('net')) {
      const ext = fx.includes('x'),
        A = Number(fx.slice(-1)),
        R = p.rad ?? 22;
      for (const f of this.nearFoes(p.x, p.y, R + 4)) {
        this.hitFoe(f, p.dmg, 0, 0, { stun: 1.5, slow: 3 });
        if (ext) f.amp = Math.max(f.amp, 3);
      }
      const t = A === 1 ? 4 : 1.5;
      this.zones.push({ x: p.x, y: p.y, r: R, t, max: t, dps: A === 2 ? p.dmg * 0.6 : 0, c: [225, 228, 240], kind: 'web', tick: 0, shock: A === 2, amp: ext });
      this.rings.push({ x: p.x, y: p.y, r: R, t: 0.25, life: 0.25, c: [225, 228, 240] });
      return;
    }
    if (fx.startsWith('gren')) {
      const ext = fx.includes('x'),
        A = Number(fx.slice(-1));
      if (A === 2) {
        this.mines.push({ x: p.x, y: p.y, t: 0.45, arm: 0, dmg: p.dmg, r: 26, pull: false, split: false, stick: null, magnet: true });
        this.rings.push({ x: p.x, y: p.y, r: 50, t: 0.45, life: 0.45, c: [150, 120, 255] });
        return;
      }
      this.explode(p.x, p.y, p.rad ?? 22, p.dmg, [255, 170, 80], { stun: 0.3 });
      if (A === 1) this.zones.push({ x: p.x, y: p.y, r: 20, t: 3, max: 3, dps: p.dmg * 0.4, c: [255, 120, 40], kind: 'fire', tick: 0 });
      if (ext)
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * Math.PI * 2 + Math.random();
          const x = p.x + Math.cos(a) * 18,
            y = p.y + Math.sin(a) * 14;
          this.delayed.push({ t: 0.25 + k * 0.08, fn: () => this.explode(x, y, 12, p.dmg * 0.35, [255, 200, 120], {}) });
        }
      return;
    }
    // Säurebombe
    const ext = fx.includes('x');
    this.zones.push({ x: p.x, y: p.y, r: p.rad ?? 22, t: ext ? 6 : 4, max: ext ? 6 : 4, dps: p.dmg * 0.8, c: [120, 255, 90], kind: 'acid', tick: 0, chain: fx.includes('c') });
    this.rings.push({ x: p.x, y: p.y, r: p.rad ?? 22, t: 0.3, life: 0.3, c: [120, 255, 90] });
    for (let k = 0; k < 16; k++) this.part(p.x, p.y, 3, 50, '*', [120, 255, 90]);
    sfx.splash();
  }

  /** Nadel zündet nach der Lunte am Gegner (oder dort, wo er zuletzt war) */
  private fuseBoom(p: Proj, f: Foe): void {
    let x = f.x,
      y = f.y;
    this.delayed.push({
      t: p.fuse ?? 0.8,
      fn: () => {
        if (!f.dead) {
          x = f.x;
          y = f.y;
        }
        this.explode(x, y, p.rad ?? 12, p.dmg, p.c, { stun: 0.1 });
        if (p.split)
          for (let k = 0; k < 3; k++) {
            const b = Math.random() * Math.PI * 2;
            this.projs.push({ kind: 'needle', x, y, z: this.gz(x, y) + 10, vx: Math.cos(b) * 200, vy: Math.sin(b) * 200, t: 0.35, dmg: p.dmg * 0.5, c: p.c, foe: false, fuse: 0.4, rad: 9, hit: [f.id] });
          }
      },
    });
  }
  /** Kettenanker: Gegner fliegt zum Schiff */
  private yank(g: Foe): void {
    if (g.dead || g.def.ai === 'boss' || g.def.ai === 'static' || g.def.loot) return;
    const h = this.hero,
      d = Math.hypot(h.x - g.x, h.y - g.y) || 1,
      v = Math.min(600, 8 * Math.max(0, d - 14));
    g.vx = ((h.x - g.x) / d) * v;
    g.vy = ((h.y - g.y) / d) * v;
    g.stun = Math.max(g.stun, 0.5);
  }

  private mineBoom(m: Mine): void {
    m.t = -10;
    this.explode(m.x, m.y, m.r, m.dmg, [120, 200, 255], { stun: 0.4 });
    if (m.split)
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + Math.random();
        this.mines.push({ x: m.x + Math.cos(a) * 20, y: m.y + Math.sin(a) * 16, t: 8, arm: 0.3, dmg: m.dmg * 0.4, r: 14, pull: false, split: false, stick: null });
      }
  }

  bladePos(): [number, number, number][] {
    const B = this.blades,
      h = this.hero;
    if (!B) return [];
    const out: [number, number, number][] = [];
    for (let k = 0; k < B.n; k++) {
      const a = B.a + (k / B.n) * Math.PI * 2;
      out.push([h.x + Math.cos(a) * B.r, h.y + Math.sin(a) * B.r * 0.9, this.hz + 10]);
    }
    return out;
  }

  private pickup(p: Pickup): void {
    const h = this.hero;
    switch (p.kind) {
      case 'repair':
        h.hp = Math.min(h.max, h.hp + h.max * PICKUP.repair * this.repK());
        break;
      case 'over':
        h.over = OVER.t;
        break;
      case 'turbo':
        h.turbo = PICKUP.turbo;
        break;
      case 'nano':
        h.shieldCD = 0;
        h.hp = Math.min(h.max, h.hp + PICKUP.nano);
        break;

    }
    this.texts.push({ x: h.x, y: h.y, z: 34, s: PICK_NAME[p.kind].toUpperCase(), t: 1.4, c: PICK_C[p.kind] });
    sfx.chime();
  }

  // ---------- Hauptschritt ----------
  update(dt: number, inp: InputState): void {
    // Hit-Stop: kurz anhalten, Effekte laufen weiter
    if (this.hitStop > 0) {
      this.hitStop -= dt;
      dt *= 0.08;
    }
    if (this.slowT > 0) {
      this.slowT -= dt;
      dt *= PARRY.slowK;
    }
    this.time += dt;
    this.msg.t -= dt;
    const h = this.hero;
    if (this.phase === 'play') {
      // Störsender: Waffen laden langsamer nach
      const jr = h.jam > 0 ? DEBUFF.jam.rate : 1;
      for (let i = 0; i < 4; i++) this.cds[i]! -= dt * jr;
      h.stun = Math.max(0, h.stun - dt);
      h.stunImm = Math.max(0, h.stunImm - dt);
      h.jam = Math.max(0, h.jam - dt);
      h.web = Math.max(0, h.web - dt);
      h.reflex = Math.max(0, h.reflex - dt);
      if (h.stun > 0 && Math.random() < dt * 16) {
        const a = this.time * 8 + Math.random() * 6.3;
        this.parts.push({ x: h.x + Math.cos(a) * 6, y: h.y + Math.sin(a) * 4, z: this.hz + 22, vx: -Math.sin(a) * 20, vy: Math.cos(a) * 14, vz: 0, t: 0.3, ch: '*', c: [255, 220, 90], fl: true });
      }
      if (h.jam > 0 && Math.random() < dt * 10) this.parts.push({ x: h.x + rnd(-5, 5), y: h.y + rnd(-3, 3), z: this.hz + rnd(6, 18), vx: rnd(-20, 20), vy: 0, vz: 30, t: 0.25, ch: '/', c: [90, 230, 255], fl: true });
      h.inv -= dt;
      h.dash -= dt;
      h.firing -= dt;
      h.slow = Math.max(0, h.slow - dt);
      h.over = Math.max(0, h.over - dt);
      h.turbo = Math.max(0, h.turbo - dt);
      h.shield = Math.max(0, h.shield - dt);
      h.shieldCD = Math.max(0, h.shieldCD - dt);
      h.parry = Math.max(0, h.parry - dt);
      if (h.burn > 0) {
        h.burn -= dt;
        if (h.shield <= 0 && !this.mech.acidProof) {
          const b = 3 * dmgMul(this.roomIndex) * FOE_DMG * dt * (h.ult > 0 ? ULT.taken : 1);
          h.hp -= b;
          this.lost += b;
        }
        if (Math.random() < dt * 10) this.parts.push({ x: h.x + rnd(-3, 3), y: h.y, z: this.hz + 12, vx: 0, vy: 0, vz: 20, t: 0.4, ch: '^', c: [120, 255, 80], fl: true });
        if (h.hp <= 0) this.die();
      }
      // Kill-Kombo läuft ab
      if (h.kc > 0) {
        h.kcT -= dt;
        if (h.kcT <= 0) {
          if (h.kc >= KILL_STEP) this.texts.push({ x: h.x, y: h.y, z: 34, s: `KOMBO ${h.kc}`, t: 1.2, c: [150, 200, 255] });
          h.kc = 0;
        }
      }
      this.updateUlt(dt, inp);
      // Schild: ein paar Sekunden alles blocken
      if (inp.shield && this.ht('noshield')) this.say('Ohne Deckung: kein Schild in diesem Lauf', 0.8);
      else if (inp.shield && h.shield <= 0 && h.shieldCD <= 0) {
        this.usedShield = true;
        h.shield = this.shieldDur();
        h.parry = PARRY.win;
        this.parried = false;
        h.shieldCD = h.shield + Math.max(SHIELD.min, SHIELD.cd - SHIELD.skill * save.skills.shield) * this.shieldK();
        // Schildnova: Druckwelle beim Einschalten
        const nv = upl('nova');
        if (nv) this.wave2(h.x, h.y, 36 + 6 * nv, (14 + 8 * nv) * this.pw(), 0.4, true);
        sfx.shield();
      } else if (inp.shield && h.shieldCD > 0 && h.shield <= 0) this.say(`Schild lädt: ${Math.ceil(h.shieldCD)} s`, 0.8);
      this.move(dt, inp);
      this.updateComps(dt, inp);
      // Feuern: das Bordgeschütz auf Knopfdruck, die Systeme von selbst, sobald ein Ziel in Reichweite ist
      this.ownShots = 0;
      for (const p of this.projs) if (!p.foe) this.ownShots++;
      if (h.stun <= 0) {
        if (inp.fire && this.cds[0]! <= 0 && this.lv(this.slots[0]!) > 0) this.fire(0, inp);
        for (let s = 1; s < 4; s++) {
          const w = this.slots[s]!;
          if (this.cds[s]! > 0 || this.lv(w) < 1 || (w === 'blades' && this.blades)) continue;
          const tg = this.sysTarget(this.sysReach(w));
          // kein Ziel: kurz warten, dann wieder suchen
          if (tg) this.fire(s, inp, tg);
          else this.cds[s] = 0.12;
        }
      }
      if (!(inp.fire && this.mainIs('gatling'))) this.heat = Math.max(0, this.heat - dt * 0.45);
      if (this.overheat && this.heat < 0.35) this.overheat = false;
      this.updatePod(dt);
      this.updateGadgets(dt);
      // Zielhilfe auch ohne Feuer
      if (!inp.fire && (inp.drag || inp.mouse)) {
        const tg = this.target(this.aimRange(), inp);
        this.aimPt = tg;
        h.a = tg.a;
      } else if (!inp.fire) this.aimPt = null;
      this.updateShots(dt);
      for (const d of this.delayed) {
        d.t -= dt;
        if (d.t <= 0) d.fn();
      }
      this.delayed = this.delayed.filter((d) => d.t > 0);
      // Luft des Themas
      const tp = this.th.part;
      if (tp && Math.random() < dt * 14) this.parts.push({ x: h.x + (Math.random() - 0.5) * 140, y: h.y + (Math.random() - 0.7) * 120, z: tp.vz < 0 ? 40 : 1, vx: (Math.random() - 0.5) * 6, vy: 0, vz: tp.vz, t: 2.5, ch: tp.ch, c: tp.c, fl: true });
      this.updateFoes(dt);
      this.updateEvents(dt);
      this.updateTele(dt);
      // Beute: rollt aus, Wertsachen kommen per Magnet
      const mag = this.magnet();
      // was beim Aufnehmen neu dazukommt (abgelegte Waffe), hängt hinten an der alten Liste und bleibt erhalten
      const pk = this.pickups,
        pn = pk.length;
      this.pickups = pk.filter((p) => {
        p.t -= dt;
        if (p.vx || p.vy) {
          const ox = p.x,
            oy = p.y;
          p.x += (p.vx ?? 0) * dt;
          p.y += (p.vy ?? 0) * dt;
          // nicht aus dem Feld und nicht in Brocken treiben
          if (this.stops(p.x, p.y)) {
            p.x = ox;
            p.y = oy;
            p.vx = p.vy = 0;
          }
          const k = Math.exp(-6 * dt);
          p.vx = (p.vx ?? 0) * k;
          p.vy = (p.vy ?? 0) * k;
          if (Math.abs(p.vx) + Math.abs(p.vy) < 2) p.vx = p.vy = 0;
        }
        const d = Math.hypot(p.x - h.x, p.y - h.y);
        const val = VALUABLE.includes(p.kind);
        // abgelegte Waffe: erst nach kurzer Zeit wieder aufnehmbar, und erst wenn du einmal weg warst
        if (p.wait !== undefined) {
          if (p.wait > 0) {
            p.wait = Math.max(0, p.wait - dt);
            if (d < 12 && p.away) p.wait = Math.max(p.wait, 0.05);
            return p.t > 0;
          }
          // Sperre vorbei und du stehst nicht mehr drauf: ab jetzt normal aufnehmbar
          delete p.wait;
        }
        if (val && (p.vac || d < mag)) {
          p.s = (p.s ?? 40) + 520 * dt;
          const st = Math.min(d, p.s * dt);
          p.x += ((h.x - p.x) / (d || 1)) * st;
          p.y += ((h.y - p.y) / (d || 1)) * st;
        }
        if (d < (val ? 8 : 12)) {
          this.collect(p);
          return false;
        }
        return p.t > 0;
      });
      if (pk.length > pn) this.pickups.push(...pk.slice(pn));
      // gesammelte Credits als eine Zahl zeigen
      if (this.crAcc > 0) {
        this.crAccT -= dt;
        if (this.crAccT <= 0) {
          this.texts.push({ x: h.x, y: h.y, z: 34, s: `+${this.crAcc} ¢`, t: 1, c: PICK_C.cr });
          this.crAcc = 0;
        }
      }
      // Selbstreparatur (Modul) und Nanokultur (Relikt)
      const rg = 0.006 * this.mk('regen') + 0.001 * relicLvl('labor');
      if (rg > 0 && h.hp < h.max) {
        this.regenAcc += h.max * rg * dt;
        if (this.regenAcc >= 1) {
          h.hp = Math.min(h.max, h.hp + Math.floor(this.regenAcc));
          this.regenAcc %= 1;
        }
      }
      // Wegweiser zum offenen Wurmloch
      this.exitPath = this.gateOpen ? this.line(h.x, h.y, this.room.gateX, 0, 90) : [];
      this.hunt(dt);
      // Wurmloch: wer hindurchfliegt, kommt im nächsten Sektor an
      if (this.gateOpen && h.y < -2 && Math.abs(h.x - this.room.gateX) < 10) {
        // liegengebliebene Wertsachen gehen mit
        for (const p of this.pickups) if (VALUABLE.includes(p.kind)) this.collect(p);
        this.run.rooms++;
        save.best = Math.max(save.best, this.roomIndex + 2);
        save.stats.best = Math.max(save.stats.best, this.roomIndex + 2);
        save.mbest[this.mechId] = Math.max(save.mbest[this.mechId] ?? 0, this.roomIndex + 2);
        if (this.run.daily) {
          const d = today();
          if (save.daily.d !== d) save.daily = { d, best: 0 };
          save.daily.best = Math.max(save.daily.best, this.roomIndex + 2);
        }
        h.hp = Math.min(h.max, h.hp + h.max * 0.1);
        store();
        // Demo: nach dem letzten Demo-Sektor ist Schluss, die Anzeige zeigt das Demo-Ende
        const goal = this.atGoal() ? this.goal : undefined;
        if (goal) {
          // Ankunft: der Ort kommt ins Logbuch, die Raststätte zieht dorthin
          const res = arriveAt(goal.id);
          this.arrival = { id: goal.id, ...res };
          this.run.legs++;
          this.run.cr += res.cr;
          this.run.frags += res.frags;
          if (res.first) this.run.found.push(goal.id);
        }
        if (DEMO && this.roomIndex + 1 >= DEMO_ROOMS) {
          this.demoDone = true;
          this.endRun();
        } else if (goal) {
          this.phase = 'arrived';
          sfx.relic();
        } else this.enterRoom(this.roomIndex + 1);
      }
      this.saveT -= dt;
      if (this.saveT <= 0) {
        this.saveT = 5;
        store();
      }
    } else if (this.phase === 'dead') {
      this.phaseT -= dt;
      if (this.phaseT <= 0) this.phase = 'debrief';
    }
    if (this.gateOpen) this.gateAnim = Math.min(1, this.gateAnim + dt / 1.2);
    // Effekte
    for (const b of this.bolts) b.t -= dt;
    this.bolts = this.bolts.filter((b) => b.t > 0);
    for (const k of this.spikes) k.t -= dt;
    this.spikes = this.spikes.filter((k) => k.t > 0);
    for (const s of this.slashes) s.t -= dt;
    this.slashes = this.slashes.filter((s) => s.t > 0);
    for (const r of this.rings) r.t -= dt;
    this.rings = this.rings.filter((r) => r.t > 0);
    for (const l of this.flashes) l.i -= dt * 3;
    this.flashes = this.flashes.filter((l) => l.i > 0);
    for (const p of this.parts) {
      p.t -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      // im Sektor fällt nichts: Teilchen treiben aus und werden dabei langsamer
      if (!p.fl) {
        const k = 1 - dt * 1.8;
        p.vx *= k;
        p.vy *= k;
        p.vz *= k;
      }
    }
    this.parts = this.parts.filter((p) => p.t > 0);
    if (this.parts.length > 500) this.parts.splice(0, this.parts.length - 500);
    for (const p of this.puffs) {
      p.t += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vx *= 1 - dt * 3;
      p.vy *= 1 - dt * 3;
      p.r += p.gr * dt * (1 - p.t / p.life);
    }
    this.puffs = this.puffs.filter((p) => p.t < p.life);
    for (const t of this.texts) {
      t.t -= dt;
      t.z += 18 * dt;
    }
    this.texts = this.texts.filter((t) => t.t > 0);
    this.shake = Math.max(0, this.shake - dt);
    if (!this.room) return;
    h.gz = this.gz(h.x, h.y);
    this.hz += (h.gz - this.hz) * Math.min(1, dt * 14);
    // Kamera: folgt dem Schiff auf beiden Achsen, schaut ein Stück in Flugrichtung und zum Wächter der Etappe
    let lx = h.mvx * CAM.look,
      ly = h.mvy * CAM.look;
    const ll = Math.hypot(lx, ly);
    if (ll > CAM.lead) {
      lx *= CAM.lead / ll;
      ly *= CAM.lead / ll;
    }
    const bo = this.room.boss ? this.boss() : null;
    if (bo) {
      const bx = bo.x - h.x,
        by = bo.y - h.y,
        bl = Math.hypot(bx, by) || 1,
        k = Math.min(CAM.boss, bl * 0.25) / bl;
      lx += bx * k;
      ly += by * k;
    }
    const ck = 1 - Math.exp(-dt * CAM.rate);
    this.cam.x += (this.camAt(h.x + lx, this.room.w) - this.cam.x) * ck;
    this.cam.y += (this.camAt(h.y + ly, this.room.h) - CAM.up - (this.hz * Z) / Q - this.cam.y) * ck;
  }

  /** Kamera an den Feldrändern: nah am Rand folgt sie nur noch mit CAM.give. Das Schiff rückt aus der Bildmitte, klebt aber nie am Bildrand. */
  private camAt(v: number, size: number): number {
    const e = CAM.edge;
    if (v < e) return e - (e - v) * CAM.give;
    if (v > size - e) return size - e + (v - size + e) * CAM.give;
    return v;
  }

  /** Abgasstrahl: Teilchen gegen die Flugrichtung, n Stück */
  private jet(n: number, a: number, v: number): void {
    const h = this.hero,
      c = ULT_C[this.mechId],
      z = this.hz + FLIGHT.lift + 3;
    for (let k = 0; k < n; k++) {
      const b = a + Math.PI + rnd(-0.35, 0.35),
        s = v * rnd(0.6, 1);
      this.parts.push({ x: h.x - Math.cos(a) * 5 + rnd(-1.5, 1.5), y: h.y - Math.sin(a) * 5 + rnd(-1.5, 1.5), z: z + rnd(-1.5, 1.5), vx: Math.cos(b) * s + h.mvx * 0.3, vy: Math.sin(b) * s + h.mvy * 0.3, vz: 0, t: rnd(0.22, 0.4), ch: '.', c: k % 3 ? c : [255, 255, 255], fl: true });
    }
  }

  /** Flug: Schub mit Trägheit. Tempo, Wenderate und Griff aus MECHS geben jedem Schiff seinen Charakter, Ausweichen ist ein Schubstoss. */
  private move(dt: number, inp0: InputState): void {
    const h = this.hero,
      M = this.mech;
    // Betäubt: keine Bewegung, kein Ausweichen
    const inp = h.stun > 0 ? { ...inp0, mx: 0, my: 0, dash: false } : inp0;
    if (this.hook) {
      this.hookStep(dt);
      return;
    }
    const ml = Math.min(1, Math.hypot(inp.mx, inp.my));
    const moveA = Math.atan2(inp.my, inp.mx);
    const sp = M.speed * (1 + MECH_LVL.speed * (mechLvl(this.mechId) - 1)) * (1 + 0.04 * save.skills.speed) * (1 + 0.08 * this.mk('speed')) * (h.slow > 0 ? 0.55 : 1) * (this.mainIs('saw') && h.firing > 0 ? 0.8 : 1) * (h.ult > 0 ? ULT.speed : 1);
    if (inp.dash && this.dashCD <= 0) {
      h.da = this.mechId === 'rover' ? h.b : ml > 0.12 ? moveA : h.a + Math.PI;
      if (this.mechId === 'falcon') for (let k = 0; k < 8; k++) this.part(h.x, h.y, this.hz + 8, 40, '.', [255, 220, 140]);
      if (this.mechId === 'prism') this.lightJump(h.da);
      if (this.mechId === 'driller') {
        for (let k = 0; k < 14; k++) this.part(h.x, h.y, this.hz + 1, 50, k % 2 ? '.' : '*', ROCK);
        this.shake = Math.max(this.shake, 0.12);
        sfx.thump();
      }
      h.dash = M.dash;
      this.dashN++;
      h.inv = Math.max(h.inv, M.dash + 0.08);
      this.dashCD = M.dashCD * (1 - 0.03 * relicLvl('eis')) * (1 - 0.15 * this.mk('dash')) * (1 - CV.hook.dash(this.compLv('hook')));
      if (this.mk('reflex')) h.reflex = 1.5;
      sfx.dash();
    }
    this.dashCD -= dt;
    let tvx = 0,
      tvy = 0;
    // Schiffe mit Wenderate drehen erst den Bug zum Kurs, der Schub wirkt nach vorn
    const nose = Number.isFinite(M.turn);
    // Brecher: Stampfer am Ende des Ausweichens
    if (this.mechId === 'breaker' && h.dash <= 0 && this.wasDash) {
      this.wave2(h.x, h.y, 34, this.autoDmg(16), 0.5, false);
      this.rings.push({ x: h.x, y: h.y, r: 34, t: 0.3, life: 0.3, c: [255, 190, 120] });
      for (let k = 0; k < 12; k++) this.part(h.x, h.y, 1, 60, '.', [200, 180, 150]);
      this.shake = Math.max(this.shake, 0.2);
      sfx.thump();
    }
    // Bohrer: taucht mit einem Beben wieder auf
    if (this.mechId === 'driller' && h.dash <= 0 && this.wasDash) {
      this.wave2(h.x, h.y, BURROW.r, this.autoDmg(BURROW.dmg), BURROW.stun, false);
      this.rockSpikes(h.x, h.y, BURROW.r * 0.7, 8);
      this.shake = Math.max(this.shake, 0.3);
      this.hitStop = Math.max(this.hitStop, 0.05);
    }
    // Bastion: nach dem Stellungswechsel sofort verankert
    if (this.mechId === 'bastion' && h.dash <= 0 && this.wasDash) this.still = BRACE.t;
    this.wasDash = h.dash > 0;
    if (h.dash > 0 && this.mechId === 'driller' && Math.random() < dt * 30) this.parts.push({ x: h.x + rnd(-4, 4), y: h.y + rnd(-3, 3), z: this.hz + 1, vx: rnd(-20, 20), vy: rnd(-14, 14), vz: 30, t: 0.4, ch: Math.random() < 0.5 ? '.' : '*', c: ROCK });
    // Kryo: Eisspur beim Ausweichen
    if (h.dash > 0 && this.mechId === 'cryo') {
      this.iceT -= dt;
      if (this.iceT <= 0 && this.zones.length < 60) {
        this.iceT = 0.05;
        this.zones.push({ x: h.x, y: h.y, r: 9, t: 2.5, max: 2.5, dps: this.autoDmg(4), c: ICE, kind: 'ice', tick: 0, chill: 0.8 });
      }
    }
    if (h.dash > 0) {
      const ds = DASH_V[this.mechId];
      tvx = Math.cos(h.da) * ds;
      tvy = Math.sin(h.da) * ds;
      // Schubstoss: dichter Abgasstrahl
      this.jetT += dt * FLIGHT.boost;
      // Rammstoss: wer im Weg steht, wird weggestossen und taumelt
      for (const f of this.foes) {
        if (f.dead || f.def.loot || f.def.ai === 'boss' || f.shoved === this.dashN) continue;
        if (Math.hypot(f.x - h.x, f.y - h.y) > SHOVE.r + f.def.r) continue;
        f.shoved = this.dashN;
        const k = (f.kind === 'heavy' ? SHOVE.heavy : 1) * (this.has(f, 'armored') ? 0.7 : 1);
        f.vx += Math.cos(h.da) * SHOVE.v * k;
        f.vy += Math.sin(h.da) * SHOVE.v * k;
        if (f.st !== 'charge') {
          f.st = 'stagger';
          f.t = SHOVE.t;
        }
        this.rings.push({ x: f.x, y: f.y, r: f.def.r + 4, t: 0.25, life: 0.25, c: [255, 220, 120] });
        this.texts.push({ x: f.x, y: f.y, z: f.def.top + 4, s: 'STOSS', t: 0.6, c: [255, 220, 120] });
        this.shake = Math.max(this.shake, 0.06);
      }
      // Kanonenboot rammt
      if (this.mechId === 'rover')
        for (const f of this.nearFoes(h.x, h.y, 16))
          if (f.hitT > 0.4) this.hitFoe(f, 25 * this.pw() * lvlMul(mechLvl('rover')), Math.cos(h.da) * 200, Math.sin(h.da) * 200, { stun: 0.6 });
      h.mvx = tvx;
      h.mvy = tvy;
    } else {
      const on = ml > 0.12;
      if (on) {
        let fwd = ml * sp;
        if (nose) {
          let dA = moveA - h.b;
          while (dA > Math.PI) dA -= Math.PI * 2;
          while (dA < -Math.PI) dA += Math.PI * 2;
          h.b += Math.max(-M.turn * dt, Math.min(M.turn * dt, dA));
          fwd *= Math.max(0, Math.cos(dA));
        } else h.b = moveA;
        tvx = Math.cos(h.b) * fwd;
        tvy = Math.sin(h.b) * fwd;
        this.jetT += dt * FLIGHT.jet * ml;
      }
      // Trägheit: hoher Griff packt sofort zu, niedriger gleitet lang. Ohne Schub trägt das Schiff weiter.
      const k = 1 - Math.exp(-dt * FLIGHT.accel * M.grip * (on ? 1 : FLIGHT.coast));
      h.mvx += (tvx - h.mvx) * k;
      h.mvy += (tvy - h.mvy) * k;
    }
    // Triebwerkslicht folgt dem Schub
    this.thrust += ((h.dash > 0 ? 1.6 : ml > 0.12 ? ml : 0) - this.thrust) * Math.min(1, dt * 10);
    // Abgasstrahl, nicht während der Bohrer abgetaucht ist
    if (this.jetT >= 1) {
      const n = Math.floor(this.jetT);
      this.jetT -= n;
      if (!this.burrowed()) this.jet(Math.min(n, 6), h.dash > 0 ? h.da : h.b, h.dash > 0 ? 70 : 40);
    }
    if (h.firing <= 0 && !inp.drag && !inp.mouse && Math.hypot(h.mvx, h.mvy) > 5) h.a = nose ? h.b : Math.atan2(h.mvy, h.mvx);
    h.x += (h.mvx + h.vx) * dt;
    h.y += (h.mvy + h.vy) * dt;
    // Bastion: Stillstand zählt, das Verankern zeigt sich mit Staub
    if (this.mechId === 'bastion') {
      const was = this.braced();
      this.still = Math.hypot(h.mvx, h.mvy) < 6 && h.dash <= 0 ? this.still + dt : 0;
      if (!was && this.braced()) {
        for (let k = 0; k < 10; k++) this.part(h.x, h.y, this.hz + 1, 40, '.', [190, 200, 170]);
        this.rings.push({ x: h.x, y: h.y, r: 14, t: 0.25, life: 0.25, c: [150, 255, 130] });
        sfx.thump();
      }
    }
    const k = Math.exp(-9 * dt);
    h.vx *= k;
    h.vy *= k;
    // grosse Gegner und Asteroiden schieben das Schiff weg
    for (const f of this.foes) {
      if (f.dead || f.def.float) continue;
      const dx = h.x - f.x,
        dy = h.y - f.y,
        d = Math.hypot(dx, dy),
        mn = f.def.r + 4;
      if (d < mn && d > 0.01 && (f.def.ai === 'boss' || f.def.ai === 'static')) {
        h.x = f.x + (dx / d) * mn;
        h.y = f.y + (dy / d) * mn;
      }
    }
    // Sog des offenen Wurmlochs: nah davor zieht es das Schiff sanft hinein
    if (this.gateOpen && this.gateAnim >= 1) {
      const dx = this.room.gateX - h.x,
        dy = -8 - h.y,
        d = Math.hypot(dx, dy) || 1;
      if (d < WORM.r) {
        const k = ((1 - d / WORM.r) * WORM.pull * dt) / d;
        h.vx += dx * k;
        h.vy += dy * k;
      }
    }
    this.collide(h, this.mechId === 'breaker' ? 6 : 5, this.gateOpen);
  }

  // ---------- Für den Renderer ----------
  sprites(): Sprite[] {
    const md = this.md,
      r = this.room,
      out: Sprite[] = [];
    // Das Wurmloch zeichnet der Renderer aus room.gateX, gateOpen und gateAnim: kein Modell
    for (const p of r.props) {
      const pm = md[p.m] as Model | Model[];
      const m = Array.isArray(pm) ? dir(pm, p.a ?? 0) : pm;
      const g0 = this.gz(p.x, p.y);
      // Bojen wiegen sich leicht
      const bob = p.m === 'buoy' ? Math.round(Math.sin(this.time * 1.6 + p.x) * 1.5) : 0;
      out.push({ m, x: p.x, y: p.y, z: (p.z ?? 0) + g0 + bob, g: g0, sh: p.r ? p.r + 2 : 0 });
    }
    for (const e of this.events) {
      const g0 = this.gz(e.x, e.y);
      if (e.kind === 'shrine') out.push({ m: md.shrine, x: e.x, y: e.y, z: g0 - (e.done ? 8 : 0), g: g0, sh: 6 });
      else if (e.kind === 'altar') out.push({ m: md.altar, x: e.x, y: e.y, z: g0, g: g0, sh: 8 });
      else if (e.kind === 'trader' && !e.done) out.push({ m: md.trader, x: e.x, y: e.y, z: g0 + 14 + Math.round(Math.sin(this.time * 2.5) * 2), g: g0, sh: 6 });
    }
    for (const p of this.pickups) if (p.kind === 'repair') out.push({ m: md.potion, x: p.x, y: p.y, z: this.gz(p.x, p.y) + Math.round(1 + Math.sin(this.time * 3)), g: this.gz(p.x, p.y), sh: 3 });
    for (const f of this.foes) {
      if (f.dead || !this.visible(f)) continue;
      // Bilder der Maschinen: drehende oder pulsierende Teile im festen Takt, nie Schritte; Asteroiden haben nur eins
      const step = f.def.loot ? 0 : (Math.floor(this.time * FLIGHT.spin + f.id * 0.37) % 3) - 1;
      const up = f.st === 'windup' || (f.def.ai === 'flyer' && f.st === 'recover');
      if (f.rv) {
        // Rivale: sein Schiff im Rivalen-Lack, verwandelt ab halbem Leben
        const R = f.rv,
          id = R.mech,
          set = md.rival(id, R.ult > 0, this.roomIndex >= 20 ? 2 : 1),
          g0 = this.gz(f.x, f.y),
          lift = FLIGHT.lift + Math.round(Math.sin(this.time * 2.4 + 1) * FLIGHT.bob);
        if (R.dash <= 0 || Math.sin(this.time * 40) > 0) out.push({ m: dir(set[step + 1]!, f.a), x: f.x, y: f.y, z: g0 + lift, g: g0, sh: 7 });
        continue;
      }
      const fm = md.foe[f.kind];
      const fl = f.lift ?? f.def.float;
      // alles im Feld schwebt: Flieger hoch, der Rest wiegt sich knapp über der Ebene
      const z = fl ? Math.round(fl + Math.sin(this.time * 4 + f.id) * 2) : f.def.ai === 'boss' ? 0 : Math.round(1 + Math.sin(this.time * 2.2 + f.id));
      const g0 = this.gz(f.x, f.y);
      out.push({ m: dir(up ? fm.up : fm.walk[step + 1], f.a), x: f.x, y: f.y, z: z + g0, g: g0, sh: f.def.sh });
    }
    for (const k of this.spikes) {
      // steigt schnell auf, steht, sinkt zurück
      const q = 1 - k.t / k.life,
        up = q < 0.2 ? q / 0.2 : q > 0.75 ? (1 - q) / 0.25 : 1;
      const g0 = this.gz(k.x, k.y);
      out.push({ m: k.crys ? md.cspike : md.rspike, x: k.x, y: k.y, z: g0 - Math.round((1 - up) * (k.crys ? 14 : 13)), g: g0, sh: 0 });
    }
    for (const t of this.turrets) {
      const g0 = this.gz(t.x, t.y),
        rise = Math.min(1, (t.evo ? 16 : TURRET.life) - t.t) * 4;
      out.push({ m: dir(md.pturret, t.a), x: t.x, y: t.y, z: g0 - Math.max(0, Math.round(4 - rise)), g: g0, sh: 4 });
    }
    if (this.phase === 'play')
      for (const [mx, my, m] of this.mirrorPos()) if (m.t > 1 || Math.sin(this.time * 30) > 0) out.push({ m: md.mirror, x: mx, y: my, z: this.hz + 10 + Math.round(Math.sin(this.time * 4 + m.a) * 2), g: this.hz, sh: 3 });
    const h = this.hero;
    if (this.phase === 'play') {
      // Begleiter schweben neben dir, beim Auslösen hüpfen sie kurz
      for (const c of this.comps) {
        const g0 = this.gz(c.x, c.y);
        out.push({ m: dir(md.comp[c.id], h.a), x: c.x, y: c.y, z: Math.max(g0, this.hz) + 11 + Math.round(Math.sin(this.time * 3 + c.slot * 2) * 1.5 + c.act * 8), g: g0, sh: 3 });
      }
      // Trugbild: dein Schiff als flackernde Kopie
      const L = this.lure;
      if (L && (L.t > 0.8 || Math.sin(this.time * 30) > 0) && Math.sin(this.time * 17) > -0.6) {
        const g0 = this.gz(L.x, L.y);
        out.push({ m: dir(md.hero(this.mechId, false, tierOf(mechLvl(this.mechId)))[1]!, Math.atan2(L.y - h.y, L.x - h.x)), x: L.x, y: L.y, z: g0, g: g0, sh: 7 });
      }
    }
    if (this.phase === 'play' || this.phase === 'hangar' || (this.phase === 'dead' && this.phaseT > 1.6)) {
      const id = this.mechId,
        ult = h.ult > 0 && this.phase === 'play';
      const set = md.hero(id, ult, tierOf(mechLvl(id)));
      const a = h.firing > 0 || this.aimPt ? h.a : Number.isFinite(this.mech.turn) ? h.b : h.a;
      // jedes Schiff fliegt: das Bild folgt dem Schub (Triebwerk flackert), ohne Schub ruht es auf dem mittleren; dazu ein leichtes Wiegen
      const fr = this.thrust > 0.15 && this.phase === 'play' ? Math.floor(this.time * (FLIGHT.flick + this.thrust * 8)) % 3 : 1;
      let lift = FLIGHT.lift + Math.round(Math.sin(this.time * 2.4) * FLIGHT.bob);
      // Bohrer abgetaucht: nur Trümmer (Teilchen), kein Schiff
      if (this.burrowed() && this.phase === 'play') return out;
      if (id === 'weaver' && h.dash > 0) lift += Math.round(Math.sin(Math.PI * Math.min(1, 1 - h.dash / this.mech.dash)) * 12);
      if (h.inv <= 0 || h.dash > 0 || Math.sin(this.time * 40) > 0) out.push({ m: dir(set[fr]!, a), x: h.x, y: h.y, z: this.hz + lift, g: this.hz, sh: id === 'rover' || id === 'breaker' ? 9 : 7, hero: true });
    }
    return out;
  }

  lights(): Light[] {
    const out: Light[] = [];
    const h = this.hero;
    // das Schiff trägt sein eigenes Licht, das Triebwerk glüht mit dem Schub
    out.push({ x: h.x, y: h.y, r: this.dark ? 95 : 80, i: this.dark ? 1 : 0.8, c: [0.85, 0.92, 1.1] });
    if (this.thrust > 0.05 && !this.burrowed()) {
      const c = ULT_C[this.mechId],
        a = h.dash > 0 ? h.da : h.b;
      out.push({ x: h.x - Math.cos(a) * 7, y: h.y - Math.sin(a) * 7, r: 20 + this.thrust * 16, i: 0.5 * this.thrust, c: [c[0] / 200, c[1] / 200, c[2] / 200] });
    }
    if (h.ult > 0) {
      const c = this.ultC();
      out.push({ x: h.x, y: h.y, r: 56, i: 1 + Math.sin(this.time * 8) * 0.2, c: [c[0] / 200, c[1] / 200, c[2] / 200] });
    }
    if (h.shield > 0) out.push({ x: h.x, y: h.y, r: 34, i: 0.7, c: [0.3, 0.8, 1.3] });
    for (const t of this.turrets) out.push({ x: t.x, y: t.y, r: 22, i: 0.6, c: [0.5, 1.2, 0.5] });
    for (const w of this.walls) out.push({ x: w.x, y: w.y, r: w.len * 0.8, i: 0.5 * Math.min(1, w.t), c: [0.5, 1.3, 0.6] });
    for (const [mx, my] of this.mirrorPos()) out.push({ x: mx, y: my, r: 26, i: 0.7, c: [1.2, 0.7, 1.2] });
    for (const c of this.comps) {
      const k = COMPS[c.id].c;
      out.push({ x: c.x, y: c.y, r: 20 + c.act * 30, i: 0.6 + c.act, c: [k[0] / 220, k[1] / 220, k[2] / 220] });
    }
    if (this.lure) out.push({ x: this.lure.x, y: this.lure.y, r: 44, i: 0.8 + Math.sin(this.time * 6) * 0.2, c: [1.2, 0.7, 0.3] });
    const rv = this.rival();
    if (rv?.rv) out.push({ x: rv.x, y: rv.y, r: rv.rv.shield > 0 ? 40 : rv.rv.ult > 0 ? 50 : 30, i: rv.rv.shield > 0 ? 1.1 : 0.7 + (rv.rv.ult > 0 ? Math.sin(this.time * 8) * 0.2 : 0), c: rv.rv.shield > 0 ? [1.4, 0.5, 0.7] : [1.3, 0.3, 0.35] });
    if (this.buffT > 0) out.push({ x: h.x, y: h.y, r: 40, i: 0.6 + Math.sin(this.time * 10) * 0.15, c: [0.5, 1.3, 0.6] });
    // höchstens die 14 neuesten Blitze: Licht wird je Bildpunkt gerechnet, viele grosse Blitze kosten viel
    out.push(...(this.flashes.length > 14 ? this.flashes.slice(-14) : this.flashes));
    // Bojen und Kristalle leuchten, im Kernschatten nur schwach
    const dim = this.dark ? 0.5 : 1;
    for (const p of this.room.props)
      if (p.light) {
        const fl = (0.9 + Math.sin(this.time * 3 + p.x) * 0.06) * dim;
        if (p.m === 'buoy') out.push({ x: p.x, y: p.y, r: 54 * (this.dark ? 0.7 : 1), i: fl, c: this.th.light });
        else if (!this.dark) out.push({ x: p.x, y: p.y, r: 32, i: fl, c: p.m === 'crystal' ? [1.0, 0.45, 1.4] : [0.4, 0.9, 1.1] });
      }
    // Wurmloch: als Riss flackert es schwach und unruhig, aufgerissen strahlt es weit ins Feld
    const gt = this.gateAnim,
      rift = 0.24 + 0.16 * Math.sin(this.time * 9 + Math.sin(this.time * 2.3) * 3);
    out.push({ x: this.room.gateX, y: 6, r: 26 + gt * 64, i: rift * (1 - gt) + gt * (1.2 + Math.sin(this.time * 4) * 0.12), c: [0.6 + gt * 0.15, 0.5 + gt * 0.55, 1.25 + gt * 0.1] });
    for (const e of this.events) {
      if (e.done && !e.armed) continue;
      const c = EVENTS[e.kind].c;
      out.push({ x: e.x, y: e.y, r: 48, i: 0.9 + Math.sin(this.time * 3) * 0.15 + e.q, c: [c[0] / 200, c[1] / 200, c[2] / 200] });
    }
    for (const b of this.bolts) {
      const p = b.pts[b.pts.length - 1];
      out.push({ x: p[0], y: p[1], r: 50, i: (b.t / b.life) * 1.1, c: [b.c[0] / 220, b.c[1] / 220, b.c[2] / 220] });
    }
    for (const p of this.projs) if (p.kind === 'rocket' || p.kind === 'orb' || p.kind === 'lob' || p.kind === 'meteor' || (p.kind === 'e' && p.shot === 'violet')) out.push({ x: p.x, y: p.y, r: 36, i: 0.9, c: [p.c[0] / 220, p.c[1] / 220, p.c[2] / 220] });
    // höchstens zehn Flächen leuchten (die neuesten), sonst wird das Licht bei vielen Flächen teuer
    for (let k = this.zones.length - 1; k >= Math.max(0, this.zones.length - 10); k--) {
      const z = this.zones[k]!;
      out.push({ x: z.x, y: z.y, r: z.r * 1.5, i: 0.5 * Math.min(1, z.t), c: [z.c[0] / 250, z.c[1] / 250, z.c[2] / 250] });
    }
    for (const f of this.foes) {
      if (f.dead) continue;
      if (f.kind === 'core') out.push({ x: f.x, y: f.y + 6, r: this.coreOpen > 0 ? 130 : 100, i: (this.coreOpen > 0 ? 1.8 : 1.1) + Math.sin(this.time * 4) * 0.2, c: [1.4, 0.5, 0.25] });
      if (f.kind === 'abyss') out.push({ x: f.x, y: f.y + 10, r: this.coreOpen > 0 ? 120 : 90, i: (this.coreOpen > 0 ? 1.6 : 0.9) + Math.sin(this.time * 3) * 0.15, c: [0.35, 0.9, 1.4] });
      else if (f.kind === 'quartz') out.push({ x: f.x, y: f.y + 10, r: 100, i: 1 + Math.sin(this.time * 3) * 0.15, c: [1.0, 0.45, 1.4] });
      else if (f.kind === 'cruiser') out.push({ x: f.x, y: f.y + 6, r: this.coreOpen > 0 ? 110 : 80, i: (this.coreOpen > 0 ? 1.5 : 0.9) + Math.sin(this.time * 5) * 0.1, c: [1.3, 0.75, 0.35] });
      else if (f.kind === 'pylon') out.push({ x: f.x, y: f.y, r: 34, i: 0.8 + Math.sin(this.time * 4 + f.id) * 0.2, c: [0.9, 0.5, 1.3] });
      else if (f.def.ai === 'boss') out.push({ x: f.x, y: f.y + 10, r: 90, i: 0.9 + Math.sin(this.time * 3) * 0.15, c: [1.2, 0.35, 0.25] });
      else if (f.elite.length && this.visible(f)) {
        const c = AFFIXES[f.elite[0]].c;
        out.push({ x: f.x, y: f.y, r: 26, i: 0.8 + Math.sin(this.time * 5 + f.id) * 0.2, c: [c[0] / 200, c[1] / 200, c[2] / 200] });
      }
    }
    for (const w of this.tele) out.push({ x: w.kind === 'beam' || w.kind === 'snipe' || w.kind === 'charge' ? w.tx : w.x, y: w.kind === 'beam' || w.kind === 'snipe' || w.kind === 'charge' ? w.ty : w.y, r: 30, i: (1 - w.t / w.max) * 0.8, c: [w.c[0] / 200, w.c[1] / 200, w.c[2] / 200] });
    for (const p of this.pickups) if (p.kind !== 'cr') out.push({ x: p.x, y: p.y, r: 22, i: 0.7, c: [PICK_C[p.kind][0] / 220, PICK_C[p.kind][1] / 220, PICK_C[p.kind][2] / 220] });
    // Asteroiden glühen nach Inhalt: grün Reparatur, rot Boost, violett Fragmente
    for (const f of this.foes)
      if (!f.dead && f.sig) {
        const c = SIG_C[f.sig];
        out.push({ x: f.x, y: f.y, r: f.kind === 'vault' ? 38 : 28, i: 1 + Math.sin(this.time * 3 + f.id) * 0.25, c: [c[0] / 200, c[1] / 200, c[2] / 200] });
      }
    // das Feld ist viel grösser als das Bild: nur Lichter in Bildnähe zählen
    const [vx, vu, vd] = CAM.view,
      cx = this.cam.x,
      cy = this.cam.y;
    const near = out.filter((l, k) => k === 0 || (Math.abs(l.x - cx) < vx + l.r && cy - l.y < vu + l.r && l.y - cy < vd + l.r));
    // Licht kostet je Pixel: nur die stärksten
    if (near.length > 26) {
      const keep = near.slice(0, 1);
      const rest = near.slice(1).sort((a, b) => b.i * b.r - a.i * a.r);
      return keep.concat(rest.slice(0, 25));
    }
    return near;
  }

  windups(): { x: number; y: number; z: number }[] {
    return this.foes.filter((f) => !f.dead && f.st === 'windup' && f.def.ai !== 'boss' && this.visible(f)).map((f) => ({ x: f.x, y: f.y, z: f.def.top + (f.def.float ?? 0) + 8 }));
  }
  /** Namen der Elite-Gegner */
  labels(): { x: number; y: number; z: number; s: string; c: RGB; hp: number }[] {
    return this.foes
      .filter((f) => !f.dead && f.elite.length && f.def.ai !== 'boss' && this.visible(f))
      .map((f) => ({ x: f.x, y: f.y, z: f.def.top + (f.def.float ?? 0) + 4, s: f.elite.map((a) => AFFIXES[a].name).join(' · '), c: AFFIXES[f.elite[0]].c, hp: f.hp / f.max }));
  }
  pickColor(k: PickKind): RGB {
    return PICK_C[k];
  }
}
