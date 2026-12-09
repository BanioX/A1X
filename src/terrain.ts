// Feld eines Sektors: ein flaches Raster im offenen Sektor. Alles fliegt, es gibt keine Stufen und keine Abgründe.
//  '0'  freier Sektor (eine Ebene)
//  '#'  Feldrand
// Wege braucht das offene Feld nicht: Gegner steuern direkt und weichen Brocken aus (game.ts).
import { M, Q, Z, hsh } from './models';

/** Weltgrösse einer Zelle und Höhe einer Ebene */
export const C = 8;
export const LZ = 6;
const WALL = -1;

export class Terrain {
  cols: number;
  rows: number;
  lv: number[];
  maxL = 0;

  constructor(map: string[]) {
    this.rows = map.length;
    this.cols = Math.max(...map.map((r) => r.length));
    this.lv = [];
    for (let r = 0; r < this.rows; r++)
      for (let c = 0; c < this.cols; c++) {
        const ch = map[r]![c] ?? '#';
        const v = ch === '#' ? WALL : Number(ch);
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
  /** Abgründe gibt es nicht mehr; bleibt, bis Minimap und Renderer umgestellt sind */
  isPit(_n: number): boolean {
    return false;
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

  /** Oberkante einer Zelle (der Feldrand steht hoch) */
  top(n: number): number {
    const v = this.lv[n]!;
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
        y0 = Math.min(y0, kq * r * C - t * kz);
        y1 = Math.max(y1, kq * (r + 1) * C - Math.min(t, below) * kz);
      }
      if (y0 === Infinity) continue;
      y0 = Math.floor(y0);
      const H = Math.ceil(y1) - y0 + 1;
      const cv = document.createElement('canvas');
      cv.width = W;
      cv.height = H;
      const cx = cv.getContext('2d', { willReadFrequently: true })!,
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
        // Bodendetail je Platte: Lüftungsgitter, nasser Fleck, Kratzer; Nieten auf jeder zweiten
        const deco = mat === mats[0] && v >= 0 ? hsh(c, r, 21) : 1,
          rivet = hsh(c, r, 25) > 0.5;
        // Kabelstrang: läuft durch ganze Reihen, über mehrere Platten am Stück
        const cable = mat === mats[0] && v >= 0 && hsh(r, 0, 31) < 0.28 && hsh(c >> 2, r, 32) < 0.55;
        const pcx = 2.6 + hsh(c, r, 22) * 2.8,
          pcy = 2.6 + hsh(c, r, 23) * 2.8,
          prad = 1.6 + hsh(c, r, 24) * 1.1;
        for (let py = ya; py < yb; py++)
          for (let px = xa; px < xb; px++) {
            const gx = px / k - c * C,
              gy = (py - ya) / kq;
            if (cable) {
              // zwei Kabel nebeneinander; die Lage folgt der Weltkoordinate, darum laufen sie ohne Bruch über die Fugen
              const wxc = c * C + gx;
              let cg = 0;
              for (const [o, th] of [
                [0, 0.55],
                [1.3, 0.38],
              ] as const) {
                const dc = Math.abs(gy - C / 2 - o - 1.1 * Math.sin(wxc * 0.3 + r * 1.7 + o));
                if (dc < th) cg = dc < th * 0.35 ? 200 : 120;
              }
              if (cg) {
                put(px, py, M.CABLE, cg * depth);
                continue;
              }
            }
            if (gx < 0.6 || gy < 0.6 || (step && gy > C - 1.6)) {
              put(px, py, mat, 70 * depth);
              continue;
            }
            const q = hsh(px, py, 5);
            let m2: number = mat,
              gv = 200 * tone + (q - 0.5) * 30;
            // Fase: Plattenkante oben und links hell, unten und rechts dunkel
            if (gx < 1.1 || gy < 1.1) gv += 22;
            else if (gx > C - 0.5 || gy > C - 0.5) gv -= 30;
            if (deco < 0.06) {
              if (gx > 1.6 && gx < C - 1.4 && gy > 1.6 && gy < C - 1.4) gv = Math.floor(gy * 1.4) & 1 ? 45 : gv * 0.85;
            } else if (deco < 0.12) {
              // nasser Fleck: unregelmässig, dunkler, einzelne Glanzpunkte
              const dd = Math.hypot((gx - pcx) / (prad * 1.3), (gy - pcy) / prad) + (hsh(Math.floor(gx * 1.5), Math.floor(gy * 1.5), c * 7 + r) - 0.5) * 0.35;
              if (dd < 1) {
                gv *= 0.55 + dd * 0.25;
                if (dd < 0.7 && q > 0.93) {
                  m2 = M.CHROME;
                  gv = 120;
                }
              }
            } else if (deco < 0.24) {
              if (hsh(Math.floor((gx * 0.7 + gy) * 2), c, r + 50) > 0.88 && hsh(px >> 1, py >> 1, 6) > 0.35) gv += 28;
            }
            if (rivet && m2 === mat && (Math.abs(gx - 1.6) < 0.3 || Math.abs(gx - C + 1.2) < 0.3) && (Math.abs(gy - 1.6) < 0.3 || Math.abs(gy - C + 1.2) < 0.3)) gv = 235;
            put(px, py, m2, gv * depth);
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
