// Schwarm: wie viele Sonden ein Sektor schickt, wie viele zugleich leben, wie sie eintreffen und wie zäh sie sind.
// Alles als Daten; game.ts liest sie beim Einflug und in jedem Bild, gen.ts für die Sonden, die schon da sind.
import type { FoeKind } from './foes';
import type { Anomaly } from './gen';

/** Stützstellen [Sektor-Index ab 0, Wert]: dazwischen eine Gerade, davor und danach bleibt der Randwert */
export type Curve = [number, number][];
export function at(c: Curve, i: number): number {
  if (i <= c[0]![0]) return c[0]![1];
  for (let k = 1; k < c.length; k++) {
    const [x1, y1] = c[k]!;
    if (i <= x1) {
      const [x0, y0] = c[k - 1]!;
      return y0 + ((y1 - y0) * (i - x0)) / (x1 - x0);
    }
  }
  return c[c.length - 1]![1];
}

export const SWARM = {
  /** Quote: so viele Sonden schickt der Schwarm in den Sektor. Sind alle zerstört, reisst das Wurmloch auf. */
  quota: [[0, 40], [5, 44], [10, 52], [30, 90], [60, 140]] as Curve,
  /** Grenze: höchstens so viele Sonden leben zugleich (60 FPS auf dem Handy) */
  cap: [[0, 12], [10, 18], [30, 26], [60, 30]] as Curve,
  /** Brut und Teilung dürfen die Grenze um diesen Faktor überschreiten, mehr nicht */
  over: 1.25,
  /** beim Einflug schon da, in Verbänden rund um den Start (zählen zur Quote) */
  first: [[0, 7], [30, 12]] as Curve,
  /** Welle: Zahl der Sonden und Pause bis zur nächsten (Sekunden) */
  wave: [[0, 5], [30, 8], [60, 10]] as Curve,
  gap: [[0, 3], [30, 2.4], [60, 2]] as Curve,
  /** erste Welle so viele Sekunden nach dem Einflug */
  t0: 0.4,
  /** leben weniger als dieser Anteil der Grenze, kommt die nächste Welle gleich */
  refill: 0.45,
  /** Sprung: Aufblitzen so lange vor dem Auftauchen (Sekunden), Abstand zum Schiff, Streuung der Welle, erste Schüsse frühestens nach rest Sekunden */
  warn: 0.55,
  dist: [100, 140] as [number, number],
  spread: 18,
  rest: [0.6, 1.4] as [number, number],
  /** Härte einer Schwarm-Sonde gegenüber den Grundwerten aus foes.ts: Leben und Schaden je Tiefe */
  hp: [[0, 0.55], [10, 0.45], [25, 0.36], [40, 0.6], [60, 1.2]] as Curve,
  dmg: [[0, 0.4], [25, 0.4], [60, 0.6]] as Curve,
  /** Wert eines Abschusses gegenüber den Grundwerten: Credits, und EXP mit Meisterschaft (Elite und Wächter zählen voll) */
  worth: {
    cr: [[0, 0.9], [25, 0.42], [60, 0.8]] as Curve,
    xp: [[0, 0.8], [25, 0.36], [60, 0.6]] as Curve,
  },
  /** Anteil je Abschuss für alles, was früher je Gegner zählte: Sterne, Verwandlung laden, Nanoreparatur, Chance auf Reparatur und Verstärker */
  tick: 0.3,
  /** Elite im Schwarm: Faktor auf die Chance, höchstens so viele zugleich, Leben mal hp (hebt die Schwarm-Härte wieder auf) */
  elite: { k: 0.25, live: 3, hp: 1.6 },
  /** Verliert eine Sonde das Schiff (weiter weg als far, lost Sekunden lang), springt sie hinterher */
  leash: { far: 230, lost: 3 },
  /** Druck des Spielleiters: je Druck 1 so viel grössere Wellen */
  press: 0.2,
  /** Lagen: Faktor auf Quote, Grenze, Wellengrösse und Pause */
  anom: {
    none: { quota: 1, cap: 1, wave: 1, gap: 1 },
    dark: { quota: 1, cap: 1, wave: 1, gap: 1 },
    elite: { quota: 0.7, cap: 0.8, wave: 0.8, gap: 1 },
    swarm: { quota: 1.5, cap: 1.3, wave: 1.5, gap: 0.8 },
    loot: { quota: 0.9, cap: 1, wave: 1, gap: 1 },
    overload: { quota: 1, cap: 1, wave: 1, gap: 0.8 },
    reinforce: { quota: 1.25, cap: 1, wave: 1, gap: 1 },
  } satisfies Record<Anomaly, { quota: number; cap: number; wave: number; gap: number }>,
  /** Mischung einer Welle: dieser Anteil ist Kleinzeug (fodder), der Rest kommt aus dem Vorrat der Tiefe (pool in gen.ts) */
  mix: 0.5,
  fodder: ['drone', 'spider', 'spider', 'drone', 'sapper'] as FoeKind[],
  /** Lage „Schwarm“: nur kleine, schnelle Sonden */
  weak: ['drone', 'drone', 'spider', 'spider', 'sapper'] as FoeKind[],
  /** Lage „Nachschub“: dieser Anteil der Quote kommt auf einmal durch das Wurmloch, sobald die Hälfte geschickt ist */
  rush: 0.2,
  /**
   * Sektor eines Wächters: der Wächter und ein Rinnsal aus Geleit. n Sonden alle gap Sekunden, höchstens live zugleich,
   * insgesamt budget (plus deep je Sektor-Index). Das Wurmloch öffnet, wenn der Wächter zerstört ist.
   */
  escort: {
    boss: { n: 2, gap: 11, live: 3, t0: 8, budget: 12, deep: 0.25 },
    mini: { n: 3, gap: 5, live: 7, t0: 2, budget: 22, deep: 0.3 },
  },
  /** Härte der Wächter gegenüber den Grundwerten: Leben und Schaden je Tiefe */
  boss: {
    hp: [[0, 0.8], [10, 1]] as Curve,
    dmg: [[0, 0.7], [20, 1]] as Curve,
  },
};

/** Quote, Grenze, Wellengrösse und Pause eines Sektors */
export function swarmOf(i: number, a: Anomaly): { quota: number; cap: number; wave: number; gap: number } {
  const k = SWARM.anom[a];
  return { quota: Math.round(at(SWARM.quota, i) * k.quota), cap: Math.round(at(SWARM.cap, i) * k.cap), wave: at(SWARM.wave, i) * k.wave, gap: at(SWARM.gap, i) * k.gap };
}
/** Sonden, die beim Einflug schon da sind */
export const firstOf = (i: number, a: Anomaly): number => Math.round(at(SWARM.first, i) * SWARM.anom[a].wave);
