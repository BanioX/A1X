// Fortschritt zwischen den Läufen: Credits, Fragmente, EXP, Mechs, Waffen, Augmente, Skills. Der Tod nimmt nichts weg.
import { AUG_COST, MAX_LVL, MECHS, SKILLS, WEAPONS, ammoPrice, upgradePrice, type MechId, type SkillId, type WeaponId } from './arsenal';

export interface Save {
  credits: number;
  /** Fragmente: Beute von Elite-Gegnern, Bossen und Kisten; schalten Augmente frei */
  frags: number;
  exp: number;
  /** Skillpunkte aus Kisten (zusätzlich zu denen aus EXP) */
  spBonus: number;
  skills: Record<SkillId, number>;
  mech: MechId;
  /** leer = erster Start, ein Mech wird kostenlos gewählt */
  mechs: MechId[];
  /** Stufe je Waffe, 0 = gesperrt */
  wlvl: Partial<Record<WeaponId, number>>;
  ammo: Partial<Record<WeaponId, number>>;
  /** freigeschaltete Augmente je Waffe (Bit 1 = A, Bit 2 = B) */
  augOwn: Partial<Record<WeaponId, number>>;
  /** eingesetztes Augment: 0 keins, 1 A, 2 B */
  aug: Partial<Record<WeaponId, number>>;
  /** höchster besiegter Boss-Raum (Raumnummer ab 1) */
  bossBest: number;
  best: number;
}

const KEY = 'a1x-save-v1';

function fresh(): Save {
  return {
    credits: 0,
    frags: 0,
    exp: 0,
    spBonus: 0,
    skills: { armor: 0, speed: 0, shield: 0, power: 0 },
    mech: 'android',
    mechs: [],
    wlvl: { saw: 1, shotgun: 1, plasma: 1 },
    ammo: {},
    augOwn: {},
    aug: {},
    bossBest: 0,
    best: 0,
  };
}

export const save: Save = (() => {
  try {
    const s = localStorage.getItem(KEY);
    return s ? { ...fresh(), ...(JSON.parse(s) as Partial<Save>) } : fresh();
  } catch {
    return fresh();
  }
})();

export function store(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    /* ohne Speicher spielbar */
  }
}

/** Pilotenstufe aus EXP: jede Stufe braucht etwas mehr */
export function pilot(): { lvl: number; cur: number; need: number } {
  let l = 0,
    need = 100,
    e = save.exp;
  while (e >= need) {
    e -= need;
    l++;
    need = Math.round(need * 1.18);
  }
  return { lvl: l, cur: e, need };
}
export function spFree(): number {
  const spent = Object.values(save.skills).reduce((a, b) => a + b, 0);
  return pilot().lvl + save.spBonus - spent;
}

export const wl = (id: WeaponId): number => save.wlvl[id] ?? 0;
export const augOf = (id: WeaponId): number => (wl(id) >= MAX_LVL ? (save.aug[id] ?? 0) : 0);

export function buyWeapon(id: WeaponId): boolean {
  const w = WEAPONS[id];
  if (wl(id) > 0 || save.credits < w.price) return false;
  save.credits -= w.price;
  save.wlvl[id] = 1;
  save.ammo[id] = (save.ammo[id] ?? 0) + w.pack;
  store();
  return true;
}
export function upgrade(id: WeaponId): boolean {
  const l = wl(id),
    p = upgradePrice(WEAPONS[id], l);
  if (l < 1 || l >= MAX_LVL || save.credits < p) return false;
  save.credits -= p;
  save.wlvl[id] = l + 1;
  store();
  return true;
}
export function buyAmmo(id: WeaponId): boolean {
  const w = WEAPONS[id],
    p = ammoPrice(w);
  if (wl(id) < 1 || !w.pack || save.credits < p) return false;
  save.credits -= p;
  save.ammo[id] = (save.ammo[id] ?? 0) + w.pack;
  store();
  return true;
}
/** Augment 1 (A) oder 2 (B): kaufen mit Fragmenten oder, wenn schon da, einsetzen */
export function setAug(id: WeaponId, k: 1 | 2): boolean {
  if (wl(id) < MAX_LVL) return false;
  const own = save.augOwn[id] ?? 0;
  if (!(own & k)) {
    if (save.frags < AUG_COST) return false;
    save.frags -= AUG_COST;
    save.augOwn[id] = own | k;
  }
  save.aug[id] = k;
  store();
  return true;
}
export function buyMech(id: MechId): boolean {
  if (save.mechs.includes(id)) {
    save.mech = id;
    store();
    return true;
  }
  // erster Mech ist geschenkt
  const price = save.mechs.length ? MECHS[id].price : 0;
  if (save.credits < price) return false;
  save.credits -= price;
  save.mechs.push(id);
  save.mech = id;
  store();
  return true;
}
export function skillUp(id: SkillId): boolean {
  if (spFree() < 1 || save.skills[id] >= SKILLS[id].max) return false;
  save.skills[id]++;
  store();
  return true;
}
/** Testen: alles zurücksetzen */
export function wipe(): void {
  Object.assign(save, fresh());
  store();
}
