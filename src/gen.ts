// Raum-Generator: baut thematische Welten (Cyberpunk, Neo-Tokyo, Matrix, New York, Orbital, Xeno)
// mit Ebenen, Treppen, Abgründen, Deko, Gegnern, Kisten & Tech-Tresoren.
// Jeder Raum wird geprüft: Start und Ausgang müssen zu Fuss erreichbar sein.
import type { ThemeId } from './arsenal';
import type { FoeKind } from './foes';
import type { Prop, RoomDef } from './rooms';
import { C, Terrain } from './terrain';
import { THEMES, theme, type Theme } from './themes';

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
  if (i > 5) p.push('guard', 'sdrone', 'sniper');
  if (i > 9) p.push('tank', 'heavy', 'medic');
  if (i > 18) p.push('tank', 'heavy', 'guard', 'sdrone', 'sniper');
  return p;
}

/** Lage des Raums: verändert Gegner, Licht und Beute */
export type Anomaly = 'none' | 'dark' | 'elite' | 'swarm' | 'loot' | 'overload' | 'reinforce';
export const ANOMALY: Record<Anomaly, { name: string; info: string }> = {
  none: { name: '', info: '' },
  dark: { name: 'Stromausfall', info: 'kaum Licht, +30 % Credits' },
  elite: { name: 'Elite-Trupp', info: 'viele Elite-Gegner, mehr Fragmente' },
  swarm: { name: 'Schwarm', info: 'viele schwache Gegner' },
  loot: { name: 'Schatzkammer', info: 'extra viele Kisten & Tech-Tresore' },
  overload: { name: 'Überladung', info: 'Gegner schneller, +40 % Credits' },
  reinforce: { name: 'Nachschub', info: 'eine zweite Welle kommt durch die Schleuse' },
};
const ANOMS: Anomaly[] = ['dark', 'elite', 'swarm', 'loot', 'overload', 'reinforce'];

function build(idx: number, seed: number, TH: Theme, guaranteed = false): RoomDef | null {
  const R = rng(seed);
  const anomaly: Anomaly = idx >= 2 && R() < 0.55 ? ANOMS[Math.floor(R() * ANOMS.length)]! : 'none';
  const ri = (a: number, b: number) => a + Math.floor(R() * (b - a + 1));
  const pick = <T,>(a: T[]): T => a[Math.floor(R() * a.length)]!;
  const cols = ri(24, 30),
    rows = ri(18, 24);
  const sc = Math.floor(cols / 2);
  const gc = sc;
  const base = pick([1, 1, 2, 5]);
  const g: number[][] = [];
  for (let r = 0; r < rows; r++) g.push(new Array<number>(cols).fill(r === 0 || r === rows - 1 ? -1 : base));
  for (let r = 0; r < rows; r++) g[r]![0] = g[r]![cols - 1] = -1;
  const inner = (c: number, r: number) => c > 0 && c < cols - 1 && r > 0 && r < rows - 1;

  const addPlat = (x: number, y: number, w: number, h: number, L: number, side: number, sw = 2) => {
    for (let r = y; r < y + h; r++)
      for (let c = x; c < x + w; c++)
        if (inner(c, r)) g[r]![c] = L;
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
  };

  const props: Prop[] = [];

  if (!guaranteed) {
    // Thematische Level-Architektur je Themenwelt
    if (TH.id === 'newyork') {
      // Breite zentrale Avenue + erhöhte Gehsteig-Blöcke links & rechts + Subway-Schacht
      const hi = Math.min(9, base + 4);
      addPlat(1, 3, 5, rows - 7, hi, 3, 3);
      addPlat(cols - 6, 3, 5, rows - 7, hi, 2, 3);
      if (R() < 0.7) addPlat(sc - 3, Math.floor(rows * 0.35), 7, 4, hi, R() < 0.5 ? 0 : 1, 3);
      // Gelbe Taxis entlang der Strasse
      props.push({ m: 'taxi', x: (sc - 3) * C, y: Math.floor(rows * 0.55) * C, a: Math.PI / 2, r: 6 });
      if (R() < 0.7) props.push({ m: 'taxi', x: (sc + 3) * C, y: Math.floor(rows * 0.3) * C, a: -Math.PI / 2, r: 6 });
    } else if (TH.id === 'tokyo') {
      // Schrein-Terrasse in der oberen Mitte oder Doppel-Brücke + Torii-Portal
      const hi = Math.min(9, base + 4);
      addPlat(sc - 5, 2, 11, 5, hi, 0, 3);
      if (R() < 0.8) addPlat(2, Math.floor(rows / 2) - 2, 5, 5, hi, 3, 2);
      if (R() < 0.8) addPlat(cols - 7, Math.floor(rows / 2) - 2, 5, 5, hi, 2, 2);
      // Zierkanäle seitlich (Abgründe)
      for (let r = 8; r < rows - 5; r++) {
        g[r]![2] = -2;
        g[r]![cols - 3] = -2;
      }
      props.push({ m: 'torii', x: gc * C + C / 2, y: Math.floor(rows * 0.56) * C, a: Math.PI / 2, r: 0 });
    } else if (TH.id === 'matrix') {
      // Schwebende Daten-Inseln über grünem Matrix-Abgrund
      const hi = Math.min(9, base + 4);
      for (let r = 4; r < rows - 4; r++)
        for (let c = 2; c < cols - 2; c++)
          if (Math.abs(c - sc) > 2 && Math.abs(r - Math.floor(rows / 2)) > 2) g[r]![c] = -2;
      // 4 begehbare Knoten-Inseln
      for (const [ix, iy] of [
        [3, 4],
        [cols - 8, 4],
        [3, rows - 9],
        [cols - 8, rows - 9],
      ] as const) {
        for (let r = iy; r < iy + 5; r++) for (let c = ix; c < ix + 5; c++) if (inner(c, r)) g[r]![c] = base;
      }
      addPlat(sc - 4, Math.floor(rows / 2) - 2, 9, 4, hi, 0, 3);
      // Rück-Treppe oben damit man über die Mittelinsel hoch & wieder runter zum Ausgang kommt
      addPlat(sc - 4, Math.floor(rows / 2) - 2, 9, 4, hi, 1, 3);
    } else if (TH.id === 'cyberpunk') {
      // Mehrstufige Skywalk-Plazas
      const hi = Math.min(9, base + 4);
      const nRect = ri(2, 3);
      for (let k = 0; k < nRect; k++) {
        const w = ri(5, 8),
          h = ri(4, 6);
        const x = ri(2, cols - 2 - w),
          y = ri(2, rows - 5 - h);
        addPlat(x, y, w, h, hi, ri(0, 3), 2);
      }
      // Neon-Schächte am Rand
      for (let k = 0; k < 2; k++) {
        const px = k === 0 ? 2 : cols - 4,
          py = ri(5, rows - 8);
        for (let r = py; r < py + 3; r++) for (let c = px; c < px + 2; c++) g[r]![c] = -2;
      }
    } else {
      // Orbital & Xeno: Kommandodecks / Labor-Stege
      const nRect = ri(2, 4);
      for (let k = 0; k < nRect; k++) {
        const w = ri(4, 9),
          h = ri(3, 6);
        const x = ri(1, cols - 1 - w),
          y = ri(2, rows - 5 - h);
        const up = base <= 2 ? true : base >= 5 ? false : R() < 0.5;
        const L = Math.max(0, Math.min(9, base + (up ? 4 : -4)));
        if (L !== base) addPlat(x, y, w, h, L, ri(0, 3), ri(2, 3));
      }
      const nPit = ri(1, 3);
      for (let k = 0; k < nPit; k++) {
        const w = ri(2, 3),
          h = ri(2, 3);
        const x = ri(2, cols - 2 - w),
          y = ri(4, rows - 6 - h);
        for (let r = y; r < y + h; r++) for (let c = x; c < x + w; c++) g[r]![c] = -2;
      }
    }
  } else {
    // Garantierter Fallback mit einem sauber erreichbaren Podest
    addPlat(3, 5, 6, 5, Math.min(9, base + 4), 3, 2);
  }

  // Sicherer Start unten in der Mitte und Ausgang oben in der Mitte
  for (let r = rows - 3; r < rows - 1; r++) for (let c = sc - 2; c <= sc + 2; c++) g[r]![c] = base;
  for (let r = 1; r <= 2; r++) for (let c = gc - 1; c <= gc + 1; c++) if (g[r]![c]! < 0) g[r]![c] = base;
  g[0]![gc] = g[1]![gc]!;

  const map = g.map((row) => row.map((v) => (v === -1 ? '#' : v === -2 ? '~' : String(v))).join(''));
  const T = new Terrain(map);
  const start = { x: sc * C + C / 2, y: (rows - 2) * C + 4 };
  T.field(start.x, start.y);
  const reach = (c: number, r: number) => T.dist[r * cols + c]! < Infinity;
  if (!reach(gc, 1)) return null;

  // Flache, erreichbare Zellen für Deko, Gegner und Kisten
  const free: [number, number][] = [];
  for (let r = 2; r < rows - 3; r++)
    for (let c = 2; c < cols - 2; c++) {
      if (!reach(c, r)) continue;
      const v = g[r]![c]!;
      if ([g[r - 1]![c], g[r + 1]![c], g[r]![c - 1], g[r]![c + 1]].every((o) => o === v)) free.push([c, r]);
    }
  if (free.length < 18) return null;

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
  for (let x = 24; x < W - 16; x += ri(30, 44)) if (Math.abs(x - (gc * C + 4)) > 18) props.push({ m: TH.id === 'tokyo' ? 'lantern' : 'lamp', x, y: 4, light: true });
  const nDeco = ri(10, 15);
  for (let k = 0; k < nDeco; k++) {
    const [m, r, light] = pick(TH.deco);
    const [x, y] = take();
    props.push({ m, x, y, a: R() * 6, ...(r ? { r } : {}), ...(light ? { light: true } : {}) });
  }

  let n = Math.min(14, 3 + Math.floor(idx / 3) + ri(0, 2));
  if (anomaly === 'swarm') n = Math.min(20, Math.round(n * 1.7));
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
    if (Math.hypot(best[0] - start.x, best[1] - start.y) < 42) best = take();
    guards.push({ kind, x: best[0], y: best[1] });
  }

  // Mehr Kisten & glänzende Tech-Tresore für fettes Loot!
  const nCrate = ri(3, 5) + (anomaly === 'loot' ? 4 : 0);
  for (let k = 0; k < nCrate; k++) {
    const [x, y] = take();
    guards.push({ kind: 'crate', x, y });
  }
  const nTech = ri(1, 2) + (anomaly === 'loot' ? 2 : 0);
  for (let k = 0; k < nTech; k++) {
    const [x, y] = take();
    guards.push({ kind: 'tcrate', x, y });
  }

  const dk = 0.9 + R() * 0.25;
  return {
    id: `r${idx}`,
    name: `${pick(TH.places)} ${pick(TH.of)}`,
    task: guards.some((g) => g.kind === 'tank')
      ? 'Raketenpanzer: weich den roten Warnkreisen aus.'
      : guards.some((g) => g.kind === 'sniper')
        ? 'Scharfschütze: achte auf den roten Zielstrahl.'
        : pick([
            `${TH.name}: Zerstöre alle Feinde, folge dem Höhen-Pfeil zum Ausgang!`,
            'Kisten & Tech-Tresore aufschiessen für Upgrades, Relikte & Fragmente!',
          ]),
    theme: TH.id,
    w: 0,
    h: 0,
    gateX: gc * C + C / 2,
    start,
    amb: [TH.amb[0] * dk, TH.amb[1] * dk, TH.amb[2] * dk],
    hmap: map,
    props,
    guards,
    anomaly,
    wave: anomaly === 'reinforce' ? pool(idx + 4) : undefined,
  };
}

/** Thematische Boss-Arena */
function bossRoom(idx: number, TH: Theme): RoomDef {
  const kind = TH.boss;
  const cols = 26,
    rows = 22;
  const map: string[] = [];
  for (let r = 0; r < rows; r++) {
    let row = '';
    for (let c = 0; c < cols; c++) {
      if (r === 0) row += c === 12 ? '5' : '#';
      else if (r === rows - 1 || c === 0 || c === cols - 1) row += '#';
      else if (kind === 'titan') row += r === 1 || c <= 2 || c >= cols - 3 || r >= 13 ? '5' : '~';
      else if (kind === 'nexus') {
        const cornerPit = (c <= 3 || c >= cols - 4) && (r <= 4 || r >= rows - 5) && !(c === 12);
        const midPod = c >= 10 && c <= 15 && r >= 9 && r <= 12;
        row += cornerPit ? '~' : midPod ? '6' : '5';
      } else {
        const pod =
          (c >= 4 && c <= 6 && ((r >= 5 && r <= 7) || (r >= 14 && r <= 16))) ||
          (c >= 19 && c <= 21 && ((r >= 5 && r <= 7) || (r >= 14 && r <= 16)));
        const pit = (c === 1 || c === cols - 2) && r >= 8 && r <= 13;
        row += pit ? '~' : pod ? '6' : '5';
      }
    }
    map.push(row);
  }
  const n = Math.round((idx + 1) / 5);
  const names: Record<string, string> = {
    overlord: 'Neon-Overlord',
    ronin: 'Mecha-Ronin',
    nexus: 'Code-Archon',
    siege: 'Manhattan-Belagerer',
    titan: 'Orbital-Koloss',
    queen: 'Xeno-Königin',
  };
  const tasks: Record<string, string> = {
    overlord: 'Der Neon-Overlord entfesselt Kreuz-Laser & Cyber-Sturmstösse!',
    ronin: 'Der Mecha-Ronin schlägt mit Plasma-Katana-Wellen durch die Arena!',
    nexus: 'Der Code-Archon löscht Sektoren mit Matrix-Lasergittern!',
    siege: 'Der Manhattan-Belagerer bombardiert die Avenue mit Raketensalven!',
    titan: 'Der Orbital-Koloss steigt aus dem Kern. Weich Laser & Schlag aus!',
    queen: 'Die Xeno-Königin spuckt Säure und ruft ihre Schwarm-Brut!',
  };

  const props: RoomDef['props'] = [];
  if (kind === 'titan') {
    props.push(
      { m: 'cryo', x: 28, y: 116, r: 4, light: true },
      { m: 'cryo', x: 180, y: 116, r: 4, light: true },
      { m: 'generator', x: 56, y: 160, r: 6, light: true },
      { m: 'generator', x: 152, y: 160, r: 6, light: true },
    );
  } else if (kind === 'overlord') {
    props.push(
      { m: 'holo', x: 44, y: 48, r: 4, light: true },
      { m: 'holo', x: 164, y: 48, r: 4, light: true },
      { m: 'vending', x: 44, y: 124, r: 4, light: true },
      { m: 'server', x: 164, y: 124, r: 4, light: true },
    );
  } else if (kind === 'ronin') {
    props.push(
      { m: 'torii', x: 104, y: 92, a: Math.PI / 2, r: 0 },
      { m: 'lantern', x: 44, y: 48, r: 3, light: true },
      { m: 'lantern', x: 164, y: 48, r: 3, light: true },
      { m: 'lantern', x: 44, y: 124, r: 3, light: true },
      { m: 'lantern', x: 164, y: 124, r: 3, light: true },
    );
  } else if (kind === 'nexus') {
    props.push(
      { m: 'monolith', x: 52, y: 52, r: 4, light: true },
      { m: 'monolith', x: 156, y: 52, r: 4, light: true },
      { m: 'monolith', x: 52, y: 124, r: 4, light: true },
      { m: 'monolith', x: 156, y: 124, r: 4, light: true },
    );
  } else if (kind === 'siege') {
    props.push(
      { m: 'taxi', x: 52, y: 80, a: 0.4, r: 6 },
      { m: 'taxi', x: 156, y: 105, a: -0.5, r: 6 },
      { m: 'girder', x: 44, y: 48, r: 4 },
      { m: 'girder', x: 164, y: 48, r: 4 },
      { m: 'girder', x: 44, y: 124, r: 4 },
      { m: 'girder', x: 164, y: 124, r: 4 },
    );
  } else {
    props.push(
      { m: 'vat', x: 44, y: 48, r: 5, light: true },
      { m: 'vat', x: 164, y: 48, r: 5, light: true },
      { m: 'vat', x: 44, y: 124, r: 5, light: true },
      { m: 'vat', x: 164, y: 124, r: 5, light: true },
      { m: 'generator', x: 104, y: 98, r: 6, light: true },
    );
  }
  props.push({ m: 'lamp', x: 40, y: 3, light: true }, { m: 'lamp', x: 168, y: 3, light: true });

  return {
    id: `boss${idx}`,
    name: `${names[kind]} ${n}`,
    task: tasks[kind]!,
    theme: TH.id,
    boss: true,
    w: 0,
    h: 0,
    gateX: 12 * C + C / 2,
    start: { x: 104, y: 150 },
    amb: [TH.amb[0], TH.amb[1], TH.amb[2]],
    hmap: map,
    props,
    guards: [
      { kind, x: 104, y: kind === 'titan' ? 50 : 56 },
      { kind: 'crate', x: 14, y: 160 },
      { kind: 'crate', x: 194, y: 160 },
      { kind: 'tcrate', x: 104, y: 162 },
    ],
    anomaly: 'none',
  };
}

export const bossKind = (idx: number, worldPref: ThemeId | 'all' = 'all'): FoeKind => {
  if (worldPref !== 'all') return theme(worldPref).boss;
  return THEMES[Math.floor(idx / 5) % THEMES.length]!.boss;
};

const cache = new Map<string, RoomDef>();

/** Raum mit Index i (ab 0) für einen Lauf; jeder 5. Raum ist ein thematischer Boss-Raum */
export function roomAt(i: number, seed: number, worldPref: ThemeId | 'all' = 'all'): RoomDef {
  const key = `${seed}:${worldPref}:${i}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const runShift = Math.abs(seed) % THEMES.length;
  const TH = worldPref !== 'all' ? theme(worldPref) : THEMES[(Math.floor(i / 5) + runShift) % THEMES.length]!;
  let r: RoomDef | null = null;
  if ((i + 1) % 5 === 0) r = bossRoom(i, TH);
  for (let t = 0; t < 40 && !r; t++) r = build(i, seed + i * 977 + t * 31, TH, t >= 30);
  if (!r) r = bossRoom(i, TH);
  if (cache.size > 200) cache.clear();
  cache.set(key, r);
  return r;
}
