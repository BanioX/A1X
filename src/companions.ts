// Begleiter: kleine Helfer-Bots im Einsatz. Jeder hat eine Daueraktion und eine Fähigkeit auf Knopfdruck.
// Kauf und Stufen kosten Skillpunkte (ein Topf mit den Pilot-Skills). Platz 1 hat einen Knopf, Platz 2 löst von selbst aus.
import type { RGB } from './models';

export type CompId = 'collector' | 'decoy' | 'disrupt' | 'pulse' | 'hook' | 'frostbot';

/** Höchste Stufe, Skillpunkte für Kauf (Stufe 1) und Stufe 2 bis 5 */
export const COMP_MAX = 5;
export const COMP_COST = [2, 1, 2, 2, 3];
/** Zweiter Platz: ab Pilot-Stufe, kostet Skillpunkte */
export const COMP_SLOT2 = { pilot: 12, sp: 4 };
/** Skillpunkte je Boss und Wächter beim ersten Sieg je Sektor-Nummer */
export const BOSS_SP = 1;
/** Abklingzeit sinkt je Stufe um diesen Anteil */
export const COMP_CD_STEP = 0.05;

/** Werte je Stufe l (1 bis 5). Strecken in Einheiten (ein Feld = 8). */
export const CV = {
  collector: { every: (l: number) => 2.6 - 0.3 * l, r: (l: number) => 100 + 15 * l, crate: (l: number) => 50 + 15 * l, cd: 20 },
  decoy: { lure: (l: number) => 0.08 + 0.04 * l, t: (l: number) => 3.5 + 0.5 * l, hp: (l: number) => 60 + 30 * l, blast: (l: number) => 20 + 10 * l, r: 140, cd: 18 },
  disrupt: { every: 3, zap: (l: number) => 6 + 3 * l, near: 90, r: (l: number) => 70 + 10 * l, t: (l: number) => 2.5 + 0.5 * l, cd: 20 },
  pulse: { dmg: (l: number) => 0.02 * l, rate: (l: number) => 0.15 + 0.05 * l, bdmg: (l: number) => 0.1 + 0.05 * l, t: 5, cd: 24 },
  hook: { dash: (l: number) => 0.04 * l, range: (l: number) => 80 + 15 * l, hit: (l: number) => 10 + 5 * l, cd: 12 },
  frostbot: { every: 3, chill: (l: number) => 0.15 + 0.05 * l, near: 100, r: (l: number) => 80 + 10 * l, frz: (l: number) => 1 + 0.2 * l, cd: 22 },
};

export interface CompDef {
  id: CompId;
  name: string;
  /** Name der Fähigkeit */
  act: string;
  /** Daueraktion und Fähigkeit als Text mit den Werten der Stufe l */
  passive: (l: number) => string;
  active: (l: number) => string;
  /** Platz 2: wann er von selbst auslöst */
  auto: string;
  c: RGB;
}

const pc = (v: number): string => `${Math.round(v * 100)} %`;
const s = (v: number): string => `${String(Math.round(v * 10) / 10).replace('.', ',')} s`;
/** Feldgrösse wie in terrain.ts; nicht importiert, weil models.ts diese Datei lädt */
const C = 8;
/** Strecke in ganzen Feldern, im Dativ („im Umkreis von 12 Feldern“) */
const fl = (u: number): string => `${Math.round(u / C)} Feldern`;

export const COMPS: Record<CompId, CompDef> = {
  collector: {
    id: 'collector',
    name: 'Sammler',
    act: 'Sammelsturm',
    passive: (l) => `holt alle ${s(CV.collector.every(l))} eine Wertsache im Umkreis von ${fl(CV.collector.r(l))} zu dir`,
    active: (l) => `alle Wertsachen im Sektor fliegen zu dir, Asteroiden im Umkreis von ${fl(CV.collector.crate(l))} brechen auf`,
    auto: 'sobald 4 Wertsachen herumtreiben oder ein Asteroid nah ist',
    c: [255, 194, 58],
  },
  decoy: {
    id: 'decoy',
    name: 'Köder',
    act: 'Trugbild',
    passive: (l) => `${pc(CV.decoy.lure(l))} der Schüsse von Schützen zielen auf ihn statt auf dich`,
    active: (l) => `ein Trugbild deines Schiffs zieht Gegner im Umkreis ${s(CV.decoy.t(l))} lang auf sich, hält ${CV.decoy.hp(l)} Schaden aus und explodiert am Ende`,
    auto: 'sobald 3 Gegner nah bei dir sind',
    c: [255, 150, 60],
  },
  disrupt: {
    id: 'disrupt',
    name: 'Störbot',
    act: 'Störfeld',
    passive: (l) => `alle ${s(CV.disrupt.every)} ein Stromschlag auf einen Gegner in der Nähe (Grundschaden ${CV.disrupt.zap(l)}, kurz betäubt)`,
    active: (l) => `löscht feindliche Geschosse im Umkreis von ${fl(CV.disrupt.r(l))}, bricht Angriffe ab, Gegner darin laden ${s(CV.disrupt.t(l))} lang nicht nach (Bosse halb so lang)`,
    auto: 'sobald 3 Gegner oder 3 Geschosse nah sind',
    c: [110, 220, 255],
  },
  pulse: {
    id: 'pulse',
    name: 'Taktgeber',
    act: 'Taktsprung',
    passive: (l) => `+${pc(CV.pulse.dmg(l))} Schaden`,
    active: (l) => `${s(CV.pulse.t)} lang +${pc(CV.pulse.rate(l))} Feuertempo und +${pc(CV.pulse.bdmg(l))} Schaden, Ausweichen sofort bereit`,
    auto: 'sobald du auf einen Boss oder eine Gruppe feuerst',
    c: [120, 255, 140],
  },
  hook: {
    id: 'hook',
    name: 'Greifhaken',
    act: 'Hakenzug',
    passive: (l) => `Ausweichen lädt ${pc(CV.hook.dash(l))} schneller`,
    active: (l) => `zieht dich bis zu ${Math.round(CV.hook.range(l) / C)} Felder weit in Laufrichtung, über Abgründe, Kanten und Mauern; am Ziel ein Stoss (Grundschaden ${CV.hook.hit(l)})`,
    auto: 'wenn dein Leben unter 35 % fällt und Gegner nah sind: zieht dich weg',
    c: [190, 200, 230],
  },
  frostbot: {
    id: 'frostbot',
    name: 'Frostbot',
    act: 'Kälteschock',
    passive: (l) => `alle ${s(CV.frostbot.every)} ein Eispfeil auf einen Gegner in der Nähe (Kälte ${pc(CV.frostbot.chill(l))})`,
    active: (l) => `friert alle Gegner im Umkreis von ${fl(CV.frostbot.r(l))} ein (${s(CV.frostbot.frz(l))}, Bosse kürzer)`,
    auto: 'sobald 3 Gegner oder ein Boss im Umkreis sind',
    c: [170, 230, 255],
  },
};
export const COMP_IDS = Object.keys(COMPS) as CompId[];

/** Abklingzeit der Fähigkeit auf Stufe l */
export const compCd = (id: CompId, l: number): number => CV[id].cd * (1 - COMP_CD_STEP * (l - 1));
/** Skillpunkte für Stufe l (1 = Kauf) */
export const compCost = (l: number): number => COMP_COST[l - 1] ?? 99;
/** Skillpunkte bis einschliesslich Stufe l */
export const compSum = (l: number): number => COMP_COST.slice(0, l).reduce((a, b) => a + b, 0);
