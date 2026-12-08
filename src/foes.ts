// Gegnerarten als Daten. Das Verhalten (ai) bestimmt, wie game.ts sie steuert (siehe AI_INFO).
import type { RGB } from './models';

export type FoeKind = 'soldier' | 'guard' | 'heavy' | 'drone' | 'sdrone' | 'spider' | 'tank' | 'sapper' | 'turret' | 'sniper' | 'medic' | 'crate' | 'crate2' | 'vault' | 'tnt' | 'titan' | 'queen' | 'siege' | 'abyss';

/** Plasma-Farben: rot schnell, grün Säure, blau verlangsamt, violett sucht */
export type Shot = 'red' | 'green' | 'blue' | 'violet';
/** Grundhärte aller Gegner: Leben und Schaden (Balance gegen zu leichte Läufe) */
export const FOE_HP = 1.3;
export const FOE_DMG = 1.2;
export const SHOT_C: Record<Shot, RGB> = { red: [255, 70, 60], green: [110, 255, 90], blue: [90, 160, 255], violet: [200, 110, 255] };
export const SHOT_INFO: Record<Shot, string> = { red: 'rot, schnell', green: 'grün, Säure am Boden', blue: 'blau, verlangsamt', violet: 'violett, sucht dich' };

/** Härte mit der Tiefe (Raum-Index ab 0): Leben, Schaden, Credits */
export const hpMul = (i: number): number => 1 + 0.12 * i + 0.004 * i * i;
export const dmgMul = (i: number): number => 1 + 0.05 * i;
export const crMul = (i: number): number => 1 + 0.1 * i;
/** Sonderfaktoren: Bosse und Schwarm-Gegner mit weniger Leben, Kisten wachsen langsamer, EXP mit der Tiefe, Elite-Bonus auf Credits und EXP */
export const SCALE = { boss: 0.8, swarm: 0.6, crate: 0.05, xp: 0.08, eliteCr: 3, eliteXp: 2.5 };
export const xpMul = (i: number): number => 1 + SCALE.xp * i;

/** Elite-Chance je Gegner: steigt mit der Tiefe bis zur Kappe, Übertaktung kommt dazu, Elite-Trupp verdreifacht */
export const ELITE = { base: 0.04, step: 0.008, cap: 0.35, max: 0.7, room: 3 };
export const eliteChance = (i: number, ocAdd: number, eliteRoom: boolean): number => Math.min(ELITE.max, (Math.min(ELITE.cap, ELITE.base + i * ELITE.step) + ocAdd) * (eliteRoom ? ELITE.room : 1));

export interface FoeDef {
  name: string;
  ai: 'melee' | 'ranged' | 'caster' | 'flyer' | 'bomber' | 'rocket' | 'sniper' | 'medic' | 'static' | 'boss';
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
  /** Energieschild vorne: Geschosse prallen ab */
  shield?: boolean;
  float?: number;
  sh: number;
  /** Kiste: wartet, gibt Beute, zählt nicht zum Räumen */
  loot?: boolean;
  /** Sprengfass: explodiert beim Zerstören mit diesem Radius, trifft alle, auch dich */
  blast?: number;
  /** Credits und EXP beim Zerstören */
  cr: number;
  xp: number;
}

/** Verhalten in Worten */
export const AI_INFO: Record<FoeDef['ai'], string> = {
  melee: 'umkreist dich, greift einzeln an',
  ranged: 'hält Abstand, schiesst Plasma',
  caster: 'hält Abstand, wirft suchende Kugeln, springt weg',
  flyer: 'schwebt, stürzt sich auf dich',
  bomber: 'rennt auf dich zu und explodiert',
  rocket: 'hält Abstand, feuert Raketensalven mit Warnkreisen',
  sniper: 'weit weg, Laservisier, dann ein harter Strahl',
  medic: 'repariert Verbündete, flieht vor dir',
  static: 'bewegt sich nicht',
  boss: 'eigener Ablauf',
};

export const FOES: Record<FoeKind, FoeDef> = {
  soldier: { name: 'Android-Soldat', ai: 'ranged', hp: 45, r: 7, ht: 14, top: 30, sense: 110, want: 80, speed: 34, trig: 0, reach: 0, windup: 0.7, recover: 1.4, dmg: 9, shot: 'red', sh: 6, cr: 4, xp: 6 },
  guard: { name: 'Schild-Android', ai: 'ranged', hp: 70, r: 8, ht: 14, top: 30, sense: 100, want: 60, speed: 28, trig: 0, reach: 0, windup: 0.9, recover: 1.6, dmg: 8, shot: 'blue', shield: true, sh: 7, cr: 6, xp: 9 },
  heavy: { name: 'Schwerer Android', ai: 'melee', hp: 160, r: 10, ht: 20, top: 40, sense: 80, want: 50, speed: 30, trig: 22, reach: 28, windup: 0.9, recover: 0.9, dmg: 20, sh: 9, cr: 10, xp: 15 },
  drone: { name: 'Jagddrohne', ai: 'flyer', hp: 26, r: 6, ht: 10, top: 20, sense: 100, want: 44, speed: 64, trig: 0, reach: 10, windup: 0.45, recover: 0.9, dmg: 8, float: 10, sh: 4, cr: 3, xp: 4 },
  sdrone: { name: 'Plasmadrohne', ai: 'caster', hp: 40, r: 7, ht: 12, top: 22, sense: 120, want: 85, speed: 32, trig: 0, reach: 0, windup: 0.9, recover: 2, dmg: 12, shot: 'violet', float: 12, sh: 5, cr: 5, xp: 7 },
  spider: { name: 'Spinnen-Bot', ai: 'melee', hp: 40, r: 7, ht: 5, top: 14, sense: 90, want: 30, speed: 52, trig: 16, reach: 19, windup: 0.45, recover: 0.6, dmg: 9, sh: 7, cr: 3, xp: 5 },
  tank: { name: 'Raketenpanzer', ai: 'rocket', hp: 120, r: 9, ht: 8, top: 18, sense: 140, want: 100, speed: 22, trig: 0, reach: 0, windup: 1.2, recover: 3.2, dmg: 14, sh: 9, cr: 9, xp: 13 },
  sapper: { name: 'Selbstzerstörer', ai: 'bomber', hp: 22, r: 6, ht: 5, top: 12, sense: 90, want: 0, speed: 62, trig: 14, reach: 26, windup: 0.7, recover: 0, dmg: 24, sh: 5, cr: 3, xp: 4 },
  turret: { name: 'Geschützturm', ai: 'static', hp: 90, r: 7, ht: 8, top: 16, sense: 130, want: 0, speed: 0, trig: 0, reach: 0, windup: 0.8, recover: 1.1, dmg: 8, shot: 'green', sh: 6, cr: 6, xp: 8 },
  sniper: { name: 'Scharfschütze', ai: 'sniper', hp: 40, r: 7, ht: 14, top: 30, sense: 170, want: 130, speed: 30, trig: 0, reach: 0, windup: 1.3, recover: 2.4, dmg: 22, sh: 6, cr: 7, xp: 9 },
  medic: { name: 'Werkstattdrohne', ai: 'medic', hp: 34, r: 6, ht: 10, top: 20, sense: 120, want: 90, speed: 40, trig: 0, reach: 0, windup: 0, recover: 1.5, dmg: 0, float: 12, sh: 4, cr: 6, xp: 7 },
  crate: { name: 'Kiste', ai: 'static', hp: 20, r: 6, ht: 4, top: 12, sense: 0, want: 0, speed: 0, trig: 0, reach: 0, windup: 0, recover: 0, dmg: 0, loot: true, sh: 6, cr: 0, xp: 0 },
  crate2: { name: 'Verstärkte Kiste', ai: 'static', hp: 52, r: 6, ht: 5, top: 13, sense: 0, want: 0, speed: 0, trig: 0, reach: 0, windup: 0, recover: 0, dmg: 0, loot: true, sh: 7, cr: 0, xp: 0 },
  vault: { name: 'Tresor', ai: 'static', hp: 120, r: 8, ht: 7, top: 18, sense: 0, want: 0, speed: 0, trig: 0, reach: 0, windup: 0, recover: 0, dmg: 0, loot: true, sh: 9, cr: 0, xp: 0 },
  tnt: { name: 'Sprengfass', ai: 'static', hp: 12, r: 5, ht: 5, top: 12, sense: 0, want: 0, speed: 0, trig: 0, reach: 0, windup: 0, recover: 0, dmg: 0, loot: true, blast: 30, sh: 5, cr: 0, xp: 0 },
  titan: { name: 'Koloss', ai: 'boss', hp: 1100, r: 26, ht: 66, top: 105, sense: 999, want: 0, speed: 0, trig: 0, reach: 24, windup: 1.1, recover: 1.4, dmg: 22, sh: 0, cr: 300, xp: 250 },
  queen: { name: 'Spinnenkönigin', ai: 'boss', hp: 1000, r: 18, ht: 18, top: 30, sense: 999, want: 0, speed: 30, trig: 0, reach: 22, windup: 1, recover: 1.2, dmg: 20, sh: 20, cr: 320, xp: 260 },
  abyss: { name: 'Abgrund-Titan', ai: 'boss', hp: 1250, r: 28, ht: 72, top: 116, sense: 999, want: 0, speed: 0, trig: 0, reach: 24, windup: 1.1, recover: 1.4, dmg: 22, sh: 0, cr: 380, xp: 300 },
  siege: { name: 'Belagerer', ai: 'boss', hp: 1300, r: 20, ht: 22, top: 36, sense: 999, want: 0, speed: 16, trig: 0, reach: 22, windup: 1.2, recover: 1.5, dmg: 18, sh: 22, cr: 340, xp: 280 },
};

/** Elite-Eigenschaften: machen einen Gegner stärker, lohnender und anders */
export type AffixId = 'armored' | 'fast' | 'barrier' | 'volatile' | 'splitter' | 'repair' | 'cloak' | 'vampire';
export const AFFIXES: Record<AffixId, { name: string; c: RGB; info: string }> = {
  armored: { name: 'Gepanzert', c: [200, 205, 215], info: 'doppelte Panzerung' },
  fast: { name: 'Überladen', c: [255, 220, 60], info: 'schneller, feuert öfter' },
  barrier: { name: 'Barriere', c: [90, 180, 255], info: 'Schild lädt sich auf' },
  volatile: { name: 'Explosiv', c: [255, 120, 40], info: 'explodiert beim Tod' },
  splitter: { name: 'Teilend', c: [180, 255, 120], info: 'zerfällt in Spinnen' },
  repair: { name: 'Selbstheilend', c: [80, 255, 160], info: 'heilt sich und andere' },
  cloak: { name: 'Getarnt', c: [150, 150, 190], info: 'nur nah sichtbar' },
  vampire: { name: 'Saugend', c: [255, 60, 120], info: 'Treffer heilen ihn' },
};
export const AFFIX_IDS = Object.keys(AFFIXES) as AffixId[];
