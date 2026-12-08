// Rivalen-Duelle: Ein anderer Mech tritt dir 1 gegen 1 entgegen, mit seinen drei eigenen Waffen, einer Klassenwaffe,
// Schild, Ausweichen und Verwandlung. Duelle wechseln sich mit den Wächtern ab (Raum 3 Wächter, Raum 8 Duell, ...).
import { MECHS, type MechId, type WeaponId } from './arsenal';

/** Angriffsart einer Waffe in der Hand des Rivalen */
export type RivalAtk = 'bolt' | 'burst' | 'spread' | 'snipe' | 'lob' | 'strike' | 'carpet' | 'beam' | 'charge' | 'stomp' | 'spit' | 'emp' | 'web' | 'zap' | 'summon' | 'mines' | 'seek' | 'guard';

export const RIVAL_ATK: Partial<Record<WeaponId, RivalAtk>> = {
  // Klassenwaffen
  pistol: 'bolt',
  plasma: 'bolt',
  slug: 'spread',
  saw: 'spread',
  shotgun: 'spread',
  lmg: 'burst',
  rifle: 'burst',
  gatling: 'burst',
  sniper: 'snipe',
  rail: 'snipe',
  rocket: 'lob',
  // eigene Waffen der Mechs
  tesla: 'zap',
  blades: 'charge',
  orbital: 'strike',
  grenade: 'lob',
  shock: 'stomp',
  acid: 'spit',
  mines: 'mines',
  emp: 'emp',
  swarm: 'seek',
  needle: 'burst',
  gust: 'spread',
  carpet: 'carpet',
  net: 'web',
  brood: 'summon',
  venom: 'spit',
  hammer: 'stomp',
  anchor: 'charge',
  meteor: 'strike',
  drill: 'charge',
  spike: 'stomp',
  tmine: 'mines',
  turret: 'summon',
  mortar: 'lob',
  wall: 'guard',
  frost: 'spread',
  shard: 'burst',
  cold: 'stomp',
  beam: 'beam',
  mirror: 'beam',
  lens: 'snipe',
};
/** Was der Spieler über die Angriffsart liest (Hinweis beim Duell) */
export const ATK_TIP: Record<RivalAtk, string> = {
  bolt: 'Einzelschüsse',
  burst: 'schnelle Salven',
  spread: 'Fächer',
  snipe: 'Zielstrahl, dann ein harter Schuss',
  lob: 'Granaten in roten Kreisen',
  strike: 'Einschläge von oben',
  carpet: 'Bombenreihe',
  beam: 'Strahl',
  charge: 'Ansturm',
  stomp: 'Bodenwelle in der Nähe',
  spit: 'Säurepfützen',
  emp: 'Störimpuls',
  web: 'Netze',
  zap: 'Blitzschlag',
  summon: 'Helfer',
  mines: 'Minen mit langer Zündung',
  seek: 'suchende Kugeln',
  guard: 'kurzer Schutzwall',
};

export const RIVAL = {
  /** Ausweichen: Tempo, Dauer, Abklingzeit als Vielfaches der Mech-Abklingzeit, Abstand eines Geschosses, das es auslöst */
  dashV: 210,
  dashT: 0.24,
  dashCd: 3,
  dodgeR: 34,
  /** Schild: Dauer wie beim Mech, Abklingzeit, ab welchem Leben er ihn zieht */
  shieldCd: 12,
  shieldAt: 0.75,
  /** Verwandlung ab halbem Leben: Dauer, schnellere Angriffe, mehr Tempo und Schaden */
  ultAt: 0.5,
  ultT: 9,
  ultCd: 0.55,
  ultSpd: 1.2,
  ultDmg: 1.25,
  /** Abstand zwischen zwei Angriffen */
  cd: [1.3, 1.9] as [number, number],
  /** Tempo im Verhältnis zum Mech */
  spd: 0.85,
  /** Leben: dieser Teil fest, der Rest nach dem Leben seines Mechs (Brecher zäher, Falke weicher) */
  hpBase: 0.7,
  /** Baupläne beim Sieg (beim ersten Sieg je Raum-Nummer doppelt) */
  bp: 1,
};

/** Klassenwaffe des Rivalen: mit der Tiefe stärker */
const CLASS_BY_DEPTH: WeaponId[] = ['rifle', 'lmg', 'slug', 'sniper', 'gatling', 'shotgun', 'rocket', 'rail'];
export function rivalLoadout(m: MechId, idx: number): WeaponId[] {
  const c = CLASS_BY_DEPTH[Math.min(CLASS_BY_DEPTH.length - 1, Math.floor(idx / 10))]!;
  return [...MECHS[m].uniq, c];
}

/** Welcher Mech antritt: zuerst die, die du noch nicht hast, der Reihe nach; nie dein eigener, nie der Admin-Mech */
export function rivalPick(idx: number, own: MechId, owned: MechId[]): MechId {
  const all = (Object.keys(MECHS) as MechId[]).filter((m) => m !== own && !MECHS[m].admin);
  const fresh = all.filter((m) => !owned.includes(m));
  const list = fresh.length ? fresh : all;
  return list[Math.floor(idx / 10) % list.length]!;
}
