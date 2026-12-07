// Werkstatt: dauerhafte Verbesserungen für Credits, wie ein PowerUp-Laden. Jede Stufe wird teurer.
// Alles ist erspielbar. Nichts davon wird je verkauft (siehe docs/MONETARISIERUNG.md).
export type UpId = 'magnet' | 'credit' | 'luck' | 'ammo' | 'salvage' | 'reroll' | 'start' | 'revive';

export interface UpDef {
  name: string;
  info: string;
  max: number;
  /** Preis der ersten Stufe */
  base: number;
  /** jede Stufe kostet so viel mal mehr */
  mul: number;
}

export const UPGRADES: Record<UpId, UpDef> = {
  magnet: { name: 'Magnetspule', info: '+20 % Sammelradius je Stufe', max: 5, base: 300, mul: 1.6 },
  credit: { name: 'Kreditscanner', info: '+6 % Credits je Stufe', max: 10, base: 400, mul: 1.45 },
  luck: { name: 'Glücksmodul', info: 'bessere Kisten, seltene Module öfter', max: 5, base: 600, mul: 1.7 },
  ammo: { name: 'Munitionsfabrik', info: '+10 % Schuss je Paket', max: 5, base: 500, mul: 1.6 },
  salvage: { name: 'Bergung', info: '+1 Kiste in jedem Raum', max: 3, base: 1200, mul: 2 },
  reroll: { name: 'Neuwahl', info: '+1 Neuwurf der Modul-Wahl je Lauf', max: 3, base: 900, mul: 2 },
  start: { name: 'Startpaket', info: 'jeder Lauf beginnt mit einer Modul-Wahl', max: 1, base: 2500, mul: 1 },
  revive: { name: 'Reserve-Kern', info: 'einmal je Lauf mit 50 % Leben weiter', max: 2, base: 6000, mul: 3 },
};
export const UP_IDS = Object.keys(UPGRADES) as UpId[];
export const upPrice = (id: UpId, lvl: number): number => Math.round(UPGRADES[id].base * Math.pow(UPGRADES[id].mul, lvl));

/** Übertaktung: freiwillig härter, dafür mehr Beute. Stufe n+1 schaltet ein Boss-Sieg auf Stufe n frei. */
export const OC_MAX = 10;
export const ocHp = (oc: number): number => 1 + 0.15 * oc;
export const ocDmg = (oc: number): number => 1 + 0.1 * oc;
export const ocLoot = (oc: number): number => 1 + 0.12 * oc;
export const ocElite = (oc: number): number => 0.03 * oc;
