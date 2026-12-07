// Spielzustand und Regeln: Mech, 9 Waffen, Schild, Gegner mit Elite-Eigenschaften, Bosse, Beute, Räume ohne Ende.
import { Q, Z, dir, type Model, type Models, type RGB } from './models';
import { MECHS, WEAPONS, formOf, lvlMul, type MechDef, type MechId, type WeaponId } from './arsenal';
import { AFFIXES, AFFIX_IDS, FOES, SHOT_C, type AffixId, type FoeDef, type FoeKind, type Shot } from './foes';
import { ANOMALY, roomAt } from './gen';
import type { RoomDef } from './rooms';
import { augOf, save, store, wl } from './meta';
import { sfx } from './sfx';
import { C, Terrain } from './terrain';
import { theme, type Theme } from './themes';

export interface Sprite {
  m: Model;
  x: number;
  y: number;
  z: number;
  sh: number;
  /** Bodenhöhe unter dem Objekt (Schatten) */
  g?: number;
  tint?: number;
}
export interface Light {
  x: number;
  y: number;
  r: number;
  i: number;
  c: RGB;
}
export interface Bolt {
  pts: [number, number, number][];
  t: number;
  life: number;
  c: RGB;
  /** Linienbreite */
  w?: number;
}
export interface Slash {
  x: number;
  y: number;
  a: number;
  t: number;
  life: number;
  c: RGB;
  r: number;
  arc?: number;
}
export type ProjKind = 'bolt' | 'pellet' | 'gat' | 'rocket' | 'lob' | 'drone' | 'blade' | 'orb' | 'e' | 'erocket';
export interface Proj {
  kind: ProjKind;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  t: number;
  dmg: number;
  c: RGB;
  /** Geschoss eines Gegners */
  foe: boolean;
  shot?: Shot;
  /** Explosionsradius */
  rad?: number;
  pierce?: number;
  bounce?: number;
  /** sucht Ziele: Drehtempo rad/s */
  home?: number;
  /** fliegt durch Wände */
  ghost?: boolean;
  /** Bogenwurf: Start, Ziel, Gesamtzeit */
  sx?: number;
  sy?: number;
  tx?: number;
  ty?: number;
  t0?: number;
  /** Wirkung beim Aufschlag */
  fx?: string;
  hit?: number[];
  sz?: number;
  burn?: number;
  stun?: number;
}
/** Fläche am Boden: Säure, Feuer, Tesla-Feld; Gegner-Säure schadet dir */
export interface Zone {
  x: number;
  y: number;
  r: number;
  t: number;
  max: number;
  dps: number;
  c: RGB;
  kind: 'acid' | 'fire' | 'tesla' | 'eacid';
  tick: number;
  chain?: boolean;
}
export interface Mine {
  x: number;
  y: number;
  t: number;
  arm: number;
  dmg: number;
  r: number;
  pull: boolean;
  split: boolean;
  /** haftet an diesem Gegner */
  stick: Foe | null;
  /** Magnetgranate: zieht, dann knallt sie */
  magnet?: boolean;
}
export type PickKind = 'repair' | 'over' | 'turbo' | 'nano' | 'ammo';
export interface Pickup {
  kind: PickKind;
  x: number;
  y: number;
  t: number;
}
export interface Ring {
  x: number;
  y: number;
  r: number;
  t: number;
  life: number;
  c: RGB;
}
export interface Part {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  t: number;
  ch: string;
  c: RGB;
  fl?: boolean;
}
export interface Text {
  x: number;
  y: number;
  z: number;
  s: string;
  t: number;
  c: RGB;
}
/** Warnung vor einem Treffer: Linie (Strahl) oder Kreis. friend = dein Orbitalschlag */
export interface Tele {
  kind: 'beam' | 'slam' | 'rocket' | 'snipe' | 'blast' | 'spit' | 'charge' | 'strike';
  x: number;
  y: number;
  tx: number;
  ty: number;
  t: number;
  max: number;
  r: number;
  dmg: number;
  c: RGB;
  friend?: boolean;
  from?: Foe;
  track?: boolean;
}
export interface InputState {
  mx: number;
  my: number;
  fire: boolean;
  /** Zug am Feuerknopf in CSS-Pixeln, null = automatisch zielen */
  drag: { dx: number; dy: number } | null;
  /** Maus in Weltkoordinaten (Rechner) */
  mouse: { x: number; y: number } | null;
  shield: boolean;
  dash: boolean;
  /** gewählter Slot 0..8 oder -1 */
  slot: number;
  /** Waffe vor/zurück */
  cycle: number;
}

type FoeState = 'idle' | 'lurk' | 'approach' | 'windup' | 'recover' | 'stagger' | 'charge';
export interface Foe {
  id: number;
  kind: FoeKind;
  def: FoeDef;
  x: number;
  y: number;
  a: number;
  vx: number;
  vy: number;
  hp: number;
  max: number;
  st: FoeState;
  t: number;
  cd: number;
  walk: number;
  dead: boolean;
  done: boolean;
  tp: number;
  slow: number;
  stun: number;
  burn: number;
  burnD: number;
  /** Überspannung: nimmt mehr Schaden */
  amp: number;
  /** Elite-Eigenschaften */
  elite: AffixId[];
  /** Barriere (Elite) */
  bar: number;
  barMax: number;
  /** Sekunden seit dem letzten Treffer */
  hitT: number;
  /** Schadens- und Tempo-Faktor */
  mul: number;
  spd: number;
  /** stirbt in Säure mit Kettenreaktion */
  chain: boolean;
  /** Boss: Ziel des Ansturms */
  cx: number;
  cy: number;
}

export type Phase = 'hangar' | 'play' | 'dead' | 'debrief';

export interface RunStats {
  start: number;
  rooms: number;
  kills: number;
  cr: number;
  xp: number;
  frags: number;
  sp: number;
  bosses: number;
}

const angDiff = (a: number, b: number) => {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
};
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** Härte mit der Tiefe: Leben, Schaden, Beute */
export const hpMul = (i: number): number => 1 + 0.12 * i + 0.004 * i * i;
const dmgMul = (i: number): number => 1 + 0.05 * i;
const crMul = (i: number): number => 1 + 0.1 * i;

const PICK_C: Record<PickKind, RGB> = { repair: [90, 255, 120], over: [255, 80, 60], turbo: [255, 220, 60], nano: [90, 210, 255], ammo: [255, 160, 60] };
export const PICK_NAME: Record<PickKind, string> = { repair: 'Reparatur', over: 'Overdrive', turbo: 'Turbo', nano: 'Nanoschild', ammo: 'Munition' };

export class Game {
  phase: Phase = 'hangar';
  seed = 1;
  roomIndex = 0;
  room!: RoomDef;
  mechId: MechId = 'android';
  mech: MechDef = MECHS.android;
  hero = { x: 0, y: 0, a: -Math.PI / 2, b: -Math.PI / 2, vx: 0, vy: 0, mvx: 0, mvy: 0, hp: 100, max: 100, walk: 0, inv: 0, dash: 0, da: 0, shield: 0, shieldCD: 0, slow: 0, burn: 0, over: 0, turbo: 0, firing: 0, gz: 0 };
  slots: WeaponId[] = MECHS.android.slots;
  cur = 2;
  cds = new Array<number>(9).fill(0);
  dashCD = 0;
  heat = 0;
  overheat = false;
  plasmaN = 0;
  blades: { t: number; max: number; r: number; n: number; a: number; dmg: number; aug: number; hitCD: Map<number, number> } | null = null;
  lance: { t: number; foe: Foe; dmg: number; tick: number } | null = null;
  delayed: { t: number; fn: () => void }[] = [];
  foes: Foe[] = [];
  projs: Proj[] = [];
  zones: Zone[] = [];
  mines: Mine[] = [];
  pickups: Pickup[] = [];
  rings: Ring[] = [];
  tele: Tele[] = [];
  bolts: Bolt[] = [];
  slashes: Slash[] = [];
  parts: Part[] = [];
  texts: Text[] = [];
  flashes: Light[] = [];
  gateOpen = false;
  gateAnim = 0;
  wave = 0;
  cam = { x: 0, y: 0 };
  shake = 0;
  time = 0;
  phaseT = 0;
  msg = { text: '', t: 0 };
  run: RunStats = { start: 0, rooms: 0, kills: 0, cr: 0, xp: 0, frags: 0, sp: 0, bosses: 0 };
  terr: Terrain | null = null;
  hz = 0;
  th: Theme = theme();
  /** Zielpunkt der aktuellen Waffe (für die Zielhilfe) */
  aimPt: { x: number; y: number; foe: Foe | null } | null = null;
  private pitLights: Light[] = [];
  private last = new WeakMap<object, [number, number]>();
  private saveT = 0;
  private sawT = 0;
  private noAmmoT = 0;

  constructor(private md: Models) {}

  gz(x: number, y: number): number {
    return this.terr ? this.terr.z(x, y) : 0;
  }
  get dark(): boolean {
    return this.room?.anomaly === 'dark';
  }

  // ---------- Lauf ----------
  /** Hintergrund im Hangar: ein ruhiger Raum mit dem gewählten Mech */
  preview(): void {
    this.mechId = save.mech;
    this.mech = MECHS[this.mechId];
    this.slots = this.mech.slots;
    this.seed = (Math.random() * 1e9) | 0;
    this.enterRoom(0);
    this.msg.t = 0;
    this.phase = 'hangar';
  }

  startRun(startIdx: number): void {
    this.mechId = save.mech;
    this.mech = MECHS[this.mechId];
    this.slots = this.mech.slots;
    this.seed = (Math.random() * 1e9) | 0;
    this.run = { start: startIdx, rooms: 0, kills: 0, cr: 0, xp: 0, frags: 0, sp: 0, bosses: 0 };
    const h = this.hero;
    h.max = Math.round(this.mech.hp * (1 + 0.1 * save.skills.armor));
    h.hp = h.max;
    h.shield = 0;
    h.shieldCD = 0;
    h.over = h.turbo = h.slow = h.burn = 0;
    this.cds.fill(0);
    this.heat = 0;
    this.overheat = false;
    this.cur = 2;
    this.enterRoom(startIdx);
    this.phase = 'play';
  }

  enterRoom(i: number): void {
    this.roomIndex = i;
    const src = roomAt(i, this.seed);
    this.terr = new Terrain(src.hmap);
    this.room = { ...src, w: this.terr.w, h: this.terr.h };
    this.last = new WeakMap();
    this.th = theme(src.theme);
    this.pitLights = [];
    const gl = this.th.glow;
    if (gl) {
      const T = this.terr;
      for (let n = 0; n < T.lv.length && this.pitLights.length < 8; n++)
        if (T.isPit(n) && (n % T.cols) % 3 === 0 && Math.floor(n / T.cols) % 2 === 0) this.pitLights.push({ x: (n % T.cols) * C + C / 2, y: Math.floor(n / T.cols) * C + C / 2, r: 48, i: 0.9, c: [gl[0] / 200, gl[1] / 200, gl[2] / 200] });
    }
    const r = this.room,
      h = this.hero;
    Object.assign(h, { x: r.start.x, y: r.start.y, a: -Math.PI / 2, b: -Math.PI / 2, vx: 0, vy: 0, mvx: 0, mvy: 0, inv: 1, dash: 0, slow: 0, burn: 0 });
    h.gz = this.gz(h.x, h.y);
    this.projs = [];
    this.zones = [];
    this.mines = [];
    this.pickups = [];
    this.rings = [];
    this.delayed = [];
    this.blades = null;
    this.lance = null;
    this.foes = [];
    this.tele = [];
    const eliteP = Math.min(0.7, Math.min(0.35, 0.04 + i * 0.008) * (r.anomaly === 'elite' ? 3 : 1));
    for (const g of r.guards) {
      const f = this.spawn(g.kind, g.x, g.y);
      if (f.def.ai !== 'boss' && !f.def.loot && Math.random() < eliteP) this.makeElite(f);
      // Bosse ab der zweiten Runde mit einer Elite-Eigenschaft
      if (f.def.ai === 'boss' && i >= 14) {
        const af = (['armored', 'fast', 'barrier', 'repair'] as AffixId[])[Math.floor(Math.random() * 4)];
        f.elite = [af];
        this.applyAffix(f, af, true);
      }
    }
    this.wave = r.wave ? 1 : 0;
    this.gateOpen = false;
    this.gateAnim = 0;
    this.cam.x = r.start.x;
    this.hz = this.gz(r.start.x, r.start.y);
    this.cam.y = r.start.y - 30 - (this.hz * Z) / Q;
    this.bolts = [];
    this.slashes = [];
    this.parts = [];
    this.texts = [];
    this.flashes = [];
    const an = ANOMALY[r.anomaly];
    this.say(an.name ? `${an.name}: ${an.info}` : r.task, 3.5);
    if (r.boss) sfx.alarm();
  }

  spawn(kind: FoeKind, x: number, y: number): Foe {
    const def = FOES[kind],
      i = this.roomIndex;
    let hp = def.hp * hpMul(i);
    if (def.ai === 'boss') hp *= 0.8;
    if (this.room.anomaly === 'swarm' && !def.loot) hp *= 0.6;
    if (def.loot) hp = def.hp * (1 + i * 0.05);
    const over = this.room.anomaly === 'overload';
    const f: Foe = { id: this.foes.length, kind, def, x, y, a: Math.PI / 2, vx: 0, vy: 0, hp, max: hp, st: 'idle', t: 0, cd: 0, walk: 0, dead: false, done: false, tp: 0, slow: 0, stun: 0, burn: 0, burnD: 0, amp: 0, elite: [], bar: 0, barMax: 0, hitT: 9, mul: dmgMul(i), spd: over ? 1.3 : 1, chain: false, cx: 0, cy: 0 };
    this.foes.push(f);
    return f;
  }

  private makeElite(f: Foe): void {
    const n = 1 + (this.roomIndex > 15 && Math.random() < 0.4 ? 1 : 0) + (this.roomIndex > 35 && Math.random() < 0.4 ? 1 : 0);
    const pool = AFFIX_IDS.filter((a) => !(a === 'splitter' && f.kind === 'spider'));
    while (f.elite.length < n) {
      const a = pool[Math.floor(Math.random() * pool.length)];
      if (!f.elite.includes(a)) f.elite.push(a);
    }
    f.hp = f.max = f.max * 2.2;
    f.mul *= 1.25;
    for (const a of f.elite) this.applyAffix(f, a, false);
  }
  private applyAffix(f: Foe, a: AffixId, boss: boolean): void {
    if (a === 'armored') f.hp = f.max = f.max * (boss ? 1.3 : 1.6);
    if (a === 'fast') f.spd *= 1.45;
    if (a === 'barrier') f.bar = f.barMax = f.max * (boss ? 0.25 : 0.4);
  }
  has(f: Foe, a: AffixId): boolean {
    return f.elite.includes(a);
  }

  say(text: string, t = 2.6): void {
    this.msg = { text, t };
  }

  // ---------- Kollision ----------
  private solids(): { x: number; y: number; r: number }[] {
    return this.room.props.filter((p) => p.r).map((p) => ({ x: p.x, y: p.y, r: p.r ?? 0 }));
  }
  /** Gelände: zurück auf die letzte gültige Stelle, wenn Mauer, Kante oder Abgrund im Weg. true = in den Abgrund gestürzt */
  private terrain(o: { x: number; y: number }, canFall: boolean, hover = false): boolean {
    const T = this.terr;
    if (!T) return false;
    const L = this.last.get(o);
    let fell = false;
    const ok = (a: number, b: number) => {
      if (!hover) return T.pass(a, b);
      if (T.isWall(b)) return false;
      if (T.isPit(b)) return true;
      // Schwebe-Mech: über dem Abgrund zählt die Ebene, auf der er zuletzt stand
      return Math.abs(T.at(b) * 6 - this.hero.gz) <= 6;
    };
    if (L) {
      const a = T.cell(L[0], L[1]),
        b = T.cell(o.x, o.y);
      if (b !== a) {
        const far = Math.hypot(o.x - L[0], o.y - L[1]) > 12;
        if (T.isPit(b) && canFall) fell = true;
        else if (far ? T.isWall(b) || (T.isPit(b) && !hover) : !ok(a, b)) {
          if (ok(a, T.cell(o.x, L[1]))) o.y = L[1];
          else if (ok(a, T.cell(L[0], o.y))) o.x = L[0];
          else {
            o.x = L[0];
            o.y = L[1];
          }
        }
      }
    }
    this.last.set(o, [o.x, o.y]);
    return fell;
  }

  private collide(o: { x: number; y: number }, rad: number, gateGap: boolean, canFall = false, hover = false): boolean {
    for (const s of this.solids()) {
      const dx = o.x - s.x,
        dy = o.y - s.y,
        d = Math.hypot(dx, dy),
        mn = s.r + rad;
      if (d < mn && d > 0.001) {
        o.x = s.x + (dx / d) * mn;
        o.y = s.y + (dy / d) * mn;
      }
    }
    const r = this.room;
    o.x = Math.max(8, Math.min(r.w - 8, o.x));
    const top = gateGap && Math.abs(o.x - r.gateX) < 10 ? -6 : 9;
    o.y = Math.max(top, Math.min(r.h - 5, o.y));
    return this.terrain(o, canFall, hover);
  }

  /** Gelände blockt Schüsse in dieser Höhe (Mauer oder höhere Kante) */
  private tblock(x: number, y: number, z: number): boolean {
    const T = this.terr;
    if (!T) return false;
    const n = T.cell(x, y);
    return T.isWall(n) || T.top(n) > z;
  }
  /** freie Schusslinie vom Helden zu einem Punkt */
  private los(x: number, y: number): boolean {
    const h = this.hero,
      d = Math.hypot(x - h.x, y - h.y),
      z = this.hz + 12;
    for (let s = 6; s < d - 4; s += 4) {
      const t = s / d;
      if (this.tblock(h.x + (x - h.x) * t, h.y + (y - h.y) * t, z)) return false;
    }
    return true;
  }

  // ---------- Treffer ----------
  private visible(f: Foe): boolean {
    if (!this.has(f, 'cloak')) return true;
    return Math.hypot(f.x - this.hero.x, f.y - this.hero.y) < 50 || f.hitT < 1 || f.st === 'windup';
  }

  hitFoe(f: Foe, dmg: number, kx: number, ky: number, o: { stun?: number; slow?: number; burn?: number; pierce?: boolean; from?: number } = {}): void {
    if (f.dead) return;
    // Schild-Android: Treffer von vorne prallen ab (ausser durchschlagende Waffen oder Lähmung)
    if (f.def.shield && !o.pierce && f.stun <= 0 && o.from !== undefined && angDiff(f.a, o.from + Math.PI) < 1.0) {
      this.texts.push({ x: f.x, y: f.y, z: f.def.top, s: 'BLOCK', t: 0.5, c: [140, 190, 255] });
      for (let k = 0; k < 4; k++) this.part(f.x + Math.cos(f.a) * 7, f.y + Math.sin(f.a) * 7, 12, 30, '*', [150, 200, 255]);
      return;
    }
    if (f.amp > 0) dmg *= 1.5;
    f.hitT = 0;
    if (f.bar > 0) {
      const ab = Math.min(f.bar, dmg);
      f.bar -= ab;
      dmg -= ab;
      if (f.bar <= 0) for (let k = 0; k < 10; k++) this.part(f.x, f.y, 12, 40, '*', [90, 180, 255]);
    }
    f.hp -= dmg;
    const boss = f.def.ai === 'boss',
      heavy = boss || f.def.loot || f.def.ai === 'static';
    if (!heavy) {
      const k = f.kind === 'heavy' ? 0.4 : 1;
      f.vx += kx * k;
      f.vy += ky * k;
    }
    if (o.stun && !boss) f.stun = Math.max(f.stun, o.stun);
    if (o.slow) f.slow = Math.max(f.slow, o.slow);
    if (o.burn) {
      f.burn = Math.max(f.burn, 2.5);
      f.burnD = Math.max(f.burnD, o.burn);
    }
    if (dmg >= 1) this.texts.push({ x: f.x + rnd(-3, 3), y: f.y, z: f.def.top + (f.def.float ?? 0), s: String(Math.round(dmg)), t: 0.7, c: f.amp > 0 ? [120, 220, 255] : [255, 236, 190] });
    for (let k = 0; k < 3; k++) this.part(f.x, f.y, f.def.ht, 30, '.', f.def.loot ? [255, 190, 60] : [255, 200, 120]);
    if (f.hp <= 0) {
      this.kill(f);
      return;
    }
    if (!heavy && f.st !== 'windup' && f.st !== 'charge' && dmg > f.max * 0.08) {
      if (f.st === 'idle') f.st = 'lurk';
      f.st = 'stagger';
      f.t = 0.18;
    }
    if (f.st === 'idle' && !f.def.loot) f.st = 'lurk';
  }

  private kill(f: Foe): void {
    f.dead = true;
    const big = f.def.ai === 'boss';
    for (let k = 0; k < (big ? 80 : 20); k++) this.part(f.x + rnd(-f.def.r, f.def.r) * 0.6, f.y, rnd(2, f.def.ht), big ? 90 : 55, '*.'[k % 2], k % 3 ? [255, 170, 70] : [200, 200, 210]);
    this.flashes.push({ x: f.x, y: f.y, r: big ? 140 : 40, i: big ? 2 : 1, c: f.def.loot ? [1.2, 0.9, 0.3] : [1.2, 0.6, 0.25] });
    if (big) this.shake = 0.6;
    sfx.boom(big ? 2 : f.def.loot ? 0 : 1);
    this.reward(f);
    if (this.has(f, 'volatile')) this.tele.push({ kind: 'blast', x: f.x, y: f.y, tx: f.x, ty: f.y, t: 0.9, max: 0.9, r: 28, dmg: 16 * f.mul, c: [255, 120, 40] });
    if (this.has(f, 'splitter'))
      for (const s of [-1, 1]) {
        const c = this.spawn('spider', f.x + s * 7, f.y + s * 3);
        c.st = 'lurk';
        c.vx = s * 80;
        this.last.set(c, [f.x, f.y]);
      }
    // Säure mit Kettenreaktion: Sterbende explodieren
    if (f.chain && !f.def.loot) this.explode(f.x, f.y, 20, f.max * 0.25 + 20, [120, 255, 90], {});
    this.checkClear();
  }

  /** Credits, EXP, Fragmente und Beute */
  private reward(f: Foe): void {
    const i = this.roomIndex,
      D = f.def,
      an = this.room.anomaly;
    if (D.loot) {
      // Kiste: Credits, manchmal Skillpunkt, Fragment, Munition oder Reparatur
      this.addCr(Math.round(rnd(15, 40) * crMul(i)), f);
      const q = Math.random();
      if (q < 0.08) {
        save.spBonus++;
        this.run.sp++;
        this.texts.push({ x: f.x, y: f.y, z: 26, s: '+1 SKILLPUNKT', t: 1.6, c: [255, 230, 120] });
        sfx.chime();
      } else if (q < 0.2) this.addFrag(1, f);
      else if (q < 0.4) this.drop('ammo', f.x, f.y);
      else if (q < 0.52) this.drop('repair', f.x, f.y);
      return;
    }
    this.run.kills++;
    const el = f.elite.length > 0;
    let cr = D.cr * crMul(i) * (el ? 3 : 1);
    if (an === 'dark') cr *= 1.3;
    if (an === 'overload') cr *= 1.4;
    this.addCr(Math.round(cr), f);
    const xp = Math.round(D.xp * (1 + 0.08 * i) * (el ? 2.5 : 1));
    save.exp += xp;
    this.run.xp += xp;
    if (D.ai === 'boss') {
      this.addFrag(2 + Math.floor(i / 10), f);
      this.drop('repair', f.x - 10, f.y + 10);
      this.drop('ammo', f.x + 10, f.y + 10);
      this.run.bosses++;
      return;
    }
    if (el && Math.random() < (an === 'elite' ? 0.5 : 0.35)) this.addFrag(1, f);
    const q = Math.random();
    if (q < (el ? 0.15 : 0.03)) this.drop('repair', f.x, f.y);
    else if (q < (el ? 0.25 : 0.06)) this.drop((['over', 'turbo', 'nano'] as PickKind[])[Math.floor(Math.random() * 3)], f.x, f.y);
    else if (q < (el ? 0.33 : 0.11)) this.drop('ammo', f.x, f.y);
  }
  private addCr(n: number, f: Foe): void {
    save.credits += n;
    this.run.cr += n;
    this.texts.push({ x: f.x, y: f.y, z: f.def.top + 6, s: `+${n} ¢`, t: 1.1, c: [255, 210, 90] });
  }
  private addFrag(n: number, f: Foe): void {
    save.frags += n;
    this.run.frags += n;
    this.texts.push({ x: f.x, y: f.y, z: f.def.top + 14, s: `+${n} ◆ FRAGMENT`, t: 1.8, c: [200, 140, 255] });
    sfx.chime();
  }
  private drop(kind: PickKind, x: number, y: number): void {
    if (kind === 'ammo' && !this.slots.some((w) => WEAPONS[w].pack && wl(w) > 0)) return;
    this.pickups.push({ kind, x: x + rnd(-4, 4), y: y + rnd(-4, 4), t: 18 });
  }

  hitHero(dmg: number, kx: number, ky: number, o: { slow?: number; burn?: number; src?: Foe } = {}): void {
    const h = this.hero;
    if (this.phase !== 'play') return;
    if (h.shield > 0) {
      this.texts.push({ x: h.x, y: h.y, z: 28, s: 'SCHILD', t: 0.5, c: [120, 220, 255] });
      return;
    }
    if (h.inv > 0) return;
    dmg = Math.round(dmg);
    h.hp -= dmg;
    h.inv = 0.35;
    h.vx += kx;
    h.vy += ky;
    if (o.slow) h.slow = Math.max(h.slow, o.slow);
    if (o.burn) h.burn = Math.max(h.burn, o.burn);
    if (o.src && this.has(o.src, 'vampire')) o.src.hp = Math.min(o.src.max, o.src.hp + dmg * 3);
    this.shake = Math.max(this.shake, 0.22);
    this.texts.push({ x: h.x, y: h.y, z: 28, s: String(dmg), t: 0.9, c: [255, 100, 100] });
    sfx.hurt();
    try {
      navigator.vibrate?.(35);
    } catch {
      /* nicht überall erlaubt */
    }
    if (h.hp <= 0) this.die();
  }
  private die(): void {
    const h = this.hero;
    if (this.phase !== 'play') return;
    h.hp = 0;
    this.phase = 'dead';
    this.phaseT = 1.8;
    for (let k = 0; k < 60; k++) this.part(h.x, h.y, rnd(2, 16), 80, '*.'[k % 2], k % 2 ? [255, 160, 60] : [180, 190, 210]);
    this.flashes.push({ x: h.x, y: h.y, r: 120, i: 2, c: [1.3, 0.6, 0.3] });
    sfx.boom(2);
    store();
  }

  private part(x: number, y: number, z: number, sp: number, ch: string, c: RGB): void {
    const a = Math.random() * Math.PI * 2,
      s = sp * (0.4 + Math.random() * 0.6);
    this.parts.push({ x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 20 + Math.random() * 40, t: 0.5 + Math.random() * 0.4, ch, c });
  }

  private explode(x: number, y: number, r: number, dmg: number, c: RGB, o: { stun?: number; burn?: number }): void {
    for (const f of this.foes) {
      if (f.dead) continue;
      const d = Math.hypot(f.x - x, f.y - y);
      if (d < r + f.def.r * 0.5) {
        const dd = d || 1;
        this.hitFoe(f, dmg, ((f.x - x) / dd) * 120, ((f.y - y) / dd) * 120, { stun: o.stun ?? 0.2, burn: o.burn });
      }
    }
    this.rings.push({ x, y, r, t: 0.3, life: 0.3, c });
    this.flashes.push({ x, y, r: r * 3, i: 1.5, c: [c[0] / 200, c[1] / 200, c[2] / 200] });
    for (let k = 0; k < 16 + r; k++) this.part(x, y, 4, r * 2.5, '*', c);
    this.shake = Math.max(this.shake, Math.min(0.3, r / 100));
    sfx.boom(r > 30 ? 2 : 1);
  }

  // ---------- Waffen ----------
  weapon(): WeaponId {
    return this.slots[this.cur];
  }
  /** Stufe, Form und Augment der Waffe */
  wstate(id: WeaponId): { L: number; form: 0 | 1 | 2; A: number } {
    const L = wl(id),
      form = formOf(L, augOf(id));
    return { L, form, A: form === 2 ? augOf(id) : 0 };
  }
  ammo(id: WeaponId): number {
    return WEAPONS[id].pack ? (save.ammo[id] ?? 0) : Infinity;
  }
  select(i: number): void {
    if (i < 0 || i > 8 || this.phase !== 'play') return;
    const id = this.slots[i];
    if (wl(id) < 1) {
      this.say(`${WEAPONS[id].name}: im Hangar freischalten`, 1.4);
      return;
    }
    if (i !== this.cur) sfx.click();
    this.cur = i;
  }
  private dmgOf(id: WeaponId): number {
    const s = this.wstate(id);
    return WEAPONS[id].dmg * lvlMul(s.L) * (1 + 0.05 * save.skills.power) * (this.hero.over > 0 ? 1.8 : 1);
  }

  /** Ziel: Maus, Zug am Knopf oder nächster sichtbarer Gegner */
  private target(range: number, inp: InputState, through = false): { x: number; y: number; foe: Foe | null; a: number } {
    const h = this.hero,
      r = this.room;
    if (inp.mouse) {
      const a = Math.atan2(inp.mouse.y - h.y, inp.mouse.x - h.x);
      const d = Math.min(range, Math.hypot(inp.mouse.x - h.x, inp.mouse.y - h.y));
      const x = h.x + Math.cos(a) * d,
        y = h.y + Math.sin(a) * d;
      return { x, y, foe: this.foeNear(x, y, 14), a };
    }
    if (inp.drag && Math.hypot(inp.drag.dx, inp.drag.dy) > 16) {
      const a = Math.atan2(inp.drag.dy / Q, inp.drag.dx);
      const len = Math.hypot(inp.drag.dx, inp.drag.dy);
      const d = Math.max(20, Math.min(range, range * Math.min(1, (len - 16) / 70)));
      const x = Math.max(4, Math.min(r.w - 4, h.x + Math.cos(a) * d)),
        y = Math.max(4, Math.min(r.h - 4, h.y + Math.sin(a) * d));
      // Kegel: Gegner nah an der Richtung wird anvisiert
      let best: Foe | null = null,
        bs = Infinity;
      for (const f of this.foes) {
        if (f.dead || !this.visible(f)) continue;
        const fd = Math.hypot(f.x - h.x, f.y - h.y),
          ad = angDiff(Math.atan2(f.y - h.y, f.x - h.x), a);
        if (fd > range * 1.1 || ad > 0.35) continue;
        const sc = fd * 0.4 + ad * 120;
        if (sc < bs) {
          bs = sc;
          best = f;
        }
      }
      if (best) return { x: best.x, y: best.y, foe: best, a: Math.atan2(best.y - h.y, best.x - h.x) };
      return { x, y, foe: null, a };
    }
    let best: Foe | null = null,
      bs = Infinity;
    for (const f of this.foes) {
      if (f.dead || !this.visible(f)) continue;
      const d = Math.hypot(f.x - h.x, f.y - h.y);
      if (d > range * 1.15) continue;
      // Kisten nur, wenn sonst nichts da ist; frei sichtbare zuerst
      const sc = d + (f.def.loot ? 200 : 0) + (through || this.los(f.x, f.y) ? 0 : 150);
      if (sc < bs) {
        bs = sc;
        best = f;
      }
    }
    if (best) return { x: best.x, y: best.y, foe: best, a: Math.atan2(best.y - h.y, best.x - h.x) };
    const a = h.a;
    return { x: h.x + Math.cos(a) * range * 0.7, y: h.y + Math.sin(a) * range * 0.7, foe: null, a };
  }
  private foeNear(x: number, y: number, r: number): Foe | null {
    let best: Foe | null = null,
      bd = r;
    for (const f of this.foes) {
      if (f.dead) continue;
      const d = Math.hypot(f.x - x, f.y - y) - f.def.r;
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    return best;
  }
  private nearFoes(x: number, y: number, r: number, skip: Foe[] = []): Foe[] {
    return this.foes.filter((f) => !f.dead && !f.def.loot && !skip.includes(f) && Math.hypot(f.x - x, f.y - y) < r);
  }

  private shoot(kind: ProjKind, a: number, speed: number, dmg: number, c: RGB, o: Partial<Proj> = {}, off = 0): Proj {
    const h = this.hero;
    const px = -Math.sin(a) * off,
      py = Math.cos(a) * off;
    const p: Proj = { kind, x: h.x + Math.cos(a) * 6 + px, y: h.y + Math.sin(a) * 6 + py, z: this.hz + 12, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, t: 1, dmg, c, foe: false, ...o };
    this.projs.push(p);
    return p;
  }
  private lob(x: number, y: number, t0: number, dmg: number, c: RGB, fx: string, rad: number): void {
    const h = this.hero;
    this.projs.push({ kind: 'lob', x: h.x, y: h.y, z: this.hz + 14, vx: 0, vy: 0, t: t0, t0, sx: h.x, sy: h.y, tx: x, ty: y, dmg, c, foe: false, fx, rad, ghost: true });
  }

  private fire(inp: InputState): void {
    const id = this.weapon(),
      W = WEAPONS[id],
      h = this.hero;
    const { form, A } = this.wstate(id);
    if (this.ammo(id) < 1) {
      if (this.noAmmoT <= 0) {
        this.say(`${W.name}: keine Munition. Im Hangar kaufen.`, 1.6);
        sfx.click();
        this.noAmmoT = 1.5;
      }
      return;
    }
    if (id === 'gatling' && this.overheat) return;
    const ext = form >= 1;
    let cd = W.cd * (h.turbo > 0 ? 0.55 : 1);
    const dmg = this.dmgOf(id);
    const tg = this.target(W.range, inp, id === 'orbital' || id === 'acid' || id === 'swarm' || id === 'rocket');
    this.aimPt = tg;
    h.a = tg.a;
    h.firing = 0.25;
    const a = tg.a;
    switch (id) {
      case 'saw': {
        const R = ext ? 30 : 24,
          arc = ext ? 1.1 : 0.75;
        let first: Foe | null = null;
        for (const f of this.foes) {
          if (f.dead) continue;
          const d = Math.hypot(f.x - h.x, f.y - h.y);
          if (d < R + f.def.r - 3 && angDiff(Math.atan2(f.y - h.y, f.x - h.x), a) < arc) {
            this.hitFoe(f, dmg, Math.cos(a) * (A === 2 ? -30 : 25), Math.sin(a) * (A === 2 ? -30 : 25), { slow: ext ? 1 : 0, from: a });
            first = first ?? f;
            if (A === 2) h.hp = Math.min(h.max, h.hp + h.max * 0.004);
          }
        }
        if (A === 2)
          for (const f of this.nearFoes(h.x, h.y, 48))
            if (angDiff(Math.atan2(f.y - h.y, f.x - h.x), a) < 1) {
              const d = Math.hypot(f.x - h.x, f.y - h.y) || 1;
              f.vx -= ((f.x - h.x) / d) * 60;
              f.vy -= ((f.y - h.y) / d) * 60;
            }
        if (A === 1 && first) {
          const src = first;
          for (const o of this.nearFoes(src.x, src.y, 45, [src]).slice(0, 2)) {
            this.bolts.push(this.makeBolt([src.x, src.y, 10], [o.x, o.y, o.def.ht], [255, 200, 90], 0.15));
            this.hitFoe(o, dmg * 0.5, 0, 0, {});
          }
        }
        this.slashes.push({ x: h.x, y: h.y, a: a + rnd(-0.3, 0.3), t: 0.1, life: 0.1, c: [255, 190, 90], r: R * 0.8, arc: arc * 0.6 });
        if (first) for (let k = 0; k < 3; k++) this.part(h.x + Math.cos(a) * 14, h.y + Math.sin(a) * 14, 11, 50, '*', [255, 200, 90]);
        this.sawT -= W.cd;
        if (this.sawT <= 0) {
          sfx.saw();
          this.sawT = 0.2;
        }
        break;
      }
      case 'shotgun': {
        const n = ext ? 9 : 6;
        for (let k = 0; k < n; k++) {
          const aa = a + (k / (n - 1) - 0.5) * 0.55 + rnd(-0.04, 0.04);
          this.shoot('pellet', aa, rnd(220, 250), dmg, A === 2 ? [255, 140, 50] : [255, 230, 160], { t: W.range / 230, stun: ext ? 0.3 : 0, bounce: A === 1 ? 1 : 0, pierce: A === 1 ? 1 : 0, burn: A === 2 ? dmg * 0.5 : 0, hit: [] });
        }
        h.vx -= Math.cos(a) * 30;
        h.vy -= Math.sin(a) * 30;
        this.flashes.push({ x: h.x + Math.cos(a) * 8, y: h.y + Math.sin(a) * 8, r: 40, i: 0.9, c: [1.2, 0.9, 0.5] });
        sfx.shot(1);
        break;
      }
      case 'plasma': {
        this.plasmaN++;
        const G: RGB = [110, 255, 90];
        if (A === 2 && this.plasmaN % 4 === 0) {
          this.shoot('orb', a, 140, dmg * 2.5, G, { t: W.range / 140, pierce: 99, rad: 24, fx: 'boom', sz: 2.4, hit: [] });
          sfx.zap(2);
          break;
        }
        const o: Partial<Proj> = { t: W.range / 200, pierce: ext ? 1 : 0, fx: A === 1 ? 'acid' : '', hit: [] };
        if (ext) {
          this.shoot('bolt', a, 200, dmg * 0.75, G, o, -2.2);
          this.shoot('bolt', a, 200, dmg * 0.75, G, { ...o, hit: [] }, 2.2);
        } else this.shoot('bolt', a, 200, dmg, G, o);
        sfx.shot(0);
        break;
      }
      case 'gatling': {
        const k = A === 1 ? 1 + this.heat * 1.2 : 1;
        const o: Partial<Proj> = { t: W.range / 260, pierce: A === 2 ? 2 : 0, hit: [] };
        const sp = rnd(-0.06, 0.06);
        if (ext) {
          this.shoot('gat', a + sp, 260, dmg * 0.7 * k, [255, 60, 50], o, -2);
          this.shoot('gat', a - sp, 260, dmg * 0.7 * k, [255, 60, 50], { ...o, hit: [] }, 2);
        } else this.shoot('gat', a + sp, 260, dmg * k, [255, 60, 50], o);
        if (A !== 2) {
          this.heat += ext ? 0.022 : 0.034;
          if (this.heat >= 1) {
            this.heat = 1;
            this.overheat = true;
            this.say('Überhitzt!', 1);
            sfx.hiss();
          }
        }
        sfx.shot(2);
        break;
      }
      case 'rocket': {
        const n = A === 1 ? 7 : A === 2 ? 1 : ext ? 3 : 1;
        for (let k = 0; k < n; k++) {
          const aa = a + (n > 1 ? (k / (n - 1) - 0.5) * 1.4 : 0);
          this.shoot('rocket', aa, A === 2 ? 95 : 120, A === 1 ? dmg * 0.55 : A === 2 ? dmg * 3.2 : dmg, [255, 150, 60], { t: 2.4, home: A === 2 ? 2 : 3.5, rad: A === 2 ? 42 : A === 1 ? 13 : 18, sz: A === 2 ? 2 : 1, stun: A === 2 ? 1 : 0.2 });
        }
        sfx.rocket();
        break;
      }
      case 'rail': {
        if (ext) cd *= 0.75;
        const lines = A === 1 ? [-5, 5] : [0];
        for (const off of lines) this.rail(a, off, A === 1 ? dmg * 0.8 : dmg, ext, A === 2);
        h.vx -= Math.cos(a) * 40;
        h.vy -= Math.sin(a) * 40;
        this.shake = Math.max(this.shake, 0.15);
        sfx.rail();
        break;
      }
      case 'grenade': {
        const d = Math.min(W.range, Math.hypot(tg.x - h.x, tg.y - h.y));
        this.lob(h.x + Math.cos(a) * d, h.y + Math.sin(a) * d, 0.55, dmg, [255, 170, 80], `gren${ext ? 'x' : ''}${A}`, 22);
        sfx.thump();
        break;
      }
      case 'shock': {
        const R = ext ? 58 : 44;
        this.wave2(h.x, h.y, R, dmg, ext ? 1 : 0.2, A === 2);
        if (A === 1)
          for (const [t, k] of [
            [0.35, 1.2],
            [0.7, 1.4],
          ] as const)
            this.delayed.push({ t, fn: () => this.wave2(this.hero.x, this.hero.y, R * k, dmg * 0.6, ext ? 0.6 : 0.2, false) });
        break;
      }
      case 'acid': {
        const d = Math.min(W.range, Math.hypot(tg.x - h.x, tg.y - h.y));
        const x = h.x + Math.cos(a) * d,
          y = h.y + Math.sin(a) * d;
        if (A === 2)
          for (let k = 0; k < 4; k++) {
            const b = (k / 4) * Math.PI * 2;
            this.lob(x + Math.cos(b) * 20, y + Math.sin(b) * 16, 0.7 + k * 0.08, dmg, [120, 255, 90], `acid${ext ? 'x' : ''}`, 16);
          }
        else this.lob(x, y, 0.75, dmg, [120, 255, 90], `acid${ext ? 'x' : ''}${A === 1 ? 'c' : ''}`, ext ? 30 : 22);
        sfx.thump();
        break;
      }
      case 'tesla': {
        const first = tg.foe && Math.hypot(tg.foe.x - h.x, tg.foe.y - h.y) < W.range * 1.15 ? tg.foe : null;
        if (!first) {
          this.bolts.push(this.makeBolt([h.x, h.y, this.hz + 14], [tg.x, tg.y, this.gz(tg.x, tg.y) + 2], [140, 200, 255], 0.2));
          sfx.zap(0);
          break;
        }
        this.chain(first, A === 1 ? 8 : ext ? 4 : 2, dmg, ext ? 0.45 : 0);
        if (A === 2) this.zones.push({ x: first.x, y: first.y, r: 28, t: 3, max: 3, dps: dmg * 0.5, c: [120, 190, 255], kind: 'tesla', tick: 0 });
        sfx.zap(1);
        break;
      }
      case 'blades': {
        this.blades = { t: ext ? 5 : 3, max: ext ? 5 : 3, r: ext ? 26 : 18, n: ext ? 4 : 3, a: 0, dmg, aug: A, hitCD: new Map() };
        sfx.swish();
        break;
      }
      case 'orbital': {
        const fx = tg.foe;
        const x = tg.x,
          y = tg.y;
        if (A === 1 && fx) {
          this.lance = { t: 2, foe: fx, dmg: dmg * 0.35, tick: 0 };
        } else if (A === 2) {
          for (let k = 0; k < 6; k++) {
            const b = Math.random() * Math.PI * 2,
              rr = Math.random() * 30;
            this.tele.push({ kind: 'strike', x: x + Math.cos(b) * rr, y: y + Math.sin(b) * rr * 0.8, tx: 0, ty: 0, t: 0.6 + k * 0.12, max: 0.6 + k * 0.12, r: 12, dmg: dmg * 0.55, c: [255, 120, 60], friend: true });
          }
        } else {
          this.tele.push({ kind: 'strike', x, y, tx: 0, ty: 0, t: 0.7, max: 0.7, r: 16, dmg, c: [255, 120, 60], friend: true });
          if (ext) this.tele.push({ kind: 'strike', x: x + rnd(-10, 10), y: y + rnd(-8, 8), tx: 0, ty: 0, t: 1.05, max: 1.05, r: 16, dmg, c: [255, 120, 60], friend: true });
        }
        sfx.zap(1);
        break;
      }
      case 'mines': {
        if (A === 2) {
          const f = tg.foe && Math.hypot(tg.foe.x - h.x, tg.foe.y - h.y) < W.range * 1.5 ? tg.foe : null;
          this.mines.push({ x: f ? f.x : tg.x, y: f ? f.y : tg.y, t: 1.2, arm: 0, dmg: dmg * 1.2, r: 24, pull: false, split: false, stick: f });
        } else {
          const n = ext ? 2 : 1;
          for (let k = 0; k < n; k++) this.mines.push({ x: h.x - Math.cos(h.a) * 8 + (n > 1 ? (k ? 6 : -6) * -Math.sin(h.a) : 0), y: h.y - Math.sin(h.a) * 8 + (n > 1 ? (k ? 6 : -6) * Math.cos(h.a) : 0), t: 25, arm: 0.5, dmg, r: 24, pull: ext, split: A === 1, stick: null });
          if (this.mines.length > 10) this.mines.shift();
        }
        sfx.click();
        break;
      }
      case 'emp': {
        const R = ext ? 78 : 60;
        this.pulse(h.x, h.y, R, dmg, ext ? 2.5 : 1.5, A === 1);
        if (A === 2) this.delayed.push({ t: 1, fn: () => this.pulse(this.hero.x, this.hero.y, R, dmg, ext ? 2.5 : 1.5, false) });
        break;
      }
      case 'swarm': {
        const n = ext ? 6 : 4;
        for (let k = 0; k < n; k++) {
          const aa = a + (k / n - 0.5) * 2.4;
          this.shoot('drone', aa, 110, A === 2 ? dmg * 1.4 : dmg, [120, 220, 255], { t: A === 1 ? 6 : 3, home: 5, ghost: true, pierce: A === 1 ? 3 : 0, rad: A === 2 ? 16 : 0, hit: [] });
        }
        sfx.swarm();
        break;
      }
    }
    if (W.pack) {
      save.ammo[id] = Math.max(0, (save.ammo[id] ?? 0) - 1);
      if (save.ammo[id] === 0) this.say(`${W.name}: Munition leer`, 1.4);
    }
    this.cds[this.cur] = cd;
  }

  /** Schienenkanone: Linie bis zur Mauer, alles darin wird getroffen */
  private rail(a: number, off: number, dmg: number, pierce: boolean, trail: boolean): void {
    const h = this.hero,
      ux = Math.cos(a),
      uy = Math.sin(a),
      px = -uy * off,
      py = ux * off;
    const x0 = h.x + px,
      y0 = h.y + py;
    let L = WEAPONS.rail.range;
    for (let s = 6; s < L; s += 3) {
      const T = this.terr;
      if (T && T.isWall(T.cell(x0 + ux * s, y0 + uy * s))) {
        L = s;
        break;
      }
    }
    for (const f of this.foes) {
      if (f.dead) continue;
      const t = (f.x - x0) * ux + (f.y - y0) * uy;
      if (t < 0 || t > L) continue;
      const d = Math.abs((f.x - x0) * -uy + (f.y - y0) * ux);
      if (d < f.def.r + 3) this.hitFoe(f, dmg, ux * 90, uy * 90, { pierce, stun: 0.3, from: a });
    }
    const z = this.hz + 12;
    this.bolts.push({ pts: [[x0 + ux * 6, y0 + uy * 6, z], [x0 + ux * L, y0 + uy * L, z]], t: 0.35, life: 0.35, c: [170, 230, 255], w: 3 });
    this.flashes.push({ x: x0 + ux * L * 0.5, y: y0 + uy * L * 0.5, r: 90, i: 1.2, c: [0.6, 0.85, 1.3] });
    if (trail)
      for (let s = 14; s < L; s += 13) this.zones.push({ x: x0 + ux * s, y: y0 + uy * s, r: 8, t: 3, max: 3, dps: dmg * 0.2, c: [255, 130, 40], kind: 'fire', tick: 0 });
  }

  /** Schockwelle: Ring um einen Punkt */
  private wave2(x: number, y: number, R: number, dmg: number, stun: number, reflect: boolean): void {
    for (const f of this.nearFoes(x, y, R + 6)) {
      const d = Math.hypot(f.x - x, f.y - y) || 1;
      this.hitFoe(f, dmg, ((f.x - x) / d) * 240, ((f.y - y) / d) * 240, { stun });
    }
    for (const f of this.foes) if (!f.dead && f.def.loot && Math.hypot(f.x - x, f.y - y) < R) this.hitFoe(f, dmg, 0, 0);
    if (reflect)
      for (const p of this.projs)
        if (p.foe && Math.hypot(p.x - x, p.y - y) < R) {
          p.foe = false;
          p.vx = -p.vx * 1.4;
          p.vy = -p.vy * 1.4;
          p.dmg *= 2.5;
          p.kind = 'bolt';
          p.c = [120, 230, 255];
          p.t = 1;
          p.hit = [];
        }
    this.rings.push({ x, y, r: R, t: 0.4, life: 0.4, c: [150, 210, 255] });
    this.shake = Math.max(this.shake, 0.2);
    sfx.boom(1);
  }

  /** EMP: lähmt, löscht Geschosse */
  private pulse(x: number, y: number, R: number, dmg: number, stun: number, amp: boolean): void {
    for (const f of this.foes) {
      if (f.dead || Math.hypot(f.x - x, f.y - y) > R) continue;
      this.hitFoe(f, dmg, 0, 0, { stun });
      if (amp) f.amp = 4;
    }
    this.projs = this.projs.filter((p) => !(p.foe && Math.hypot(p.x - x, p.y - y) < R));
    this.tele = this.tele.filter((w) => !(w.kind === 'rocket' && Math.hypot(w.x - x, w.y - y) < R * 0.6));
    this.rings.push({ x, y, r: R, t: 0.5, life: 0.5, c: [90, 220, 255] });
    this.flashes.push({ x, y, r: R * 1.6, i: 1.2, c: [0.4, 0.9, 1.3] });
    sfx.zap(2);
  }

  /** Tesla: springt von Gegner zu Gegner */
  private chain(first: Foe, n: number, dmg: number, stun: number): void {
    const h = this.hero;
    let from: [number, number, number] = [h.x + Math.cos(h.a) * 6, h.y + Math.sin(h.a) * 6, this.hz + 14];
    const hit: Foe[] = [];
    let cur: Foe | null = first,
      k = 1;
    for (let j = 0; j <= n && cur; j++) {
      const to: [number, number, number] = [cur.x, cur.y, this.gz(cur.x, cur.y) + cur.def.ht + (cur.def.float ?? 0)];
      this.bolts.push(this.makeBolt(from, to, [150, 200, 255], 0.3));
      this.flashes.push({ x: cur.x, y: cur.y, r: 50, i: 1, c: [0.5, 0.7, 1.3] });
      this.hitFoe(cur, dmg * k, 0, 0, { stun });
      hit.push(cur);
      k *= 0.85;
      from = to;
      const near = this.nearFoes(cur.x, cur.y, 50, hit);
      near.sort((p, q) => Math.hypot(p.x - cur!.x, p.y - cur!.y) - Math.hypot(q.x - cur!.x, q.y - cur!.y));
      cur = near[0] ?? null;
    }
  }

  private makeBolt(a: [number, number, number], b: [number, number, number], c: RGB, life: number): Bolt {
    const n = 8,
      pts: [number, number, number][] = [];
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      len = Math.hypot(dx, dy) || 1;
    const px = -dy / len,
      py = dx / len;
    for (let k = 0; k <= n; k++) {
      const t = k / n,
        j = k === 0 || k === n ? 0 : (Math.random() - 0.5) * 8 * Math.sin(Math.PI * t);
      pts.push([a[0] + dx * t + px * j, a[1] + dy * t + py * j, a[2] + (b[2] - a[2]) * t + (Math.random() - 0.5) * 3]);
    }
    return { pts, t: life, life, c };
  }

  /** Lebende Gegner, die zum Räumen zählen */
  private live(): Foe[] {
    return this.foes.filter((f) => !f.dead && !f.def.loot);
  }
  private checkClear(): void {
    if (this.gateOpen) return;
    const left = this.live().length;
    if (this.wave === 1 && left <= Math.max(1, Math.floor(this.room.guards.length / 3))) {
      this.wave = 2;
      const P = this.room.wave ?? ['soldier'];
      const n = 3 + Math.floor(this.roomIndex / 8);
      for (let k = 0; k < n; k++) {
        const f = this.spawn(P[Math.floor(Math.random() * P.length)], this.room.gateX + rnd(-10, 10), 14 + k * 3);
        f.st = 'lurk';
        this.last.set(f, [this.room.gateX, 12]);
      }
      this.say('Nachschub durch die Schleuse!', 2);
      sfx.alarm();
      return;
    }
    if (left === 0) {
      this.gateOpen = true;
      this.say(this.room.boss ? 'Boss zerstört! Die Schleuse ist offen.' : 'Raum gesäubert. Die Schleuse ist offen.', 2.4);
      if (this.room.boss) {
        save.bossBest = Math.max(save.bossBest, this.roomIndex + 1);
        this.hero.hp = Math.min(this.hero.max, this.hero.hp + this.hero.max * 0.4);
      }
      store();
      sfx.gate();
    }
  }

  // ---------- Gegner ----------
  private updateFoes(dt: number): void {
    const h = this.hero;
    this.terr?.field(h.x, h.y);
    for (const f of this.foes) {
      if (f.dead) continue;
      f.hitT += dt;
      // Zustände
      if (f.burn > 0) {
        f.burn -= dt;
        f.hp -= f.burnD * dt;
        if (Math.random() < dt * 12) this.parts.push({ x: f.x + rnd(-3, 3), y: f.y, z: f.def.ht, vx: 0, vy: 0, vz: 20, t: 0.4, ch: '^', c: [255, 140, 40], fl: true });
        if (f.hp <= 0) {
          this.kill(f);
          continue;
        }
      }
      f.amp = Math.max(0, f.amp - dt);
      if (f.barMax && f.hitT > 2.5) f.bar = Math.min(f.barMax, f.bar + f.barMax * 0.15 * dt);
      if (this.has(f, 'repair')) {
        f.hp = Math.min(f.max, f.hp + f.max * 0.03 * dt);
        for (const o of this.foes) if (!o.dead && o !== f && !o.def.loot && Math.hypot(o.x - f.x, o.y - f.y) < 50) o.hp = Math.min(o.max, o.hp + o.max * 0.03 * dt);
      }
      if (this.has(f, 'cloak') && !this.visible(f) && Math.random() < dt * 3) this.parts.push({ x: f.x + rnd(-4, 4), y: f.y, z: rnd(4, f.def.ht), vx: 0, vy: 0, vz: 4, t: 0.4, ch: '.', c: [150, 150, 190], fl: true });
      if (f.def.loot) continue;
      const dx = h.x - f.x,
        dy = h.y - f.y,
        d = Math.hypot(dx, dy),
        toHero = Math.atan2(dy, dx);
      f.cd = Math.max(0, f.cd - dt * f.spd);
      if (f.def.ai === 'boss') {
        this.bossAI(f, dt, d, toHero);
        continue;
      }
      f.slow = Math.max(0, f.slow - dt);
      if (f.stun > 0) {
        f.stun -= dt;
        if (Math.random() < dt * 8) this.parts.push({ x: f.x + rnd(-4, 4), y: f.y, z: f.def.ht + 4, vx: 0, vy: 0, vz: 10, t: 0.3, ch: '+', c: [140, 200, 255], fl: true });
        if (f.st === 'windup') f.st = 'lurk';
        this.moveFoe(f, 0, 0, 0, dt, d, dx, dy);
        continue;
      }
      const slowK = (f.slow > 0 ? 0.5 : 1) * f.spd;
      let mx = 0,
        my = 0,
        sp = 0;
      const D = f.def;
      const away = (want: number) => {
        const side = f.id % 2 ? 1 : -1;
        mx = (-dx / (d || 1)) * (want - d) * 0.06 + (-dy / (d || 1)) * side * 0.35;
        my = (-dy / (d || 1)) * (want - d) * 0.06 + (dx / (d || 1)) * side * 0.35;
      };
      switch (f.st) {
        case 'idle':
          if (d < D.sense || f.hitT < 1) {
            f.st = D.ai === 'bomber' ? 'approach' : 'lurk';
            f.cd = 0.4 + (f.id % 3) * 0.3;
          }
          if (D.ai === 'static' && d < D.sense) f.a = toHero;
          break;
        case 'lurk':
          f.a = toHero;
          if (D.ai === 'medic') {
            this.medic(f, dt);
            mx = Math.cos(f.a);
            my = Math.sin(f.a);
            sp = D.speed;
            if (d < 50) {
              mx = -dx / (d || 1);
              my = -dy / (d || 1);
            }
            break;
          }
          if (D.ai !== 'static') {
            away(D.want);
            sp = D.ai === 'flyer' ? D.speed : D.ai === 'melee' ? 20 : D.speed * 0.8;
          }
          if (D.ai !== 'melee' && f.cd <= 0 && d < D.sense * 1.4) {
            if (D.ai === 'caster' && d < 32 && f.tp <= 0) {
              this.blink(f);
              break;
            }
            f.st = 'windup';
            f.t = D.windup * (this.has(f, 'fast') ? 0.7 : 1);
            if (D.ai === 'sniper') this.tele.push({ kind: 'snipe', x: f.x, y: f.y, tx: h.x, ty: h.y, t: f.t, max: f.t, r: 5, dmg: D.dmg * f.mul, c: [255, 60, 60], from: f, track: true });
          }
          if (D.ai === 'caster') f.tp = Math.max(0, f.tp - dt);
          break;
        case 'approach':
          f.a = toHero;
          mx = dx / (d || 1);
          my = dy / (d || 1);
          sp = D.speed;
          if (d < D.trig) {
            f.st = 'windup';
            f.t = D.windup * (this.has(f, 'fast') ? 0.7 : 1);
          }
          break;
        case 'windup':
          f.t -= dt * slowK;
          if (D.ai !== 'bomber') f.a = toHero;
          if (f.t <= 0) this.release(f, d, toHero);
          break;
        case 'recover':
          f.t -= dt;
          if (D.ai === 'flyer' && !f.done && d < D.r + 6) {
            f.done = true;
            this.hitHero(D.dmg * f.mul, Math.cos(f.a) * 120, Math.sin(f.a) * 120, { src: f });
          }
          if (f.t <= 0) {
            f.st = 'lurk';
            f.cd = (D.ai === 'melee' ? 1.3 : D.recover) * (this.has(f, 'fast') ? 0.6 : 1);
          }
          break;
        case 'stagger':
          f.t -= dt;
          if (f.t <= 0) f.st = D.ai === 'melee' || D.ai === 'bomber' ? 'approach' : 'lurk';
          break;
        case 'charge':
          f.st = 'lurk';
          break;
      }
      // Nahkämpfer greifen an, wenn sie nah sind
      if (D.ai === 'melee' && f.st === 'lurk' && f.cd <= 0 && d < 70) f.st = 'approach';
      // Gelände: über Treppen zum Helden statt gegen die Kante
      if (this.terr && !D.float && sp > 0 && (f.st === 'approach' || (f.st === 'lurk' && D.ai === 'melee'))) {
        const wp = this.terr.next(f.x, f.y);
        if (wp) {
          const wx = wp[0] - f.x,
            wy = wp[1] - f.y,
            wl2 = Math.hypot(wx, wy) || 1;
          mx = wx / wl2;
          my = wy / wl2;
          sp = Math.max(sp, D.speed * 0.8);
          f.a = Math.atan2(my, mx);
        }
      }
      this.moveFoe(f, mx, my, sp * slowK, dt, d, dx, dy);
    }
  }

  private moveFoe(f: Foe, mx: number, my: number, sp: number, dt: number, d: number, dx: number, dy: number): void {
    const ml = Math.hypot(mx, my);
    if (ml > 1) {
      mx /= ml;
      my /= ml;
    }
    if (f.def.ai === 'static') sp = 0;
    f.x += (mx * sp + f.vx) * dt;
    f.y += (my * sp + f.vy) * dt;
    f.walk += Math.hypot(mx * sp, my * sp) * dt;
    const k = Math.exp(-8 * dt);
    f.vx *= k;
    f.vy *= k;
    for (const o of this.foes) {
      if (o === f || o.dead) continue;
      const ox = f.x - o.x,
        oy = f.y - o.y,
        od = Math.hypot(ox, oy),
        mn = f.def.r + o.def.r - 1;
      if (od < mn && od > 0.01) {
        const w = o.def.ai === 'boss' || o.def.loot || o.def.ai === 'static' ? 1 : 0.5;
        f.x += (ox / od) * (mn - od) * w;
        f.y += (oy / od) * (mn - od) * w;
      }
    }
    const mnH = f.def.r + 4;
    if (d < mnH && d > 0.01 && !f.def.float) {
      f.x -= (dx / d) * (mnH - d);
      f.y -= (dy / d) * (mnH - d);
    }
    if (!f.def.float) {
      if (this.collide(f, f.def.r - 2, false, f.st === 'stagger' || f.stun > 0)) {
        this.texts.push({ x: f.x, y: f.y, z: 10, s: 'ABSTURZ', t: 1, c: [200, 200, 230] });
        f.hp = 0;
        this.kill(f);
      }
    } else {
      f.x = Math.max(6, Math.min(this.room.w - 6, f.x));
      f.y = Math.max(8, Math.min(this.room.h - 4, f.y));
    }
  }

  /** Werkstattdrohne: fliegt zum am stärksten beschädigten Verbündeten und repariert ihn */
  private medic(f: Foe, dt: number): void {
    let best: Foe | null = null,
      bs = 0.98;
    for (const o of this.foes) {
      if (o.dead || o === f || o.def.loot) continue;
      const q = o.hp / o.max;
      if (q < bs && Math.hypot(o.x - f.x, o.y - f.y) < 140) {
        bs = q;
        best = o;
      }
    }
    if (!best) best = this.foes.find((o) => !o.dead && o !== f && !o.def.loot) ?? null;
    if (!best) return;
    const d = Math.hypot(best.x - f.x, best.y - f.y);
    f.a = d > 22 ? Math.atan2(best.y - f.y, best.x - f.x) : f.a + dt;
    if (f.cd <= 0 && d < 60 && best.hp < best.max) {
      best.hp = Math.min(best.max, best.hp + best.max * 0.15);
      this.bolts.push(this.makeBolt([f.x, f.y, (f.def.float ?? 0) + 4 + this.gz(f.x, f.y)], [best.x, best.y, best.def.ht + this.gz(best.x, best.y)], [90, 255, 140], 0.3));
      this.texts.push({ x: best.x, y: best.y, z: best.def.top, s: '+', t: 0.6, c: [90, 255, 140] });
      f.cd = f.def.recover;
    }
  }

  /** Ende des Ausholens: Schlag, Schuss, Salve, Ansturm oder Explosion */
  private release(f: Foe, d: number, toHero: number): void {
    const D = f.def,
      h = this.hero;
    f.st = 'recover';
    f.t = D.ai === 'melee' ? D.recover : D.ai === 'flyer' ? 0.5 : 0.4;
    const gz = this.gz(f.x, f.y);
    switch (D.ai) {
      case 'melee':
        this.slashes.push({ x: f.x, y: f.y, a: f.a, t: 0.2, life: 0.2, c: [255, 120, 90], r: D.reach * 0.72 });
        if (d < D.reach && angDiff(toHero, f.a) < 1.1) this.hitHero(D.dmg * f.mul, Math.cos(f.a) * 140, Math.sin(f.a) * 140, { src: f });
        sfx.swish();
        break;
      case 'ranged':
      case 'static':
        this.eshot(f, D.shot ?? 'red', toHero, gz + 13);
        if (this.roomIndex > 12 && D.ai === 'static') this.delayed.push({ t: 0.15, fn: () => !f.dead && this.eshot(f, D.shot ?? 'red', f.a, gz + 13) });
        break;
      case 'caster':
        this.eshot(f, 'violet', toHero, gz + 16);
        break;
      case 'sniper':
        // Strahl ist in updateTele
        break;
      case 'rocket': {
        const n = Math.min(6, 3 + Math.floor(this.roomIndex / 10));
        for (let k = 0; k < n; k++) {
          const b = Math.random() * Math.PI * 2,
            rr = k === 0 ? 0 : rnd(10, 34);
          const x = h.x + Math.cos(b) * rr + h.mvx * 0.5,
            y = h.y + Math.sin(b) * rr * 0.8 + h.mvy * 0.5;
          const t = 1 + k * 0.12;
          this.tele.push({ kind: 'rocket', x, y, tx: f.x, ty: f.y, t, max: t, r: 13, dmg: D.dmg * f.mul, c: [255, 70, 40], from: f });
          this.projs.push({ kind: 'erocket', x: f.x, y: f.y, z: gz + 10, vx: 0, vy: 0, t, t0: t, sx: f.x, sy: f.y, tx: x, ty: y, dmg: 0, c: [255, 150, 60], foe: true, ghost: true });
        }
        sfx.rocket();
        break;
      }
      case 'flyer':
        f.done = false;
        f.vx = Math.cos(f.a) * 230;
        f.vy = Math.sin(f.a) * 230;
        break;
      case 'bomber':
        f.dead = true;
        if (d < D.reach) this.hitHero(D.dmg * f.mul, Math.cos(toHero) * 180, Math.sin(toHero) * 180, { src: f });
        this.rings.push({ x: f.x, y: f.y, r: D.reach, t: 0.3, life: 0.3, c: [255, 150, 60] });
        for (let k = 0; k < 30; k++) this.part(f.x, f.y, 4, 70, '*', [255, 170, 80]);
        this.flashes.push({ x: f.x, y: f.y, r: 80, i: 1.5, c: [1.3, 0.7, 0.3] });
        sfx.boom(1);
        this.reward(f);
        this.checkClear();
        break;
    }
  }

  /** Plasma eines Gegners: rot schnell, grün Säure, blau bremst, violett sucht */
  private eshot(f: Foe, s: Shot, a: number, z: number): void {
    const sp = s === 'red' ? 170 : s === 'green' ? 125 : s === 'blue' ? 110 : 60;
    this.projs.push({ kind: 'e', x: f.x + Math.cos(a) * 6, y: f.y + Math.sin(a) * 6, z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: s === 'violet' ? 3.5 : 1.4, dmg: f.def.dmg * f.mul, c: SHOT_C[s], foe: true, shot: s, home: s === 'violet' ? 1.6 : 0 });
    sfx.eshot(s);
  }

  /** Plasmadrohne springt weg, wenn der Mech zu nah kommt */
  private blink(f: Foe): void {
    const h = this.hero,
      r = this.room;
    for (let k = 0; k < 10; k++) this.part(f.x, f.y, 12, 30, '.', [200, 110, 255]);
    const a = Math.random() * Math.PI * 2;
    f.x = Math.max(14, Math.min(r.w - 14, h.x + Math.cos(a) * 75));
    f.y = Math.max(16, Math.min(r.h - 10, h.y + Math.sin(a) * 60));
    f.tp = 4;
    f.cd = 0.6;
    for (let k = 0; k < 10; k++) this.part(f.x, f.y, 12, 30, '.', [200, 110, 255]);
    sfx.swish();
  }

  // ---------- Bosse ----------
  private bossAI(f: Foe, dt: number, d: number, toHero: number): void {
    const h = this.hero,
      rage = f.hp < f.max / 2,
      D = f.def;
    const adds = this.live().length - 1;
    if (f.kind === 'titan') f.a = Math.PI / 2;
    else if (f.st !== 'charge') f.a = toHero;
    // Bewegung: Königin kreist, Belagerer fährt quer
    if (f.kind === 'queen' && f.st !== 'charge') {
      const want = 55,
        side = Math.sin(this.time * 0.6) > 0 ? 1 : -1;
      const mx = (-Math.cos(toHero) * (want - d) * 0.05 - Math.sin(toHero) * side * 0.6) * D.speed * f.spd,
        my = (-Math.sin(toHero) * (want - d) * 0.05 + Math.cos(toHero) * side * 0.6) * D.speed * f.spd;
      f.x += mx * dt;
      f.y += my * dt;
      f.walk += Math.hypot(mx, my) * dt;
      this.collide(f, D.r - 4, false);
    }
    if (f.kind === 'siege') {
      const tx = this.room.w / 2 + Math.sin(this.time * 0.35) * (this.room.w / 2 - 50);
      f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), D.speed * f.spd * dt);
      f.walk += D.speed * dt;
      this.collide(f, D.r - 4, false);
    }
    if (f.st === 'charge') {
      f.t -= dt;
      const a = Math.atan2(f.cy - f.y, f.cx - f.x);
      f.x += Math.cos(a) * 230 * dt;
      f.y += Math.sin(a) * 230 * dt;
      f.walk += 230 * dt;
      this.collide(f, D.r - 4, false);
      if (!f.done && d < D.r + 6) {
        f.done = true;
        this.hitHero(D.dmg * f.mul, Math.cos(a) * 200, Math.sin(a) * 200, { src: f });
      }
      if (f.t <= 0 || Math.hypot(f.cx - f.x, f.cy - f.y) < 8) {
        f.st = 'recover';
        f.cd = 0.8;
      }
      return;
    }
    if (f.kind === 'titan' && Math.random() < dt * 20) this.part(f.x + rnd(-25, 25), f.y + rnd(-5, 5), 2, 6, '~', [255, 110, 70]);
    if (f.st === 'idle' || f.st === 'lurk' || f.st === 'stagger') f.st = 'recover';
    if (f.st === 'windup') {
      f.t -= dt;
      if (f.t <= 0) {
        f.st = 'recover';
        f.cd = (rage ? 1.1 : 1.8) * (f.kind === 'queen' ? 0.9 : 1);
      }
    }
    if (f.cd > 0 || f.st === 'windup') return;
    const pick = Math.random(),
      M = f.mul;
    f.st = 'windup';
    f.t = D.windup;
    const n = rage ? 2 : 1;
    if (f.kind === 'titan') {
      if (pick < 0.15 && adds < 3) {
        this.say('Der Koloss ruft Verstärkung!', 1.5);
        for (const s of [-1, 1]) {
          const k = this.spawn(Math.random() < 0.5 ? 'soldier' : 'drone', Math.max(30, Math.min(this.room.w - 30, h.x + s * 40)), Math.max(112, h.y - 10));
          k.st = 'lurk';
        }
        sfx.alarm();
      } else if (pick < 0.55) {
        for (let k = 0; k < n; k++) this.tele.push({ kind: 'slam', x: h.x + (k ? rnd(-25, 25) : 0), y: h.y + (k ? rnd(-15, 15) : 0), tx: 0, ty: 0, t: 1.3, max: 1.3, r: 24, dmg: 26 * M, c: [255, 90, 50] });
      } else {
        for (let k = 0; k < n; k++) {
          const off = k ? (Math.random() < 0.5 ? -26 : 26) : 0;
          this.tele.push({ kind: 'beam', x: f.x, y: f.y, tx: h.x + off, ty: h.y, t: 1.0 + k * 0.4, max: 1.0 + k * 0.4, r: 8, dmg: 30 * M, c: [255, 60, 40] });
        }
      }
    } else if (f.kind === 'queen') {
      if (pick < 0.2 && adds < 4) {
        this.say('Die Königin ruft ihre Brut!', 1.5);
        for (let k = 0; k < 3; k++) {
          const s = this.spawn('spider', f.x + rnd(-20, 20), f.y + rnd(5, 15));
          s.st = 'approach';
          this.last.set(s, [f.x, f.y]);
        }
        sfx.alarm();
      } else if (pick < 0.6) {
        for (let k = 0; k < (rage ? 5 : 3); k++) {
          const x = h.x + (k ? rnd(-30, 30) : h.mvx * 0.4),
            y = h.y + (k ? rnd(-22, 22) : h.mvy * 0.4);
          this.tele.push({ kind: 'spit', x, y, tx: f.x, ty: f.y, t: 0.9 + k * 0.1, max: 0.9 + k * 0.1, r: 14, dmg: 10 * M, c: [120, 255, 80] });
          this.projs.push({ kind: 'erocket', x: f.x, y: f.y, z: 20, vx: 0, vy: 0, t: 0.9 + k * 0.1, t0: 0.9 + k * 0.1, sx: f.x, sy: f.y, tx: x, ty: y, dmg: 0, c: [120, 255, 80], foe: true, ghost: true });
        }
        sfx.thump();
      } else {
        const a = Math.atan2(h.y - f.y, h.x - f.x),
          L = Math.min(150, d + 30);
        f.cx = Math.max(20, Math.min(this.room.w - 20, f.x + Math.cos(a) * L));
        f.cy = Math.max(20, Math.min(this.room.h - 20, f.y + Math.sin(a) * L));
        this.tele.push({ kind: 'charge', x: f.x, y: f.y, tx: f.cx, ty: f.cy, t: 0.8, max: 0.8, r: 12, dmg: 0, c: [255, 90, 60], from: f });
      }
    } else {
      if (pick < 0.2 && adds < 3) {
        this.say('Der Belagerer setzt Selbstzerstörer aus!', 1.5);
        for (const s of [-1, 1]) {
          const k = this.spawn('sapper', f.x + s * 22, f.y + 14);
          k.st = 'approach';
          this.last.set(k, [f.x, f.y + 10]);
        }
      } else if (pick < 0.65) {
        const cnt = rage ? 10 : 6;
        for (let k = 0; k < cnt; k++) {
          const b = Math.random() * Math.PI * 2,
            rr = k === 0 ? 0 : rnd(12, 44);
          const x = h.x + Math.cos(b) * rr,
            y = h.y + Math.sin(b) * rr * 0.8;
          const t = 1 + k * 0.1;
          this.tele.push({ kind: 'rocket', x, y, tx: f.x, ty: f.y, t, max: t, r: 14, dmg: 14 * M, c: [255, 70, 40] });
          this.projs.push({ kind: 'erocket', x: f.x, y: f.y, z: 30, vx: 0, vy: 0, t, t0: t, sx: f.x, sy: f.y, tx: x, ty: y, dmg: 0, c: [255, 150, 60], foe: true, ghost: true });
        }
        sfx.rocket();
      } else {
        for (let k = 0; k < n; k++) this.tele.push({ kind: 'beam', x: f.x, y: f.y, tx: h.x + (k ? rnd(-25, 25) : 0), ty: h.y, t: 1.1 + k * 0.35, max: 1.1 + k * 0.35, r: 9, dmg: 26 * M, c: [255, 60, 40] });
      }
    }
  }

  private updateTele(dt: number): void {
    const h = this.hero;
    for (const w of this.tele) {
      // Scharfschütze verliert sein Ziel, wenn er stirbt oder gelähmt wird
      if (w.from && (w.from.dead || w.from.stun > 0) && w.kind !== 'rocket') {
        w.t = -1;
        w.dmg = 0;
        continue;
      }
      w.t -= dt;
      if (w.kind === 'snipe' && w.from) {
        w.x = w.from.x;
        w.y = w.from.y;
        if (w.t > 0.35) {
          w.tx = h.x;
          w.ty = h.y;
        }
      }
      if (w.t > 0) continue;
      const fx = w.kind === 'spit' ? [120, 255, 80] : [255, 140, 60];
      if (w.kind === 'strike') {
        this.bolts.push({ pts: [[w.x, w.y, 160], [w.x, w.y, this.gz(w.x, w.y)]], t: 0.3, life: 0.3, c: [255, 170, 90], w: 3 });
        this.explode(w.x, w.y, w.r, w.dmg, [255, 140, 60], { stun: 0.4 });
      } else if (w.kind === 'slam' || w.kind === 'rocket' || w.kind === 'blast' || w.kind === 'spit') {
        for (let k = 0; k < 18; k++) {
          const a = (k / 18) * Math.PI * 2;
          this.parts.push({ x: w.x + Math.cos(a) * w.r, y: w.y + Math.sin(a) * w.r * 0.9, z: 2, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, vz: 40, t: 0.5, ch: '*', c: fx as RGB });
        }
        this.rings.push({ x: w.x, y: w.y, r: w.r, t: 0.25, life: 0.25, c: fx as RGB });
        this.flashes.push({ x: w.x, y: w.y, r: w.r * 2.5, i: 1.2, c: w.kind === 'spit' ? [0.5, 1.2, 0.4] : [1.3, 0.6, 0.3] });
        this.shake = Math.max(this.shake, w.kind === 'slam' ? 0.35 : 0.12);
        sfx.boom(w.kind === 'slam' ? 2 : 0);
        if (w.kind === 'spit') this.zones.push({ x: w.x, y: w.y, r: w.r, t: 3, max: 3, dps: w.dmg * 0.8, c: [120, 255, 80], kind: 'eacid', tick: 0 });
        if (Math.hypot(h.x - w.x, h.y - w.y) < w.r + 4) this.hitHero(w.dmg, (h.x - w.x) * 6, (h.y - w.y) * 6, { burn: w.kind === 'spit' ? 2 : 0 });
        // Explosive Elite und Raketen treffen auch andere Gegner leicht
        if (w.kind === 'blast') for (const f of this.nearFoes(w.x, w.y, w.r)) this.hitFoe(f, w.dmg * 0.5, 0, 0);
      } else if (w.kind === 'charge') {
        const f = w.from;
        if (f && !f.dead) {
          f.st = 'charge';
          f.t = 1;
          f.done = false;
        }
      } else {
        // Strahl: bis über das Ziel hinaus
        const dx = w.tx - w.x,
          dy = w.ty - w.y,
          L = Math.hypot(dx, dy) || 1,
          ext = w.kind === 'snipe' ? 200 : 60;
        const ex = w.x + (dx / L) * (L + ext),
          ey = w.y + (dy / L) * (L + ext);
        const z0 = w.kind === 'snipe' ? this.gz(w.x, w.y) + 14 : 70;
        this.bolts.push({ pts: [[w.x, w.y, z0], [ex, ey, this.gz(w.tx, w.ty) + 8]], t: 0.35, life: 0.35, c: w.c, w: w.kind === 'snipe' ? 2 : 4 });
        this.flashes.push({ x: w.tx, y: w.ty, r: 55, i: 1.2, c: [1.3, 0.4, 0.3] });
        this.shake = Math.max(this.shake, 0.2);
        sfx.rail();
        const t = Math.max(0, Math.min(1, ((h.x - w.x) * (ex - w.x) + (h.y - w.y) * (ey - w.y)) / ((ex - w.x) ** 2 + (ey - w.y) ** 2)));
        const d = Math.hypot(h.x - (w.x + (ex - w.x) * t), h.y - (w.y + (ey - w.y) * t));
        if (d < w.r) this.hitHero(w.dmg, (dx / L) * 160, (dy / L) * 160, { src: w.from });
      }
    }
    this.tele = this.tele.filter((w) => w.t > 0);
  }

  boss(): Foe | null {
    return this.foes.find((f) => !f.dead && f.def.ai === 'boss') ?? null;
  }

  // ---------- Geschosse, Flächen, Minen ----------
  private updateShots(dt: number): void {
    const h = this.hero,
      solids = this.solids(),
      T = this.terr;
    for (const p of this.projs) {
      p.t -= dt;
      if (p.kind === 'lob' || p.kind === 'erocket') {
        const q = 1 - Math.max(0, p.t) / (p.t0 ?? 1);
        p.x = p.sx! + (p.tx! - p.sx!) * q;
        p.y = p.sy! + (p.ty! - p.sy!) * q;
        p.z = this.gz(p.x, p.y) + 6 + Math.sin(Math.PI * q) * (p.kind === 'erocket' ? 60 : 34);
        if (Math.random() < 0.6) this.parts.push({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, t: 0.25, ch: '.', c: p.c, fl: true });
        if (p.t <= 0 && p.kind === 'lob') this.land(p);
        continue;
      }
      if (p.home) {
        // Ziel suchen
        let tx = h.x,
          ty = h.y;
        if (!p.foe) {
          const f = this.foeNear(p.x, p.y, 120);
          if (!f) {
            tx = p.x + p.vx;
            ty = p.y + p.vy;
          } else {
            tx = f.x;
            ty = f.y;
          }
        }
        const want = Math.atan2(ty - p.y, tx - p.x),
          cur = Math.atan2(p.vy, p.vx),
          sp = Math.hypot(p.vx, p.vy);
        let dA = want - cur;
        while (dA > Math.PI) dA -= Math.PI * 2;
        while (dA < -Math.PI) dA += Math.PI * 2;
        const na = cur + Math.max(-p.home * dt, Math.min(p.home * dt, dA));
        p.vx = Math.cos(na) * sp;
        p.vy = Math.sin(na) * sp;
        if (Math.random() < 0.7) this.parts.push({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, t: 0.3, ch: '.', c: p.kind === 'rocket' ? [255, 200, 120] : p.c, fl: true });
      }
      const ox = p.x,
        oy = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const wallHit = !p.ghost && ((p.kind === 'rocket' ? !!T && T.isWall(T.cell(p.x, p.y)) : this.tblock(p.x, p.y, p.z)) || solids.some((o) => Math.hypot(o.x - p.x, o.y - p.y) < o.r) || p.y < 4 || p.x < 3 || p.x > this.room.w - 3 || p.y > this.room.h);
      if (p.foe) {
        // Schild schluckt Geschosse; Klingen zerschneiden sie
        if (h.shield > 0 && Math.hypot(h.x - p.x, h.y - p.y) < 14) {
          p.t = 0;
          for (let k = 0; k < 4; k++) this.part(p.x, p.y, p.z - this.hz, 30, '*', [120, 220, 255]);
          continue;
        }
        if (Math.hypot(h.x - p.x, h.y - p.y) < 7 && Math.abs(p.z - this.hz - 12) < 18) {
          const s = p.shot;
          this.hitHero(p.dmg, p.vx * 0.3, p.vy * 0.3, { slow: s === 'blue' ? 2 : 0, burn: s === 'green' ? 2.5 : 0 });
          p.t = 0;
        } else if (wallHit) p.t = 0;
        continue;
      }
      // eigene Geschosse
      const f = this.foeNear(p.x, p.y, 1);
      if (f && !(p.hit ?? []).includes(f.id)) {
        const a = Math.atan2(p.vy, p.vx);
        if (p.rad) {
          this.explode(p.x, p.y, p.rad, p.dmg, p.c, { stun: p.stun });
          if (!p.pierce || p.pierce > 50) {
            p.t = 0;
            continue;
          }
        } else this.hitFoe(f, p.dmg, Math.cos(a) * 50, Math.sin(a) * 50, { stun: p.stun, burn: p.burn, from: a, pierce: p.kind === 'orb' });
        if (p.fx === 'acid') this.zones.push({ x: f.x, y: f.y, r: 10, t: 2, max: 2, dps: p.dmg * 0.5, c: [120, 255, 90], kind: 'acid', tick: 0 });
        (p.hit ??= []).push(f.id);
        if ((p.pierce ?? 0) > 0) p.pierce!--;
        else p.t = 0;
        continue;
      }
      if (wallHit) {
        if ((p.bounce ?? 0) > 0) {
          p.bounce!--;
          // abprallen: Achse finden, die frei ist
          if (!this.tblock(ox, p.y, p.z)) p.vx = -p.vx;
          else p.vy = -p.vy;
          p.x = ox;
          p.y = oy;
        } else {
          if (p.rad || p.fx === 'boom') this.explode(p.x, p.y, p.rad ?? 20, p.dmg, p.c, { stun: p.stun });
          for (let k = 0; k < 4; k++) this.part(p.x, p.y, p.z - this.gz(p.x, p.y), 30, '*', p.c);
          p.t = 0;
        }
      } else if (p.t <= 0 && (p.rad || p.fx === 'boom')) this.explode(p.x, p.y, p.rad ?? 20, p.dmg, p.c, { stun: p.stun });
    }
    this.projs = this.projs.filter((p) => p.t > 0);

    // Flächen
    for (const z of this.zones) {
      z.t -= dt;
      if (z.kind === 'eacid') {
        if (Math.hypot(h.x - z.x, h.y - z.y) < z.r && h.shield <= 0) {
          h.hp -= z.dps * dt;
          if (h.hp <= 0) this.die();
        }
      } else if (z.kind === 'tesla') {
        z.tick -= dt;
        if (z.tick <= 0) {
          z.tick = 0.3;
          const near = this.nearFoes(z.x, z.y, z.r);
          const f = near[Math.floor(Math.random() * near.length)];
          if (f) {
            this.bolts.push(this.makeBolt([z.x, z.y, 20], [f.x, f.y, f.def.ht], [150, 200, 255], 0.2));
            this.hitFoe(f, z.dps * 0.3, 0, 0, { stun: 0.2 });
          }
        }
      } else
        for (const f of this.foes)
          if (!f.dead && Math.hypot(f.x - z.x, f.y - z.y) < z.r + f.def.r * 0.5) {
            f.hp -= z.dps * dt;
            if (z.chain) f.chain = true;
            f.hitT = 0;
            if (f.hp <= 0) this.hitFoe(f, 1, 0, 0);
          }
      if (Math.random() < dt * 10) {
        const a = Math.random() * Math.PI * 2,
          rr = Math.random() * z.r;
        this.parts.push({ x: z.x + Math.cos(a) * rr, y: z.y + Math.sin(a) * rr, z: this.gz(z.x, z.y) + 1, vx: 0, vy: 0, vz: 10, t: 0.5, ch: '.', c: z.c, fl: true });
      }
    }
    this.zones = this.zones.filter((z) => z.t > 0);

    // Minen
    for (const m of this.mines) {
      m.t -= dt;
      m.arm -= dt;
      if (m.stick) {
        if (!m.stick.dead) {
          m.x = m.stick.x;
          m.y = m.stick.y;
        }
        if (m.t <= 0) this.mineBoom(m);
        continue;
      }
      if (m.magnet) {
        for (const f of this.nearFoes(m.x, m.y, 50)) {
          const d = Math.hypot(f.x - m.x, f.y - m.y) || 1;
          f.vx -= ((f.x - m.x) / d) * 240 * dt;
          f.vy -= ((f.y - m.y) / d) * 240 * dt;
        }
        if (m.t <= 0) this.mineBoom(m);
        continue;
      }
      if (m.arm > 0) continue;
      if (m.pull)
        for (const f of this.nearFoes(m.x, m.y, 45)) {
          const d = Math.hypot(f.x - m.x, f.y - m.y) || 1;
          f.vx -= ((f.x - m.x) / d) * 90 * dt;
          f.vy -= ((f.y - m.y) / d) * 90 * dt;
        }
      if (this.nearFoes(m.x, m.y, 14).length || m.t <= 0) this.mineBoom(m);
    }
    this.mines = this.mines.filter((m) => m.t > -9);

    // Klingen
    const B = this.blades;
    if (B) {
      B.t -= dt;
      B.a += dt * 7;
      for (const [k, v] of B.hitCD) B.hitCD.set(k, v - dt);
      for (const [x, y] of this.bladePos()) {
        for (const f of this.foes) {
          if (f.dead || Math.hypot(f.x - x, f.y - y) > f.def.r + 3 || (B.hitCD.get(f.id) ?? 0) > 0) continue;
          B.hitCD.set(f.id, 0.25);
          this.hitFoe(f, B.dmg, (f.x - h.x) * 3, (f.y - h.y) * 3, {});
        }
        if (B.aug === 1) for (const p of this.projs) if (p.foe && Math.hypot(p.x - x, p.y - y) < 6) p.t = 0;
      }
      if (B.t <= 0) {
        if (B.aug === 2)
          for (const [x, y] of this.bladePos()) {
            const a = Math.atan2(y - h.y, x - h.x);
            this.projs.push({ kind: 'blade', x, y, z: this.hz + 12, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, t: 0.8, dmg: B.dmg * 2, c: [220, 235, 255], foe: false, pierce: 2, hit: [], home: 4 });
          }
        this.blades = null;
      }
    }
    // Lanze
    const Ln = this.lance;
    if (Ln) {
      Ln.t -= dt;
      Ln.tick -= dt;
      const f = Ln.foe;
      if (Ln.tick <= 0 && !f.dead) {
        Ln.tick = 0.2;
        this.hitFoe(f, Ln.dmg, 0, 0, { stun: 0.1 });
        this.bolts.push({ pts: [[f.x, f.y, 160], [f.x, f.y, this.gz(f.x, f.y)]], t: 0.22, life: 0.22, c: [255, 160, 80], w: 4 });
      }
      if (Ln.t <= 0 || f.dead) this.lance = null;
    }
  }

  /** Bogenwurf landet: Granate, Säure */
  private land(p: Proj): void {
    const fx = p.fx ?? '';
    if (fx.startsWith('gren')) {
      const ext = fx.includes('x'),
        A = Number(fx.slice(-1));
      if (A === 2) {
        this.mines.push({ x: p.x, y: p.y, t: 0.45, arm: 0, dmg: p.dmg, r: 26, pull: false, split: false, stick: null, magnet: true });
        this.rings.push({ x: p.x, y: p.y, r: 50, t: 0.45, life: 0.45, c: [150, 120, 255] });
        return;
      }
      this.explode(p.x, p.y, p.rad ?? 22, p.dmg, [255, 170, 80], { stun: 0.3 });
      if (A === 1) this.zones.push({ x: p.x, y: p.y, r: 20, t: 3, max: 3, dps: p.dmg * 0.4, c: [255, 120, 40], kind: 'fire', tick: 0 });
      if (ext)
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * Math.PI * 2 + Math.random();
          const x = p.x + Math.cos(a) * 18,
            y = p.y + Math.sin(a) * 14;
          this.delayed.push({ t: 0.25 + k * 0.08, fn: () => this.explode(x, y, 12, p.dmg * 0.35, [255, 200, 120], {}) });
        }
      return;
    }
    // Säurebombe
    const ext = fx.includes('x');
    this.zones.push({ x: p.x, y: p.y, r: p.rad ?? 22, t: ext ? 6 : 4, max: ext ? 6 : 4, dps: p.dmg * 0.8, c: [120, 255, 90], kind: 'acid', tick: 0, chain: fx.includes('c') });
    this.rings.push({ x: p.x, y: p.y, r: p.rad ?? 22, t: 0.3, life: 0.3, c: [120, 255, 90] });
    for (let k = 0; k < 16; k++) this.part(p.x, p.y, 3, 50, '*', [120, 255, 90]);
    sfx.splash();
  }

  private mineBoom(m: Mine): void {
    m.t = -10;
    this.explode(m.x, m.y, m.r, m.dmg, [120, 200, 255], { stun: 0.4 });
    if (m.split)
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + Math.random();
        this.mines.push({ x: m.x + Math.cos(a) * 20, y: m.y + Math.sin(a) * 16, t: 8, arm: 0.3, dmg: m.dmg * 0.4, r: 14, pull: false, split: false, stick: null });
      }
  }

  bladePos(): [number, number, number][] {
    const B = this.blades,
      h = this.hero;
    if (!B) return [];
    const out: [number, number, number][] = [];
    for (let k = 0; k < B.n; k++) {
      const a = B.a + (k / B.n) * Math.PI * 2;
      out.push([h.x + Math.cos(a) * B.r, h.y + Math.sin(a) * B.r * 0.9, this.hz + 10]);
    }
    return out;
  }

  private pickup(p: Pickup): void {
    const h = this.hero;
    switch (p.kind) {
      case 'repair':
        h.hp = Math.min(h.max, h.hp + h.max * 0.35);
        break;
      case 'over':
        h.over = 10;
        break;
      case 'turbo':
        h.turbo = 10;
        break;
      case 'nano':
        h.shieldCD = 0;
        h.hp = Math.min(h.max, h.hp + 30);
        break;
      case 'ammo': {
        const ws = this.slots.filter((w) => WEAPONS[w].pack && wl(w) > 0);
        const w = ws.includes(this.weapon()) ? this.weapon() : ws[Math.floor(Math.random() * ws.length)];
        if (w) {
          const n = Math.ceil(WEAPONS[w].pack * 0.25);
          save.ammo[w] = (save.ammo[w] ?? 0) + n;
          this.texts.push({ x: h.x, y: h.y, z: 34, s: `+${n} ${WEAPONS[w].name}`, t: 1.4, c: PICK_C.ammo });
        }
        break;
      }
    }
    if (p.kind !== 'ammo') this.texts.push({ x: h.x, y: h.y, z: 34, s: PICK_NAME[p.kind].toUpperCase(), t: 1.4, c: PICK_C[p.kind] });
    sfx.chime();
  }

  // ---------- Hauptschritt ----------
  update(dt: number, inp: InputState): void {
    this.time += dt;
    this.msg.t -= dt;
    const h = this.hero;
    if (this.phase === 'play') {
      for (let i = 0; i < 9; i++) this.cds[i] -= dt;
      this.noAmmoT -= dt;
      h.inv -= dt;
      h.dash -= dt;
      h.firing -= dt;
      h.slow = Math.max(0, h.slow - dt);
      h.over = Math.max(0, h.over - dt);
      h.turbo = Math.max(0, h.turbo - dt);
      h.shield = Math.max(0, h.shield - dt);
      h.shieldCD = Math.max(0, h.shieldCD - dt);
      if (h.burn > 0) {
        h.burn -= dt;
        if (h.shield <= 0) h.hp -= 3 * dmgMul(this.roomIndex) * dt;
        if (Math.random() < dt * 10) this.parts.push({ x: h.x + rnd(-3, 3), y: h.y, z: this.hz + 12, vx: 0, vy: 0, vz: 20, t: 0.4, ch: '^', c: [120, 255, 80], fl: true });
        if (h.hp <= 0) this.die();
      }
      // Waffenwahl
      if (inp.slot >= 0) this.select(inp.slot);
      if (inp.cycle) {
        for (let k = 1; k < 9; k++) {
          const i = (this.cur + inp.cycle * k + 9) % 9;
          if (wl(this.slots[i]) > 0) {
            this.select(i);
            break;
          }
        }
      }
      // Schild: 3 s alles blocken
      if (inp.shield && h.shield <= 0 && h.shieldCD <= 0) {
        h.shield = this.mech.shield + 0.3 * save.skills.shield;
        h.shieldCD = h.shield + Math.max(4, 12 - 0.6 * save.skills.shield);
        sfx.shield();
      } else if (inp.shield && h.shieldCD > 0 && h.shield <= 0) this.say(`Schild lädt: ${Math.ceil(h.shieldCD)} s`, 0.8);
      this.move(dt, inp);
      // Feuern
      const id = this.weapon();
      if (inp.fire && this.cds[this.cur] <= 0 && !(id === 'blades' && this.blades)) this.fire(inp);
      if (!(inp.fire && id === 'gatling')) this.heat = Math.max(0, this.heat - dt * 0.45);
      if (this.overheat && this.heat < 0.35) this.overheat = false;
      // Zielhilfe auch ohne Feuer
      if (!inp.fire && (inp.drag || inp.mouse)) {
        const tg = this.target(WEAPONS[id].range, inp);
        this.aimPt = tg;
        h.a = tg.a;
      } else if (!inp.fire) this.aimPt = null;
      this.updateShots(dt);
      for (const d of this.delayed) {
        d.t -= dt;
        if (d.t <= 0) d.fn();
      }
      this.delayed = this.delayed.filter((d) => d.t > 0);
      // Luft des Themas
      const tp = this.th.part;
      if (tp && Math.random() < dt * 14) this.parts.push({ x: h.x + (Math.random() - 0.5) * 140, y: h.y + (Math.random() - 0.7) * 120, z: tp.vz < 0 ? 40 : 1, vx: (Math.random() - 0.5) * 6, vy: 0, vz: tp.vz, t: 2.5, ch: tp.ch, c: tp.c, fl: true });
      this.updateFoes(dt);
      this.updateTele(dt);
      // Beute einsammeln
      this.pickups = this.pickups.filter((p) => {
        p.t -= dt;
        if (Math.hypot(p.x - h.x, p.y - h.y) < 12) {
          this.pickup(p);
          return false;
        }
        return p.t > 0;
      });
      // Schleuse
      if (this.gateOpen && h.y < -2 && Math.abs(h.x - this.room.gateX) < 10) {
        this.run.rooms++;
        save.best = Math.max(save.best, this.roomIndex + 2);
        h.hp = Math.min(h.max, h.hp + h.max * 0.1);
        store();
        this.enterRoom(this.roomIndex + 1);
      }
      this.saveT -= dt;
      if (this.saveT <= 0) {
        this.saveT = 5;
        store();
      }
    } else if (this.phase === 'dead') {
      this.phaseT -= dt;
      if (this.phaseT <= 0) this.phase = 'debrief';
    }
    if (this.gateOpen) this.gateAnim = Math.min(1, this.gateAnim + dt / 1.2);
    // Effekte
    for (const b of this.bolts) b.t -= dt;
    this.bolts = this.bolts.filter((b) => b.t > 0);
    for (const s of this.slashes) s.t -= dt;
    this.slashes = this.slashes.filter((s) => s.t > 0);
    for (const r of this.rings) r.t -= dt;
    this.rings = this.rings.filter((r) => r.t > 0);
    for (const l of this.flashes) l.i -= dt * 3;
    this.flashes = this.flashes.filter((l) => l.i > 0);
    for (const p of this.parts) {
      p.t -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (!p.fl) p.vz -= 110 * dt;
      if (p.z < 0) {
        p.z = 0;
        p.vz *= -0.3;
        p.vx *= 0.6;
        p.vy *= 0.6;
      }
    }
    this.parts = this.parts.filter((p) => p.t > 0);
    if (this.parts.length > 500) this.parts.splice(0, this.parts.length - 500);
    for (const t of this.texts) {
      t.t -= dt;
      t.z += 18 * dt;
    }
    this.texts = this.texts.filter((t) => t.t > 0);
    this.shake = Math.max(0, this.shake - dt);
    if (!this.room) return;
    const cx = Math.max(40, Math.min(this.room.w - 40, h.x));
    const T = this.terr;
    const overPit = !!T && T.isPit(T.cell(h.x, h.y));
    if (!overPit) h.gz = this.gz(h.x, h.y);
    this.hz += (h.gz - this.hz) * Math.min(1, dt * 14);
    this.cam.x += (cx - this.cam.x) * Math.min(1, dt * 4);
    const bo = this.boss();
    const up = bo ? (bo.kind === 'titan' ? 60 : 25) : 0;
    this.cam.y += (h.y - 20 - up - (this.hz * Z) / Q - this.cam.y) * Math.min(1, dt * 4);
  }

  /** Bewegung je Mech: Android direkt, Radpanzer mit Lenkung, Schwebe-Mech mit Trägheit */
  private move(dt: number, inp: InputState): void {
    const h = this.hero,
      M = this.mech;
    const ml = Math.min(1, Math.hypot(inp.mx, inp.my));
    const moveA = Math.atan2(inp.my, inp.mx);
    const sp = M.speed * (1 + 0.04 * save.skills.speed) * (h.slow > 0 ? 0.55 : 1) * (this.weapon() === 'saw' && h.firing > 0 ? 0.8 : 1);
    if (inp.dash && this.dashCD <= 0) {
      h.da = this.mechId === 'rover' ? h.b : ml > 0.12 ? moveA : h.a + Math.PI;
      h.dash = M.dash;
      h.inv = Math.max(h.inv, M.dash + 0.08);
      this.dashCD = M.dashCD;
      sfx.dash();
    }
    this.dashCD -= dt;
    let tvx = 0,
      tvy = 0;
    if (h.dash > 0) {
      const ds = this.mechId === 'rover' ? 160 : this.mechId === 'hover' ? 210 : 185;
      tvx = Math.cos(h.da) * ds;
      tvy = Math.sin(h.da) * ds;
      if (Math.random() < 0.7) this.parts.push({ x: h.x, y: h.y, z: this.hz + 2 + Math.random() * 10, vx: 0, vy: 0, vz: 0, t: 0.25, ch: ':', c: [120, 200, 255], fl: true });
      // Radpanzer rammt
      if (this.mechId === 'rover')
        for (const f of this.nearFoes(h.x, h.y, 16))
          if (f.hitT > 0.4) this.hitFoe(f, 25 * (1 + 0.05 * save.skills.power) * lvlMul(Math.max(1, this.wstate('saw').L)), Math.cos(h.da) * 200, Math.sin(h.da) * 200, { stun: 0.6 });
      h.mvx = tvx;
      h.mvy = tvy;
    } else if (this.mechId === 'rover') {
      if (ml > 0.12) {
        let dA = moveA - h.b;
        while (dA > Math.PI) dA -= Math.PI * 2;
        while (dA < -Math.PI) dA += Math.PI * 2;
        h.b += Math.max(-M.turn * dt, Math.min(M.turn * dt, dA));
        const fwd = Math.max(0, Math.cos(dA)) * ml * sp;
        tvx = Math.cos(h.b) * fwd;
        tvy = Math.sin(h.b) * fwd;
      }
      const k = Math.min(1, dt * 6);
      h.mvx += (tvx - h.mvx) * k;
      h.mvy += (tvy - h.mvy) * k;
    } else {
      if (ml > 0.12) {
        tvx = Math.cos(moveA) * ml * sp;
        tvy = Math.sin(moveA) * ml * sp;
        h.b = moveA;
      }
      if (this.mechId === 'hover') {
        const k = Math.min(1, dt * 3.2);
        h.mvx += (tvx - h.mvx) * k;
        h.mvy += (tvy - h.mvy) * k;
      } else {
        h.mvx = tvx;
        h.mvy = tvy;
      }
    }
    if (h.firing <= 0 && !inp.drag && !inp.mouse && Math.hypot(h.mvx, h.mvy) > 5) h.a = this.mechId === 'rover' ? h.b : Math.atan2(h.mvy, h.mvx);
    h.x += (h.mvx + h.vx) * dt;
    h.y += (h.mvy + h.vy) * dt;
    h.walk += Math.hypot(h.mvx, h.mvy) * dt;
    const k = Math.exp(-9 * dt);
    h.vx *= k;
    h.vy *= k;
    // grosse Gegner und Kisten schieben den Mech weg
    for (const f of this.foes) {
      if (f.dead || f.def.float) continue;
      const dx = h.x - f.x,
        dy = h.y - f.y,
        d = Math.hypot(dx, dy),
        mn = f.def.r + 4;
      if (d < mn && d > 0.01 && (f.def.ai === 'boss' || f.def.ai === 'static')) {
        h.x = f.x + (dx / d) * mn;
        h.y = f.y + (dy / d) * mn;
      }
    }
    this.collide(h, 5, this.gateOpen, false, M.hover);
  }

  // ---------- Für den Renderer ----------
  sprites(): Sprite[] {
    const md = this.md,
      r = this.room,
      out: Sprite[] = [];
    const gZ = this.gz(r.gateX, 1);
    out.push({ m: md.gate, x: r.gateX, y: -4, z: gZ, sh: 0 });
    out.push({ m: md.bars, x: r.gateX, y: -3.5, z: gZ - this.gateAnim * 26, sh: 0 });
    for (const p of r.props) {
      const pm = md[p.m] as Model | Model[];
      const m = Array.isArray(pm) ? dir(pm, p.a ?? 0) : pm;
      const g0 = this.gz(p.x, p.y);
      out.push({ m, x: p.x, y: p.y, z: (p.z ?? 0) + g0, g: g0, sh: p.r ? p.r + 2 : 0 });
    }
    for (const p of this.pickups) if (p.kind === 'repair') out.push({ m: md.potion, x: p.x, y: p.y, z: this.gz(p.x, p.y) + Math.round(1 + Math.sin(this.time * 3)), g: this.gz(p.x, p.y), sh: 3 });
    for (const f of this.foes) {
      if (f.dead || !this.visible(f)) continue;
      const step = f.walk > 0 ? Math.round(Math.sin(f.walk / 3)) : 0;
      const up = f.st === 'windup' || (f.def.ai === 'flyer' && f.st === 'recover');
      const fm = md.foe[f.kind];
      const z = f.def.float ? Math.round(f.def.float + Math.sin(this.time * 4 + f.id) * 2) : 0;
      const g0 = this.gz(f.x, f.y);
      out.push({ m: dir(up ? fm.up : fm.walk[step + 1], f.a), x: f.x, y: f.y, z: z + g0, g: g0, sh: f.def.sh });
    }
    const h = this.hero;
    if (this.phase === 'play' || this.phase === 'hangar' || (this.phase === 'dead' && this.phaseT > 1.6)) {
      const set = md.mech[this.mechId];
      const step = this.mechId === 'hover' ? 0 : Math.round(Math.sin(h.walk / (this.mechId === 'rover' ? 2 : 3)));
      const a = h.firing > 0 || this.aimPt ? h.a : this.mechId === 'rover' ? h.b : h.a;
      const lift = this.mechId === 'hover' ? 3 + Math.round(Math.sin(this.time * 3)) : 0;
      if (h.inv <= 0 || h.dash > 0 || Math.sin(this.time * 40) > 0) out.push({ m: dir(set[step + 1], a), x: h.x, y: h.y, z: this.hz + lift, g: this.hz, sh: this.mechId === 'rover' ? 8 : 6 });
    }
    return out;
  }

  lights(): Light[] {
    const out: Light[] = [];
    const h = this.hero;
    out.push({ x: h.x, y: h.y, r: this.dark ? 95 : 75, i: this.dark ? 1 : 0.7, c: [0.85, 0.92, 1.1] });
    if (h.shield > 0) out.push({ x: h.x, y: h.y, r: 34, i: 0.7, c: [0.3, 0.8, 1.3] });
    out.push(...this.flashes);
    if (!this.dark)
      for (const p of this.room.props)
        if (p.light) {
          const fl = 0.9 + Math.sin(this.time * 3 + p.x) * 0.06;
          out.push({ x: p.x, y: p.y + (p.z ? 6 : 0), r: p.m === 'generator' ? 60 : p.m === 'lamp' ? 52 : 32, i: fl, c: p.m === 'lamp' ? this.th.light : p.m === 'generator' ? [1.2, 0.6, 0.2] : [0.4, 0.9, 1.1] });
        }
    if (this.gateOpen) out.push({ x: this.room.gateX, y: 4, r: 40, i: this.gateAnim * 0.8, c: [0.4, 1.1, 0.6] });
    for (const b of this.bolts) {
      const p = b.pts[b.pts.length - 1];
      out.push({ x: p[0], y: p[1], r: 50, i: (b.t / b.life) * 1.1, c: [b.c[0] / 220, b.c[1] / 220, b.c[2] / 220] });
    }
    for (const p of this.projs) if (p.kind === 'rocket' || p.kind === 'orb' || p.kind === 'lob' || (p.kind === 'e' && p.shot === 'violet')) out.push({ x: p.x, y: p.y, r: 36, i: 0.9, c: [p.c[0] / 220, p.c[1] / 220, p.c[2] / 220] });
    for (const z of this.zones) out.push({ x: z.x, y: z.y, r: z.r * 1.5, i: 0.5 * Math.min(1, z.t), c: [z.c[0] / 250, z.c[1] / 250, z.c[2] / 250] });
    for (const f of this.foes) {
      if (f.dead) continue;
      if (f.def.ai === 'boss') out.push({ x: f.x, y: f.y + 10, r: 90, i: 0.9 + Math.sin(this.time * 3) * 0.15, c: [1.2, 0.35, 0.25] });
      else if (f.elite.length && this.visible(f)) {
        const c = AFFIXES[f.elite[0]].c;
        out.push({ x: f.x, y: f.y, r: 26, i: 0.8 + Math.sin(this.time * 5 + f.id) * 0.2, c: [c[0] / 200, c[1] / 200, c[2] / 200] });
      }
    }
    for (const w of this.tele) out.push({ x: w.kind === 'beam' || w.kind === 'snipe' || w.kind === 'charge' ? w.tx : w.x, y: w.kind === 'beam' || w.kind === 'snipe' || w.kind === 'charge' ? w.ty : w.y, r: 30, i: (1 - w.t / w.max) * 0.8, c: [w.c[0] / 200, w.c[1] / 200, w.c[2] / 200] });
    for (const p of this.pickups) out.push({ x: p.x, y: p.y, r: 22, i: 0.7, c: [PICK_C[p.kind][0] / 220, PICK_C[p.kind][1] / 220, PICK_C[p.kind][2] / 220] });
    for (const l of this.pitLights) out.push({ ...l, i: l.i * (0.85 + Math.sin(this.time * 2 + l.x) * 0.15) });
    // Licht kostet je Pixel: nur die stärksten
    if (out.length > 26) {
      const keep = out.slice(0, 1);
      const rest = out.slice(1).sort((a, b) => b.i * b.r - a.i * a.r);
      return keep.concat(rest.slice(0, 25));
    }
    return out;
  }

  windups(): { x: number; y: number; z: number }[] {
    return this.foes.filter((f) => !f.dead && f.st === 'windup' && f.def.ai !== 'boss' && this.visible(f)).map((f) => ({ x: f.x, y: f.y, z: f.def.top + (f.def.float ?? 0) + 8 }));
  }
  /** Namen der Elite-Gegner */
  labels(): { x: number; y: number; z: number; s: string; c: RGB; hp: number }[] {
    return this.foes
      .filter((f) => !f.dead && f.elite.length && f.def.ai !== 'boss' && this.visible(f))
      .map((f) => ({ x: f.x, y: f.y, z: f.def.top + (f.def.float ?? 0) + 4, s: f.elite.map((a) => AFFIXES[a].name).join(' · '), c: AFFIXES[f.elite[0]].c, hp: f.hp / f.max }));
  }
  pickColor(k: PickKind): RGB {
    return PICK_C[k];
  }
}
