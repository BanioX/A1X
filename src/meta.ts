// Fortschritt zwischen den Läufen: Credits, Fragmente, EXP, Mechs, Waffen, Augmente, Skills. Der Tod nimmt nichts weg.
import { AUG_COST, COMBO_BASE, COMBO_MAX, MAX_LVL, MECHS, POOL, SKILLS, SLOT_REQ, WEAPONS, ammoPrice, lvlCap, upgradePrice, type MechId, type SkillId, type WeaponId } from './arsenal';
import { PAINTS } from './paints';
import { QUESTS, type Quest, type StatId } from './quests';
import { has } from './store';
import { OC_MAX, UPGRADES, upPrice, type UpId } from './workshop';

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
  /** Version des Speicherstands, für spätere Umzüge (Cloud, Konto) */
  v: number;
  /** Werkstatt-Stufen */
  up: Partial<Record<UpId, number>>;
  /** gewählte und höchste freie Übertaktung */
  oc: number;
  ocMax: number;
  /** Zähler für Aufträge */
  stats: Record<StatId, number>;
  /** abgeholte Aufträge */
  quests: string[];
  /** gewählte Lackierung */
  paint: string;
  /** Admin: Sonder-Mech und Testwerkzeuge */
  admin: boolean;
  /** Pfütze des Flüssigmetall-Mechs */
  pool: { dur: number; rad: number; spike: number };
  /** Tageslauf: Datum und bester Raum */
  daily: { d: string; best: number };
  /** Elite ohne Fragment in Folge (Garantie) */
  pity: number;
  /** Kombinator: gekoppelte Slots je Mech, der letzte ist die Hauptwaffe */
  combo: Partial<Record<MechId, number[]>>;
  /** Relikte je Themenwelt (Stufe) */
  relics: Record<string, number>;
}

export const SAVE_V = 2;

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
    v: SAVE_V,
    up: {},
    oc: 0,
    ocMax: 0,
    stats: { kills: 0, elites: 0, crates: 0, vaults: 0, bosses: 0, runs: 0, best: 0, ocBoss: 0, mechs: 0 },
    quests: [],
    paint: 'werk',
    admin: false,
    pool: { dur: 0, rad: 0, spike: 0 },
    daily: { d: '', best: 0 },
    pity: 0,
    combo: {},
    relics: {},
  };
}

/** Älteren Stand übernehmen: fehlende Felder aus fresh(), verschachtelte Felder einzeln */
/** Umbenannte Waffen: Stufen, Munition und Augmente wandern mit */
const RENAMED: [string, WeaponId][] = [
  ['lblade', 'staff'],
  ['spears', 'sbolt'],
  ['flood', 'chain'],
];
function migrate(o: Partial<Save>): Save {
  const f = fresh();
  for (const m of [o.wlvl, o.ammo, o.augOwn, o.aug] as (Record<string, number> | undefined)[])
    if (m)
      for (const [a, b] of RENAMED)
        if (a in m) {
          m[b] ??= m[a]!;
          delete m[a];
        }
  return {
    ...f,
    ...o,
    skills: { ...f.skills, ...o.skills },
    stats: { ...f.stats, ...o.stats },
    pool: { ...f.pool, ...o.pool },
    daily: { ...f.daily, ...o.daily },
    up: { ...o.up },
    combo: { ...o.combo },
    relics: { ...o.relics },
    v: SAVE_V,
  };
}

export const save: Save = (() => {
  try {
    const s = localStorage.getItem(KEY);
    return s ? migrate(JSON.parse(s) as Partial<Save>) : fresh();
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

/** besiegte Bosse (jeder 5. Raum) */
export const bossesBeaten = (): number => Math.floor(save.bossBest / 5);

/** Was zum Freischalten fehlt: jede Bedingung mit Text und erfüllt ja/nein. Admin braucht nichts. */
export function reqOf(id: WeaponId): { ok: boolean; parts: { t: string; ok: boolean }[] } {
  let slots = MECHS[save.mech].slots;
  if (!slots.includes(id)) slots = Object.values(MECHS).find((m) => m.slots.includes(id))?.slots ?? slots;
  const R = SLOT_REQ[slots.indexOf(id)];
  if (!R || save.admin) return { ok: true, parts: [] };
  const parts = R.need.map(([s, l]) => ({ t: `${WEAPONS[slots[s]!].name} Stufe ${l}`, ok: wl(slots[s]!) >= l }));
  if (R.pilot) parts.push({ t: `Pilot ${R.pilot}`, ok: pilot().lvl >= R.pilot });
  if (R.bosses) parts.push({ t: `Boss in Raum ${R.bosses * 5} besiegt`, ok: bossesBeaten() >= R.bosses });
  return { ok: parts.every((p) => p.ok), parts };
}
/** höchste Stufe, die gerade erlaubt ist */
export const capNow = (): number => (save.admin ? MAX_LVL : lvlCap(bossesBeaten()));

export function buyWeapon(id: WeaponId): boolean {
  const w = WEAPONS[id];
  if (wl(id) > 0 || save.credits < w.price || !reqOf(id).ok) return false;
  save.credits -= w.price;
  save.wlvl[id] = 1;
  save.ammo[id] = (save.ammo[id] ?? 0) + w.pack;
  store();
  return true;
}
export function upgrade(id: WeaponId): boolean {
  const l = wl(id),
    p = upgradePrice(WEAPONS[id], l);
  if (l < 1 || l >= MAX_LVL || l >= capNow() || save.credits < p) return false;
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
  save.ammo[id] = (save.ammo[id] ?? 0) + packSize(id);
  store();
  return true;
}
/** Schuss je Munitionspaket, mit Munitionsfabrik */
export const packSize = (id: WeaponId): number => Math.round(WEAPONS[id].pack * (1 + 0.1 * (save.up.ammo ?? 0)));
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
  if (MECHS[id].admin && !save.admin) return false;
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
// ---------- Werkstatt ----------
export const upl = (id: UpId): number => save.up[id] ?? 0;

// ---------- Kombinator ----------
/** Wie viele Waffen gleichzeitig feuern */
export const comboMax = (): number => Math.min(COMBO_MAX, COMBO_BASE + upl('combo'));
/** Gekoppelte Slots des Mechs: nur freigeschaltete, höchstens comboMax, mindestens einer */
export function getCombo(m: MechId): number[] {
  const slots = MECHS[m].slots;
  let c = (save.combo[m] ?? [1, 2]).filter((i, k, a) => i >= 0 && i < 9 && wl(slots[i]!) > 0 && a.indexOf(i) === k);
  if (c.length > comboMax()) c = c.slice(c.length - comboMax());
  if (!c.length) {
    const first = slots.findIndex((w) => wl(w) > 0);
    c = [Math.max(0, first)];
  }
  return c;
}
/** Slot an- oder abkoppeln. Volle Kopplung: die älteste fällt raus. Eine bleibt immer. */
export function toggleCombo(m: MechId, i: number): number[] {
  let c = getCombo(m);
  if (c.includes(i)) {
    if (c.length > 1) c = c.filter((x) => x !== i);
  } else {
    c.push(i);
    while (c.length > comboMax()) c.shift();
  }
  save.combo[m] = c;
  return c;
}

// ---------- Relikte ----------
export const RELIC_MAX = 10;
export const relicLvl = (theme: string): number => Math.min(RELIC_MAX, save.relics[theme] ?? 0);
export function buyUp(id: UpId): boolean {
  const l = upl(id),
    p = upPrice(id, l);
  if (l >= UPGRADES[id].max || save.credits < p) return false;
  save.credits -= p;
  save.up[id] = l + 1;
  store();
  return true;
}

// ---------- Pfütze (Flüssigmetall) ----------
const POOL_MAX = { dur: POOL.durMax, rad: POOL.radMax, spike: POOL.spikeMax };
export function buyPool(k: 'dur' | 'rad' | 'spike'): boolean {
  const l = save.pool[k],
    p = POOL.price(k, l);
  if (l >= POOL_MAX[k] || save.credits < p) return false;
  save.credits -= p;
  save.pool[k] = l + 1;
  store();
  return true;
}
export const poolMax = (k: 'dur' | 'rad' | 'spike'): number => POOL_MAX[k];

// ---------- Übertaktung ----------
export function setOc(n: number): void {
  save.oc = Math.max(0, Math.min(save.ocMax, n));
  store();
}
/** Boss besiegt: Übertaktung freischalten, Auftragszähler */
export function bossBeaten(): void {
  if (save.oc === save.ocMax && save.ocMax < OC_MAX) save.ocMax++;
  save.stats.ocBoss = Math.max(save.stats.ocBoss, save.oc);
}

// ---------- Aufträge und Lackierungen ----------
export function statOf(id: StatId): number {
  if (id === 'mechs') return save.mechs.filter((m) => !MECHS[m].admin).length;
  if (id === 'best') return Math.max(save.stats.best, save.best);
  return save.stats[id];
}
export const questDone = (q: Quest): boolean => statOf(q.stat) >= q.need;
export const questOpen = (): Quest[] => QUESTS.filter((q) => questDone(q) && !save.quests.includes(q.id));
export function claim(id: string): boolean {
  const q = QUESTS.find((x) => x.id === id);
  if (!q || !questDone(q) || save.quests.includes(id)) return false;
  save.quests.push(id);
  save.credits += q.reward.cr ?? 0;
  save.frags += q.reward.frags ?? 0;
  store();
  return true;
}
export function paintOwned(id: string): boolean {
  const p = PAINTS.find((x) => x.id === id);
  if (!p) return false;
  if (save.admin) return true;
  if ('free' in p.from) return true;
  if ('quest' in p.from) return save.quests.includes(p.from.quest);
  return has(`paint:${p.id}`);
}
export function setPaint(id: string): boolean {
  if (!paintOwned(id)) return false;
  save.paint = id;
  store();
  return true;
}

// ---------- Admin ----------
/** Prüft den Admin-Code (nur ein Hash steht im Code). Echte Rechte kommen später über das Konto. */
export async function adminUnlock(code: string): Promise<boolean> {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code.trim().toUpperCase()));
    const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
    if (hex !== ADMIN_HASH) return false;
  } catch {
    return false;
  }
  save.admin = true;
  if (!save.mechs.includes('liquid')) save.mechs.push('liquid');
  store();
  return true;
}
const ADMIN_HASH = '1c5a8eb77ecaf95a2d758a3a9d391b4de3af036e26416531a6db7f45fe83c998';
/** Admin-Werkzeug: alles freischalten und füllen */
export function adminFill(): void {
  save.credits += 50000;
  save.frags += 60;
  for (const m of Object.keys(MECHS) as MechId[]) if (!save.mechs.includes(m)) save.mechs.push(m);
  for (const w of Object.keys(WEAPONS) as WeaponId[]) {
    save.wlvl[w] = Math.max(save.wlvl[w] ?? 0, 1);
    if (WEAPONS[w].pack) save.ammo[w] = Math.max(save.ammo[w] ?? 0, WEAPONS[w].pack * 5);
  }
  store();
}

// ---------- Speicherstand als Code (Umzug zwischen Geräten, bis es Konten gibt) ----------
export function exportSave(): string {
  const j = JSON.stringify(save);
  return 'A1X' + btoa(unescape(encodeURIComponent(j)));
}
export function importSave(code: string): boolean {
  try {
    const t = code.trim();
    if (!t.startsWith('A1X')) return false;
    const o = JSON.parse(decodeURIComponent(escape(atob(t.slice(3))))) as Partial<Save>;
    if (typeof o.credits !== 'number' || !Array.isArray(o.mechs)) return false;
    Object.assign(save, migrate(o));
    store();
    return true;
  } catch {
    return false;
  }
}

/** Testen: alles zurücksetzen */
export function wipe(): void {
  Object.assign(save, fresh());
  store();
}
