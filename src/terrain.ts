// Höhenkarte eines Raums: jede Zelle hat eine Ebene. Daraus entstehen Treppen, Gewölbe, Galerien und Abgründe.
//  '0'..'9' Bodenebene (eine Ebene = eine Stufe, begehbar, wenn der Unterschied höchstens 1 ist)
//  '#'      Mauer
//  '~'      Abgrund (wer hineingestossen wird, stürzt)
import { M, Q, Z, hsh } from './models';

/** Weltgrösse einer Zelle und Höhe einer Ebene */
export const C = 8;
export const LZ = 6;
const WALL = -1,
  PIT = -2;

export class Terrain {
  cols: number;
  rows: number;
  lv: number[];
  maxL = 0;
  /** Weg-Feld zum Helden: Schritte je Zelle */
  dist: number[] = [];
  private distFrom = -1;

  constructor(map: string[]) {
    this.rows = map.length;
    this.cols = Math.max(...map.map((r) => r.length));
    this.lv = [];
    for (let r = 0; r < this.rows; r++)
      for (let c = 0; c < this.cols; c++) {
        const ch = map[r]![c] ?? '#';
        const v = ch === '#' ? WALL : ch === '~' ? PIT : Number(ch);
        this.lv.push(Number.isFinite(v) ? v : 0);
        if (v > this.maxL) this.maxL = v;
      }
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

  /** Weg-Feld vom Helden aus, nur neu, wenn er die Zelle wechselt */
  field(hx: number, hy: number): void {
    const s = this.cell(hx, hy);
    if (s === this.distFrom) return;
    this.distFrom = s;
    const N = this.lv.length,
      d = new Array<number>(N).fill(Infinity);
    d[s] = 0;
    const q = [s];
    for (let i = 0; i < q.length; i++) {
      const n = q[i]!,
        c = n % this.cols;
      for (const o of [c > 0 ? n - 1 : -1, c < this.cols - 1 ? n + 1 : -1, n - this.cols, n + this.cols]) {
        if (o < 0 || o >= N || d[o] !== Infinity || !this.pass(n, o) || !this.pass(o, n)) continue;
        d[o] = d[n]! + 1;
        q.push(o);
      }
    }
    this.dist = d;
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
  bake(k: number, mats: [number, number, number, number] = [M.FLOOR, M.CLIFF, M.WALLTOP, M.STEP]): { cv: HTMLCanvasElement; y0: number }[] {
    const out: { cv: HTMLCanvasElement; y0: number }[] = [];
    const W = Math.ceil(this.w * k),
      kq = k * Q,
      kz = k * Z;
    const mx = Math.max(1, this.maxL);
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
        // Tiefe macht dunkel: unten im Gewölbe wenig Licht
        const depth = v === WALL ? 0.7 : 0.45 + 0.55 * (v / mx);
        // Stufe: Nachbar genau eine Ebene anders
        let step = false;
        if (v >= 0)
          for (const o of [n - 1, n + 1, n - this.cols, n + this.cols]) {
            const ov = this.lv[o];
            if (ov !== undefined && ov >= 0 && Math.abs(ov - v) === 1) step = true;
          }
        const mat = v === WALL ? mats[2] : step ? mats[3] : mats[0];
        const tone = 0.85 + hsh(c, r, 9) * 0.25;
        for (let py = ya; py < yb; py++)
          for (let px = xa; px < xb; px++) {
            const gx = px / k - c * C,
              gy = (py - ya) / kq;
            const grout = gx < 0.6 || gy < 0.6 || (step && gy > C - 1.6);
            const q = hsh(px, py, 5);
            put(px, py, mat, (grout ? 70 : 200 * tone + (q - 0.5) * 30) * depth);
          }
        // Vorderwand bis zur tieferen Zelle davor: Stahlplatten mit Nieten und Fugen, nach unten dunkler
        for (let py = yb; py < yc; py++) {
          const dz = (py - yb) / kz;
          const pz = dz % 6;
          const seam = pz < 0.6;
          for (let px = xa; px < xb; px++) {
            const gx = px / k - c * C;
            const edge = gx < 0.5;
            const rivet = (pz > 1 && pz < 1.8 && (gx > 1 && gx < 1.8 || gx > 6 && gx < 6.8));
            const g = seam || edge ? 35 : rivet ? 230 : 130 + hsh(px >> 1, Math.floor(dz / 6), 2) * 30 + (pz < 1.2 ? 25 : 0);
            put(px, py, mats[1], g * Math.max(0.12, 1 - dz / 50) * depth);
          }
        }
      }
      cx.putImageData(img, 0, 0);
      out[r] = { cv, y0 };
    }
    return out;
  }
}
