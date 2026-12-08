// Fortschritt zwischen den Läufen: Credits, Fragmente, EXP, Mechs, Waffen, Augmente, Upgrades, Relikte, Skills.
// Der Tod nimmt nichts weg.
import {
  AUG_COST,
  MAX_LVL,
  MECHS,
  SKILLS,
  SKINS,
  UPGRADES,
  WEAPONS,
  upgradeCost,
  upgradePrice,
  type MechId,
  type SkillId,
  type SkinId,
  type ThemeId,
  type UpgradeId,
  type WeaponId,
} from './arsenal';

export interface Save {
  credits: number;
  /** Fragmente: Beute von Elite-Gegnern, Bossen und Kisten; schalten Augmente & Upgrades frei */
  frags: number;
  exp: number;
  /** Skillpunkte aus Kisten (zusätzlich zu denen aus EXP) */
  spBonus: number;
  skills: Record<SkillId, number>;
  ups: Record<UpgradeId, number>;
  relics: Record<ThemeId, number>;
  mech: MechId;
  /** leer = erster Start, ein Mech wird kostenlos gewählt */
  mechs: MechId[];
  /** Lackierung je Mech */
  skins: Partial<Record<MechId, SkinId>>;
  /** Stufe je Waffe, 0 = gesperrt */
  wlvl: Partial<Record<WeaponId, number>>;
  /** gekoppelte Kombo-Slots (0..8) je Mech */
  combos: Partial<Record<MechId, number[]>>;
  /** freigeschaltete Augmente je Waffe (Bit 1 = A, Bit 2 = B) */
  augOwn: Partial<Record<WeaponId, number>>;
  /** eingesetztes Augment: 0 keins, 1 A, 2 B, 3 Meister-Fusion (A+B) */
  aug: Partial<Record<WeaponId, number>>;
  /** gewählte Themenwelt im Hangar ('all' = rotierend) */
  world: ThemeId | 'all';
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
    skills: { armor: 0, power: 0, speed: 0, shield: 0, haste: 0, fortune: 0 },
    ups: {
      combiner: 0,
      ultCore: 0,
      ultCharge: 0,
      multishot: 0,
      shoulderPod: 0,
      critCore: 0,
      vampCore: 0,
      magnet: 0,
      shieldNova: 0,
      phoenix: 0,
    },
    relics: { cyberpunk: 0, tokyo: 0, matrix: 0, newyork: 0, orbital: 0, xeno: 0 },
    mech: 'android',
    mechs: [],
    skins: {},
    wlvl: { saw: 1, shotgun: 1, plasma: 1 },
    combos: {},
    augOwn: {},
    aug: {},
    world: 'all',
    bossBest: 0,
    best: 0,
  };
}

export const save: Save = (() => {
  const f = fresh();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return f;
    const p = JSON.parse(raw) as Partial<Save>;
    return {
      ...f,
      ...p,
      skills: { ...f.skills, ...(p.skills ?? {}) },
      ups: { ...f.ups, ...(p.ups ?? {}) },
      relics: { ...f.relics, ...(p.relics ?? {}) },
      skins: { ...(p.skins ?? {}) },
      wlvl: { ...f.wlvl, ...(p.wlvl ?? {}) },
      combos: { ...(p.combos ?? {}) },
      augOwn: { ...(p.augOwn ?? {}) },
      aug: { ...(p.aug ?? {}) },
      mech: p.mech && p.mech in MECHS ? p.mech : f.mech,
      world: p.world ?? 'all',
    };
  } catch {
    return f;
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
export const relicLvl = (id: ThemeId): number => Math.min(15, save.relics[id] ?? 0);
export const skinOf = (m: MechId): SkinId => {
  const s = save.skins[m];
  return s && s in SKINS ? s : 'default';
};
export function setSkin(m: MechId, s: SkinId): void {
  save.skins[m] = s;
  store();
}

/** Maximale gleichzeitig koppelbare Waffen (Start 2, bis zu 6 mit Kombinator-Upgrade) */
export const comboMax = (): number => Math.min(6, 2 + (save.ups.combiner ?? 0));

/** Liefert die aktiven Kombo-Slots (0..8) für den Mech */
export function getCombo(m: MechId): number[] {
  const def = MECHS[m];
  const max = comboMax();
  const saved = (save.combos[m] ?? []).filter((i) => i >= 0 && i < 9 && wl(def.slots[i]!) > 0);
  const uniq = Array.from(new Set(saved)).slice(0, max);
  if (uniq.length > 0) return uniq;
  // Standard-Kombo: Streuflinte + Plasma-Laser (und weitere freigeschaltete)
  const pref = [1, 2, 0, 3, 4, 5, 6, 7, 8];
  const out: number[] = [];
  for (const i of pref) {
    if (wl(def.slots[i]!) > 0) out.push(i);
    if (out.length >= max) break;
  }
  return out.length ? out : [2];
}

/** Schaltet einen freigeschalteten Slot in der Waffen-Kombo ein oder aus */
export function toggleCombo(m: MechId, slot: number): number[] {
  if (slot < 0 || slot > 8) return getCombo(m);
  const def = MECHS[m];
  if (wl(def.slots[slot]!) < 1) return getCombo(m);
  const max = comboMax();
  let cur = getCombo(m);
  if (cur.includes(slot)) {
    if (cur.length > 1) cur = cur.filter((x) => x !== slot);
  } else {
    cur = [...cur, slot];
    while (cur.length > max) cur.shift();
  }
  save.combos[m] = cur;
  store();
  return cur;
}

export function buyWeapon(id: WeaponId): boolean {
  const w = WEAPONS[id];
  if (wl(id) > 0 || save.credits < w.price) return false;
  save.credits -= w.price;
  save.wlvl[id] = 1;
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

/** Augment 1 (A), 2 (B) oder 3 (Meister-Fusion A+B): kaufen mit Fragmenten oder einsetzen */
export function setAug(id: WeaponId, k: 1 | 2 | 3): boolean {
  if (wl(id) < MAX_LVL) return false;
  const own = save.augOwn[id] ?? 0;
  if (k === 3) {
    if ((own & 3) !== 3) return false;
  } else if (!(own & k)) {
    if (save.frags < AUG_COST) return false;
    save.frags -= AUG_COST;
    save.augOwn[id] = own | k;
  }
  save.aug[id] = k;
  store();
  return true;
}

export function buyUpgrade(id: UpgradeId): boolean {
  const cur = save.ups[id] ?? 0;
  const def = UPGRADES[id];
  if (cur >= def.max) return false;
  const cost = upgradeCost(id, cur);
  if (save.credits < cost.cr || save.frags < cost.frags) return false;
  save.credits -= cost.cr;
  save.frags -= cost.frags;
  save.ups[id] = cur + 1;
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

/** Spielstand als übertragbarer Code sichern */
export function exportSave(): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(save))));
}

/** Spielstand aus Code wiederherstellen */
export function importSave(code: string): boolean {
  try {
    const raw = decodeURIComponent(escape(atob(code.trim())));
    const p = JSON.parse(raw) as Partial<Save>;
    if (!p || typeof p !== 'object') return false;
    const f = fresh();
    Object.assign(save, {
      ...f,
      ...p,
      skills: { ...f.skills, ...(p.skills ?? {}) },
      ups: { ...f.ups, ...(p.ups ?? {}) },
      relics: { ...f.relics, ...(p.relics ?? {}) },
      skins: { ...(p.skins ?? {}) },
      wlvl: { ...f.wlvl, ...(p.wlvl ?? {}) },
      combos: { ...(p.combos ?? {}) },
      augOwn: { ...(p.augOwn ?? {}) },
      aug: { ...(p.aug ?? {}) },
      mech: p.mech && p.mech in MECHS ? p.mech : f.mech,
      world: p.world ?? 'all',
    });
    store();
    return true;
  } catch {
    return false;
  }
}
