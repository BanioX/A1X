// Höhenkarte eines Raums: jede Zelle hat eine Ebene. Daraus entstehen Treppen, Gewölbe, Galerien und Abgründe.
//  '0'..'9' Bodenebene (eine Ebene = eine Stufe, begehbar, wenn der Unterschied höchstens 1 ist)
//  '#'      Mauer
//  '~'      Abgrund (wer hineingestossen wird, stürzt)
import type { ThemeId } from './arsenal';
import { M, Q, Z, hsh } from './models';

/** Weltgrösse einer Zelle und Höhe einer Ebene */
export const C = 8;
export const LZ = 6;
const WALL = -1,
  PIT = -2;

export interface ExitGuide {
  /** normierte Richtung zum Ausgang (entlang begehbarem Weg über Treppen) */
  ax: number;
  ay: number;
  /** 0 = Grün (Boden), 1 = Gelb (Treppe), 2 = Rot (Oben) */
  heroZone: 0 | 1 | 2;
  gateZone: 0 | 1 | 2;
  /** nächste Treppe auf dem Weg zum Ausgang */
  stairPt: [number, number] | null;
  needStair: boolean;
}

export class Terrain {
  cols: number;
  rows: number;
  lv: number[];
  minL = 9;
  maxL = 0;
  /** Weg-Feld zum Helden: Schritte je Zelle */
  dist: number[] = [];
  /** Weg-Feld zum Ausgang: Schritte je Zelle */
  exitDist: number[] = [];
  private distFrom = -1;

  constructor(map: string[]) {
    this.rows = map.length;
    this.cols = Math.max(...map.map((r) => r.length));
    this.lv = [];
    for (let r = 0; r < this.rows; r++)
      for (let c = 0; c < this.cols; c++) {
        const ch = map[r]![c] ?? '#';
        const v = ch === '#' ? WALL : ch === '~' ? PIT : Number(ch);
        const val = Number.isFinite(v) ? v : 0;
        this.lv.push(val);
        if (val >= 0) {
          if (val > this.maxL) this.maxL = val;
          if (val < this.minL) this.minL = val;
        }
      }
    if (this.minL > this.maxL) this.minL = this.maxL = 0;
  }

  get w(): number {
    return this.cols * C;
  }
  get h(): number {
    return this.rows * C;
  }

  cell(x: number, y: number): number {
    const c = Math.max(0, Math.min(this.cols - 1, Math.floor(x / C))),
      r = Math.max(0, Math.min(this.rows - 1, Math.floor(y / C)));
    return r * this.cols + c;
  }
  at(n: number): number {
    return this.lv[n]!;
  }
  isWall(n: number): boolean {
    return this.lv[n] === WALL;
  }
  isPit(n: number): boolean {
    return this.lv[n] === PIT;
  }

  /** Ist diese Zelle eine Treppenstufe (Nachbar genau ±1 Ebene)? */
  isStep(n: number): boolean {
    const v = this.lv[n]!;
    if (v < 0) return false;
    const c = n % this.cols;
    for (const o of [c > 0 ? n - 1 : -1, c < this.cols - 1 ? n + 1 : -1, n - this.cols, n + this.cols]) {
      const ov = o >= 0 && o < this.lv.length ? this.lv[o] : undefined;
      if (ov !== undefined && ov >= 0 && Math.abs(ov - v) === 1) return true;
    }
    return false;
  }

  /** Höhenzone: 0 = Boden (Grün), 1 = Treppe (Gelb), 2 = Oben (Rot) */
  heightZone(x: number, y: number): 0 | 1 | 2 {
    const n = this.cell(x, y);
    if (this.isStep(n)) return 1;
    if (this.maxL - this.minL <= 1) return 0;
    const v = this.lv[n]!;
    if (v < 0) return 0;
    if (v >= this.maxL - 1) return 2;
    if (v <= this.minL + 1) return 0;
    return 1;
  }

  /** Bodenhöhe einer Zelle; Mauern nehmen die Höhe des Bodens davor */
  private zc(n: number): number {
    let v = this.lv[n]!;
    let m = n;
    while (v === WALL && m + this.cols < this.lv.length) {
      m += this.cols;
      v = this.lv[m]!;
    }
    return v < 0 ? 0 : v * LZ;
  }
  z(x: number, y: number): number {
    return this.zc(this.cell(x, y));
  }

  /** Oberkante einer Zelle (Mauern hoch, Abgrund tief) */
  top(n: number): number {
    const v = this.lv[n]!;
    if (v === PIT) return -60;
    if (v === WALL) {
      const r = Math.floor(n / this.cols);
      let m = 0;
      for (const d of [-1, 1, -this.cols, this.cols]) {
        const o = this.lv[n + d];
        if (o !== undefined && o > m) m = o;
      }
      return (m + (r === this.rows - 1 ? 1 : 5)) * LZ;
    }
    return v * LZ;
  }

  /** Darf man von Zelle a nach b gehen? */
  pass(a: number, b: number): boolean {
    if (a === b) return true;
    const A = this.lv[a]!,
      B = this.lv[b]!;
    if (B < 0) return false;
    if (A < 0) return true;
    return Math.abs(A - B) <= 1;
  }

  private bfs(startCell: number): number[] {
    const N = this.lv.length,
      d = new Array<number>(N).fill(Infinity);
    if (startCell < 0 || startCell >= N) return d;
    d[startCell] = 0;
    const q = [startCell];
    for (let i = 0; i < q.length; i++) {
      const n = q[i]!,
        c = n % this.cols;
      for (const o of [c > 0 ? n - 1 : -1, c < this.cols - 1 ? n + 1 : -1, n - this.cols, n + this.cols]) {
        if (o < 0 || o >= N || d[o] !== Infinity || !this.pass(n, o) || !this.pass(o, n)) continue;
        d[o] = d[n]! + 1;
        q.push(o);
      }
    }
    return d;
  }

  /** Weg-Feld vom Helden aus, nur neu, wenn er die Zelle wechselt */
  field(hx: number, hy: number): void {
    const s = this.cell(hx, hy);
    if (s === this.distFrom) return;
    this.distFrom = s;
    this.dist = this.bfs(s);
  }

  /** Weg-Feld zum Ausgang (einmalig pro Raum) */
  buildExitField(gx: number, gy: number): void {
    this.exitDist = this.bfs(this.cell(gx, gy));
  }

  /** Richtung & Höhenmeter zum Ausgang */
  exitGuide(x: number, y: number, gx: number, gy: number): ExitGuide {
    const heroZone = this.heightZone(x, y);
    const gateZone = this.heightZone(gx, gy);
    let tx = gx,
      ty = gy;
    let stairPt: [number, number] | null = null;
    if (this.exitDist.length) {
      let cur = this.cell(x, y);
      // Falls Held über Abgrund schwebt, nächste erreichbare Zelle wählen
      if (this.exitDist[cur] === Infinity) {
        const c = cur % this.cols;
        let bd = Infinity;
        for (const o of [c > 0 ? cur - 1 : -1, c < this.cols - 1 ? cur + 1 : -1, cur - this.cols, cur + this.cols]) {
          if (o >= 0 && o < this.exitDist.length && this.exitDist[o]! < bd) {
            bd = this.exitDist[o]!;
            cur = o;
          }
        }
      }
      let lookCell = cur;
      let scan = cur;
      const curLv = this.lv[cur]!;
      for (let step = 0; step < 36; step++) {
        const d = this.exitDist[scan];
        if (d === undefined || d === 0 || d === Infinity) break;
        let best = scan,
          bd = d;
        const c = scan % this.cols;
        for (const o of [c > 0 ? scan - 1 : -1, c < this.cols - 1 ? scan + 1 : -1, scan - this.cols, scan + this.cols]) {
          if (o >= 0 && o < this.exitDist.length && this.exitDist[o]! < bd) {
            bd = this.exitDist[o]!;
            best = o;
          }
        }
        if (best === scan) break;
        scan = best;
        if (step < 3) lookCell = scan;
        if (!stairPt && this.isStep(scan)) stairPt = [(scan % this.cols) * C + C / 2, Math.floor(scan / this.cols) * C + C / 2];
      }
      if (this.exitDist[cur]! > 2 && this.exitDist[cur]! < Infinity) {
        tx = (lookCell % this.cols) * C + C / 2;
        ty = Math.floor(lookCell / this.cols) * C + C / 2;
      }
      const gateLv = this.lv[this.cell(gx, gy)]!;
      const needStair = heroZone === 1 || (Math.abs(curLv - gateLv) > 1 && stairPt !== null);
      const dx = tx - x,
        dy = ty - y,
        L = Math.hypot(dx, dy) || 1;
      return { ax: dx / L, ay: dy / L, heroZone, gateZone, stairPt, needStair };
    }
    const dx = tx - x,
      dy = ty - y,
      L = Math.hypot(dx, dy) || 1;
    return { ax: dx / L, ay: dy / L, heroZone, gateZone, stairPt, needStair: false };
  }

  /** Walkable path from (x, y) to the exit gate for the minimap */
  exitPath(x: number, y: number): [number, number][] {
    if (!this.exitDist.length) return [];
    let cur = this.cell(x, y);
    if (this.exitDist[cur] === Infinity) {
      const c = cur % this.cols;
      let bd = Infinity;
      for (const o of [c > 0 ? cur - 1 : -1, c < this.cols - 1 ? cur + 1 : -1, cur - this.cols, cur + this.cols]) {
        if (o >= 0 && o < this.exitDist.length && this.exitDist[o]! < bd) {
          bd = this.exitDist[o]!;
          cur = o;
        }
      }
    }
    const pts: [number, number][] = [];
    for (let step = 0; step < 96; step++) {
      const d = this.exitDist[cur];
      if (d === undefined || d === 0 || d === Infinity) break;
      let best = cur,
        bd = d;
      const c = cur % this.cols;
      for (const o of [c > 0 ? cur - 1 : -1, c < this.cols - 1 ? cur + 1 : -1, cur - this.cols, cur + this.cols]) {
        if (o >= 0 && o < this.exitDist.length && this.exitDist[o]! < bd) {
          bd = this.exitDist[o]!;
          best = o;
        }
      }
      if (best === cur) break;
      cur = best;
      pts.push([(cur % this.cols) * C + C / 2, Math.floor(cur / this.cols) * C + C / 2]);
    }
    return pts;
  }

  /** Nächster Wegpunkt zum Helden, oder null, wenn direkt laufen reicht oder kein Weg da ist */
  next(x: number, y: number): [number, number] | null {
    const n = this.cell(x, y),
      d = this.dist[n];
    if (d === undefined || d <= 1 || d === Infinity) return null;
    let best = n,
      bd = d;
    const c = n % this.cols;
    for (const o of [c > 0 ? n - 1 : -1, c < this.cols - 1 ? n + 1 : -1, n - this.cols, n + this.cols]) {
      if (o < 0 || o >= this.lv.length) continue;
      if (this.dist[o]! < bd) {
        bd = this.dist[o]!;
        best = o;
      }
    }
    return [(best % this.cols) * C + C / 2, Math.floor(best / this.cols) * C + C / 2];
  }

  /** Vorgebackene Zeilen im Stapel-Puffer: R Material, G Helligkeit, B 200 = Gelände */
  bake(k: number, mats: [number, number, number, number] = [M.FLOOR, M.CLIFF, M.WALLTOP, M.STEP], style: ThemeId = 'orbital'): { cv: HTMLCanvasElement; y0: number }[] {
    const out: { cv: HTMLCanvasElement; y0: number }[] = [];
    const W = Math.ceil(this.w * k),
      kq = k * Q,
      kz = k * Z;
    const mx = Math.max(1, this.maxL);
    const scCol = Math.floor(this.cols / 2);
    for (let r = 0; r < this.rows; r++) {
      let y0 = Infinity,
        y1 = -Infinity;
      const tops: number[] = [],
        lows: number[] = [];
      for (let c = 0; c < this.cols; c++) {
        const n = r * this.cols + c;
        const t = this.top(n);
        const below = r + 1 < this.rows ? this.top(n + this.cols) : t;
        tops.push(t);
        lows.push(Math.min(t, below));
        if (this.lv[n] === PIT) continue;
        y0 = Math.min(y0, kq * r * C - t * kz);
        y1 = Math.max(y1, kq * (r + 1) * C - Math.min(t, below) * kz);
      }
      if (y0 === Infinity) continue;
      y0 = Math.floor(y0);
      const H = Math.ceil(y1) - y0 + 1;
      const cv = document.createElement('canvas');
      cv.width = W;
      cv.height = H;
      const cx = cv.getContext('2d')!,
        img = cx.createImageData(W, H),
        d = img.data;
      const put = (px: number, py: number, mat: number, g: number) => {
        if (px < 0 || px >= W || py < 0 || py >= H) return;
        const p = (py * W + px) * 4;
        d[p] = mat;
        d[p + 1] = Math.max(0, Math.min(255, g));
        d[p + 2] = 200;
        d[p + 3] = 255;
      };
      for (let c = 0; c < this.cols; c++) {
        const n = r * this.cols + c,
          v = this.lv[n]!;
        if (v === PIT) continue;
        const t = tops[c]!,
          lo = lows[c]!;
        const xa = Math.round(c * C * k),
          xb = Math.round((c + 1) * C * k);
        const ya = Math.round(kq * r * C - t * kz) - y0,
          yb = Math.round(kq * (r + 1) * C - t * kz) - y0,
          yc = Math.round(kq * (r + 1) * C - lo * kz) - y0;
        const depth = v === WALL ? 0.72 : 0.48 + 0.52 * (v / mx);
        const step = this.isStep(n);
        const mat = v === WALL ? mats[2] : step ? mats[3] : mats[0];
        const tone = 0.86 + hsh(c, r, 9) * 0.24;
        for (let py = ya; py < yb; py++)
          for (let px = xa; px < xb; px++) {
            const gx = px / k - c * C,
              gy = (py - ya) / kq;
            const grout = gx < 0.6 || gy < 0.6 || (step && gy > C - 1.6);
            const q = hsh(px, py, 5);
            let lum = grout ? 70 : 200 * tone + (q - 0.5) * 28;
            let cellMat = mat;
            // Themen-Bodenmuster
            if (!step && v >= 0) {
              if (style === 'matrix' && (gx < 0.7 || gy < 0.7)) {
                cellMat = M.NEONGREEN;
                lum = 140;
              } else if (style === 'newyork' && Math.abs(c - scCol) <= 2 && Math.abs(gx - C / 2) < 0.8 && (r & 1)) {
                cellMat = M.TAXI;
                lum = 190;
              } else if (style === 'cyberpunk' && grout) {
                cellMat = (c + r) % 3 === 0 ? mats[3] : mat;
                lum = (c + r) % 3 === 0 ? 150 : 65;
              } else if (style === 'tokyo' && (c === scCol || c === scCol - 1) && (gx < 0.8 || gx > C - 0.8)) {
                cellMat = mats[3];
                lum = 170;
              } else if (style === 'xeno' && ((px + py) % 4 === 0)) {
                lum *= 0.84;
              }
            }
            put(px, py, cellMat, lum * depth);
          }
        // Vorderwand bis zur tieferen Zelle davor
        for (let py = yb; py < yc; py++) {
          const dz = (py - yb) / kz;
          const pz = dz % 6;
          const seam = pz < 0.6;
          for (let px = xa; px < xb; px++) {
            const gx = px / k - c * C;
            const edge = gx < 0.5;
            let wallMat = mats[1];
            let g = 130;
            if (style === 'newyork') {
              const brickRow = Math.floor(dz / 2.2);
              const brickSeam = dz % 2.2 < 0.45 || (gx + (brickRow & 1) * 2) % 4 < 0.5;
              g = brickSeam ? 42 : 145 + hsh(Math.floor(gx / 2), brickRow, 7) * 40;
            } else if (style === 'matrix') {
              const code = hsh(px >> 1, Math.floor(dz / 2), 3) > 0.82 && pz > 1;
              if (code) wallMat = M.NEONGREEN;
              g = seam || edge ? 30 : code ? 210 : 105;
            } else {
              const rivet = pz > 1 && pz < 1.8 && ((gx > 1 && gx < 1.8) || (gx > 6 && gx < 6.8));
              g = seam || edge ? 35 : rivet ? 230 : 130 + hsh(px >> 1, Math.floor(dz / 6), 2) * 30 + (pz < 1.2 ? 25 : 0);
            }
            put(px, py, wallMat, g * Math.max(0.14, 1 - dz / 50) * depth);
          }
        }
      }
      cx.putImageData(img, 0, 0);
      out[r] = { cv, y0 };
    }
    return out;
  }
}
