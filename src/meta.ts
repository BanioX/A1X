// Fortschritt zwischen den Läufen: Credits, Fragmente, EXP, Mechs, Waffen, Augmente, Skills. Der Tod nimmt nichts weg.
import { AUG_COST, BASE_IDS, BP, CAL, CLASSES, EVO, EVOS, MAX_LVL, MECHS, MECH_LVL, PILOT, SKILLS, UNIQ_UNLOCK, UNLOCK, WEAPONS, ammoPrice, calVal, classOf, lvlCap, upgradePrice, type CalId, type ClassId, type MechId, type SkillId, type Unlock, type WeaponId } from './arsenal';
import { PAINTS } from './paints';
import { FEATS, TITLES, featFor, type Feat, type StatId } from './feats';
import { has } from './store';
import { RELIC_MAX, THEMES } from './themes';
import { HEAT, HEAT_IDS, heatPts, type HeatId } from './heat';
import { MAST_PERK, MASTERY, mastOf, mastReward, type MastReward } from './mastery';
import { OC_MAX, UPGRADES, upPrice, type UpId } from './workshop';
import { CHIPS, CHIP_IDS, type ChipId } from './chips';
import { ORB_FIND, ORB_IDS, ORB_START, ORBS, type OrbId } from './orbs';
import { BOSS_SP, COMP_IDS, COMP_MAX, COMP_SLOT2, compCost, compSum, type CompId } from './companions';
import { DEMO, demoSave } from './demo';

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
  /** Zähler für Erfolge (berechnete Werte bleiben 0, siehe statOf) */
  stats: Record<StatId, number>;
  /** abgeholte Erfolge (früher Aufträge, daher der Name) */
  quests: string[];
  /** bester Raum je Mech */
  mbest: Partial<Record<MechId, number>>;
  /** gewählter Titel (ID des Erfolgs), leer = keiner */
  title: string;
  /** gewählte Lackierung */
  paint: string;
  /** Admin: Sonder-Mech und Testwerkzeuge */
  admin: boolean;
  /** Tageslauf: Datum und bester Raum */
  daily: { d: string; best: number };
  /** Elite ohne Fragment in Folge (Garantie) */
  pity: number;
  /** ausgerüstete Waffe je Klasse (Slot 1-6) */
  equip: Partial<Record<ClassId, WeaponId>>;
  /** Stufe je Mech (1 = Grundform) */
  mlvl: Partial<Record<MechId, number>>;
  /** Relikte je Themenwelt (Stufe) */
  relics: Record<string, number>;
  /** entdeckte Verschmelzungen */
  evos: string[];
  /** gewählte Härtegrade (Stufe je Härtegrad) */
  heat: Partial<Record<HeatId, number>>;
  /** Meisterschaft: gesammelte Erfahrung je Mech */
  mxp: Partial<Record<MechId, number>>;
  /** Begleiter: Stufe je Begleiter (0 = nicht gekauft), gewählt für Platz 1 und 2, zweiter Platz gekauft */
  comp: Partial<Record<CompId, number>>;
  compSel: [CompId | '', CompId | ''];
  comp2: boolean;
  /** höchster Raum-Index, für dessen Boss oder Wächter es schon einen Skillpunkt gab */
  spRoom: number;
  /** höchster Wächter-Raum mit Skillpunkt */
  spWard: number;
  /** schon gezeigte Erklärungen (einmal je Spielstand) */
  tips: string[];
  /** Baupläne: Währung für Mechs und Chips, nur aus Siegen */
  bp: number;
  /** höchster Duell-Raum mit Extra-Bauplan, höchster Boss-Raum mit Bauplan */
  bpDuel: number;
  bpBoss: number;
  /** Kalibrierung: Skillpunkte je Wert, ohne Obergrenze */
  cal: Partial<Record<CalId, number>>;
  /** Chips: gebaut und gewählt (leer = keiner) */
  chips: ChipId[];
  chip: ChipId | '';
  /** Silver: gefundene Zauberkugeln und ihre Stufe (fehlt = nicht gefunden) */
  orbs: Partial<Record<OrbId, number>>;
  /** Silver: gewählte Wirkstufe je Kugel (fehlt = höchste gefundene) */
  orbSel: Partial<Record<OrbId, number>>;
  /** Stand der Kugel-Regeln: 2 = Silver beginnt mit einer Kugel, 3 = Silver ohne Waffen und ohne Pfütze */
  orbV: number;
}

export const SAVE_V = 3;

// Die Demo hat einen eigenen Schlüssel: ein Spielstand aus dem vollen Spiel auf derselben Seite bleibt unberührt
const KEY = DEMO ? 'a1x-demo-v1' : 'a1x-save-v1';

function fresh(): Save {
  return {
    credits: 0,
    frags: 0,
    exp: 0,
    spBonus: 0,
    skills: { armor: 0, speed: 0, shield: 0, power: 0 },
    mech: 'android',
    mechs: [],
    wlvl: { pistol: 1 },
    ammo: {},
    augOwn: {},
    aug: {},
    bossBest: 0,
    best: 0,
    v: SAVE_V,
    up: {},
    oc: 0,
    ocMax: 0,
    stats: { kills: 0, elites: 0, crates: 0, vaults: 0, bosses: 0, runs: 0, best: 0, ocBoss: 0, mechs: 0, perfect: 0, packs: 0, press: 0, combo: 0, ults: 0, daily: 0, noShield: 0, noHit: 0, core: 0, events: 0, curses: 0, heat: 0, evos: 0, mast: 0, mast5: 0, relics: 0, wmax: 0, augs: 0, mlvl: 0, worlds: 0, collect: 0, falls: 0, parries: 0, horde: 0, villains: 0, jackpots: 0, reacts: 0, transmute: 0 },
    quests: [],
    mbest: {},
    title: '',
    paint: 'werk',
    admin: false,
    daily: { d: '', best: 0 },
    pity: 0,
    equip: {},
    mlvl: {},
    relics: {},
    evos: [],
    heat: {},
    mxp: {},
    comp: {},
    compSel: ['', ''],
    comp2: false,
    spRoom: -1,
    spWard: -1,
    tips: [],
    bp: 0,
    bpDuel: -1,
    bpBoss: -1,
    cal: {},
    chips: [],
    chip: '',
    orbs: Object.fromEntries(ORB_START.map((id) => [id, 1])),
    orbSel: {},
    orbV: 3,
  };
}

/** Älteren Stand übernehmen: fehlende Felder aus fresh(), verschachtelte Felder einzeln */
/** Silvers alte Waffen (auch unter ihren früheren Namen) mit Kaufpreis, und die alte Pfütze: Basispreis und höchste Stufe */
const SILVER_W: Record<string, number> = { staff: 4000, sbolt: 6500, chain: 9000, lblade: 4000, spears: 6500, flood: 9000 };
const POOL_OLD = { dur: [500, 6], rad: [800, 3], spike: [600, 5] } as const;
/** Silver wird Mensch: Waffen und Pfütze fallen weg, alles Bezahlte kommt zurück (Credits; Augmente als Fragmente) */
function silverRefund(o: Partial<Save> & { pool?: Record<string, unknown> }): void {
  let cr = 0,
    fr = 0;
  const wlvl = (o.wlvl ?? {}) as Record<string, number>,
    augOwn = (o.augOwn ?? {}) as Record<string, number>;
  for (const [id, price] of Object.entries(SILVER_W)) {
    const L = Math.max(0, Math.min(MAX_LVL, Math.floor(Number(wlvl[id]) || 0)));
    if (L) cr += price;
    for (let l = 1; l < L; l++) cr += Math.round((40 + price * 0.03) * Math.pow(1.6, l - 1));
    const a = Number(augOwn[id]) || 0;
    fr += ((a & 1) + ((a >> 1) & 1)) * AUG_COST;
    for (const m of [o.wlvl, o.ammo, o.augOwn, o.aug] as (Record<string, number> | undefined)[]) if (m) delete m[id];
  }
  for (const [k, [b, mx]] of Object.entries(POOL_OLD)) {
    const l = Math.max(0, Math.min(mx, Math.floor(Number(o.pool?.[k]) || 0)));
    for (let i = 0; i < l; i++) cr += Math.round(b * Math.pow(1.7, i));
  }
  delete o.pool;
  o.credits = (o.credits ?? 0) + cr;
  o.frags = (o.frags ?? 0) + fr;
}
/** Kombinator-Stufen aus Stand 2: Preise wie damals, kommen als Credits zurück */
const comboRefund = (l: number): number => {
  let c = 0;
  for (let k = 0; k < l; k++) c += Math.round(900 * Math.pow(2.3, k));
  return c;
};
function migrate(o: Partial<Save> & { combo?: unknown; pool?: Record<string, unknown> }): Save {
  const f = fresh();
  // Kugel-Regeln 2: Silver beginnt mit einer Kugel. Wer nur die geschenkten Startkugeln hat (Stand v19 und v20), beginnt neu mit Feuer; Gefundenes bleibt.
  if ((o.orbV ?? 0) < 2) {
    const own = Object.entries(o.orbs ?? {}).filter(([, l]) => (l ?? 0) > 0);
    if (own.every(([id, l]) => l === 1 && ['fire', 'ice', 'bolt', 'heal', 'spirit'].includes(id))) o.orbs = {};
    o.orbV = 2;
  }
  // Kugel-Regeln 3: Silver ist ein Mensch ohne Waffen und ohne Pfütze; Bezahltes wird einmal erstattet
  if ((o.orbV ?? 0) < 3) {
    silverRefund(o);
    o.orbV = 3;
  }
  // Stand 2 -> 3: Waffenklassen, keine Kopplung mehr. Pistole ist frei, Kombinator wird erstattet.
  if ((o.v ?? 0) < 3) {
    o.wlvl = { ...o.wlvl, pistol: Math.max(1, o.wlvl?.pistol ?? 0) };
    const up = (o.up ?? {}) as Record<string, number>;
    if (up.combo) {
      o.credits = (o.credits ?? 0) + comboRefund(up.combo);
      delete up.combo;
    }
    o.up = up;
    delete o.combo;
  }
  // Skillpunkte je Boss (neu): schon besiegte Bosse zählen einmalig nach
  if (o.spRoom === undefined) {
    o.spBonus = (o.spBonus ?? 0) + Math.floor((o.bossBest ?? 0) / 5) * BOSS_SP;
    o.spRoom = (o.bossBest ?? 0) - 1;
  }
  // Baupläne (neu): schon besiegte Bosse zählen einmalig nach
  if (o.bpBoss === undefined) {
    o.bp = (o.bp ?? 0) + Math.floor((o.bossBest ?? 0) / 5) * BP.boss;
    o.bpBoss = (o.bossBest ?? 0) - 1;
  }
  return {
    ...f,
    ...o,
    skills: { ...f.skills, ...o.skills },
    stats: { ...f.stats, ...o.stats },
    daily: { ...f.daily, ...o.daily },
    up: { ...o.up },
    equip: { ...o.equip },
    mlvl: { ...o.mlvl },
    relics: { ...o.relics },
    mbest: { ...o.mbest },
    heat: { ...o.heat },
    mxp: { ...o.mxp },
    comp: { ...o.comp },
    compSel: [o.compSel?.[0] ?? '', o.compSel?.[1] ?? ''],
    evos: (o.evos ?? []).filter((id) => id in EVO),
    tips: [...(o.tips ?? [])],
    cal: { ...o.cal },
    chips: (o.chips ?? []).filter((id) => id in CHIPS),
    chip: o.chip && o.chip in CHIPS && o.chips?.includes(o.chip) ? o.chip : '',
    // Stand v19: die Heilkugel hiess „Geist“ (spirit)
    orbs: { ...f.orbs, ...Object.fromEntries(Object.entries(o.orbs ?? {}).map(([id, l]) => [id === 'spirit' ? 'heal' : id, l] as const).filter(([id, l]) => id in ORBS && typeof l === 'number' && l > 0).map(([id, l]) => [id, Math.min(ORBS[id as OrbId].max, l as number)])) },
    orbSel: Object.fromEntries(Object.entries(o.orbSel ?? {}).filter(([id, l]) => id in ORBS && typeof l === 'number' && l >= 1).map(([id, l]) => [id, Math.floor(l as number)])),
    v: SAVE_V,
  };
}

export const save: Save = (() => {
  // Demo: jeder Aufruf beginnt mit dem vollen Demo-Stand
  if (DEMO) return demoSave(fresh());
  try {
    const s = localStorage.getItem(KEY);
    return s ? migrate(JSON.parse(s) as Partial<Save>) : fresh();
  } catch {
    return fresh();
  }
})();

/** Schon gespielt: ein Mech gewählt, ein Lauf, EXP, Credits oder Baupläne. Der Titel zeigt dann „Weiter“ statt „Neues Spiel“. */
export const hasProgress = (): boolean => save.mechs.length > 0 || save.stats.runs > 0 || save.exp > 0 || save.credits > 0 || save.bp > 0;

/** Demo: alles zurück auf den vollen Demo-Stand (Nochmal nach dem Demo-Ende) */
export function demoReset(): void {
  if (!DEMO) return;
  Object.assign(save, demoSave(fresh()));
  store();
}
/** Demo: Munition vor jedem Einsatz wieder voll */
export function demoAmmo(): void {
  if (!DEMO) return;
  save.ammo = demoSave(fresh()).ammo;
  store();
}

/** Nur für Aufnahmen (Trailer) und Tests, nur mit Admin: alle Mechs voll ausgebaut, alle Waffen, alle Kugeln. Ohne Admin passiert nichts. */
export function maxSave(): boolean {
  if (DEMO || !save.admin) return false;
  const s = demoSave(fresh()),
    mechs = Object.keys(MECHS) as MechId[];
  s.admin = true;
  s.mech = save.mech;
  s.mechs = mechs;
  s.mlvl = Object.fromEntries(mechs.map((m) => [m, MECH_LVL.max]));
  s.mxp = Object.fromEntries(mechs.map((m) => [m, MASTERY.need(MASTERY.max)]));
  for (const m of mechs)
    for (const w of MECHS[m].uniq) {
      s.wlvl[w] = MAX_LVL;
      s.augOwn[w] = 3;
      s.aug[w] = 1;
      if (WEAPONS[w].pack) s.ammo[w] = WEAPONS[w].pack * 10;
    }
  s.orbs = Object.fromEntries(ORB_IDS.map((o) => [o, ORBS[o].max]));
  Object.assign(save, s);
  store();
  return true;
}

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
    need = PILOT.first,
    e = save.exp;
  while (e >= need) {
    e -= need;
    l++;
    need = Math.round(need * PILOT.mul);
  }
  return { lvl: l, cur: e, need };
}
export function spFree(): number {
  const spent = Object.values(save.skills).reduce((a, b) => a + b, 0);
  return pilot().lvl + save.spBonus - spent - compSpent() - calSpent();
}

// ---------- Kalibrierung ----------
export const CAL_IDS = Object.keys(CAL) as CalId[];
export const calLv = (id: CalId): number => save.cal[id] ?? 0;
export const calSpent = (): number => CAL_IDS.reduce((a, id) => a + calLv(id), 0);
/** Bonus der Kalibrierung als Anteil (0,05 = +5 %) */
export const calK = (id: CalId): number => calVal(id, calLv(id));
/** offen, sobald alle Pilot-Skills voll sind */
export const calOpen = (): boolean => (Object.keys(SKILLS) as SkillId[]).every((id) => save.skills[id] >= SKILLS[id].max);
export const canCal = (): boolean => calOpen() && spFree() >= 1;
export function calUp(id: CalId): boolean {
  if (!canCal()) return false;
  save.cal[id] = calLv(id) + 1;
  store();
  return true;
}

// ---------- Begleiter ----------
export const compLv = (id: CompId): number => Math.min(COMP_MAX, save.comp[id] ?? 0);
/** Skillpunkte in Begleitern und im zweiten Platz */
export function compSpent(): number {
  return COMP_IDS.reduce((a, id) => a + compSum(compLv(id)), 0) + (save.comp2 ? COMP_SLOT2.sp : 0);
}
export const canComp = (id: CompId): boolean => compLv(id) < COMP_MAX && spFree() >= compCost(compLv(id) + 1);
/** Kaufen oder eine Stufe höher; der erste gekaufte kommt gleich auf Platz 1 */
export function buyComp(id: CompId): boolean {
  if (!canComp(id)) return false;
  save.comp[id] = compLv(id) + 1;
  if (!save.compSel[0]) save.compSel[0] = id;
  store();
  return true;
}
export const canComp2 = (): boolean => !save.comp2 && pilot().lvl >= COMP_SLOT2.pilot && spFree() >= COMP_SLOT2.sp;
export function buyComp2(): boolean {
  if (!canComp2()) return false;
  save.comp2 = true;
  store();
  return true;
}
/** Begleiter auf Platz 0 oder 1 setzen; steht er schon auf dem anderen, tauschen beide. Nochmal tippen nimmt ihn heraus. */
export function setComp(id: CompId, slot: 0 | 1): boolean {
  if (!compLv(id) || (slot === 1 && !save.comp2)) return false;
  const o = slot ? 0 : 1;
  if (save.compSel[slot] === id) save.compSel[slot] = '';
  else {
    if (save.compSel[o] === id) save.compSel[o] = save.compSel[slot];
    save.compSel[slot] = id;
  }
  store();
  return true;
}
/** Begleiter im Einsatz: Platz 1 mit Knopf, Platz 2 nur mit gekauftem Platz */
export function compTeam(): { id: CompId; lv: number; slot: 0 | 1 }[] {
  const out: { id: CompId; lv: number; slot: 0 | 1 }[] = [];
  save.compSel.forEach((id, k) => {
    if (id && compLv(id) && (k === 0 || save.comp2)) out.push({ id, lv: compLv(id), slot: k as 0 | 1 });
  });
  return out;
}
/** Skillpunkt für Boss oder Wächter, nur beim ersten Sieg je Raum-Nummer */
export function bossSp(idx: number, warden = false): boolean {
  if (idx <= (warden ? save.spWard : save.spRoom)) return false;
  if (warden) save.spWard = idx;
  else save.spRoom = idx;
  save.spBonus += BOSS_SP;
  store();
  return true;
}

// ---------- Chips ----------
export const canChip = (id: ChipId): boolean => !save.chips.includes(id) && save.bp >= CHIPS[id].bp;
/** Chip bauen; der erste kommt gleich in den Platz */
export function buyChip(id: ChipId): boolean {
  if (!canChip(id)) return false;
  save.bp -= CHIPS[id].bp;
  save.chips.push(id);
  if (!save.chip) save.chip = id;
  store();
  return true;
}
/** Chip in den Platz setzen; nochmal tippen nimmt ihn heraus */
export function setChip(id: ChipId): boolean {
  if (!save.chips.includes(id)) return false;
  save.chip = save.chip === id ? '' : id;
  store();
  return true;
}

/** Erklärung nur beim ersten Mal: true, wenn sie jetzt gezeigt werden soll */
export function tipOnce(id: string): boolean {
  if (save.tips.includes(id)) return false;
  save.tips.push(id);
  store();
  return true;
}

/** Baupläne für einen Sieg (siehe BP); gibt die Anzahl zurück */
export function bpWin(idx: number, kind: 'duel' | 'boss' | 'core'): number {
  let n = 0;
  if (kind === 'duel') {
    n = BP.duel;
    if (idx > save.bpDuel) {
      save.bpDuel = idx;
      n += BP.first;
    }
  } else if (idx > save.bpBoss) {
    save.bpBoss = idx;
    n = kind === 'core' ? BP.core : BP.boss;
  }
  save.bp += n;
  store();
  return n;
}
/** Preis eines Mechs: der erste ist frei, sonst Baupläne */
export const mechPrice = (id: MechId): number => (save.mechs.length ? MECHS[id].bp : 0);

export const wl = (id: WeaponId): number => save.wlvl[id] ?? 0;
export const augOf = (id: WeaponId): number => (wl(id) >= MAX_LVL ? (save.aug[id] ?? 0) : 0);

/** besiegte Bosse (jeder 5. Raum) */
export const bossesBeaten = (): number => Math.floor(save.bossBest / 5);

/** Ausgerüstete Waffe einer Klasse: die gewählte, wenn freigeschaltet, sonst die erste freie, sonst die Basiswaffe */
export function equipped(c: ClassId): WeaponId {
  const C = CLASSES.find((k) => k.id === c)!,
    e = save.equip[c];
  return e && C.list.includes(e) && wl(e) > 0 ? e : (C.list.find((w) => wl(w) > 0) ?? C.list[0]!);
}
/** Die 9 Slots eines Mechs: 6 Klassen, dann seine 3 eigenen Waffen */
/** Waffen eines Mechs im Lauf: Klassenwaffen und eigene; Silver hat keine */
export const slotsOf = (m: MechId): WeaponId[] => (MECHS[m].caster ? [] : [...CLASSES.map((c) => equipped(c.id)), ...MECHS[m].uniq]);
/** Waffe in ihrer Klasse ausrüsten */
export function equip(id: WeaponId): boolean {
  const c = classOf(id);
  if (!c || wl(id) < 1) return false;
  save.equip[c] = id;
  store();
  return true;
}

/** Was zum Freischalten fehlt: jede Bedingung mit Text und erfüllt ja/nein. Admin braucht nichts. */
export function reqOf(id: WeaponId): { ok: boolean; parts: { t: string; ok: boolean }[] } {
  // eigene Waffe: Verweise 0-2 meinen die Waffen des Mechs, dem sie gehört
  const own = MECHS[save.mech].uniq.includes(id) ? MECHS[save.mech] : Object.values(MECHS).find((m) => m.uniq.includes(id));
  const pos = own ? own.uniq.indexOf(id) : -1;
  const R: Unlock | undefined = pos >= 0 ? UNIQ_UNLOCK[pos] : UNLOCK[id];
  if (!R || save.admin) return { ok: true, parts: [] };
  const ref = (r: WeaponId | number): WeaponId => (typeof r === 'number' ? own!.uniq[r]! : r);
  const parts = R.need.map(([r, l]) => ({ t: `${WEAPONS[ref(r)].name} Stufe ${l}`, ok: wl(ref(r)) >= l }));
  if (R.pilot) parts.push({ t: `Pilot ${R.pilot}`, ok: pilot().lvl >= R.pilot });
  if (R.bosses) parts.push({ t: `Boss in Raum ${R.bosses * 5} besiegt`, ok: bossesBeaten() >= R.bosses });
  return { ok: parts.every((p) => p.ok), parts };
}
/** höchste Stufe, die gerade erlaubt ist */
export const capNow = (): number => (save.admin ? MAX_LVL : lvlCap(bossesBeaten()));

// ---------- Was gerade kaufbar ist (für Knöpfe und die gelben Punkte im Hangar) ----------
export const canBuyWeapon = (id: WeaponId): boolean => wl(id) === 0 && save.credits >= WEAPONS[id].price && reqOf(id).ok;
export function canUpgrade(id: WeaponId): boolean {
  const l = wl(id);
  return l >= 1 && l < MAX_LVL && l < capNow() && save.credits >= upgradePrice(WEAPONS[id], l);
}
/** ein noch nicht gekauftes Augment ist bezahlbar */
export const canAug = (id: WeaponId): boolean => wl(id) >= MAX_LVL && (save.augOwn[id] ?? 0) !== 3 && save.frags >= AUG_COST;
export const canSkill = (id: SkillId): boolean => spFree() >= 1 && save.skills[id] < SKILLS[id].max;
export const canBuyMech = (id: MechId): boolean => !save.mechs.includes(id) && !MECHS[id].gift && mechOpen(id) && save.bp >= mechPrice(id);
/** Geschenk an alle (Silver): nach so vielen besiegten Bossen im Hangar auszupacken. Nicht in der Demo. */
export const GIFT_BOSSES = 1;
export const giftReady = (id: MechId): boolean => !DEMO && !!MECHS[id].gift && !save.mechs.includes(id) && (save.admin || bossesBeaten() >= GIFT_BOSSES);
/** Geschenk auspacken: gehört dann dir, wie ein gebauter Mech */
export function giftOpen(id: MechId): boolean {
  if (!giftReady(id)) return false;
  save.mechs.push(id);
  store();
  return true;
}
export function canMechLvl(m: MechId): boolean {
  const l = ml(m);
  return save.mechs.includes(m) && l < MECH_LVL.max && save.credits >= MECH_LVL.price(l);
}
export function canBuyUp(id: UpId): boolean {
  const l = upl(id);
  return l < UPGRADES[id].max && bossesBeaten() >= (UPGRADES[id].bosses ?? 0) && save.credits >= upPrice(id, l);
}
/** Waffen, die man jetzt ansieht: alle Klassenwaffen und die eigenen des aktiven Mechs */
const shownWeapons = (): WeaponId[] => [...CLASSES.flatMap((c) => c.list), ...MECHS[save.mech].uniq];
/** Je Hangar-Tab: gibt es dort gerade etwas zu kaufen? Munition zählt nicht, die geht fast immer. */
export function buyable(): { wpn: boolean; mech: boolean; shop: boolean; skill: boolean; run: boolean } {
  return {
    run: CHIP_IDS.some(canChip),
    wpn: shownWeapons().some((id) => canBuyWeapon(id) || canUpgrade(id) || canAug(id)),
    mech: (Object.keys(MECHS) as MechId[]).some((m) => canBuyMech(m) || canMechLvl(m) || giftReady(m)),
    shop: (Object.keys(UPGRADES) as UpId[]).some(canBuyUp),
    skill: (Object.keys(SKILLS) as SkillId[]).some(canSkill) || COMP_IDS.some(canComp) || canComp2() || canCal(),
  };
}

export function buyWeapon(id: WeaponId): boolean {
  const w = WEAPONS[id];
  if (!canBuyWeapon(id)) return false;
  save.credits -= w.price;
  save.wlvl[id] = 1;
  save.ammo[id] = (save.ammo[id] ?? 0) + w.pack;
  // neue Klassenwaffe gleich ausrüsten
  const c = classOf(id);
  if (c) save.equip[c] = id;
  store();
  return true;
}
export function upgrade(id: WeaponId): boolean {
  const l = wl(id),
    p = upgradePrice(WEAPONS[id], l);
  if (!canUpgrade(id)) return false;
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
  if (MECHS[id].gift) return false;
  if (!mechOpen(id)) return false;
  // erster Mech ist geschenkt, sonst Baupläne
  const price = mechPrice(id);
  if (save.bp < price) return false;
  save.bp -= price;
  save.mechs.push(id);
  save.mech = id;
  store();
  return true;
}
export function skillUp(id: SkillId): boolean {
  if (!canSkill(id)) return false;
  save.skills[id]++;
  store();
  return true;
}
// ---------- Werkstatt ----------
export const upl = (id: UpId): number => save.up[id] ?? 0;

// ---------- Mech-Stufen ----------
export const ml = (m: MechId): number => save.mlvl[m] ?? 1;
export function buyMechLvl(m: MechId): boolean {
  const l = ml(m),
    p = MECH_LVL.price(l);
  if (!canMechLvl(m)) return false;
  save.credits -= p;
  save.mlvl[m] = l + 1;
  store();
  return true;
}

// ---------- Relikte ----------
export const relicLvl = (theme: string): number => Math.min(RELIC_MAX, save.relics[theme] ?? 0);
export function buyUp(id: UpId): boolean {
  const l = upl(id),
    p = upPrice(id, l);
  if (!canBuyUp(id)) return false;
  save.credits -= p;
  save.up[id] = l + 1;
  store();
  return true;
}


// ---------- Übertaktung ----------
export function setOc(n: number): void {
  save.oc = Math.max(0, Math.min(save.ocMax, n));
  store();
}
/** Boss besiegt: Übertaktung freischalten, Zähler für Erfolge */
export function bossBeaten(): void {
  if (save.oc === save.ocMax && save.ocMax < OC_MAX) save.ocMax++;
  save.stats.ocBoss = Math.max(save.stats.ocBoss, save.oc);
}

// ---------- Erfolge, Sammlung, Lackierungen ----------
/** Mechs ohne das Geschenk: Silver ist kein Mech und zählt nicht zur Sammlung und zu den Mech-Erfolgen */
const mechList = (): MechId[] => (Object.keys(MECHS) as MechId[]).filter((m) => !MECHS[m].gift);
const giftW = new Set<WeaponId>((Object.keys(MECHS) as MechId[]).filter((m) => MECHS[m].gift).flatMap((m) => MECHS[m].uniq));
const wpnList = (): WeaponId[] => BASE_IDS.filter((w) => !giftW.has(w));
const bits = (n: number): number => (n & 1) + ((n >> 1) & 1);

export function statOf(id: StatId): number {
  if (id === 'mechs') return save.mechs.filter((m) => !MECHS[m].gift).length;
  if (id === 'best') return Math.max(save.stats.best, save.best);
  if (id === 'relics') return Object.values(save.relics).reduce((a, b) => a + Math.min(RELIC_MAX, b), 0);
  if (id === 'worlds') return Object.values(save.relics).filter((b) => b > 0).length;
  if (id === 'wmax') return wpnList().filter((w) => wl(w) >= MAX_LVL).length;
  if (id === 'augs') return wpnList().reduce((a, w) => a + bits(save.augOwn[w] ?? 0), 0);
  if (id === 'mlvl') return Math.max(1, ...save.mechs.map((m) => ml(m)));
  if (id === 'collect') return Math.floor(collection().pct * 100);
  if (id === 'evos') return save.evos.length;
  if (id === 'mast') return Math.max(1, ...mechList().map(mastLv));
  if (id === 'mast5') return mechList().filter((m) => mastLv(m) >= MAST_PERK.paint).length;
  return save.stats[id] ?? 0;
}
export const featProgress = (f: Feat): number => (f.mech ? (save.mbest[f.mech] ?? 0) : statOf(f.stat!));
export const featDone = (f: Feat): boolean => featProgress(f) >= f.need;
export const featGot = (id: string): boolean => save.quests.includes(id);
/** Erfolge, die das Spiel zeigt: die Demo ohne die von Silver (dort nicht erreichbar) */
export const FEATS_SHOWN: Feat[] = DEMO ? FEATS.filter((f) => !f.silver) : FEATS;
/** Erfolge, die erreicht, aber noch nicht abgeholt sind */
export const featOpen = (): Feat[] => FEATS_SHOWN.filter((f) => featDone(f) && !featGot(f.id));
/** Freigeschaltet über einen Erfolg (erreicht reicht, Abholen nicht nötig). Ohne Erfolg: immer frei. */
const open = (f: Feat | undefined): boolean => save.admin || !f || featDone(f);
export const mechOpen = (id: MechId): boolean => save.mechs.includes(id) || open(featFor('mech', id));
export const worldOpen = (id: string): boolean => open(featFor('world', id));
export const modOpen = (id: string): boolean => open(featFor('mod', id));
export const heatOpen = (id: HeatId): boolean => open(featFor('heat', id));
/** Härtegrade: gewählte Stufe (nur wenn frei), Summe der Punkte */
export const heatLv = (id: HeatId): number => (heatOpen(id) ? Math.min(HEAT[id].max, save.heat[id] ?? 0) : 0);
export const heatNow = (): number => heatPts(Object.fromEntries(HEAT_IDS.map((id) => [id, heatLv(id)])));
export function setHeat(id: HeatId, l: number): void {
  if (!heatOpen(id)) return;
  save.heat[id] = Math.max(0, Math.min(HEAT[id].max, l));
  store();
}
export function claim(id: string): boolean {
  const q = FEATS.find((x) => x.id === id);
  if (!q || !featDone(q) || featGot(id)) return false;
  save.quests.push(id);
  save.credits += q.reward.cr ?? 0;
  save.frags += q.reward.frags ?? 0;
  if (q.reward.title) save.title = q.id;
  store();
  return true;
}
/** Alle abholen, die erreicht sind */
export function claimAll(): number {
  let n = 0;
  // mehrmals, weil Abholen die Sammlung hebt und so neue Erfolge erreicht
  for (let k = 0; k < 4; k++) for (const f of featOpen()) if (claim(f.id)) n++;
  return n;
}
/** Titel, die man hat (aus Erfolgen und Meisterschaft, ID m:<Mech>), und der gewählte */
export const titlesOwned = (): { feat: string; name: string }[] => [
  ...TITLES.filter((t) => featGot(t.feat)),
  ...(Object.keys(MECHS) as MechId[]).filter((m) => mastLv(m) >= MAST_PERK.title).map((m) => ({ feat: `m:${m}`, name: `${MECHS[m].name}-Meister` })),
];
export const titleNow = (): string => titlesOwned().find((t) => t.feat === save.title)?.name ?? '';
export function setTitle(feat: string): boolean {
  if (feat && !titlesOwned().some((t) => t.feat === feat)) return false;
  save.title = feat;
  store();
  return true;
}
/** Sammlung: Anteil je Bereich, das grosse Ziel ist 100 % */
export function collection(): { parts: { name: string; have: number; all: number }[]; pct: number } {
  const W = wpnList(),
    M = mechList(),
    P = PAINTS.filter((p) => !('product' in p.from)),
    R = THEMES.filter((t) => t.relic);
  const parts = [
    { name: 'Erfolge', have: FEATS_SHOWN.filter((f) => featGot(f.id)).length, all: FEATS_SHOWN.length },
    { name: 'Mechs', have: M.filter((m) => save.mechs.includes(m)).length, all: M.length },
    { name: 'Waffen', have: W.filter((w) => wl(w) > 0).length, all: W.length },
    { name: 'Augmente', have: W.reduce((a, w) => a + bits(save.augOwn[w] ?? 0), 0), all: W.length * 2 },
    { name: 'Lackierungen', have: P.filter((p) => paintOwned(p.id)).length, all: P.length },
    { name: 'Verschmelzungen', have: save.evos.length, all: EVOS.length },
    { name: 'Relikte', have: R.reduce((a, t) => a + Math.min(RELIC_MAX, save.relics[t.id] ?? 0), 0), all: R.length * RELIC_MAX },
  ];
  return { parts, pct: parts.reduce((a, p) => a + Math.min(1, p.have / p.all), 0) / parts.length };
}
export function paintOwned(id: string): boolean {
  const p = PAINTS.find((x) => x.id === id);
  if (!p) return false;
  if (save.admin) return true;
  if ('free' in p.from) return true;
  if ('feat' in p.from) return save.quests.includes(p.from.feat);
  if ('mastery' in p.from) return mastLv(p.from.mastery) >= MAST_PERK.paint;
  return has(`paint:${p.id}`);
}
export function setPaint(id: string): boolean {
  if (!paintOwned(id)) return false;
  save.paint = id;
  store();
  return true;
}

// ---------- Meisterschaft ----------
export const mastInfo = (m: MechId): { lvl: number; cur: number; need: number } => mastOf(save.mxp[m] ?? 0);
export const mastLv = (m: MechId): number => mastInfo(m).lvl;
/** Erfahrung für einen Mech gutschreiben. Belohnungen der neuen Stufen kommen sofort, zurück kommen die Stufen. */
export function addMxp(m: MechId, n: number): { lvl: number; r: MastReward }[] {
  if (n <= 0) return [];
  const before = mastLv(m);
  save.mxp[m] = (save.mxp[m] ?? 0) + Math.round(n);
  const out: { lvl: number; r: MastReward }[] = [];
  for (let l = before + 1; l <= Math.min(MASTERY.max, mastLv(m)); l++) {
    const r = mastReward(l);
    save.credits += r.cr ?? 0;
    save.frags += r.frags ?? 0;
    out.push({ lvl: l, r });
  }
  return out;
}

// ---------- Admin ----------
/** Prüft den Admin-Code (nur ein Hash steht im Code). Echte Rechte kommen später über das Konto. */
export async function adminUnlock(code: string): Promise<boolean> {
  if (DEMO) return false;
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
const ADMIN_HASH = 'cdca328d755f078502b8a00e4de6b686bcad9328163145515212666cbd335118';
/** Admin-Werkzeug: alles freischalten und füllen */
// ---------- Silver: Zauberkugeln ----------
export const orbLv = (id: OrbId): number => save.orbs[id] ?? 0;
/** Stufe, auf der eine Kugel gewirkt wird: die gewählte, höchstens die gefundene */
export const spellLv = (id: OrbId): number => Math.max(1, Math.min(orbLv(id), save.orbSel[id] ?? orbLv(id)));
/** Wirkstufe wählen; die höchste Stufe wird nicht gespeichert, damit neue Stufen gleich gelten */
export function spellLvSet(id: OrbId, L: number): void {
  if (!orbLv(id)) return;
  L = Math.max(1, Math.min(orbLv(id), Math.round(L)));
  if (L >= orbLv(id)) delete save.orbSel[id];
  else save.orbSel[id] = L;
  store();
}
export const orbsAll = (): boolean => ORB_IDS.every((id) => orbLv(id) > 0);
/** Nächster Fund: zuerst neue Kugeln in fester Reihenfolge, dann Stufen (zufällig), Licht zuletzt. null = alles voll */
export function orbFind(): { id: OrbId; L: number } | null {
  let id: OrbId | undefined = ORB_FIND.find((o) => !orbLv(o));
  if (!id) {
    const up = ORB_IDS.filter((o) => o !== 'light' && orbLv(o) < ORBS[o].max);
    if (up.length) id = up[Math.floor(Math.random() * up.length)];
    else if (!orbLv('light')) id = 'light';
  }
  if (!id) return null;
  save.orbs[id] = orbLv(id) + 1;
  store();
  return { id, L: orbLv(id) };
}
export function orbFill(): void {
  for (const id of ORB_IDS) save.orbs[id] = ORBS[id].max;
  store();
}

export function adminFill(): void {
  save.credits += 50000;
  save.frags += 60;
  for (const m of Object.keys(MECHS) as MechId[]) if (!save.mechs.includes(m)) save.mechs.push(m);
  for (const id of ORB_IDS) save.orbs[id] = ORBS[id].max;
  for (const w of BASE_IDS) {
    save.wlvl[w] = Math.max(save.wlvl[w] ?? 0, 1);
    if (WEAPONS[w].pack) save.ammo[w] = Math.max(save.ammo[w] ?? 0, WEAPONS[w].pack * 5);
  }
  store();
}

/** Admin-Werkzeuge zum Testen: Stufen und Währungen direkt geben */
export type AdminGive = 'pilot' | 'pilot10' | 'sp' | 'bp' | 'skills' | 'mlvl' | 'mast' | 'wpn' | 'boss' | 'orb' | 'orbs';
export function adminGive(k: AdminGive): void {
  if (!save.admin) return;
  const m = save.mech;
  if (k === 'pilot' || k === 'pilot10')
    for (let i = 0; i < (k === 'pilot' ? 1 : 10); i++) {
      const p = pilot();
      save.exp += p.need - p.cur;
    }
  else if (k === 'sp') save.spBonus += 10;
  else if (k === 'bp') save.bp += 5;
  else if (k === 'skills') {
    for (const id of Object.keys(SKILLS) as SkillId[]) {
      const add = SKILLS[id].max - save.skills[id];
      save.skills[id] = SKILLS[id].max;
      save.spBonus += Math.max(0, add);
    }
  } else if (k === 'mlvl') save.mlvl[m] = MECH_LVL.max;
  else if (k === 'mast') {
    const L = Math.min(MASTERY.max, mastLv(m) + 5);
    save.mxp[m] = Math.max(save.mxp[m] ?? 0, MASTERY.need(L));
  } else if (k === 'wpn') {
    for (const w of [...BASE_IDS, ...MECHS[m].uniq]) save.wlvl[w] = MAX_LVL;
  } else if (k === 'boss') save.bossBest += 5;
  else if (k === 'orb') orbFind();
  else if (k === 'orbs') for (const id of ORB_IDS) save.orbs[id] = ORBS[id].max;
  store();
}

// ---------- Speicherstand als Code (Umzug zwischen Geräten, bis es Konten gibt) ----------
export function exportSave(): string {
  const j = JSON.stringify(save);
  return 'A1X' + btoa(unescape(encodeURIComponent(j)));
}
export function importSave(code: string): boolean {
  if (DEMO) return false;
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
