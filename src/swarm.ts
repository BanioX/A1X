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
  quota: [[0, 40], [5, 44], [10, 52], [30, 90], [60, 120]] as Curve,
  /** Grenze: höchstens so viele Sonden leben zugleich. Gemessen mit vierfach gedrosseltem Prozessor: bis 30 kostet es keine Bilder, bei 42 fehlt ein Fünftel. */
  cap: [[0, 10], [4, 12], [10, 18], [30, 26], [60, 30]] as Curve,
  /** Brut und Teilung dürfen die Grenze um diesen Faktor überschreiten, mehr nicht */
  over: 1.15,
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
  hp: [[0, 0.5], [10, 0.42], [25, 0.46], [40, 0.8], [60, 1.4]] as Curve,
  /** der Schwarm wächst im Lauf: je geräumtem Sektor so viel mehr Leben, höchstens max dazu */
  grow: { hp: 0.08, max: 0.6 },
  dmg: [[0, 0.34], [10, 0.4], [25, 0.4], [60, 0.6]] as Curve,
  /** Wert eines Abschusses gegenüber den Grundwerten: Credits, und EXP mit Meisterschaft (Elite und Wächter zählen voll) */
  worth: {
    cr: [[0, 0.9], [25, 0.42], [60, 0.8]] as Curve,
    xp: [[0, 0.8], [25, 0.36], [60, 0.6]] as Curve,
  },
  /** Anteil je Abschuss für alles, was früher je Gegner zählte: Verwandlung laden, Nanoreparatur, Chance auf Reparatur und Verstärker; star: Fortschritt zum nächsten Stern */
  tick: 0.3,
  star: 0.2,
  /** Elite im Schwarm: Faktor auf die Chance, höchstens so viele zugleich, Leben gegenüber den Grundwerten aus foes.ts (ohne Schwarm-Härte) */
  elite: { k: 0.25, live: 3, hp: [[0, 0.9], [60, 1.1]] as Curve },
  /** Verliert eine Sonde das Schiff (weiter weg als far, lost Sekunden lang), springt sie hinterher */
  leash: { far: 230, lost: 3 },
  /** Druck des Spielleiters: je Druck 1 so viel grössere Wellen */
  press: 0.2,
  /** Lagen: Faktor auf Quote, Grenze, Wellengrösse und Pause */
  anom: {
    none: { quota: 1, cap: 1, wave: 1, gap: 1 },
    dark: { quota: 1, cap: 1, wave: 1, gap: 1 },
    elite: { quota: 0.85, cap: 0.8, wave: 0.8, gap: 1 },
    swarm: { quota: 1.8, cap: 1.15, wave: 1.5, gap: 0.8 },
    loot: { quota: 0.9, cap: 1, wave: 1, gap: 1 },
    overload: { quota: 1, cap: 1, wave: 1, gap: 0.8 },
    reinforce: { quota: 1.25, cap: 1, wave: 1, gap: 1 },
  } satisfies Record<Anomaly, { quota: number; cap: number; wave: number; gap: number }>,
  /** Mischung einer Welle: dieser Anteil ist Kleinzeug (fodder), der Rest kommt aus dem Vorrat der Tiefe (pool in gen.ts) */
  mix: 0.6,
  /** dauert ein Sektor länger als so viele Sekunden, dünnt der Schwarm aus: die restlichen Wellen sind nur noch Kleinzeug */
  tire: 80,
  fodder: ['drone', 'spider', 'spider', 'drone', 'mite', 'mite'] as FoeKind[],
  /** Fernkämpfer (halten mindestens want Abstand, oder stehen fest): höchstens dieser Anteil der Grenze lebt zugleich, sonst kommt Kleinzeug */
  far: { want: 80, share: 0.35 },
  /** Selbstheilende Elite heilt höchstens so viele andere zugleich */
  aura: 3,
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
    mini: { n: 2, gap: 5, live: 5, t0: 2, budget: 20, deep: 0.3 },
  },
  /** Härte der Wächter gegenüber den Grundwerten: Leben und Schaden je Tiefe */
  boss: {
    hp: [[0, 0.8], [10, 1], [30, 1.3], [60, 2.4]] as Curve,
    dmg: [[0, 0.45], [10, 0.8], [20, 1]] as Curve,
  },
};

/** Quote, Grenze, Wellengrösse und Pause eines Sektors */
export function swarmOf(i: number, a: Anomaly): { quota: number; cap: number; wave: number; gap: number } {
  const k = SWARM.anom[a];
  return { quota: Math.round(at(SWARM.quota, i) * k.quota), cap: Math.round(at(SWARM.cap, i) * k.cap), wave: at(SWARM.wave, i) * k.wave, gap: at(SWARM.gap, i) * k.gap };
}
/** Sonden, die beim Einflug schon da sind */
export const firstOf = (i: number, a: Anomaly): number => Math.round(at(SWARM.first, i) * SWARM.anom[a].wave);
