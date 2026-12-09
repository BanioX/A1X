// Lauf-Module: Jeder gesäuberte Sektor gibt sofort ein zufälliges Modul, ohne Pause. Sie gelten nur für diesen Lauf.
// Der Tod nimmt sie weg, die Beute bleibt. Das macht jeden Lauf anders.
export type ModId =
  | 'dmg'
  | 'rate'
  | 'hp'
  | 'speed'
  | 'magnet'
  | 'credit'
  | 'ammo'
  | 'leech'
  | 'crit'
  | 'boom'
  | 'shield'
  | 'thorns'
  | 'arc'
  | 'regen'
  | 'loot'
  | 'second'
  | 'cool'
  | 'dash'
  | 'reflex'
  | 'frost'
  | 'exec';

export type Rarity = 0 | 1 | 2;
export const RARITY = ['Standard', 'Selten', 'Episch'] as const;

export interface ModDef {
  id: ModId;
  name: string;
  /** Wirkung je Stufe */
  info: string;
  max: number;
  rare: Rarity;
  /** nur nach Bossen und aus Geoden */
  boss?: boolean;
}

const D = (id: ModId, name: string, info: string, max: number, rare: Rarity, boss = false): ModDef => ({ id, name, info, max, rare, ...(boss ? { boss } : {}) });

export const MODS: Record<ModId, ModDef> = {
  dmg: D('dmg', 'Kampfkern', '+12 % Schaden', 5, 0),
  rate: D('rate', 'Taktgeber', '−7 % Nachladezeit', 5, 0),
  hp: D('hp', 'Panzerplatten', '+15 % Leben, sofort aufgefüllt', 5, 0),
  speed: D('speed', 'Servos', '+8 % Tempo', 4, 0),
  magnet: D('magnet', 'Magnetfeld', '+60 % Sammelradius', 3, 0),
  credit: D('credit', 'Kreditverstärker', '+15 % Credits', 5, 0),
  ammo: D('ammo', 'Systemkopplung', '−8 % Nachladezeit der Systeme', 4, 1),
  leech: D('leech', 'Nanosauger', '1,5 % des Schadens repariert dich', 4, 1),
  crit: D('crit', 'Zielrechner', '+7 % Chance auf doppelten Schaden', 5, 1),
  boom: D('boom', 'Zündkapseln', '12 % Chance: Gegner explodiert beim Tod', 4, 1),
  shield: D('shield', 'Schildbatterie', '−15 % Abklingzeit für Schild und Spezial', 3, 1),
  thorns: D('thorns', 'Dornenpanzer', 'Nahkämpfer nehmen 40 % ihres Schadens zurück', 3, 1),
  arc: D('arc', 'Funkenkette', '8 % Chance je Treffer: Blitz auf 2 Gegner', 4, 2),
  regen: D('regen', 'Selbstreparatur', '+0,6 % Leben pro Sekunde', 3, 2),
  loot: D('loot', 'Plünderer', 'Asteroiden: +40 % Credits, ein Wurf mehr', 3, 2),
  second: D('second', 'Notstrom', 'Einmal: statt Zerstörung 50 % Leben', 1, 2, true),
  // aus Erfolgen (feats.ts), erst danach im Vorrat
  cool: D('cool', 'Kühlmantel', 'Betäubung und Störung 25 % kürzer', 2, 1),
  dash: D('dash', 'Sprungfeder', 'Ausweichen lädt 15 % schneller', 3, 0),
  reflex: D('reflex', 'Reflexpanzer', 'nach dem Ausweichen 1,5 s lang +20 % Schaden', 3, 2),
  frost: D('frost', 'Kältespule', '6 % Chance je Treffer: Gegner kühlt ab, beim vierten Mal friert er ein', 3, 1),
  exec: D('exec', 'Gnadenstoss', '+20 % Schaden gegen Gegner unter 30 % Leben', 3, 0),
};
export const MOD_IDS = Object.keys(MODS) as ModId[];

/** Gewicht je Seltenheit (Standard, Selten, Episch) nach normalen Sektoren und nach Bossen; Glück hebt Seltene und Epische je Stufe */
export const MOD_W = { room: [6, 3, 1.2], boss: [1, 3, 4], luck: 0.15 };

/** Zufällige Module: keine doppelten, keine vollen, nur freigeschaltete; nach Bossen öfter seltene */
export function offer(have: Partial<Record<ModId, number>>, boss: boolean, luck: number, n = 3, unlocked: (id: ModId) => boolean = () => true): ModId[] {
  const open = MOD_IDS.filter((id) => (have[id] ?? 0) < MODS[id].max && (boss || !MODS[id].boss) && unlocked(id));
  const w = (id: ModId) => {
    const r = MODS[id].rare;
    const base = (boss ? MOD_W.boss : MOD_W.room)[r]!;
    return base * (r > 0 ? 1 + MOD_W.luck * luck : 1);
  };
  const out: ModId[] = [];
  const pool = [...open];
  while (out.length < n && pool.length) {
    let q = Math.random() * pool.reduce((a, id) => a + w(id), 0);
    let i = 0;
    for (; i < pool.length - 1; i++) {
      q -= w(pool[i]!);
      if (q <= 0) break;
    }
    out.push(pool.splice(i, 1)[0]!);
  }
  return out;
}
