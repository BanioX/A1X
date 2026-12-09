// Sektor-Generator: baut aus einem Startwert offene Felder im Sektor. Kein Boden, keine Mauern, alles fliegt.
// Ein Feld besteht aus Treibgut (Brocken, Wracks, Kristalle), Bojen, Sonden und Asteroiden mit Beute. Der Start liegt unten, das Wurmloch oben in der Mitte.
// Sektoren entstehen bei Bedarf, es gibt kein Ende. Jeder 5. Sektor gehört dem Wächter der Etappe.
import { CORE, FOES, type FoeKind } from './foes';
import type { Prop, RoomDef } from './rooms';
import { C } from './terrain';
import { THEMES, theme, type Deco, type Theme } from './themes';

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Gegner-Vorrat wächst mit der Tiefe */
function pool(i: number): FoeKind[] {
  const p: FoeKind[] = ['soldier', 'soldier', 'drone', 'spider'];
  if (i > 2) p.push('turret', 'sapper');
  if (i > 4) p.push('carrier');
  if (i > 6) p.push('guard', 'sdrone', 'sniper');
  if (i > 8) p.push('jammer');
  if (i > 10) p.push('tank', 'heavy', 'medic');
  if (i > 12) p.push('warden', 'carrier');
  if (i > 20) p.push('tank', 'heavy', 'guard', 'sdrone', 'sniper');
  return p;
}

/** Lage des Sektors: verändert Gegner, Licht und Beute */
export type Anomaly = 'none' | 'dark' | 'elite' | 'swarm' | 'loot' | 'overload' | 'reinforce';
export const ANOMALY: Record<Anomaly, { name: string; info: string }> = {
  none: { name: '', info: '' },
  dark: { name: 'Kernschatten', info: 'kaum Licht, +30 % Credits' },
  elite: { name: 'Elite-Trupp', info: 'viele Elite-Gegner, mehr Fragmente' },
  swarm: { name: 'Schwarm', info: 'viele schwache Gegner' },
  loot: { name: 'Erzfeld', info: 'viele Erzasteroiden' },
  overload: { name: 'Überladung', info: 'Gegner schneller, +40 % Credits' },
  reinforce: { name: 'Nachschub', info: 'eine zweite Welle kommt durch das Wurmloch' },
};
const ANOMS: Anomaly[] = ['dark', 'elite', 'swarm', 'loot', 'overload', 'reinforce'];
/** Lagen ab diesem Sektor-Index, mit dieser Chance */
export const ANOM = { from: 2, p: 0.5 };

/**
 * Feldgrösse in Zellen. Ein Handy zeigt hochkant rund 14 × 55 Zellen, quer 22 × 18: jeder Sektor ist in beiden Richtungen grösser.
 * arena: Feld eines Wächters. edge: Abstand des Treibguts zum Rand (Zellen). gap: freie Lücke zwischen zwei Stücken,
 * da passt jedes Schiff und jede Sonde durch. foes: Faktor auf die Zahl der Gegner.
 */
export const FIELD = { w: [64, 72] as [number, number], h: [76, 84] as [number, number], arena: [64, 72] as [number, number], edge: 3, gap: 16, foes: 1.6 };

/** Asteroiden mit Beute je Sektor: Erzasteroiden (das Spiel stuft sie beim Einflug zu reichen Asteroiden und Geoden auf), Zuschlag im Erzfeld, Gasbrocken; host = Anteil, der im Treibgut steckt */
export const LOOT = { ore: [3, 5] as [number, number], field: 6, gas: [3, 6] as [number, number], host: 0.6 };

/** Baustein eines Felds: n Stücke Treibgut als Haufen um einen Punkt oder als Band von at nach to (Anteile des Felds, 0 bis 1), s = Streuung in Zellen */
interface Bit {
  m: Deco[0];
  n: [number, number];
  at: [number, number];
  to?: [number, number];
  s: number;
}
/** Felder: Aufbau eines Sektors aus Treibgut und wie oft er vorkommt. Das lose Treibgut der Farbwelt kommt immer dazu. */
export const FIELDS = {
  frei: { name: 'Freier Sektor', p: 2, bits: [] },
  guertel: { name: 'Asteroidengürtel', p: 2, bits: [{ m: 'rock', n: [14, 18], at: [0.05, 0.5], to: [0.95, 0.4], s: 5 }] },
  truemmer: {
    name: 'Trümmerfeld',
    p: 1,
    bits: [
      { m: 'wreck', n: [6, 8], at: [0.5, 0.48], s: 12 },
      { m: 'rock', n: [7, 10], at: [0.5, 0.48], s: 16 },
    ],
  },
  kristall: {
    name: 'Kristallfeld',
    p: 1,
    bits: [
      { m: 'crystal', n: [7, 9], at: [0.3, 0.56], s: 9 },
      { m: 'crystal', n: [7, 9], at: [0.7, 0.34], s: 9 },
    ],
  },
  passage: {
    name: 'Passage',
    p: 1,
    bits: [
      { m: 'rock', n: [8, 10], at: [0.05, 0.45], to: [0.38, 0.45], s: 4 },
      { m: 'rock', n: [8, 10], at: [0.62, 0.45], to: [0.95, 0.45], s: 4 },
    ],
  },
} satisfies Record<string, { name: string; p: number; bits: Bit[] }>;
export type Field = keyof typeof FIELDS;
const FIELD_BAG = (Object.keys(FIELDS) as Field[]).flatMap((k) => Array<Field>(FIELDS[k].p).fill(k));
/** Kollisionsradius und Licht je Treibgut */
const PIECE: Record<Deco[0], Deco> = { rock: ['rock', 6, false], wreck: ['wreck', 7, false], crystal: ['crystal', 5, true] };

/** Alte Grundrisse der Hallen: nur noch für die Wiki-Seite „Welten“ (scripts/wiki.ts), der Generator nutzt FIELDS */
export const PLANS = {
  halle: { name: 'Halle', w: [30, 40], h: [26, 34], p: 2 },
  saeulen: { name: 'Säulenhalle', w: [32, 42], h: [28, 34], p: 1 },
  zwei: { name: 'Doppelhalle', w: [30, 40], h: [34, 40], p: 1 },
  schlucht: { name: 'Schlucht', w: [32, 42], h: [30, 38], p: 1 },
  schacht: { name: 'Schacht', w: [34, 42], h: [30, 36], p: 1 },
  lang: { name: 'Korridor', w: [22, 28], h: [42, 50], p: 1 },
  breit: { name: 'Front', w: [46, 54], h: [20, 24], p: 1 },
  winkel: { name: 'Winkel', w: [36, 44], h: [32, 38], p: 1 },
} satisfies Record<string, { name: string; w: [number, number]; h: [number, number]; p: number }>;

/** Farbwelten für Läufe ohne Reiseziel (Tageslauf, Test): die Welten der Reiseziele, je Etappe eine */
const SPACE = THEMES.filter((t) => t.rel);
/** Reihenfolge der Farbwelten für einen Lauf: jeder Lauf mischt sie neu, der Tageslauf für alle gleich */
const orders = new Map<number, Theme[]>();
function worldOrder(seed: number): Theme[] {
  let o = orders.get(seed);
  if (o) return o;
  const R = rng(seed ^ 0x5eed);
  o = [...SPACE];
  for (let i = o.length - 1; i > 0; i--) {
    const j = Math.floor(R() * (i + 1));
    [o[i], o[j]] = [o[j]!, o[i]!];
  }
  if (orders.size > 50) orders.clear();
  orders.set(seed, o);
  return o;
}

/** Leeres Feld: Rand rundum, das Wurmloch als Lücke oben in der Mitte */
function grid(cols: number, rows: number): string[] {
  const gc = Math.floor(cols / 2),
    map: string[] = [];
  for (let r = 0; r < rows; r++) {
    let row = '';
    for (let c = 0; c < cols; c++) row += (r === 0 && c !== gc) || r === rows - 1 || c === 0 || c === cols - 1 ? '#' : '0';
    map.push(row);
  }
  return map;
}

/** Belegung eines Felds: Treibgut mit Abstand zueinander, dazu freie Plätze für Sonden und Asteroiden mit Beute */
function layout(R: () => number, cols: number, rows: number, start: { x: number; y: number }) {
  const W = cols * C,
    H = rows * C,
    gx = Math.floor(cols / 2) * C + C / 2,
    m = FIELD.edge * C;
  const props: Prop[] = [],
    solid: { x: number; y: number; r: number }[] = [],
    taken: { x: number; y: number }[] = [];
  const rr = (a: number, b: number) => a + R() * (b - a);
  /** frei für ein Stück mit Radius r: im Feld, weg von Start und Wurmloch, mit Lücke zu allem anderen */
  const fits = (x: number, y: number, r: number, gap = FIELD.gap): boolean =>
    x > m && y > m + 8 && x < W - m && y < H - m && Math.hypot(x - start.x, y - start.y) > 44 + r && !(Math.abs(x - gx) < 30 + r && y < 56 + r) && solid.every((s) => Math.hypot(s.x - x, s.y - y) >= s.r + r + gap);
  /** Boje: leuchtet, ohne Kollision; hält das Treibgut auf Abstand */
  const buoy = (x: number, y: number): void => {
    props.push({ m: 'buoy', x, y, light: true });
    solid.push({ x, y, r: 3 });
  };
  /** ein Stück Treibgut; Brocken kommen als Klumpen aus bis zu drei */
  const piece = (kind: Deco[0], x: number, y: number): boolean => {
    const [mm, r, light] = PIECE[kind];
    const n = kind === 'rock' ? 1 + Math.floor(R() * 3) : 1;
    if (!fits(x, y, n > 1 ? r + 5 : r)) return false;
    const a0 = R() * 6.28;
    for (let k = 0; k < n; k++) {
      const a = a0 + (k * 6.28) / n,
        o = n > 1 ? 5 : 0;
      props.push({ m: mm, x: x + Math.cos(a) * o, y: y + Math.sin(a) * o * 0.8, a: R() * 6.28, r, ...(light ? { light: true } : {}) });
    }
    solid.push({ x, y, r: n > 1 ? r + 5 : r });
    return true;
  };
  /** n Stücke: als Band von at nach to oder als Haufen um at */
  const scatter = (b: Bit, n: number, flip: boolean, dy: number): void => {
    const fx = (v: number) => (flip ? 1 - v : v) * W,
      fy = (v: number) => (v + dy) * H;
    for (let k = 0, t = 0; k < n && t < n * 14; t++) {
      let x: number, y: number;
      if (b.to) {
        const q = R();
        x = fx(b.at[0]) + (fx(b.to[0]) - fx(b.at[0])) * q + rr(-1, 1) * b.s * C * 0.4;
        y = fy(b.at[1]) + (fy(b.to[1]) - fy(b.at[1])) * q + rr(-1, 1) * b.s * C;
      } else {
        const a = R() * 6.28,
          d = Math.sqrt(R()) * b.s * C;
        x = fx(b.at[0]) + Math.cos(a) * d;
        y = fy(b.at[1]) + Math.sin(a) * d;
      }
      if (piece(b.m, x, y)) k++;
    }
  };
  /** freier Platz für eine Sonde oder einen Asteroiden nahe (x, y), sonst irgendwo im Feld */
  const spot = (x: number, y: number, spread: number, far = 0): [number, number] => {
    for (let t = 0; t < 40; t++) {
      const s = t < 24 ? spread : spread * 3,
        px = t < 32 ? x + rr(-s, s) : rr(m, W - m),
        py = t < 32 ? y + rr(-s, s) : rr(m + 8, H - m);
      if (!fits(px, py, 8, 3) || Math.hypot(px - start.x, py - start.y) < far || taken.some((o) => Math.hypot(o.x - px, o.y - py) < 15)) continue;
      taken.push({ x: px, y: py });
      return [px, py];
    }
    return [x, y];
  };
  return { W, H, gx, props, buoy, piece, scatter, spot, rr };
}

function build(idx: number, seed: number, TH: Theme): RoomDef {
  const R = rng(seed);
  // ab Sektor 3 bekommt etwa jeder zweite eine Lage
  const anomaly: Anomaly = idx >= ANOM.from && !isMini(idx) && R() < ANOM.p ? ANOMS[Math.floor(R() * ANOMS.length)]! : 'none';
  const ri = (a: number, b: number) => a + Math.floor(R() * (b - a + 1));
  const pick = <T,>(a: T[]): T => a[Math.floor(R() * a.length)]!;
  // der erste Sektor jeder Etappe ist freier Sektor
  const field: Field = idx % 5 === 0 ? 'frei' : pick(FIELD_BAG);
  const cols = ri(FIELD.w[0], FIELD.w[1]),
    rows = ri(FIELD.h[0], FIELD.h[1]);
  // Start unten mit Sektor im Rücken: mal in der Mitte, mal links, mal rechts
  const sx = (Math.floor(cols / 2) + pick([0, 0, -1, 1]) * Math.floor(cols * 0.26)) * C + C / 2;
  const start = { x: sx, y: (rows - 9) * C };
  const L = layout(R, cols, rows, start),
    { W, H, gx, spot, rr } = L;
  // Bojen: eine Gasse vom Start zum Wurmloch, zwei davor
  L.buoy(gx - 20, 12);
  L.buoy(gx + 20, 12);
  const lane = Math.hypot(gx - start.x, start.y - 40),
    nb = Math.floor(lane / 96);
  for (let k = 1; k <= nb; k++) {
    const q = k / (nb + 1),
      side = k % 2 ? 1 : -1,
      ux = (gx - start.x) / lane,
      uy = (40 - start.y) / lane;
    L.buoy(start.x + (gx - start.x) * q - uy * 18 * side, start.y + (40 - start.y) * q + ux * 18 * side);
  }
  // Treibgut: Bausteine des Felds, dann loses aus der Farbwelt
  const bits: Bit[] = FIELDS[field].bits,
    flip = R() < 0.5,
    dy = rr(-0.07, 0.07);
  for (const b of bits) L.scatter(b, ri(b.n[0], b.n[1]), flip, dy);
  const loose = TH.deco ?? [PIECE.rock];
  for (let k = ri(9, 14), t = 0; k > 0 && t < 200; t++) if (L.piece(pick(loose)[0], rr(0, W), rr(0, H))) k--;
  // Sonden in Verbänden: der erste nah am Start, die anderen übers Feld verteilt
  let n = Math.min(18, Math.round((3 + Math.floor(idx / 4) + ri(0, 2)) * FIELD.foes));
  if (anomaly === 'swarm') n = Math.min(26, Math.round(n * 1.7));
  const P: FoeKind[] = anomaly === 'swarm' ? ['drone', 'drone', 'spider', 'spider', 'sapper'] : pool(idx);
  const mini = isMini(idx) ? miniKind(idx) : undefined;
  // Wächter-Sektor: weniger andere Gegner
  if (mini) n -= Math.floor(n * 0.4);
  const guards: RoomDef['guards'] = [];
  const anchors: [number, number][] = [];
  for (let left = n; left > 0; ) {
    const size = Math.min(left, ri(3, anomaly === 'swarm' ? 7 : 5));
    let ax = 0,
      ay = 0;
    if (!anchors.length) {
      const a = Math.atan2(40 - start.y, gx - start.x) + rr(-0.5, 0.5),
        d = rr(100, 130);
      ax = start.x + Math.cos(a) * d;
      ay = start.y + Math.sin(a) * d;
    } else
      for (let t = 0; t < 30; t++) {
        ax = rr(48, W - 48);
        ay = rr(56, H - 48);
        if (Math.hypot(ax - start.x, ay - start.y) > 150 && anchors.every(([x, y]) => Math.hypot(x - ax, y - ay) > 100)) break;
      }
    anchors.push([ax, ay]);
    for (let k = 0; k < size; k++) {
      const [x, y] = spot(ax, ay, 26, 70);
      guards.push({ kind: pick(P), x, y });
    }
    left -= size;
  }
  // Wächter: zwischen dir und dem Wurmloch
  if (mini) {
    const [x, y] = spot(gx + rr(-60, 60), H * 0.34, 20, 200);
    guards.push({ kind: mini, x, y });
  }
  // Asteroiden mit Beute zum Aufschiessen: die meisten stecken im Treibgut (Erz im Gürtel), der Rest treibt frei im Feld
  const rocks = L.props.filter((p) => p.m === 'rock');
  const drift = (kind: FoeKind, far: number): void => {
    const host = rocks.length && R() < LOOT.host ? pick(rocks) : null;
    const [x, y] = host ? spot(host.x, host.y, 22, far) : spot(rr(40, W - 40), rr(48, H - 40), 30, far);
    guards.push({ kind, x, y });
  };
  for (let k = ri(LOOT.ore[0], LOOT.ore[1]) + (anomaly === 'loot' ? LOOT.field : 0); k > 0; k--) drift('crate', 70);
  // Gasbrocken: die Gastasche zündet beim Beschuss und trifft alles in der Nähe, auch dich
  if (idx >= 1) for (let k = ri(LOOT.gas[0], LOOT.gas[1]); k > 0; k--) drift('tnt', 60);
  const dk = 0.85 + R() * 0.3;
  return {
    id: `r${idx}`,
    name: `${pick(TH.places)} ${pick(TH.of)}`,
    task: mini
      ? MINI_TIP[mini]!
      : guards.some((g) => g.kind === 'tank')
        ? `${FOES.tank.name}: achte auf die roten Warnkreise.`
        : guards.some((g) => g.kind === 'sniper')
          ? `${FOES.sniper.name}: die rote Linie zeigt, wohin er zielt.`
          : pick([
              'Zerstöre alle Sonden. Dann reisst das Wurmloch auf.',
              'Asteroiden mit leuchtenden Adern lohnen sich: schiess sie auf. Graue Brocken sind nur Deckung.',
              'Gasbrocken glühen orange: ein Treffer zündet sie. Halte Abstand, oder locke Sonden heran.',
              'Parade: Schild kurz vor dem Treffer einschalten. Die Kugel fliegt zurück.',
              'Brocken geben Deckung: Schüsse prallen daran ab.',
              'Der Schub beim Ausweichen stösst Sonden weg.',
            ]),
    theme: TH.id,
    ...(mini ? { mini } : {}),
    w: 0,
    h: 0,
    gateX: gx,
    start,
    amb: [TH.amb[0] * dk, TH.amb[1] * dk, TH.amb[2] * dk],
    hmap: grid(cols, rows),
    props: L.props,
    guards,
    anomaly,
    plan: field,
    wave: anomaly === 'reinforce' ? pool(idx + 4) : undefined,
  };
}

/** Wächter der Etappen der Reihe nach: Schmelzwerk, Muttersonde, Belagerer, Leerengreifer, Kreuzer, Kristallherz, dann von vorn (stärker) */
export const BOSSES: FoeKind[] = ['titan', 'queen', 'siege', 'abyss', 'cruiser', 'quartz'];
/** Hinweis beim Einflug in den Sektor des Wächters */
export const BOSS_TIP: Partial<Record<FoeKind, string>> = {
  titan: 'Das Schmelzwerk hält die Mitte des Felds. Weich dem Schmelzstrahl aus und meide die Einschläge.',
  queen: 'Die Muttersonde spuckt Säure und setzt Zangensonden frei. Bleib in Bewegung.',
  siege: 'Der Belagerer feuert Raketensalven und setzt Suchminen aus. Achte auf die roten Kreise.',
  abyss: 'Der Leerengreifer wartet im Dunkel. Weich Blitz und Greifarmen aus. Nach dem Armschlag liegt sein Kern offen.',
  cruiser: 'Der Kreuzer wirft Bombenteppiche und fächert Laser. Wenn er beidreht, sind seine Triebwerke offen: doppelter Schaden.',
  quartz: 'Das Kristallherz wird von Schildkristallen geschirmt. Zerstör die Kristalle, dann bricht der Schild.',
  core: 'Der Leitkern steuert alle Wächter. Vier Phasen, bei jedem Wechsel ein Störimpuls: Schild an oder ausweichen.',
};
/** Wächter (Zwischenboss) im dritten Sektor jeder zweiten Etappe, der Reihe nach */
export const MINIS: FoeKind[] = ['ram', 'howitzer', 'nexus'];
export const MINI_TIP: Partial<Record<FoeKind, string>> = {
  ram: 'Wächter Rammbock: weich seinem Ansturm seitlich aus. Lädt er den Schockring, halte Abstand.',
  howitzer: 'Wächter Artillerieplattform: Raketen schlagen in Kreisen ein. Bei einem Ring bleib in der Mitte oder flieg raus.',
  nexus: 'Wächter Relaisknoten: er schirmt seine Helfer ab und ruft Drohnen. Erst ihn, dann den Rest.',
};
/** Dritter Sektor jeder zweiten Etappe (Sektor 3, 13, 23 ...): ein Wächter als Zwischenboss */
export const isMini = (idx: number): boolean => idx % 10 === 2;
/** Duelle gegen Rivalen sind im Raumflug aus */
export const isDuel = (_idx: number): boolean => false;
export const miniKind = (idx: number): FoeKind => MINIS[Math.floor(idx / 10) % MINIS.length]!;
export const DUEL_TIP = 'Duell: Ein Rivale fordert dich heraus. Er hat Schild, Ausweichen und Verwandlung wie du.';

/** Treibgut im Feld eines Wächters (sonst Brocken) */
const ARENA_M: Partial<Record<FoeKind, Deco[0]>> = { quartz: 'crystal', abyss: 'wreck', core: 'wreck' };

/** Feld eines Wächters oder Duells: offen, der Gegner in der Mitte, rundherum ein loser Ring aus Treibgut als Deckung */
function arena(seed: number, TH: Theme, foe: FoeKind, head: Pick<RoomDef, 'id' | 'name' | 'task'> & Partial<RoomDef>): RoomDef {
  const R = rng(seed);
  const [cols, rows] = FIELD.arena;
  const cx = Math.floor(cols / 2) * C + C / 2,
    cy = Math.round(rows * C * 0.42);
  const start = { x: cx, y: cy + 150 };
  const L = layout(R, cols, rows, start);
  L.buoy(cx - 20, 12);
  L.buoy(cx + 20, 12);
  // vier Bojen stecken das Feld des Kampfs ab
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) L.buoy(cx + sx * 150, cy + sy * 150);
  // Ring aus Treibgut; die Flugbahn vom Start zum Gegner und weiter zum Wurmloch bleibt frei
  const n = 7,
    a0 = R() * 6.28;
  for (let k = 0; k < n; k++) {
    const a = a0 + (k / n) * 6.28 + L.rr(-0.2, 0.2),
      d = L.rr(104, 132);
    if (Math.abs(Math.cos(a)) < 0.3) continue;
    L.piece(ARENA_M[foe] ?? 'rock', cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.9);
  }
  return {
    theme: TH.id,
    w: 0,
    h: 0,
    gateX: L.gx,
    start,
    amb: TH.amb,
    hmap: grid(cols, rows),
    props: L.props,
    guards: [
      { kind: foe, x: cx, y: cy },
      { kind: 'crate', x: cx - 90, y: start.y + 30 },
      { kind: 'crate', x: cx + 90, y: start.y + 30 },
    ],
    anomaly: 'none',
    ...head,
  };
}

/** Duell-Feld (zurzeit aus, siehe isDuel) */
function duelRoom(idx: number, seed: number, TH: Theme): RoomDef {
  return arena(seed, TH, 'rival', { id: `duel${idx}`, name: `Duell ${Math.floor(idx / 10) + 1}`, task: DUEL_TIP, mini: 'rival', duel: true });
}

/** Wächter eines Sektors; jeder 50. Sektor ist der Leitkern (End-Boss), danach geht es endlos weiter */
export const bossKind = (idx: number): FoeKind => ((idx + 1) % CORE.every === 0 ? 'core' : BOSSES[(Math.round((idx + 1) / 5) - 1) % BOSSES.length]!);

/** Sektor des Wächters am Ende der Etappe, in der Farbwelt des Ziels */
function bossRoom(idx: number, seed: number, TH: Theme): RoomDef {
  const kind = bossKind(idx);
  return arena(seed, TH, kind, { id: `boss${idx}`, name: kind === 'core' ? FOES.core.name : `${FOES[kind].name} ${Math.round((idx + 1) / 5)}`, task: BOSS_TIP[kind]!, boss: true });
}

const cache = new Map<string, RoomDef>();

/** Etappe zu einem Reiseziel (cosmos.ts): Farbwelt für alle fünf Sektoren, echte Orte als Namen */
export interface Leg {
  world: string;
  sites?: string[];
}

/** Sektor mit Index i (ab 0) für einen Lauf mit Startwert seed; jeder 5. gehört dem Wächter */
export function roomAt(i: number, seed: number, leg?: Leg): RoomDef {
  const key = `${seed}:${i}:${leg?.world ?? ''}`;
  const hit = cache.get(key);
  if (hit) return hit;
  // Die Farbwelt gilt für die ganze Etappe: die des Ziels, ohne Ziel eine je Etappe in einer Reihenfolge je Lauf
  const TH = leg ? theme(leg.world) : worldOrder(seed)[Math.floor(i / 5) % SPACE.length]!;
  const s = seed + i * 977;
  let r = (i + 1) % 5 === 0 ? bossRoom(i, s, TH) : isDuel(i) ? duelRoom(i, s, TH) : build(i, s, TH);
  // Die Sektoren vor dem Wächter heissen nach echten Orten am Ziel
  if (leg?.sites?.length && !r.boss) r = { ...r, name: leg.sites[(i % 5) % leg.sites.length]! };
  if (cache.size > 200) cache.clear();
  cache.set(key, r);
  return r;
}
