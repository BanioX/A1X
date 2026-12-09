// Gegnerarten als Daten: Sonden des Schwarms, Asteroiden mit Beute, Wächter. Das Verhalten (ai) bestimmt, wie game.ts sie steuert (siehe AI_INFO).
// Alles fliegt: Sonden mit `float` schweben frei über dem Treibgut, alle anderen hebt ihr Modell auf die Flugebene (models.ts).
import type { RGB } from './models';

export type FoeKind = 'soldier' | 'guard' | 'heavy' | 'drone' | 'sdrone' | 'spider' | 'tank' | 'sapper' | 'turret' | 'sniper' | 'medic' | 'jammer' | 'carrier' | 'mite' | 'warden' | 'ram' | 'howitzer' | 'nexus' | 'rival' | 'pylon' | 'crate' | 'crate2' | 'vault' | 'tnt' | 'titan' | 'queen' | 'siege' | 'abyss' | 'cruiser' | 'quartz' | 'core';

/** Plasma-Farben: rot schnell, grün Säure, blau verlangsamt, violett sucht */
export type Shot = 'red' | 'green' | 'blue' | 'violet';
/** Grundhärte aller Gegner: Leben und Schaden (Balance gegen zu leichte Läufe) */
export const FOE_HP = 1.3;
export const FOE_DMG = 1.2;
export const SHOT_C: Record<Shot, RGB> = { red: [255, 70, 60], green: [110, 255, 90], blue: [90, 160, 255], violet: [200, 110, 255] };
export const SHOT_INFO: Record<Shot, string> = { red: 'rot, schnell', green: 'grün, hinterlässt eine Säurewolke', blue: 'blau, verlangsamt', violet: 'violett, sucht dich' };

/** Härte mit der Tiefe (Raum-Index ab 0): Leben, Schaden, Credits */
export const hpMul = (i: number): number => 1 + 0.12 * i + 0.004 * i * i;
export const dmgMul = (i: number): number => 1 + 0.05 * i;
export const crMul = (i: number): number => 1 + 0.1 * i;
/** Sonderfaktoren: Bosse und Schwarm-Gegner mit weniger Leben, Asteroiden wachsen langsamer, EXP mit der Tiefe, Elite-Bonus auf Credits und EXP */
export const SCALE = { boss: 0.8, swarm: 0.6, crate: 0.05, xp: 0.08, eliteCr: 3, eliteXp: 2.5 };
export const xpMul = (i: number): number => 1 + SCALE.xp * i;

/** Elite-Chance je Gegner: steigt mit der Tiefe bis zur Kappe, Übertaktung kommt dazu, Elite-Trupp verdreifacht */
export const ELITE = { base: 0.04, step: 0.008, cap: 0.35, max: 0.7, room: 3 };
export const eliteChance = (i: number, ocAdd: number, eliteRoom: boolean): number => Math.min(ELITE.max, (Math.min(ELITE.cap, ELITE.base + i * ELITE.step) + ocAdd) * (eliteRoom ? ELITE.room : 1));

export interface FoeDef {
  name: string;
  ai: 'melee' | 'ranged' | 'caster' | 'flyer' | 'bomber' | 'rocket' | 'sniper' | 'medic' | 'jammer' | 'static' | 'boss';
  hp: number;
  r: number;
  ht: number;
  top: number;
  sense: number;
  want: number;
  speed: number;
  trig: number;
  reach: number;
  windup: number;
  recover: number;
  dmg: number;
  shot?: Shot;
  /** Schildplatte vorne: Geschosse prallen ab */
  shield?: boolean;
  float?: number;
  sh: number;
  /** Asteroid mit Beute: treibt, gibt Beute, zählt nicht zum Räumen */
  loot?: boolean;
  /** Gasbrocken: explodiert beim Zerstören mit diesem Radius, trifft alle, auch dich */
  blast?: number;
  /** Trägersonde: setzt beim Zerbrechen so viele Splitterlinge frei */
  brood?: number;
  /** Schirmdrohne: gibt einem Verbündeten eine Barriere mit diesem Anteil seines Lebens (statt zu reparieren) */
  ward?: number;
  /** Wächter: Zwischenboss in Raum 3 jedes Abschnitts (ai 'boss', eigene Beute, kein Relikt) */
  mini?: boolean;
  /** Rivale: ein anderer Mech im Duell (Modell und Waffen kommen vom Mech, siehe rivals.ts) */
  rival?: boolean;
  /** Credits und EXP beim Zerstören */
  cr: number;
  xp: number;
}

/** Verhalten in Worten */
export const AI_INFO: Record<FoeDef['ai'], string> = {
  melee: 'umkreist dich, greift einzeln an',
  ranged: 'hält Abstand, schiesst Plasma',
  caster: 'hält Abstand, feuert suchende Kugeln, springt weg',
  flyer: 'schwebt, stürzt sich auf dich',
  bomber: 'fliegt auf dich zu und explodiert',
  rocket: 'hält Abstand, feuert Raketensalven mit Warnkreisen',
  sniper: 'weit weg, Laservisier, dann ein harter Strahl',
  medic: 'repariert Verbündete oder gibt ihnen eine Barriere, flieht vor dir',
  jammer: 'hält Abstand, lädt einen Störimpuls: deine Waffen feuern kurz halb so schnell',
  static: 'bewegt sich nicht',
  boss: 'eigener Ablauf',
};

export const FOES: Record<FoeKind, FoeDef> = {
  soldier: { name: 'Jägersonde', ai: 'ranged', hp: 45, r: 7, ht: 16, top: 16, sense: 110, want: 80, speed: 34, trig: 0, reach: 0, windup: 0.7, recover: 1.4, dmg: 9, shot: 'red', sh: 6, cr: 4, xp: 6 },
  guard: { name: 'Schildsonde', ai: 'ranged', hp: 70, r: 8, ht: 16, top: 16, sense: 100, want: 60, speed: 28, trig: 0, reach: 0, windup: 0.9, recover: 1.6, dmg: 8, shot: 'blue', shield: true, sh: 7, cr: 6, xp: 9 },
  heavy: { name: 'Rammsonde', ai: 'melee', hp: 160, r: 10, ht: 18, top: 17, sense: 80, want: 50, speed: 30, trig: 22, reach: 28, windup: 0.9, recover: 0.9, dmg: 20, sh: 9, cr: 10, xp: 15 },
  drone: { name: 'Sturzdrohne', ai: 'flyer', hp: 26, r: 6, ht: 8, top: 8, sense: 100, want: 44, speed: 64, trig: 0, reach: 10, windup: 0.45, recover: 0.9, dmg: 8, float: 7, sh: 4, cr: 3, xp: 4 },
  sdrone: { name: 'Plasmadrohne', ai: 'caster', hp: 40, r: 7, ht: 10, top: 10, sense: 120, want: 85, speed: 32, trig: 0, reach: 0, windup: 0.9, recover: 2, dmg: 12, shot: 'violet', float: 6, sh: 5, cr: 5, xp: 7 },
  spider: { name: 'Zangensonde', ai: 'melee', hp: 40, r: 7, ht: 16, top: 16, sense: 90, want: 30, speed: 52, trig: 16, reach: 19, windup: 0.45, recover: 0.6, dmg: 9, sh: 7, cr: 3, xp: 5 },
  tank: { name: 'Raketenfregatte', ai: 'rocket', hp: 120, r: 9, ht: 16, top: 17, sense: 140, want: 100, speed: 22, trig: 0, reach: 0, windup: 1.2, recover: 3.2, dmg: 14, sh: 9, cr: 9, xp: 13 },
  sapper: { name: 'Suchmine', ai: 'bomber', hp: 22, r: 6, ht: 16, top: 18, sense: 90, want: 0, speed: 62, trig: 14, reach: 26, windup: 0.7, recover: 0, dmg: 24, sh: 5, cr: 3, xp: 4 },
  turret: { name: 'Wachsatellit', ai: 'static', hp: 90, r: 7, ht: 16, top: 16, sense: 130, want: 0, speed: 0, trig: 0, reach: 0, windup: 0.8, recover: 1.1, dmg: 8, shot: 'green', sh: 6, cr: 6, xp: 8 },
  sniper: { name: 'Lanzensonde', ai: 'sniper', hp: 40, r: 7, ht: 16, top: 16, sense: 170, want: 130, speed: 30, trig: 0, reach: 0, windup: 1.3, recover: 2.4, dmg: 22, sh: 6, cr: 7, xp: 9 },
  jammer: { name: 'Störsonde', ai: 'jammer', hp: 48, r: 7, ht: 12, top: 13, sense: 130, want: 95, speed: 30, trig: 0, reach: 0, windup: 1.1, recover: 5, dmg: 4, float: 5, sh: 5, cr: 7, xp: 8 },
  medic: { name: 'Wartungsdrohne', ai: 'medic', hp: 34, r: 6, ht: 8, top: 9, sense: 120, want: 90, speed: 40, trig: 0, reach: 0, windup: 0, recover: 1.5, dmg: 0, float: 7, sh: 4, cr: 6, xp: 7 },
  carrier: { name: 'Trägersonde', ai: 'melee', hp: 110, r: 9, ht: 18, top: 18, sense: 90, want: 40, speed: 24, trig: 20, reach: 24, windup: 0.8, recover: 1.1, dmg: 14, brood: 3, sh: 8, cr: 8, xp: 11 },
  mite: { name: 'Splitterling', ai: 'melee', hp: 9, r: 4, ht: 14, top: 14, sense: 130, want: 20, speed: 72, trig: 10, reach: 13, windup: 0.3, recover: 0.6, dmg: 4, sh: 3, cr: 1, xp: 1 },
  warden: { name: 'Schirmdrohne', ai: 'medic', hp: 40, r: 6, ht: 10, top: 10, sense: 120, want: 95, speed: 38, trig: 0, reach: 0, windup: 0, recover: 2.4, dmg: 0, float: 6, ward: 0.3, sh: 5, cr: 7, xp: 8 },
  crate: { name: 'Erzasteroid', ai: 'static', hp: 20, r: 6, ht: 16, top: 18, sense: 0, want: 0, speed: 0, trig: 0, reach: 0, windup: 0, recover: 0, dmg: 0, loot: true, sh: 6, cr: 0, xp: 0 },
  crate2: { name: 'Reicher Asteroid', ai: 'static', hp: 52, r: 6, ht: 16, top: 18, sense: 0, want: 0, speed: 0, trig: 0, reach: 0, windup: 0, recover: 0, dmg: 0, loot: true, sh: 7, cr: 0, xp: 0 },
  vault: { name: 'Geode', ai: 'static', hp: 120, r: 8, ht: 18, top: 20, sense: 0, want: 0, speed: 0, trig: 0, reach: 0, windup: 0, recover: 0, dmg: 0, loot: true, sh: 9, cr: 0, xp: 0 },
  tnt: { name: 'Gasbrocken', ai: 'static', hp: 12, r: 5, ht: 16, top: 18, sense: 0, want: 0, speed: 0, trig: 0, reach: 0, windup: 0, recover: 0, dmg: 0, loot: true, blast: 30, sh: 5, cr: 0, xp: 0 },
  ram: { name: 'Rammbock', ai: 'boss', mini: true, hp: 460, r: 13, ht: 20, top: 20, sense: 999, want: 40, speed: 30, trig: 0, reach: 22, windup: 0.9, recover: 1.2, dmg: 20, sh: 12, cr: 140, xp: 100 },
  howitzer: { name: 'Geschützplattform', ai: 'boss', mini: true, hp: 520, r: 14, ht: 20, top: 20, sense: 999, want: 110, speed: 16, trig: 0, reach: 0, windup: 1, recover: 1.4, dmg: 14, sh: 12, cr: 150, xp: 100 },
  rival: { name: 'Rivale', ai: 'boss', mini: true, rival: true, hp: 400, r: 8, ht: 24, top: 36, sense: 999, want: 80, speed: 52, trig: 0, reach: 0, windup: 0.5, recover: 0.8, dmg: 9, sh: 7, cr: 160, xp: 120 },
  nexus: { name: 'Relaisknoten', ai: 'boss', mini: true, hp: 400, r: 11, ht: 14, top: 16, float: 4, sense: 999, want: 90, speed: 30, trig: 0, reach: 0, windup: 0.9, recover: 1.3, dmg: 10, shot: 'violet', sh: 10, cr: 150, xp: 100 },
  pylon: { name: 'Kristallsäule', ai: 'static', hp: 45, r: 6, ht: 16, top: 26, sense: 0, want: 0, speed: 0, trig: 0, reach: 0, windup: 0, recover: 0, dmg: 0, sh: 6, cr: 10, xp: 12 },
  cruiser: { name: 'Kreuzer', ai: 'boss', hp: 1150, r: 22, ht: 18, top: 62, float: 30, sense: 999, want: 0, speed: 22, trig: 0, reach: 0, windup: 1, recover: 1.3, dmg: 18, sh: 24, cr: 360, xp: 290 },
  quartz: { name: 'Kristallherz', ai: 'boss', hp: 1200, r: 18, ht: 44, top: 72, sense: 999, want: 0, speed: 0, trig: 0, reach: 0, windup: 1, recover: 1.3, dmg: 18, sh: 0, cr: 380, xp: 300 },
  titan: { name: 'Koloss', ai: 'boss', hp: 1100, r: 26, ht: 66, top: 105, sense: 999, want: 0, speed: 0, trig: 0, reach: 24, windup: 1.1, recover: 1.4, dmg: 22, sh: 0, cr: 300, xp: 250 },
  queen: { name: 'Spinnenkönigin', ai: 'boss', hp: 1000, r: 18, ht: 18, top: 30, sense: 999, want: 0, speed: 30, trig: 0, reach: 22, windup: 1, recover: 1.2, dmg: 20, sh: 20, cr: 320, xp: 260 },
  abyss: { name: 'Abgrund-Titan', ai: 'boss', hp: 1250, r: 28, ht: 72, top: 116, sense: 999, want: 0, speed: 0, trig: 0, reach: 24, windup: 1.1, recover: 1.4, dmg: 22, sh: 0, cr: 380, xp: 300 },
  core: { name: 'Leitkern', ai: 'boss', hp: 1500, r: 22, ht: 60, top: 92, sense: 999, want: 0, speed: 0, trig: 0, reach: 24, windup: 1.1, recover: 1.4, dmg: 24, sh: 0, cr: 600, xp: 500 },
  siege: { name: 'Belagerer', ai: 'boss', hp: 1300, r: 20, ht: 22, top: 36, sense: 999, want: 0, speed: 16, trig: 0, reach: 22, windup: 1.2, recover: 1.5, dmg: 18, sh: 22, cr: 340, xp: 280 },
};

/** Elite-Eigenschaften: machen einen Gegner stärker, lohnender und anders */
export type AffixId = 'armored' | 'fast' | 'barrier' | 'volatile' | 'splitter' | 'repair' | 'cloak' | 'vampire' | 'toxic';
export const AFFIXES: Record<AffixId, { name: string; c: RGB; info: string }> = {
  armored: { name: 'Gepanzert', c: [200, 205, 215], info: 'doppelte Panzerung' },
  fast: { name: 'Überladen', c: [255, 220, 60], info: 'schneller, feuert öfter' },
  barrier: { name: 'Barriere', c: [90, 180, 255], info: 'Schild lädt sich auf' },
  volatile: { name: 'Explosiv', c: [255, 120, 40], info: 'explodiert beim Tod' },
  splitter: { name: 'Teilend', c: [180, 255, 120], info: 'zerfällt in Zangensonden' },
  repair: { name: 'Selbstheilend', c: [80, 255, 160], info: 'heilt sich und andere' },
  cloak: { name: 'Getarnt', c: [150, 150, 190], info: 'nur nah sichtbar' },
  vampire: { name: 'Saugend', c: [255, 60, 120], info: 'Treffer heilen ihn' },
  toxic: { name: 'Giftig', c: [150, 230, 70], info: 'hinterlässt beim Tod eine Giftwolke' },
};
export const AFFIX_IDS = Object.keys(AFFIXES) as AffixId[];

/** Störungen durch Gegner. Jede hat eine Vorwarnung; Ausweichen oder Schild verhindert sie.
 * stomp: Rammsonde löst ab Raum `from` bei jedem `every`-ten Angriff einen Schockring aus (Ring, dann Betäubung).
 * jam: Störsonde lädt einen Ring um sich, wer drin steht, feuert `t` Sekunden mit `rate` des Tempos.
 * web: Zangensonde wirft ab Raum `from` ein Fangnetz an deine Stelle, das bremst. Schwebende Schiffe ignorieren es.
 * gas: Suchminen ab Raum `from` und giftige Elite hinterlassen eine Giftwolke (Schaden je Sekunde wie Säure).
 * stunImm: nach einer Betäubung so lange keine neue. */
export const DEBUFF = {
  stomp: { from: 6, every: 2, warn: 1.0, r: 34, stun: 0.7, dmg: 0.8 },
  jam: { warn: 1.1, r: 64, t: 2.5, rate: 0.5 },
  web: { from: 8, warn: 0.7, r: 20, life: 7, cd: 6, slow: 0.55 },
  gas: { from: 12, r: 26, life: 5 },
  bossStun: { from: 14, t: 0.5 },
  stunImm: 2,
};

/** Spielleiter: Druck (0 bis max) steigt, wenn du kaum Schaden nimmst, und sinkt, wenn es eng wird.
 * up/down: je geräumtem Raum, wenn weniger als `easy` oder mehr als `hard` des Lebens verloren ging (oder Leben unter `low`).
 * record: zusätzlicher Druck je Raum über deinem Rekord, höchstens `recMax`.
 * calm: Sekunden ohne Treffer, dann kommt ab Druck `packFrom` ein Rudel (höchstens `packs` je Raum).
 * elite: mehr Elite-Chance je Druck 1. cd: Gegner greifen öfter an. lead: Fernkämpfer halten vor. */
export const DIRECTOR = {
  max: 1.5,
  up: 0.2,
  down: 0.35,
  easy: 0.2,
  hard: 0.55,
  low: 0.3,
  record: 0.06,
  recMax: 0.5,
  calm: 9,
  packFrom: 0.5,
  packs: 2,
  pack: [4, 9] as [number, number],
  elite: 0.12,
  cd: 0.3,
  lead: 0.8,
};
/** Rudel: schnelle, schwache Sonden als Nachschub */
export const PACK: FoeKind[] = ['drone', 'spider', 'spider', 'sapper', 'drone'];
/** Klügere Gegner: Fernkämpfer weichen ab Raum `dodgeFrom` aus, wenn du auf sie zielst (Chance `dodge`, mit Druck mehr);
 * Nahkämpfer kommen von der Seite (`flank`); Schützen halten ab Raum `leadFrom` vor (Anteil `lead`, mit Druck mehr). */
export const SMART = { dodgeFrom: 4, dodge: 0.35, dodgeCd: 2.2, dodgeV: 120, flank: 0.7, leadFrom: 8, lead: 0.3 };
/** Tempo der Plasma-Schüsse */
export const SHOT_SP: Record<Shot, number> = { red: 170, green: 125, blue: 110, violet: 60 };
/** End-Boss: alle `every` Räume statt des normalen Bosses. Phasen bei 75, 50 und 25 % Leben mit Störimpuls (Radius `emp`) und Drohnen. */
export const CORE = { every: 50, emp: 110, warn: 1.4, adds: 4 };
