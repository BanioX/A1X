// Chips: Regeln für einen ganzen Lauf, vorher gewählt. Jeder bringt einen klaren Vorteil mit einem Haken, keiner ist einfach besser.
// Bezahlt mit Bauplänen, nicht im Tageslauf. Ein Platz; weitere Plätze kommen später.

export type ChipId = 'glass' | 'surge' | 'greed' | 'swarm' | 'hunt' | 'forge';

/** Faktoren, die ein Chip im Lauf ändert (1 = unverändert) */
export interface ChipK {
  /** Schaden des Mechs */
  dmg: number;
  /** Leben des Mechs */
  hp: number;
  /** Credits aus allem */
  cr: number;
  /** Credits aus Kisten (zusätzlich) */
  crateCr: number;
  /** Leben und Schaden der Gegner */
  foeHp: number;
  foeDmg: number;
  /** Chance auf Waffenfunde aus Kisten und Elite */
  gun: number;
  /** Chance auf Elite-Gegner */
  elite: number;
  /** Abklingzeiten: Begleiter, Verwandlung, Schild und Pfütze */
  comp: number;
  ult: number;
  shield: number;
}

export interface ChipDef {
  name: string;
  /** Vorteil und Haken in Worten */
  up: string;
  down: string;
  /** Preis in Bauplänen */
  bp: number;
  k: Partial<ChipK>;
}

export const CHIPS: Record<ChipId, ChipDef> = {
  glass: { name: 'Glaskanone', up: '35 % mehr Schaden', down: '35 % weniger Leben', bp: 2, k: { dmg: 1.35, hp: 0.65 } },
  surge: { name: 'Kurzschluss', up: 'Verwandlung lädt 40 % schneller', down: 'Schild und Pfütze laden 40 % langsamer', bp: 2, k: { ult: 0.6, shield: 1.4 } },
  greed: { name: 'Gier', up: '60 % mehr Credits', down: 'Gegner haben 20 % mehr Leben', bp: 3, k: { cr: 1.6, foeHp: 1.2 } },
  swarm: { name: 'Schwarm', up: 'Begleiter laden 40 % schneller', down: '10 % weniger Schaden', bp: 3, k: { comp: 0.6, dmg: 0.9 } },
  hunt: { name: 'Jagdfieber', up: '60 % mehr Elite-Gegner, also mehr Fragmente und Funde', down: 'Gegner treffen 15 % härter', bp: 3, k: { elite: 1.6, foeDmg: 1.15 } },
  forge: { name: 'Sternenschmiede', up: 'doppelt so viele Waffenfunde', down: 'Kisten geben 40 % weniger Credits', bp: 4, k: { gun: 2, crateCr: 0.6 } },
};

export const CHIP_IDS = Object.keys(CHIPS) as ChipId[];

const NONE: ChipK = { dmg: 1, hp: 1, cr: 1, crateCr: 1, foeHp: 1, foeDmg: 1, gun: 1, elite: 1, comp: 1, ult: 1, shield: 1 };

/** alle Faktoren eines Chips, leer = keiner */
export const chipK = (id: ChipId | ''): ChipK => ({ ...NONE, ...(id ? CHIPS[id].k : {}) });
