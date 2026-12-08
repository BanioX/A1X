// Farbiger Sprite-Stacking-Renderer (60-FPS-optimiert):
// - Vorberechnete Noise-LUT & Material-LUTs, Zeilen-Licht-Culling
// - Leuchtende Umrandung (1–2 px Halo + Innenkante) für Kisten, Tech-Tresore, Items & Verwandlung
// - Ausgangs-Pfeil mit 3-Farben-Höhenmeter (Grün = Boden, Gelb = Treppe, Rot = Oben)
import type { Game, Sprite } from './game';
import type { MechId, SkinId } from './arsenal';
import { M, MATS, Q, TAG_CRATE, TAG_ITEM_GOLD, TAG_ITEM_GREEN, TAG_ITEM_VIOLET, TAG_TCRATE, TAG_ULT, Z, applyMechSkin, dir, hsh, type Model, type Models, type RGB } from './models';
import { C, type Terrain } from './terrain';
import { AFFIXES } from './foes';

const NOISE = new Float32Array(65536);
for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) NOISE[(j << 8) | i] = hsh(i, j, 3);

const MAT_R = new Uint8Array(256);
const MAT_G = new Uint8Array(256);
const MAT_B = new Uint8Array(256);
const MAT_EM = new Float32Array(256);
const MAT_OK = new Uint8Array(256);

const TAG_GLOW: Record<number, RGB> = {
  [TAG_CRATE]: [255, 205, 55],
  [TAG_TCRATE]: [70, 245, 255],
  [TAG_ITEM_GREEN]: [75, 255, 130],
  [TAG_ITEM_GOLD]: [255, 185, 45],
  [TAG_ITEM_VIOLET]: [225, 110, 255],
  [TAG_ULT]: [95, 240, 255],
};

const MAX_LIGHTS = 32;
const LX = new Float32Array(MAX_LIGHTS);
const LR = new Float32Array(MAX_LIGHTS);
const LR2 = new Float32Array(MAX_LIGHTS);
const LI = new Float32Array(MAX_LIGHTS);
const LCR = new Float32Array(MAX_LIGHTS);
const LCG = new Float32Array(MAX_LIGHTS);
const LCB = new Float32Array(MAX_LIGHTS);
const LDY2 = new Float32Array(MAX_LIGHTS);

export class PixelRenderer {
  private ctx: CanvasRenderingContext2D;
  private buf = document.createElement('canvas');
  private bx: CanvasRenderingContext2D;
  private out = document.createElement('canvas');
  private ox: CanvasRenderingContext2D;
  private img!: ImageData;
  cols = 1;
  rows = 1;
  ms = [0, 0, 0, 0];
  bossTop = 0;

  private px = 1;
  private dpr = 1;
  private e = 0;
  private f = 0;
  private soft = !matchMedia('(pointer: coarse)').matches;
  private stacks = new WeakMap<Model, { k: number; cv: HTMLCanvasElement; top: number }>();
  private baked: { t: Terrain; k: number; m: number; rows: { cv: HTMLCanvasElement; y0: number }[] } | null = null;

  constructor(
    private cv: HTMLCanvasElement,
    private k: number,
  ) {
    this.ctx = cv.getContext('2d')!;
    this.bx = this.buf.getContext('2d', { willReadFrequently: true })!;
    this.ox = this.out.getContext('2d')!;
  }

  get scale(): number {
    return this.k;
  }
  setScale(k: number): void {
    this.k = k;
    this.fit();
  }

  fit(): void {
    const r = this.cv.getBoundingClientRect();
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.cv.width = Math.max(1, Math.round(r.width * this.dpr));
    this.cv.height = Math.max(1, Math.round(r.height * this.dpr));
    const unit = Math.min(r.width / 110, r.height / 80);
    this.px = unit / this.k;
    this.cols = this.buf.width = this.out.width = Math.ceil(r.width / this.px);
    this.rows = this.buf.height = this.out.height = Math.ceil(r.height / this.px);
    this.img = this.ox.createImageData(this.cols, this.rows);
  }

  toWorld(cx: number, cy: number, z: number): { x: number; y: number } {
    const r = this.cv.getBoundingClientRect();
    const bx = (cx - r.left) / this.px,
      by = (cy - r.top) / this.px;
    return { x: (bx - this.e) / this.k, y: (by - this.f + z * this.k * Z) / (this.k * Q) };
  }

  private proj(x: number, y: number, z: number): [number, number] {
    return [this.k * x + this.e, this.k * Q * y + this.f - z * this.k * Z];
  }

  private stack(s: Sprite): void {
    const { m } = s,
      k = this.k;
    const wD = Math.max(1, Math.round(m.w * k)),
      hD = Math.max(1, Math.round(m.d * k * Q));
    const x0 = Math.round(k * s.x + this.e - wD / 2),
      yb = k * Q * s.y + this.f - hD / 2;
    if (s.z >= 0) {
      let c = this.stacks.get(m);
      if (!c || c.k !== k) {
        c = this.bake(m, k, wD, hD);
        this.stacks.set(m, c);
      }
      this.bx.drawImage(c.cv, x0, Math.round(yb - s.z * k * Z) - c.top);
      return;
    }
    const fill = Math.max(1, Math.ceil(k * Z));
    for (let i = 0; i < m.h; i++) {
      const l = m.L[i];
      if (!l || s.z + i < 0) continue;
      const y = Math.round(yb - (s.z + i) * k * Z);
      for (let t = 0; t < fill; t++) this.bx.drawImage(l, x0, y - t, wD, hD);
    }
  }

  /** Alle Schichten eines Modells einmal in ein Bild stapeln */
  private bake(m: Model, k: number, wD: number, hD: number): { k: number; cv: HTMLCanvasElement; top: number } {
    const fill = Math.max(1, Math.ceil(k * Z));
    const top = Math.ceil((m.h - 1) * k * Z) + fill;
    const cv = document.createElement('canvas');
    cv.width = wD;
    cv.height = hD + top;
    const g = cv.getContext('2d', { willReadFrequently: true })!;
    g.imageSmoothingEnabled = false;
    for (let i = 0; i < m.h; i++) {
      const l = m.L[i];
      if (!l) continue;
      const y = top + Math.round(-i * k * Z);
      for (let t = 0; t < fill; t++) g.drawImage(l, 0, y - t, wD, hD);
    }
    return { k, cv, top };
  }

  draw(g: Game): void {
    const t0 = performance.now();
    const { cols, rows, k, bx } = this,
      room = g.room;
    this.e = cols / 2 - k * g.cam.x + (g.shake > 0 ? (Math.random() - 0.5) * 3 * k : 0);
    this.f = rows * 0.56 - k * Q * g.cam.y;
    const e = this.e,
      f = this.f,
      d = k * Q;
    bx.setTransform(1, 0, 0, 1, 0, 0);
    bx.clearRect(0, 0, cols, rows);
    bx.imageSmoothingEnabled = false;
    const spr = g.sprites();
    const T = g.terr;
    if (T) {
      if (!this.baked || this.baked.t !== T || this.baked.k !== k || this.baked.m !== g.th.mats[0])
        this.baked = { t: T, k, m: g.th.mats[0], rows: T.bake(k, g.th.mats, g.th.id) };
      const bakedRows = this.baked.rows;
      spr.sort((p, q) => (p.sy ?? p.y) - (q.sy ?? q.y));
      let si = 0;
      const ex = Math.round(e),
        fy = Math.round(f);
      const one = (s: (typeof spr)[number]) => {
        if (s.sh) {
          bx.globalCompositeOperation = 'multiply';
          bx.fillStyle = 'rgb(255,120,255)';
          bx.beginPath();
          bx.ellipse(k * (s.x + 1.5) + e, d * (s.y + 1.5) + f - (s.g ?? 0) * k * Z, s.sh * k, s.sh * 0.8 * d, 0, 0, 7);
          bx.fill();
          bx.globalCompositeOperation = 'source-over';
        }
        this.stack(s);
      };
      for (let r = 0; r < T.rows; r++) {
        const R = bakedRows[r];
        if (R) bx.drawImage(R.cv, ex, fy + R.y0);
        const lim = (r + 1) * C;
        while (si < spr.length && (spr[si]!.sy ?? spr[si]!.y) < lim) one(spr[si++]!);
      }
      while (si < spr.length) one(spr[si++]!);
    } else {
      bx.setTransform(k, 0, 0, d, e, f);
      bx.fillStyle = 'rgb(0,0,120)';
      for (const s of spr)
        if (s.sh) {
          bx.beginPath();
          bx.ellipse(s.x + 1.5, s.y + 1.5, s.sh, s.sh * 0.8, 0, 0, 7);
          bx.fill();
        }
      bx.setTransform(1, 0, 0, 1, 0, 0);
      spr.sort((p, q) => (p.sy ?? p.y) - (q.sy ?? q.y));
      for (const s of spr) this.stack(s);
    }

    const px = bx.getImageData(0, 0, cols, rows).data;
    const t1 = performance.now();

    // Material-LUT synchronisieren
    for (let i = 0; i < MATS.length; i++) {
      const m = MATS[i];
      if (m) {
        MAT_OK[i] = 1;
        MAT_R[i] = m.c[0];
        MAT_G[i] = m.c[1];
        MAT_B[i] = m.c[2];
        MAT_EM[i] = m.em;
      } else MAT_OK[i] = 0;
    }

    const lights = g.lights().map((l) => ({ ...l, y: l.y - (g.gz(l.x, l.y) * Z) / Q, r2: l.r * l.r }));
    const ambScale = g.dark ? 0.16 : 0.72;
    const amb0 = room.amb[0] * ambScale,
      amb1 = room.amb[1] * ambScale,
      amb2 = room.amb[2] * ambScale;
    const o = this.img.data;
    const pulse = 0.7 + 0.3 * Math.sin(g.time * 6.5);
    const tcrateCol: RGB = Math.sin(g.time * 5) > 0 ? [70, 245, 255] : [255, 75, 220];
    const ultCol: RGB = Math.sin(g.time * 9) > 0 ? [95, 240, 255] : [255, 215, 75];
    TAG_GLOW[TAG_TCRATE] = tcrateCol;
    TAG_GLOW[TAG_ULT] = ultCol;

    const fo = g.th.fog;
    const gl = g.th.glow;
    const invK = 1 / k;
    const invD = 1 / d;

    for (let j = 0; j < rows; j++) {
      const wy = (j + 0.5 - f) * invD;
      // Zeilen-Licht-Culling: nur Lichter, die diese Pixelzeile berühren
      let nL = 0;
      for (let li = 0; li < lights.length && nL < MAX_LIGHTS; li++) {
        const L = lights[li]!;
        const dy = wy - L.y;
        if (dy > -L.r && dy < L.r) {
          LX[nL] = L.x;
          LR[nL] = L.r;
          LR2[nL] = L.r2;
          LI[nL] = L.i;
          LCR[nL] = L.c[0];
          LCG[nL] = L.c[1];
          LCB[nL] = L.c[2];
          LDY2[nL] = dy * dy;
          nL++;
        }
      }

      const rowNoise = (j & 255) << 8;
      const halfNoiseRow = ((j >> 1) & 255) << 8;
      const rowOff = j * cols;
      const innerRow = j > 1 && j < rows - 2;

      for (let i = 0; i < cols; i++) {
        const n = rowOff + i,
          p = n * 4;
        const wx = (i + 0.5 - e) * invK;
        let lr = amb0,
          lg = amb1,
          lb = amb2;
        for (let k2 = 0; k2 < nL; k2++) {
          const dx = wx - LX[k2]!;
          const dd = dx * dx + LDY2[k2]!;
          if (dd < LR2[k2]!) {
            let fall = 1 - Math.sqrt(dd) / LR[k2]!;
            fall *= fall * LI[k2]!;
            lr += LCR[k2]! * fall;
            lg += LCG[k2]! * fall;
            lb += LCB[k2]! * fall;
          }
        }

        const bTag = px[p + 2]!;
        const aVal = px[p + 3]!;
        const isSolid = bTag >= 200 && aVal > 200;
        let r = 0,
          gg = 0,
          b = 0;

        if (isSolid) {
          const mid = px[p]!;
          if (MAT_OK[mid]) {
            const sh = px[p + 1]! / 255;
            const em = MAT_EM[mid]!;
            const isObj = bTag > 200;
            let edge = false;
            if (innerRow && i > 1 && i < cols - 2) {
              if (isObj) {
                edge = px[p - 2] !== bTag || px[p + 6] !== bTag || px[p - cols * 4 + 2] !== bTag || px[p + cols * 4 + 2] !== bTag;
              } else {
                edge =
                  px[p - 2]! < 200 ||
                  px[p - 1]! <= 200 ||
                  px[p + 6]! < 200 ||
                  px[p + 7]! <= 200 ||
                  px[p - cols * 4 + 2]! < 200 ||
                  px[p + cols * 4 + 2]! < 200;
              }
            }
            if (em > 0) {
              const kk = 0.85 + 0.3 * sh;
              r = MAT_R[mid]! * kk + 50 * em;
              gg = MAT_G[mid]! * kk + 50 * em;
              b = MAT_B[mid]! * kk + 50 * em;
            } else {
              const ek = edge && bTag === 255 ? 0.5 : edge && bTag === 200 ? 0.65 : 1;
              const kk = (0.35 + sh * 0.65) * ek;
              const nz = 0.92 + NOISE[rowNoise | (i & 255)]! * 0.14;
              r = MAT_R[mid]! * kk * (0.55 + lr) * nz;
              gg = MAT_G[mid]! * kk * (0.55 + lg) * nz;
              b = MAT_B[mid]! * kk * (0.55 + lb) * nz;
            }
            // Leucht-Umrandung für Kisten, Items & Verwandlung: Innenkante leuchtet hell
            if (edge && bTag >= 210 && bTag <= 220) {
              const gc = TAG_GLOW[bTag];
              if (gc) {
                const glw = 0.72 * pulse;
                r = r * (1 - glw) + gc[0] * glw;
                gg = gg * (1 - glw) + gc[1] * glw;
                b = b * (1 - glw) + gc[2] * glw;
              }
            } else if (!isObj && innerRow && i > 1 && i < cols - 2) {
              // Aussen-Halo auf Gelände neben leuchtenden Kisten/Items
              const gTag =
                px[p - 2]! >= 210 && px[p - 2]! <= 220 && px[p - 1]! > 200
                  ? px[p - 2]!
                  : px[p + 6]! >= 210 && px[p + 6]! <= 220 && px[p + 7]! > 200
                    ? px[p + 6]!
                    : px[p - cols * 4 + 2]! >= 210 && px[p - cols * 4 + 2]! <= 220
                      ? px[p - cols * 4 + 2]!
                      : px[p + cols * 4 + 2]! >= 210 && px[p + cols * 4 + 2]! <= 220
                        ? px[p + cols * 4 + 2]!
                        : 0;
              if (gTag) {
                const gc = TAG_GLOW[gTag]!;
                r += gc[0] * 0.65 * pulse;
                gg += gc[1] * 0.65 * pulse;
                b += gc[2] * 0.65 * pulse;
              }
            }
          }
        } else {
          if (T && gl) {
            const q = NOISE[halfNoiseRow | ((i >> 1) & 255)]!;
            const w = 0.55 + 0.25 * Math.sin(wx * 0.4 + wy * 0.3 + g.time * 2) + q * 0.15;
            r = gl[0] * w;
            gg = gl[1] * w;
            b = gl[2] * w;
          } else {
            let br: number, bg: number, bb: number;
            if (T) {
              const q = NOISE[halfNoiseRow | ((i >> 1) & 255)]!;
              const qk = 0.6 + q * 0.6;
              br = fo[0] * qk;
              bg = fo[1] * qk;
              bb = fo[2] * qk;
            } else {
              br = 10;
              bg = 12;
              bb = 16;
            }
            const shadow = bTag >= 60 && aVal > 60 ? 0.5 : 1;
            r = br * lr * 1.3 * shadow;
            gg = bg * lg * 1.3 * shadow;
            b = bb * lb * 1.3 * shadow;
          }
          // Aussen-Halo über leerem Abgrund/Rand neben leuchtenden Objekten
          if (innerRow && i > 1 && i < cols - 2) {
            const gTag =
              px[p - 2]! >= 210 && px[p - 2]! <= 220 && px[p - 1]! > 200
                ? px[p - 2]!
                : px[p + 6]! >= 210 && px[p + 6]! <= 220 && px[p + 7]! > 200
                  ? px[p + 6]!
                  : px[p - cols * 4 + 2]! >= 210 && px[p - cols * 4 + 2]! <= 220
                    ? px[p - cols * 4 + 2]!
                    : px[p + cols * 4 + 2]! >= 210 && px[p + cols * 4 + 2]! <= 220
                      ? px[p + cols * 4 + 2]!
                      : 0;
            if (gTag) {
              const gc = TAG_GLOW[gTag]!;
              r += gc[0] * 0.72 * pulse;
              gg += gc[1] * 0.72 * pulse;
              b += gc[2] * 0.72 * pulse;
            }
          }
        }

        o[p] = r > 255 ? 255 : r;
        o[p + 1] = gg > 255 ? 255 : gg;
        o[p + 2] = b > 255 ? 255 : b;
        o[p + 3] = 255;
      }
    }
    this.ox.putImageData(this.img, 0, 0);
    const t2 = performance.now();

    const ctx = this.ctx,
      S = this.px * this.dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.out, 0, 0, cols * S, rows * S);
    this.effects(g, S);
    const t3 = performance.now();
    const a = 0.1;
    this.ms = [this.ms[0]! + (t1 - t0 - this.ms[0]!) * a, this.ms[1]! + (t2 - t1 - this.ms[1]!) * a, this.ms[2]! + (t3 - t2 - this.ms[2]!) * a, 0];
  }

  private effects(g: Game, S: number): void {
    const ctx = this.ctx,
      K = this.k * S;
    const P = (x: number, y: number, z: number): [number, number] => {
      const [a, b] = this.proj(x, y, z + g.gz(x, y));
      return [a * S, b * S];
    };
    const PA = (x: number, y: number, z: number): [number, number] => {
      const [a, b] = this.proj(x, y, z);
      return [a * S, b * S];
    };
    const col = (c: RGB, al = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${al})`;
    const lw = 2 * this.dpr;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const glow = (c: RGB, blur: number) => {
      if (!this.soft) return;
      ctx.shadowColor = col(c);
      ctx.shadowBlur = blur * this.dpr;
    };
    const ell = (x: number, y: number, r: number) => {
      ctx.beginPath();
      ctx.ellipse(x, y, r * K, r * K * Q, 0, 0, 7);
    };

    // Flächen am Boden
    for (const z of g.zones) {
      const [x, y] = P(z.x, z.y, 0);
      const al = Math.min(1, z.t) * (0.2 + 0.06 * Math.sin(g.time * 6 + z.x));
      ctx.fillStyle = col(z.c, al);
      ell(x, y, z.r);
      ctx.fill();
      ctx.strokeStyle = col(z.c, al * 2.2);
      ctx.lineWidth = lw * 0.7;
      ctx.stroke();
      if (z.kind === 'gravity') {
        const sr = z.r * (0.25 + ((g.time * 1.4) % 0.75));
        ctx.strokeStyle = col([235, 175, 255], 0.7);
        ell(x, y, sr);
        ctx.stroke();
      }
    }

    // Leuchtring unter Kisten & Loot-Items für beste Sichtbarkeit
    for (const f of g.foes) {
      if (f.dead || !f.def.loot) continue;
      const [x, y] = P(f.x, f.y, 0);
      const c: RGB = f.kind === 'tcrate' ? (Math.sin(g.time * 5) > 0 ? [70, 245, 255] : [255, 75, 220]) : [255, 205, 55];
      ctx.strokeStyle = col(c, 0.55 + 0.25 * Math.sin(g.time * 5 + f.x));
      ctx.lineWidth = lw * 0.85;
      ell(x, y, f.def.r + 2.5);
      ctx.stroke();
    }
    for (const p of g.pickups) {
      if (p.t < 4 && Math.floor(p.t * 6) % 2) continue;
      const c = g.pickColor(p.kind);
      const [x, y] = P(p.x, p.y, 0);
      ctx.strokeStyle = col(c, 0.65 + 0.25 * Math.sin(g.time * 7 + p.x));
      ctx.fillStyle = col(c, 0.14);
      ctx.lineWidth = lw * 0.8;
      ell(x, y, 4.5);
      ctx.fill();
      ctx.stroke();
    }

    // Warnungen
    for (const w of g.tele) {
      const q = 1 - w.t / w.max,
        al = 0.35 + 0.5 * q * (0.6 + 0.4 * Math.sin(g.time * 30));
      ctx.strokeStyle = col(w.c, al);
      ctx.fillStyle = col(w.c, 0.06 + q * 0.16);
      ctx.lineWidth = lw * (1 + q);
      if (w.kind === 'beam' || w.kind === 'snipe' || w.kind === 'charge') {
        const dx = w.tx - w.x,
          dy = w.ty - w.y,
          L = Math.hypot(dx, dy) || 1,
          ext = w.kind === 'snipe' ? 200 : w.kind === 'charge' ? 0 : 40;
        const z0 = w.kind === 'snipe' ? 14 : w.kind === 'charge' ? 2 : 50;
        const [x0, y0] = P(w.x, w.y, z0);
        const [x1, y1] = P(w.x + (dx / L) * (L + ext), w.y + (dy / L) * (L + ext), 2);
        if (w.kind === 'snipe') {
          ctx.lineWidth = lw * 0.6;
          ctx.strokeStyle = col(w.c, 0.4 + 0.5 * q);
        }
        if (w.kind === 'charge') ctx.lineWidth = w.r * K * 2 * Q;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      } else {
        const [x, y] = P(w.x, w.y, 0);
        ell(x, y, w.r);
        ctx.fill();
        ctx.stroke();
        ell(x, y, w.r * q);
        ctx.stroke();
        if (w.kind === 'strike') {
          ctx.beginPath();
          ctx.moveTo(x - w.r * K * 0.4, y);
          ctx.lineTo(x + w.r * K * 0.4, y);
          ctx.moveTo(x, y - w.r * K * 0.3);
          ctx.lineTo(x, y + w.r * K * 0.3);
          ctx.stroke();
        }
      }
    }

    // Ringe
    for (const r of g.rings) {
      const q = 1 - r.t / r.life;
      const [x, y] = P(r.x, r.y, 2);
      ctx.strokeStyle = col(r.c, (1 - q) * 0.9);
      ctx.lineWidth = lw * (2 - q);
      glow(r.c, 10);
      ell(x, y, r.r * (0.3 + 0.7 * q));
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    // Minen
    for (const m of g.mines) {
      const [x, y] = m.stick ? P(m.x, m.y, m.stick.def.ht) : P(m.x, m.y, 1);
      const on = m.arm <= 0 && Math.floor(g.time * 6) % 2 === 0;
      ctx.fillStyle = '#2a3040';
      ctx.beginPath();
      ctx.arc(x, y, 1.6 * K, 0, 7);
      ctx.fill();
      ctx.fillStyle = on ? '#7fd4ff' : '#ff5a40';
      ctx.fillRect(x - lw / 2, y - lw / 2, lw, lw);
    }

    // Hiebe
    for (const s of g.slashes) {
      const p = 1 - s.t / s.life,
        arc = s.arc ?? 1.1;
      ctx.strokeStyle = col(s.c, 0.4 + (s.t / s.life) * 0.6);
      ctx.lineWidth = lw * 1.5;
      glow(s.c, 8);
      ctx.beginPath();
      for (let t = -arc; t <= -arc + 2 * arc * Math.min(1, p * 1.6); t += 0.1) {
        const [x, y] = P(s.x + Math.cos(s.a + t) * s.r, s.y + Math.sin(s.a + t) * s.r, 11);
        if (t === -arc) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Strahlen und Blitze
    for (const bo of g.bolts) {
      const fade = bo.t / bo.life;
      glow(bo.c, 16);
      for (const [w, al] of [
        [lw * (bo.w ?? 1) * 3, 0.3 * fade],
        [lw * (bo.w ?? 1), fade],
      ] as const) {
        ctx.strokeStyle = col(
          bo.pts.length > 2 ? bo.c : [Math.min(255, bo.c[0] + 60), Math.min(255, bo.c[1] + 60), Math.min(255, bo.c[2] + 60)],
          al,
        );
        ctx.lineWidth = w;
        ctx.beginPath();
        bo.pts.forEach((pt, i) => {
          const [x, y] = PA(pt[0], pt[1], pt[2]);
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        });
        ctx.stroke();
      }
    }
    ctx.shadowBlur = 0;

    // Zielhilfe
    const h = g.hero,
      A = g.aimPt;
    if (A && g.phase === 'play') {
      if (A.foe && !A.foe.dead) {
        const f = A.foe;
        const [x, y] = P(f.x, f.y, f.def.ht * 0.6 + (f.def.float ?? 0));
        const rr = (f.def.r + 3) * K,
          t = rr * 0.4;
        ctx.strokeStyle = 'rgba(255,90,70,0.9)';
        ctx.lineWidth = lw;
        ctx.beginPath();
        for (const [sx, sy] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ] as const) {
          ctx.moveTo(x + sx * rr, y + sy * rr - sy * t);
          ctx.lineTo(x + sx * rr, y + sy * rr);
          ctx.lineTo(x + sx * rr - sx * t, y + sy * rr);
        }
        ctx.stroke();
      } else {
        const [x, y] = P(A.x, A.y, 0);
        ctx.strokeStyle = 'rgba(120,220,255,0.7)';
        ctx.lineWidth = lw * 0.8;
        ell(x, y, 4);
        ctx.stroke();
      }
    }

    // Taktischer Mecha-Standring mit Blickrichtungs-Chevron
    if (g.phase === 'play' || g.phase === 'hangar') {
      const mc = MATS[M.HERO_GLOW]?.c ?? [95, 232, 255];
      const [hx0, hy0] = PA(h.x, h.y, g.hz + 0.5);
      const mr = (g.mechId === 'rover' || g.mechId === 'goliath' ? 12 : 10) * K;
      ctx.strokeStyle = col(mc, 0.45);
      ctx.lineWidth = lw * 0.7;
      ctx.beginPath();
      ctx.ellipse(hx0, hy0, mr, mr * Q, 0, 0, 7);
      ctx.stroke();
      const ca = g.aimPt ? h.a : g.mechId === 'rover' ? h.b : h.a;
      const fx = Math.cos(ca),
        fy = Math.sin(ca) * Q;
      const fl = Math.hypot(fx, fy) || 1;
      const cux = fx / fl,
        cuy = fy / fl;
      const cnx = -cuy,
        cny = cux;
      const cx0 = hx0 + Math.cos(ca) * mr,
        cy0 = hy0 + Math.sin(ca) * mr * Q;
      ctx.fillStyle = col(mc, 0.8);
      ctx.beginPath();
      ctx.moveTo(cx0 + cux * 2 * K, cy0 + cuy * 2 * K);
      ctx.lineTo(cx0 - cux * 0.8 * K + cnx * 1.6 * K, cy0 - cuy * 0.8 * K + cny * 1.6 * K);
      ctx.lineTo(cx0 - cux * 0.8 * K - cnx * 1.6 * K, cy0 - cuy * 0.8 * K - cny * 1.6 * K);
      ctx.closePath();
      ctx.fill();
    }

    // Verwandlungs-Aura um den Mech
    if (h.ult > 0 && g.phase === 'play') {
      const [ux, uy] = PA(h.x, h.y, g.hz + 2);
      const rc = Math.sin(g.time * 10) > 0 ? [95, 240, 255] : [255, 215, 75];
      ctx.strokeStyle = col(rc as RGB, 0.8);
      ctx.lineWidth = lw * 1.1;
      glow(rc as RGB, 14);
      ell(ux, uy, 14 + Math.sin(g.time * 12) * 1.5);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Schild um den Mech
    if (h.shield > 0 && g.phase === 'play') {
      const [x, y] = PA(h.x, h.y, g.hz + 9);
      const fl = h.shield < 0.6 && Math.floor(g.time * 16) % 2 ? 0.3 : 1;
      ctx.strokeStyle = `rgba(120,220,255,${0.8 * fl})`;
      ctx.fillStyle = `rgba(70,170,255,${0.14 * fl})`;
      ctx.lineWidth = lw;
      glow([90, 200, 255], 14);
      ctx.beginPath();
      ctx.ellipse(x, y, 13 * K, 13 * K * 0.85, 0, 0, 7);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Klingen
    for (const [bx, by, bz] of g.bladePos()) {
      const [x, y] = PA(bx, by, bz);
      ctx.strokeStyle = 'rgba(230,240,255,0.95)';
      ctx.lineWidth = lw * 1.4;
      glow([200, 230, 255], 10);
      const a = g.time * 20;
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(a) * 2.5 * K, y - Math.sin(a) * 2.5 * K * 0.6);
      ctx.lineTo(x + Math.cos(a) * 2.5 * K, y + Math.sin(a) * 2.5 * K * 0.6);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    // Barrieren der Elite
    for (const f of g.foes) {
      if (f.dead || f.bar <= 0) continue;
      const [x, y] = P(f.x, f.y, f.def.ht * 0.6 + (f.def.float ?? 0));
      ctx.strokeStyle = `rgba(110,190,255,${0.3 + 0.5 * (f.bar / f.barMax)})`;
      ctx.lineWidth = lw * 0.8;
      ctx.beginPath();
      ctx.ellipse(x, y, (f.def.r + 4) * K, (f.def.r + 4) * K * 0.9, 0, 0, 7);
      ctx.stroke();
    }

    // Geschosse
    for (const p of g.projs) {
      const [x, y] = PA(p.x, p.y, p.z);
      const sz = (p.sz ?? 1) * K;
      if (p.kind === 'bolt' || p.kind === 'gat' || p.kind === 'pellet' || p.kind === 'e' || p.kind === 'blade') {
        const tl = p.kind === 'gat' ? 0.05 : p.kind === 'pellet' ? 0.025 : 0.035;
        const [x1, y1] = PA(p.x - p.vx * tl, p.y - p.vy * tl, p.z);
        glow(p.c, p.kind === 'pellet' ? 4 : 10);
        ctx.strokeStyle = col(p.c);
        ctx.lineWidth = p.kind === 'pellet' ? lw * 0.8 : p.kind === 'e' ? lw * 1.6 : lw * 1.2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x, y);
        ctx.stroke();
        if (p.kind === 'e') {
          ctx.fillStyle = '#fff';
          ctx.fillRect(x - lw * 0.4, y - lw * 0.4, lw * 0.8, lw * 0.8);
        }
      } else if (p.kind === 'flame') {
        glow(p.c, 10);
        ctx.fillStyle = col(p.c, 0.78);
        ctx.beginPath();
        ctx.arc(x, y, 1.5 * sz, 0, 7);
        ctx.fill();
      } else if (p.kind === 'rocket' || p.kind === 'erocket') {
        glow([255, 150, 60], 12);
        ctx.fillStyle = p.kind === 'erocket' ? '#ff7a50' : '#ffd27a';
        ctx.fillRect(x - sz * 0.9, y - sz * 0.9, sz * 1.8, sz * 1.8);
      } else if (p.kind === 'drone') {
        glow(p.c, 8);
        ctx.fillStyle = col(p.c);
        ctx.fillRect(x - sz, y - sz * 0.5, sz * 2, sz);
      } else {
        glow(p.c, 14);
        ctx.fillStyle = col(p.c);
        ctx.beginPath();
        ctx.arc(x, y, (p.kind === 'orb' ? 1.4 : 1.2) * sz, 0, 7);
        ctx.fill();
      }
    }
    ctx.shadowBlur = 0;

    // Partikel
    for (const p of g.parts) {
      const [x, y] = P(p.x, p.y, p.z);
      ctx.fillStyle = col(p.c, Math.min(1, p.t * 2));
      const sz = 2.5 * this.dpr;
      ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
    }

    // Ausgangs-Pfeil mit 3-Farben-Höhenmeter (Grün = Boden, Gelb = Treppe, Rot = Oben)
    if (g.phase === 'play' && g.terr) {
      const guide = g.terr.exitGuide(h.x, h.y, g.room.gateX, C * 1.5);
      const ZONE_C: [RGB, RGB, RGB] = [
        [76, 255, 122], // 0 = Grün (Boden)
        [255, 212, 59], // 1 = Gelb (Treppe)
        [255, 74, 64],  // 2 = Rot (Oben)
      ];
      const ZONE_N = ['BODEN', 'TREPPE', 'OBEN'] as const;
      const activeZone: 0 | 1 | 2 = guide.needStair ? 1 : guide.heroZone;
      const ac = ZONE_C[activeZone];

      // Pulsierender Hinweis direkt auf der nächsten Treppe wenn Schleuse offen
      if (g.gateOpen && guide.stairPt && guide.heroZone !== guide.gateZone) {
        const [sx, sy] = P(guide.stairPt[0], guide.stairPt[1], 2);
        ctx.strokeStyle = col(ZONE_C[1], 0.5 + 0.45 * Math.sin(g.time * 7));
        ctx.lineWidth = lw;
        ell(sx, sy, 5.5);
        ctx.stroke();
      }

      const [hx, hy] = PA(h.x, h.y, g.hz + 4);
      const rawX = guide.ax,
        rawY = guide.ay * Q;
      const rLen = Math.hypot(rawX, rawY) || 1;
      const ux = rawX / rLen,
        uy = rawY / rLen;
      const orbR = 16.5 * K;
      const px0 = hx + ux * orbR,
        py0 = hy + uy * orbR;
      const nx = -uy,
        ny = ux;
      const tip = 3.2 * K,
        wing = 2.2 * K;

      glow(ac, g.gateOpen ? 12 : 5);
      ctx.fillStyle = col(ac, g.gateOpen ? 0.98 : 0.72);
      ctx.strokeStyle = 'rgba(0,0,0,0.9)';
      ctx.lineWidth = Math.max(1.5, 0.35 * K);
      ctx.beginPath();
      ctx.moveTo(px0 + ux * tip, py0 + uy * tip);
      ctx.lineTo(px0 - ux * (tip * 0.55) + nx * wing, py0 - uy * (tip * 0.55) + ny * wing);
      ctx.lineTo(px0 - ux * (tip * 0.2), py0 - uy * (tip * 0.2));
      ctx.lineTo(px0 - ux * (tip * 0.55) - nx * wing, py0 - uy * (tip * 0.55) - ny * wing);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 3-Segment-Höhenmeter direkt am Pfeil: unten Grün (Boden), Mitte Gelb (Treppe), oben Rot (Oben)
      const mw = 2.6 * K,
        mh = 1.5 * K,
        gap = 0.55 * K;
      const totalH = mh * 3 + gap * 2;
      const mx = px0 + (ux >= 0 ? 3.8 * K : -3.8 * K - mw);
      const my = py0 - totalH / 2;
      ctx.fillStyle = 'rgba(6,9,14,0.86)';
      ctx.fillRect(mx - 0.6 * K, my - 0.6 * K, mw + 1.2 * K, totalH + 1.2 * K);
      for (const zIdx of [2, 1, 0] as const) {
        const by = my + (2 - zIdx) * (mh + gap);
        const cur = guide.heroZone === zIdx;
        ctx.fillStyle = col(ZONE_C[zIdx], cur ? 1 : 0.3);
        ctx.fillRect(mx, by, mw, mh);
        if (cur) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(1, 0.28 * K);
          ctx.strokeRect(mx, by, mw, mh);
        }
        if (guide.gateZone === zIdx) {
          ctx.fillStyle = '#5fe8ff';
          ctx.fillRect(mx + mw + 0.4 * K, by + mh * 0.2, 0.8 * K, mh * 0.6);
        }
      }
      ctx.font = `700 ${Math.round(Math.max(8 * this.dpr, 2.1 * K))}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = col(ac, g.gateOpen ? 1 : 0.8);
      ctx.strokeStyle = 'rgba(0,0,0,0.9)';
      ctx.lineWidth = Math.max(2, 0.45 * K);
      const lbl = ZONE_N[activeZone];
      ctx.strokeText(lbl, mx + mw / 2, my + totalH + 1 * K);
      ctx.fillText(lbl, mx + mw / 2, my + totalH + 1 * K);
    }

    // Leben beschädigter Gegner, Namen der Elite
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const f of g.foes) {
      if (f.dead || f.hp >= f.max || f.def.ai === 'boss' || f.elite.length) continue;
      if (f.def.loot && f.hp >= f.max) continue;
      const [x, y] = P(f.x, f.y, f.def.top + (f.def.float ?? 0) + 2);
      const w = 10 * K;
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(x - w / 2 - 1, y - 2, w + 2, 4);
      ctx.fillStyle = f.def.loot ? '#ffc040' : '#ff5040';
      ctx.fillRect(x - w / 2, y - 1, (w * Math.max(0, f.hp)) / f.max, 2);
    }
    ctx.font = `700 ${Math.round(9 * this.dpr)}px "JetBrains Mono", monospace`;
    for (const l of g.labels()) {
      const [x, y] = P(l.x, l.y, l.z + 4);
      const w = 14 * K;
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(x - w / 2 - 1, y + 5 * this.dpr, w + 2, 4);
      ctx.fillStyle = col(l.c);
      ctx.fillRect(x - w / 2, y + 6 * this.dpr, w * Math.max(0, l.hp), 2);
      ctx.lineWidth = 3 * this.dpr;
      ctx.strokeStyle = 'rgba(0,0,0,0.8)';
      ctx.strokeText(l.s, x, y);
      ctx.fillText(l.s, x, y);
    }

    // Lebensbalken des Bosses
    const bo = g.boss();
    if (bo) {
      const W = ctx.canvas.width,
        bw = W * 0.7,
        bx0 = (W - bw) / 2,
        by0 = Math.max(ctx.canvas.height * 0.15, (this.bossTop + 26) * this.dpr),
        bh = 7 * this.dpr;
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(bx0 - 2, by0 - 2, bw + 4, bh + 4);
      ctx.fillStyle = '#e8402c';
      ctx.fillRect(bx0, by0, (bw * Math.max(0, bo.hp)) / bo.max, bh);
      if (bo.bar > 0) {
        ctx.fillStyle = '#6fb6ff';
        ctx.fillRect(bx0, by0 + bh - 2 * this.dpr, (bw * bo.bar) / bo.max, 2 * this.dpr);
      }
      ctx.font = `700 ${Math.round(11 * this.dpr)}px Orbitron, "JetBrains Mono", monospace`;
      ctx.fillStyle = '#ffd0c0';
      ctx.fillText(
        g.room.name.toUpperCase() + (bo.elite.length ? ` · ${bo.elite.map((a) => AFFIXES[a].name.toUpperCase()).join(' ')}` : ''),
        W / 2,
        by0 - 9 * this.dpr,
      );
    }

    // Warnzeichen und schwebende Zahlen
    ctx.font = `700 ${Math.round(12 * this.dpr)}px "JetBrains Mono", monospace`;
    ctx.lineWidth = 3 * this.dpr;
    ctx.strokeStyle = 'rgba(0,0,0,0.75)';
    for (const w of g.windups()) {
      const [x, y] = P(w.x, w.y, w.z);
      ctx.fillStyle = '#ff7850';
      ctx.strokeText('!', x, y);
      ctx.fillText('!', x, y);
    }
    for (const t of g.texts) {
      const [x, y] = P(t.x, t.y, t.z);
      ctx.fillStyle = col(t.c, Math.min(1, t.t * 3));
      ctx.strokeText(t.s, x, y);
      ctx.fillText(t.s, x, y);
    }
  }
}

// ---------- 3D-Mecha-Vorschau für den Hangar ----------
const PV_S = 84;
const pvBuf = document.createElement('canvas');
pvBuf.width = PV_S;
pvBuf.height = PV_S;
const pvBx = pvBuf.getContext('2d', { willReadFrequently: true })!;
const pvOut = document.createElement('canvas');
pvOut.width = PV_S;
pvOut.height = PV_S;
const pvOx = pvOut.getContext('2d')!;
const pvImg = pvOx.createImageData(PV_S, PV_S);

export function renderMechPreview(cv: HTMLCanvasElement, md: Models, mechId: MechId, skinId: SkinId, ult: boolean, angle: number, t: number): void {
  const ctx = cv.getContext('2d');
  if (!ctx) return;
  applyMechSkin(mechId, skinId);
  const rig = ult ? md.mechUlt[mechId] : md.mech[mechId];
  const step = mechId === 'hover' || mechId === 'exo' ? 0 : Math.round(Math.sin(t * 4));
  const k = 1.8;
  const kq = k * Q;
  const kz = k * Z;
  const cx = PV_S / 2;
  const cy = 65;

  pvBx.clearRect(0, 0, PV_S, PV_S);
  pvBx.imageSmoothingEnabled = false;

  const stackPart = (m: Model, xOff: number, yOff: number, zOff: number) => {
    const wD = Math.max(1, Math.round(m.w * k));
    const hD = Math.max(1, Math.round(m.d * kq));
    const x0 = Math.round(cx + xOff * k - wD / 2);
    const yb = cy + yOff * kq - hD / 2;
    const fill = Math.max(1, Math.ceil(kz));
    for (let i = 0; i < m.h; i++) {
      const l = m.L[i];
      if (!l) continue;
      const y = Math.round(yb - (zOff + i) * kz);
      for (let f = 0; f < fill; f++) pvBx.drawImage(l, x0, y - f, wD, hD);
    }
  };

  stackPart(dir(rig.lower[step + 1]!, angle * 0.65), 0, 0, 0);
  stackPart(dir(rig.upper, angle), 0, 0, rig.waist);
  if (ult) {
    for (const side of [-1, 1] as const) {
      const px = -Math.cos(angle) * 4 - Math.sin(angle) * 10 * side;
      const py = -Math.sin(angle) * 4 + Math.cos(angle) * 10 * side;
      stackPart(dir(md.wingPod, angle), px, py, rig.waist + 9 + Math.round(Math.sin(t * 4.5 + side) * 1.5));
    }
  }

  const px = pvBx.getImageData(0, 0, PV_S, PV_S).data;
  const o = pvImg.data;
  const haloC: RGB = Math.sin(t * 9) > 0 ? [95, 240, 255] : [255, 215, 75];
  const pulse = 0.72 + 0.28 * Math.sin(t * 6.5);

  for (let j = 0; j < PV_S; j++) {
    const inRow = j > 0 && j < PV_S - 1;
    const rowOff = j * PV_S;
    for (let i = 0; i < PV_S; i++) {
      const n = rowOff + i,
        p = n * 4;
      const bTag = px[p + 2]!;
      const aVal = px[p + 3]!;
      if (bTag >= 200 && aVal > 200) {
        const m = MATS[px[p]!];
        if (m) {
          const sh = px[p + 1]! / 255;
          const edge = inRow && i > 0 && i < PV_S - 1 ? px[p - 2] !== bTag || px[p + 6] !== bTag || px[p - PV_S * 4 + 2] !== bTag || px[p + PV_S * 4 + 2] !== bTag : true;
          let r: number, gg: number, b: number;
          if (m.em) {
            const kk = 0.85 + 0.3 * sh;
            r = m.c[0] * kk + 55 * m.em;
            gg = m.c[1] * kk + 55 * m.em;
            b = m.c[2] * kk + 55 * m.em;
          } else {
            const ek = edge ? 0.52 : 1;
            const kk = (0.38 + sh * 0.65) * ek;
            r = m.c[0] * kk * 1.45;
            gg = m.c[1] * kk * 1.48;
            b = m.c[2] * kk * 1.62;
          }
          if (ult && edge) {
            const gl = 0.7 * pulse;
            r = r * (1 - gl) + haloC[0] * gl;
            gg = gg * (1 - gl) + haloC[1] * gl;
            b = b * (1 - gl) + haloC[2] * gl;
          }
          o[p] = r > 255 ? 255 : r;
          o[p + 1] = gg > 255 ? 255 : gg;
          o[p + 2] = b > 255 ? 255 : b;
          o[p + 3] = 255;
          continue;
        }
      }
      if (ult && inRow && i > 0 && i < PV_S - 1 && (px[p - 1]! > 200 || px[p + 7]! > 200 || px[p - PV_S * 4 + 3]! > 200 || px[p + PV_S * 4 + 3]! > 200)) {
        o[p] = haloC[0] * pulse;
        o[p + 1] = haloC[1] * pulse;
        o[p + 2] = haloC[2] * pulse;
        o[p + 3] = 210;
      } else {
        o[p] = o[p + 1] = o[p + 2] = o[p + 3] = 0;
      }
    }
  }
  pvOx.putImageData(pvImg, 0, 0);

  const W = cv.width,
    H = cv.height;
  ctx.clearRect(0, 0, W, H);
  // Holografischer Drehteller-Ring unter dem Mech
  const gc = MATS[M.HERO_GLOW]?.c ?? [95, 232, 255];
  const py = (cy / PV_S) * H;
  ctx.strokeStyle = `rgba(${gc[0]},${gc[1]},${gc[2]},${ult ? 0.8 : 0.5})`;
  ctx.fillStyle = `rgba(${gc[0]},${gc[1]},${gc[2]},0.1)`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(W / 2, py, W * 0.34, H * 0.14, 0, 0, 7);
  ctx.fill();
  ctx.stroke();

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(pvOut, 0, 0, W, H);
}
