// Mech-Meisterschaft: Jeder Mech sammelt eigene Erfahrung, Stufe 1 bis 20. Jede Stufe gibt etwas,
// Stufe 5 eine eigene Lackierung, Stufe 10 einen Titel, Stufe 15 und 20 eine Fähigkeit für diesen Mech.
import type { MechId } from './arsenal';

/** Erfahrung je Zerstörung, je geräumtem Raum, je Boss; nötige Erfahrung bis Stufe l (gesamt) */
export const MASTERY = {
  max: 20,
  kill: 1,
  elite: 4,
  room: 8,
  boss: 60,
  need: (l: number): number => (l <= 1 ? 0 : Math.round(120 * Math.pow(l - 1, 1.6))),
};

/** Fähigkeiten aus der Meisterschaft: ab Stufe 15 Sterne auf den eigenen Waffen, ab Stufe 20 schnellere Verwandlung */
export const MAST_PERK = {
  stars: { lvl: 15, n: 1, info: 'Eigene Waffen (Slot 7 bis 9) starten jeden Lauf mit 1 Stern (Silver: mit einem Manakern)' },
  ult: { lvl: 20, k: 0.85, info: 'Verwandlung lädt 15 % schneller' },
  paint: 5,
  title: 10,
};

export interface MastReward {
  cr?: number;
  frags?: number;
  paint?: boolean;
  title?: boolean;
  perk?: 'stars' | 'ult';
}
/** Belohnung beim Erreichen von Stufe l */
export function mastReward(l: number): MastReward {
  if (l === MAST_PERK.paint) return { paint: true, cr: 1000 };
  if (l === MAST_PERK.title) return { title: true, frags: 3 };
  if (l === MAST_PERK.stars.lvl) return { perk: 'stars', frags: 4 };
  if (l === MAST_PERK.ult.lvl) return { perk: 'ult', frags: 8 };
  return l % 2 ? { cr: 150 * l } : { frags: 1 };
}

/** Stufe aus der gesammelten Erfahrung, dazu Fortschritt bis zur nächsten */
export function mastOf(xp: number): { lvl: number; cur: number; need: number } {
  let l = 1;
  while (l < MASTERY.max && xp >= MASTERY.need(l + 1)) l++;
  if (l >= MASTERY.max) return { lvl: l, cur: 1, need: 1 };
  const a = MASTERY.need(l);
  return { lvl: l, cur: xp - a, need: MASTERY.need(l + 1) - a };
}

/** Meisterlack je Mech: Hauptfarbe, dunkel, Leuchten */
export const MAST_PAINT: Record<MechId, [string, string, string]> = {
  android: ['#2a6a9a', '#123048', '#7ae0ff'],
  rover: ['#8a6a2a', '#3e2e12', '#ffb040'],
  hover: ['#4a8ab0', '#1a3a50', '#a0e0ff'],
  falcon: ['#c8b070', '#5a4a20', '#fff0a0'],
  weaver: ['#5a2a7a', '#240e34', '#d08cff'],
  breaker: ['#7a3a1a', '#341808', '#ff8a40'],
  driller: ['#6a5a40', '#2a2418', '#ffd070'],
  bastion: ['#4a5a4a', '#1e261e', '#a0ff90'],
  cryo: ['#7ab0d0', '#2a4a60', '#e0f8ff'],
  prism: ['#d0d0e8', '#4a4a6a', '#ff9af0'],
  liquid: ['#3e2c70', '#1a1238', '#ffd27a'],
};
