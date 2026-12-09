// Raum-Generator: baut aus einem Startwert Räume mit Ebenen, Treppen, Abgründen, Deko, Gegnern und Kisten.
// Jeder Raum wird geprüft: Start, Schleuse und alle Gegner müssen zu Fuss erreichbar sein.
// Räume entstehen bei Bedarf, es gibt kein Ende. Jeder 5. Raum ist ein Boss-Raum.
import { CORE, FOES, type FoeKind } from './foes';
import type { Prop, RoomDef } from './rooms';
import { C, Terrain } from './terrain';
import { THEMES, theme } from './themes';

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

/** Lage des Raums: verändert Gegner, Licht und Beute */
export type Anomaly = 'none' | 'dark' | 'elite' | 'swarm' | 'loot' | 'overload' | 'reinforce';
export const ANOMALY: Record<Anomaly, { name: string; info: string }> = {
  none: { name: '', info: '' },
  dark: { name: 'Stromausfall', info: 'kaum Licht, +30 % Credits' },
  elite: { name: 'Elite-Trupp', info: 'viele Elite-Gegner, mehr Fragmente' },
  swarm: { name: 'Schwarm', info: 'viele schwache Gegner' },
  loot: { name: 'Lager', info: 'viele Kisten' },
  overload: { name: 'Überladung', info: 'Gegner schneller, +40 % Credits' },
  reinforce: { name: 'Nachschub', info: 'eine zweite Welle kommt durch die Schleuse' },
};
const ANOMS: Anomaly[] = ['dark', 'elite', 'swarm', 'loot', 'overload', 'reinforce'];
/** Raum-Lagen ab diesem Raum-Index, mit dieser Chance */
export const ANOM = { from: 2, p: 0.5 };

const ALL_WORLDS = THEMES.filter((t) => t.id !== 'kern');
/** Welten ohne Freischaltung; der Lauf ruft setWorlds mit den Erfolgen auf */
const BASE = new Set(['fabrik', 'reaktor', 'schrott', 'labor', 'server', 'neon', 'orbit', 'brut']);
let NORMAL = ALL_WORLDS.filter((t) => BASE.has(t.id));
/** Welten für die nächsten Läufe: Grundwelten und alle, die ok() freigibt */
export function setWorlds(ok: (id: string) => boolean): void {
  const next = ALL_WORLDS.filter((t) => BASE.has(t.id) || ok(t.id));
  if (next.length === NORMAL.length) return;
  NORMAL = next;
  orders.clear();
  cache.clear();
}

/** Grundrisse: Form und Grösse der Halle in Zellen (Breite von–bis, Tiefe von–bis), dazu wie oft er vorkommt */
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
export type Plan = keyof typeof PLANS;
const PLAN_BAG = (Object.keys(PLANS) as Plan[]).flatMap((k) => Array<Plan>(PLANS[k].p).fill(k));

/** Reihenfolge der Welten für einen Lauf: jeder Lauf mischt sie neu, der Tageslauf für alle gleich */
const orders = new Map<number, typeof NORMAL>();
function worldOrder(seed: number): typeof NORMAL {
  let o = orders.get(seed);
  if (o) return o;
  const R = rng(seed ^ 0x5eed);
  o = [...NORMAL];
  for (let i = o.length - 1; i > 0; i--) {
    const j = Math.floor(R() * (i + 1));
    [o[i], o[j]] = [o[j]!, o[i]!];
  }
  if (orders.size > 50) orders.clear();
  orders.set(seed, o);
  return o;
}

function build(idx: number, seed: number, TH: (typeof NORMAL)[number]): RoomDef | null {
  const R = rng(seed);
  // ab Raum 3 bekommt etwa jeder zweite Raum eine Lage
  const anomaly: Anomaly = idx >= ANOM.from && !isMini(idx) && R() < ANOM.p ? ANOMS[Math.floor(R() * ANOMS.length)]! : 'none';
  const ri = (a: number, b: number) => a + Math.floor(R() * (b - a + 1));
  const pick = <T,>(a: T[]): T => a[Math.floor(R() * a.length)]!;
  // Grundriss: Raum 1 ist immer eine offene Halle
  const plan: Plan = idx === 0 ? 'halle' : pick(PLAN_BAG);
  const PL = PLANS[plan];
  const cols = ri(PL.w[0], PL.w[1]),
    rows = ri(PL.h[0], PL.h[1]);
  const areaK = Math.min(1.6, Math.max(1, (cols * rows) / 620));
  const base = pick([1, 1, 5, 3]);
  const g: number[][] = [];
  for (let r = 0; r < rows; r++) g.push(new Array<number>(cols).fill(r === 0 || r === rows - 1 ? -1 : base));
  for (let r = 0; r < rows; r++) g[r]![0] = g[r]![cols - 1] = -1;
  const inner = (c: number, r: number) => c > 0 && c < cols - 1 && r > 0 && r < rows - 1;
  // Schleuse irgendwo in der oberen Wand, Start unten: mal Mitte, mal links, mal rechts
  const gc = ri(4, cols - 5);
  const sc = plan === 'lang' ? Math.floor(cols / 2) : pick([Math.floor(cols / 2), Math.floor(cols / 2), 5, cols - 6]);
  // Plateaus und Senken mit je einer Treppe
  const nRect = ri(2, 6);
  for (let k = 0; k < nRect; k++) {
    const w = ri(4, 12),
      h = ri(3, 8);
    const x = ri(1, cols - 1 - w),
      y = ri(1, rows - 4 - h);
    const up = base <= 1 ? true : base >= 5 ? false : R() < 0.5;
    const L = Math.max(0, Math.min(9, base + (up ? 4 : -4)));
    if (L === base) continue;
    for (let r = y; r < y + h; r++) for (let c = x; c < x + w; c++) g[r]![c] = L;
    // Treppe: 3 Zellen von der Kante weg, 2-3 breit
    const side = ri(0, 3),
      sw = ri(2, 3);
    const dir = L > base ? -1 : 1;
    for (let s = 1; s <= 3; s++) {
      const lv = L + dir * s;
      for (let q = 0; q < sw; q++) {
        let c = 0,
          r = 0;
        if (side === 0) [c, r] = [x + Math.floor(w / 2) - 1 + q, y + h - 1 + s];
        else if (side === 1) [c, r] = [x + Math.floor(w / 2) - 1 + q, y - s];
        else if (side === 2) [c, r] = [x - s, y + Math.floor(h / 2) - 1 + q];
        else [c, r] = [x + w - 1 + s, y + Math.floor(h / 2) - 1 + q];
        if (inner(c, r)) g[r]![c] = lv;
      }
    }
  }
  // Abgründe (Schlucht und Schacht haben schon ihren eigenen)
  const nPit = plan === 'schlucht' || plan === 'schacht' ? ri(0, 2) : ri(1, 5);
  for (let k = 0; k < nPit; k++) {
    const w = ri(2, 4),
      h = ri(2, 3);
    const x = ri(2, cols - 2 - w),
      y = ri(3, rows - 5 - h);
    for (let r = y; r < y + h; r++) for (let c = x; c < x + w; c++) g[r]![c] = -2;
  }
  // Form des Grundrisses; Start- und Schleusenbereich bleiben frei
  const keep = (c: number, r: number) => r >= rows - 5 || (r <= 3 && Math.abs(c - gc) <= 2);
  const put = (c: number, r: number, v: number) => {
    if (inner(c, r) && !keep(c, r)) g[r]![c] = v;
  };
  const box = (x: number, y: number, w: number, h: number, v: number) => {
    for (let r = y; r < y + h; r++) for (let c = x; c < x + w; c++) put(c, r, v);
  };
  if (plan === 'saeulen') {
    // Säulenraster: Deckung zum Umrunden
    const st = ri(7, 9),
      ox = ri(3, 5);
    for (let r = 4; r < rows - 6; r += st) for (let c = ox; c < cols - 3; c += st) box(c, r, 2, 2, -1);
  } else if (plan === 'zwei') {
    // zwei Hallen, getrennt durch eine Mauer mit 2 bis 3 Durchgängen
    const wr = ri(Math.floor(rows * 0.4), Math.floor(rows * 0.55));
    box(1, wr, cols - 2, 1, -1);
    for (let k = ri(2, 3); k > 0; k--) {
      const x = ri(2, cols - 6);
      box(x, wr - 1, 4, 3, base);
    }
  } else if (plan === 'schlucht') {
    // ein Graben quer durch die Halle, 1 bis 2 Brücken
    const cr = ri(Math.floor(rows * 0.35), Math.floor(rows * 0.55)),
      ch = ri(2, 3);
    box(1, cr, cols - 2, ch, -2);
    for (let k = ri(1, 2); k > 0; k--) {
      const x = ri(3, cols - 7);
      box(x, cr - 1, 3, ch + 2, base);
    }
  } else if (plan === 'schacht') {
    // ein grosser Schacht in der Mitte, der Kampf läuft rundherum
    const w = Math.floor(cols * ri(26, 34) / 100),
      h = Math.floor(rows * ri(22, 30) / 100);
    const x = Math.floor((cols - w) / 2),
      y = Math.floor((rows - h) / 2) - 1;
    box(x - 1, y - 1, w + 2, h + 2, base);
    box(x, y, w, h, -2);
  } else if (plan === 'winkel') {
    // eine obere Ecke ist zu (auf der Seite ohne Schleuse): ein Winkel ums Eck
    const w = Math.floor(cols * ri(36, 46) / 100),
      h = Math.floor(rows * ri(34, 44) / 100);
    box(gc < cols / 2 ? cols - 1 - w : 1, 1, w, h, -1);
  }
  // Start unten, sicherer Boden
  for (let r = rows - 3; r < rows - 1; r++) for (let c = sc - 2; c <= sc + 2; c++) g[r]![c] = g[rows - 2]![sc]! >= 0 ? g[rows - 2]![sc]! : base;
  if (g[1]![gc]! < 0) g[1]![gc] = base;
  if (g[2]![gc]! < 0) g[2]![gc] = g[1]![gc]!;
  g[0]![gc] = g[1]![gc]!;
  const map = g.map((row) => row.map((v) => (v === -1 ? '#' : v === -2 ? '~' : String(v))).join(''));
  const T = new Terrain(map);
  const start = { x: sc * C + C / 2, y: (rows - 2) * C + 4 };
  T.field(start.x, start.y);
  const reach = (c: number, r: number) => T.dist[r * cols + c]! < Infinity;
  if (!reach(gc, 1)) return null;
  // Flache, erreichbare Zellen für Deko und Wächter
  const free: [number, number][] = [];
  for (let r = 2; r < rows - 3; r++)
    for (let c = 2; c < cols - 2; c++) {
      if (!reach(c, r)) continue;
      const v = g[r]![c]!;
      if ([g[r - 1]![c], g[r + 1]![c], g[r]![c - 1], g[r]![c + 1]].every((o) => o === v)) free.push([c, r]);
    }
  if (free.length < 20) return null;
  const used = new Set<number>();
  const take = (): [number, number] => {
    for (let k = 0; k < 40; k++) {
      const [c, r] = pick(free);
      if (!used.has(r * cols + c)) {
        used.add(r * cols + c);
        return [c * C + C / 2, r * C + C / 2];
      }
    }
    const [c, r] = pick(free);
    return [c * C + C / 2, r * C + C / 2];
  };
  const W = cols * C;
  const props: Prop[] = [];
  for (let x = 24; x < W - 16; x += ri(30, 46)) if (Math.abs(x - (gc * C + 4)) > 18) props.push({ m: 'lamp', x, y: 3, light: true });
  const nDeco = Math.round(ri(10, 16) * areaK);
  for (let k = 0; k < nDeco; k++) {
    const [m, r, light] = pick(TH.deco);
    const [x, y] = take();
    props.push({ m, x, y, a: R() * 6, ...(r ? { r } : {}), ...(light ? { light: true } : {}) });
  }
  // Gegner: Schützen und Türme bevorzugt hoch
  let n = Math.min(18, Math.round((3 + Math.floor(idx / 4) + ri(0, 2)) * areaK));
  if (anomaly === 'swarm') n = Math.min(26, Math.round(n * 1.7));
  const P: FoeKind[] = anomaly === 'swarm' ? ['drone', 'drone', 'spider', 'spider', 'sapper'] : pool(idx);
  const guards: RoomDef['guards'] = [];
  for (let k = 0; k < n; k++) {
    const kind = pick(P);
    let best = take();
    if (kind === 'soldier' || kind === 'turret' || kind === 'tank' || kind === 'sniper')
      for (let t = 0; t < 4; t++) {
        const o = take();
        if (T.z(o[0], o[1]) > T.z(best[0], best[1])) best = o;
      }
    if (Math.hypot(best[0] - start.x, best[1] - start.y) < 45) best = take();
    guards.push({ kind, x: best[0], y: best[1] });
  }
  // Wächter: Zwischenboss weit weg vom Start, dafür weniger andere Gegner
  const mini = isMini(idx) ? miniKind(idx) : undefined;
  if (mini) {
    guards.splice(0, Math.floor(guards.length * 0.4));
    let best = take();
    for (let t = 0; t < 10; t++) {
      const o = take();
      if (Math.hypot(o[0] - start.x, o[1] - start.y) > Math.hypot(best[0] - start.x, best[1] - start.y)) best = o;
    }
    guards.push({ kind: mini, x: best[0], y: best[1] });
  }
  // Kisten zum Aufschiessen
  for (let k = ri(3, 5) + (anomaly === 'loot' ? 6 : 0); k > 0; k--) {
    const [x, y] = take();
    guards.push({ kind: 'crate', x, y });
  }
  // Sprengfässer: explodieren beim Beschuss und treffen alles in der Nähe, auch dich
  if (idx >= 1)
    for (let k = Math.round(ri(2, 4) * areaK); k > 0; k--) {
      const [x, y] = take();
      if (Math.hypot(x - start.x, y - start.y) > 40) guards.push({ kind: 'tnt', x, y });
    }
  const dk = 0.85 + R() * 0.3;
  return {
    id: `r${idx}`,
    name: `${pick(TH.places)} ${pick(TH.of)}`,
    task: mini
      ? MINI_TIP[mini]!
      : guards.some((g) => g.kind === 'tank')
      ? 'Raketenpanzer: achte auf die roten Warnkreise.'
      : guards.some((g) => g.kind === 'sniper')
        ? 'Scharfschütze: die rote Linie zeigt, wohin er zielt.'
        : nPit && R() < 0.5
          ? 'Ausweichen in einen Gegner stösst ihn weg. Am Schacht fällt er hinein: weg und Bonus-Credits.'
          : pick(['Zerstöre alle Einheiten. Dann öffnet sich die Schleuse.', 'Schiess die Kisten auf: Credits, Fragmente, Skillpunkte.', 'Parade: Schild kurz vor dem Treffer einschalten. Die Kugel fliegt zurück.']),
    theme: TH.id,
    ...(mini ? { mini } : {}),
    w: 0,
    h: 0,
    gateX: gc * C + C / 2,
    start,
    amb: [TH.amb[0] * dk, TH.amb[1] * dk, TH.amb[2] * dk],
    hmap: map,
    props,
    guards,
    anomaly,
    plan,
    wave: anomaly === 'reinforce' ? pool(idx + 4) : undefined,
  };
}

/** Boss-Reihenfolge: Koloss, Spinnenkönigin, Belagerer, Abgrund-Titan, Kreuzer, Kristallherz, dann von vorn (stärker) */
export const BOSSES: FoeKind[] = ['titan', 'queen', 'siege', 'abyss', 'cruiser', 'quartz'];
/** Hinweis beim Betreten der Boss-Arena */
export const BOSS_TIP: Partial<Record<FoeKind, string>> = {
  titan: 'Der Koloss steigt aus dem Kern. Weich dem Laser aus, meide den Schlag.',
  queen: 'Die Königin spuckt Säure und ruft ihre Brut. Bleib in Bewegung.',
  siege: 'Der Belagerer feuert Raketensalven. Achte auf die roten Kreise.',
  abyss: 'Der Abgrund-Titan steigt aus dem Nebel. Weich Blitz und Klauen aus. Nach dem Klauenschlag liegt sein Kern offen.',
  cruiser: 'Der Kreuzer wirft Bombenteppiche und fächert Laser. Wenn er landet, sind seine Triebwerke offen: doppelter Schaden.',
  quartz: 'Das Kristallherz wird von Kristallsäulen geschirmt. Zerstör die Säulen, dann bricht der Schild.',
  core: 'Der Leitkern steuert alle Bosse. Vier Phasen, bei jedem Wechsel ein Störimpuls: Schild an oder ausweichen.',
};
/** Wächter (Zwischenboss) in Raum 3 jedes Abschnitts, der Reihe nach */
export const MINIS: FoeKind[] = ['ram', 'howitzer', 'nexus'];
export const MINI_TIP: Partial<Record<FoeKind, string>> = {
  ram: 'Wächter Rammbock: weich seinem Ansturm seitlich aus, halte Abstand, wenn er stampft.',
  howitzer: 'Wächter Haubitze: Raketen fallen in Kreisen. Bei einem Ring bleib in der Mitte oder spring raus.',
  nexus: 'Wächter Schaltknoten: er schirmt seine Helfer ab und ruft Drohnen. Erst ihn, dann den Rest.',
};
/** Raum 3 jedes Abschnitts: im Wechsel Wächter (Raum 3, 13, 23 ...) und Duell gegen einen Rivalen (Raum 8, 18, 28 ...) */
export const isMini = (idx: number): boolean => idx % 10 === 2;
export const isDuel = (idx: number): boolean => idx % 10 === 7;
export const miniKind = (idx: number): FoeKind => MINIS[Math.floor(idx / 10) % MINIS.length]!;
export const DUEL_TIP = 'Duell: Ein Rivale fordert dich heraus. Er hat Schild, Ausweichen und Verwandlung wie du.';

/** Duell-Arena in der Welt des Abschnitts: offene Fläche, vier Säulen als Deckung, Schächte an den Seiten */
function duelRoom(idx: number, TH: (typeof THEMES)[number]): RoomDef {
  const cols = 26,
    rows = 22;
  const map: string[] = [];
  for (let r = 0; r < rows; r++) {
    let row = '';
    for (let c = 0; c < cols; c++) {
      if (r === 0) row += c === 12 ? '5' : '#';
      else if (r === rows - 1 || c === 0 || c === cols - 1) row += '#';
      else {
        const pit = (c <= 2 || c >= cols - 3) && r >= 8 && r <= 13;
        const pod = (c >= 11 && c <= 14 && r >= 9 && r <= 11);
        row += pit ? '~' : pod ? '6' : '5';
      }
    }
    map.push(row);
  }
  const deco = TH.deco[0]!;
  const props: RoomDef['props'] = [
    { m: 'column', x: 56, y: 56, r: 5 },
    { m: 'column', x: 152, y: 56, r: 5 },
    { m: 'column', x: 56, y: 128, r: 5 },
    { m: 'column', x: 152, y: 128, r: 5 },
    { m: deco[0], x: 30, y: 30, r: deco[1], light: deco[2] },
    { m: deco[0], x: 178, y: 30, r: deco[1], light: deco[2] },
    { m: 'lamp', x: 40, y: 3, light: true },
    { m: 'lamp', x: 168, y: 3, light: true },
  ];
  return {
    id: `duel${idx}`,
    name: `Duell ${Math.floor(idx / 10) + 1}`,
    task: DUEL_TIP,
    theme: TH.id,
    mini: 'rival',
    duel: true,
    w: 0,
    h: 0,
    gateX: 12 * C + C / 2,
    start: { x: 104, y: 150 },
    amb: [TH.amb[0] * 0.9, TH.amb[1] * 0.9, TH.amb[2] * 0.9],
    hmap: map,
    props,
    guards: [
      { kind: 'rival', x: 104, y: 46 },
      { kind: 'crate', x: 14, y: 160 },
      { kind: 'crate', x: 194, y: 160 },
    ],
    anomaly: 'none',
  };
}

/** Boss eines Raums; jeder 50. Raum ist der Leitkern (End-Boss), danach geht es endlos weiter */
export const bossKind = (idx: number): FoeKind => ((idx + 1) % CORE.every === 0 ? 'core' : BOSSES[(Math.round((idx + 1) / 5) - 1) % BOSSES.length]!);

/** Boss-Arena. Koloss und Abgrund-Titan: Abgrund oben, sie steigen daraus empor. Andere: offene Halle mit Podesten und Schächten am Rand. */
function bossRoom(idx: number): RoomDef {
  const kind = bossKind(idx);
  const cols = 26,
    rows = 22;
  const map: string[] = [];
  for (let r = 0; r < rows; r++) {
    let row = '';
    for (let c = 0; c < cols; c++) {
      if (r === 0) row += c === 12 ? '5' : '#';
      else if (r === rows - 1 || c === 0 || c === cols - 1) row += '#';
      else if (kind === 'titan' || kind === 'core') row += r === 1 || c <= 2 || c >= cols - 3 || r >= 13 ? '5' : '~';
      else if (kind === 'abyss') row += r === 1 || c <= 2 || c >= cols - 3 || r >= 12 ? '5' : '~';
      else {
        const pod = (c >= 4 && c <= 6 && ((r >= 5 && r <= 7) || (r >= 14 && r <= 16))) || (c >= 19 && c <= 21 && ((r >= 5 && r <= 7) || (r >= 14 && r <= 16)));
        const pit = (c === 1 || c === cols - 2) && r >= 8 && r <= 13;
        row += pit ? '~' : pod ? '6' : '5';
      }
    }
    map.push(row);
  }
  const n = Math.round((idx + 1) / 5);
  const props: RoomDef['props'] =
    kind === 'abyss'
      ? [
          { m: 'column', x: 20, y: 150, r: 5 },
          { m: 'column', x: 188, y: 150, r: 5 },
          { m: 'scrap', x: 56, y: 160, a: 2, r: 5 },
          { m: 'scrap', x: 150, y: 120, a: 4, r: 5 },
          { m: 'generator', x: 104, y: 166, r: 6, light: true },
        ]
      : kind === 'quartz'
      ? [
          { m: 'crystal', x: 30, y: 40, r: 5, light: true },
          { m: 'crystal', x: 178, y: 40, r: 5, light: true },
          { m: 'crystal', x: 22, y: 140, r: 5, light: true },
          { m: 'crystal', x: 186, y: 140, r: 5, light: true },
          { m: 'scrap', x: 70, y: 150, a: 1, r: 5 },
        ]
      : kind === 'titan'
      ? [
          { m: 'generator', x: 28, y: 116, r: 6, light: true },
          { m: 'generator', x: 180, y: 116, r: 6, light: true },
          { m: 'column', x: 60, y: 162, r: 5 },
          { m: 'column', x: 148, y: 162, r: 5 },
          { m: 'scrap', x: 90, y: 128, a: 1 },
        ]
      : [
          { m: 'column', x: 44, y: 48, r: 5 },
          { m: 'column', x: 164, y: 48, r: 5 },
          { m: 'column', x: 44, y: 124, r: 5 },
          { m: 'column', x: 164, y: 124, r: 5 },
          { m: 'generator', x: 104, y: 98, r: 6, light: true },
          { m: 'scrap', x: 70, y: 150, a: 1, r: 5 },
          { m: 'barrel', x: 140, y: 30, r: 4 },
        ];
  props.push({ m: 'lamp', x: 40, y: 3, light: true }, { m: 'lamp', x: 168, y: 3, light: true });
  return {
    id: `boss${idx}`,
    name: kind === 'core' ? FOES.core.name : `${FOES[kind].name} ${n}`,
    task: BOSS_TIP[kind]!,
    theme: 'kern',
    boss: true,
    w: 0,
    h: 0,
    gateX: 12 * C + C / 2,
    start: { x: 104, y: 150 },
    amb: [0.3, 0.14, 0.14],
    hmap: map,
    props,
    guards: [
      { kind, x: 104, y: kind === 'titan' || kind === 'core' ? 50 : kind === 'abyss' ? 44 : kind === 'quartz' ? 52 : kind === 'cruiser' ? 86 : 56 },
      { kind: 'crate', x: 14, y: 160 },
      { kind: 'crate', x: 194, y: 160 },
    ],
    anomaly: 'none',
  };
}

const cache = new Map<string, RoomDef>();

/** Etappe zu einem Reiseziel (cosmos.ts): Farbwelt für alle fünf Räume, echte Orte als Raumnamen */
export interface Leg {
  world: string;
  sites?: string[];
}

/** Raum mit Index i (ab 0) für einen Lauf mit Startwert seed; jeder 5. ist ein Boss-Raum */
export function roomAt(i: number, seed: number, leg?: Leg): RoomDef {
  const key = `${seed}:${i}:${leg?.world ?? ''}`;
  const hit = cache.get(key);
  if (hit) return hit;
  let r: RoomDef | null = null;
  if ((i + 1) % 5 === 0) r = bossRoom(i);
  // Welten wechseln je Abschnitt (5 Räume bis zum Boss), in einer Reihenfolge je Lauf
  const TH = leg ? theme(leg.world) : worldOrder(seed)[Math.floor(i / 5) % NORMAL.length]!;
  if (!r && isDuel(i)) r = duelRoom(i, TH);
  for (let t = 0; t < 60 && !r; t++) r = build(i, seed + i * 977 + t * 31, TH);
  if (!r) r = bossRoom(i);
  if (leg) {
    // Der Wächter steht in der Farbwelt des Ziels, die Räume davor heissen nach echten Orten dort
    if (r.boss) r = { ...r, theme: TH.id, amb: TH.amb };
    else if (leg.sites?.length) r = { ...r, name: leg.sites[(i % 5) % leg.sites.length]! };
  }
  if (cache.size > 200) cache.clear();
  cache.set(key, r);
  return r;
}
