// Härtegrade: Erschwernisse, die du vor dem Lauf wählst. Jede Stufe zählt Härte-Punkte, jeder Punkt gibt mehr Credits und EXP.
// Sie schalten sich über Erfolge frei (feats.ts). Im Tageslauf gelten sie nicht.

export type HeatId = 'tough' | 'harsh' | 'swift' | 'elite' | 'scarce' | 'early' | 'pressure' | 'noshield';

export interface HeatDef {
  id: HeatId;
  name: string;
  /** Wirkung je Stufe */
  info: string;
  max: number;
  /** Härte-Punkte je Stufe */
  pts: number;
}

const H = (id: HeatId, name: string, info: string, max: number, pts = 1): HeatDef => ({ id, name, info, max, pts });

export const HEAT: Record<HeatId, HeatDef> = {
  tough: H('tough', 'Zähe Gegner', '+25 % Leben aller Gegner', 3),
  harsh: H('harsh', 'Harte Treffer', '+20 % Schaden aller Gegner', 3),
  swift: H('swift', 'Schnelle Gegner', '+10 % Tempo und Angriffstempo', 2),
  elite: H('elite', 'Elite-Pflicht', '+10 % Chance auf Elite', 3),
  scarce: H('scarce', 'Knappe Reparatur', '−40 % Reparatur aus Fundstücken und nach Bossen', 2),
  early: H('early', 'Frühe Störungen', 'Stampfer, Netze, Gift und Boss-Betäubung ab Raum 1', 1, 2),
  pressure: H('pressure', 'Hoher Druck', 'Druck startet bei 1 und fällt nie unter 0,5', 1, 2),
  noshield: H('noshield', 'Ohne Deckung', 'kein Schild (Quecksilber: keine Pfütze)', 1, 3),
};
export const HEAT_IDS = Object.keys(HEAT) as HeatId[];

/** Je Härte-Punkt mehr Credits und EXP. Stärke je Stufe der einzelnen Härtegrade. */
export const HEAT_K = { loot: 0.06, hp: 0.25, dmg: 0.2, speed: 0.1, elite: 0.1, repair: 0.4, press: 1, pressMin: 0.5 };

/** Summe der Härte-Punkte einer Wahl */
export const heatPts = (h: Partial<Record<HeatId, number>>): number => HEAT_IDS.reduce((a, id) => a + (h[id] ?? 0) * HEAT[id].pts, 0);
export const HEAT_MAX = HEAT_IDS.reduce((a, id) => a + HEAT[id].max * HEAT[id].pts, 0);
