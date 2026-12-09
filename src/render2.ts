// Farbiger Sprite-Stacking-Renderer für den Raumflug: Figuren als Stapel aus Pixelschichten, dahinter der Weltraum.
// Jedes Pufferpixel trägt Material, Helligkeit und Kennung; ein Lichtdurchgang macht daraus Farbe.
// Wo keine Figur steht, zeigt das Bild den Hintergrund aus backdrop.ts: Nebel, Reiseziel, Sterne.
// k = Pufferpixel je Welteinheit: 1 = grobe Pixel-Art, 3 = feines Voxel-HD.
import type { Game, Light, Sprite } from './game';
import { HERO_TAG, M, MATS, Q, Z, hsh, type Model, type RGB } from './models';
import { AFFIXES } from './foes';
import { SIG_C } from './loot';
import { MECHS, RARE, WEAPONS, rareOf } from './arsenal';
import { EVENT, EVENTS, WARES } from './events';
import { save } from './meta';
import { BODY, HOME, stageStart } from './cosmos';
import { HANGAR_STEP, HOLE, drawHole, drawStars, holeState, space, type HoleState } from './backdrop';
import { t } from './i18n';

/** Schein starker Lichter im freien Sektor: ab dieser Stärke über dem Grundlicht, mal diesen Faktor (Farbwerte) */
const HAZE = { from: 0.3, k: 46 };
/** Randlicht vom Reiseziel auf allen Figuren: Anteil seiner Farbe auf den Kanten oben und links */
const RIM_K = 0.55;
/** Triebwerk des eigenen Schiffs: Punkte der Spur (einer je Bild), Abstand des Hecks von der Mitte, Tempo für vollen Schub */
const WAKE = { n: 30, back: 4.5, full: 46 };
/** Triebwerke der Sonden: ab diesem Tempo sichtbar, Länge des Strahls je Tempo, längster Strahl */
const JET = { from: 7, len: 0.11, max: 9 };

export class PixelRenderer {
  private ctx: CanvasRenderingContext2D;
  private buf = document.createElement('canvas');
  private bx: CanvasRenderingContext2D;
  private out = document.createElement('canvas');
  private ox: CanvasRenderingContext2D;
  private img!: ImageData;
  /** dasselbe Bild als 32-Bit-Werte: ein Schreibzugriff je Hintergrundpixel */
  private o32 = new Uint32Array(0);
  /** Lichtkarte in halber Auflösung (je 2×2 Pufferpixel eine Zelle) */
  private lr = new Float32Array(0);
  private lg = new Float32Array(0);
  private lb = new Float32Array(0);
  /** Schein je Lichtzelle, fertig gepackt (0 = keiner) */
  private hz = new Uint32Array(0);
  /** Weiche Leuchtränder (shadowBlur): auf Handys aus, Safari zeichnet sie sehr langsam */
  private soft = !matchMedia('(pointer: coarse)').matches;
  /** Fertig gestapelte Modelle je Auflösung: ein drawImage statt eines je Schicht */
  private stacks = new WeakMap<Model, { k: number; cv: HTMLCanvasElement; top: number }>();
  /** Zeichen-Bündel je Farbe, jedes Bild wiederverwendet */
  private lineB = new Map<number, number[]>();
  private dotB = new Map<number, number[]>();
  private rectB = new Map<number, number[]>();
  private partB = new Map<number, number[]>();
  private tipB: number[] = [];
  /** Rauch und Feuer in Puffer-Auflösung */
  private fxc = document.createElement('canvas');
  private fx = this.fxc.getContext('2d')!;
  /** Wurmloch in diesem Bild */
  private hole: HoleState = holeState(0, 0);
  /** Spur des eigenen Triebwerks: x, y, z je Punkt, der neueste zuletzt */
  private wake: number[] = [];
  /** Höhe des eigenen Schiffs (Mitte) in diesem Bild */
  private heroZ = 6;
  /** Ort und Tempo jeder Sonde (x, y, vx, vy): daraus Richtung und Länge des Triebwerkstrahls */
  private was = new WeakMap<object, [number, number, number, number]>();
  private jetB: number[] = [];
  /** Spielzeit und Kamera im letzten Bild, Tempo der Kamera (Pufferpixel je Sekunde), Schub des eigenen Schiffs 0..1 */
  private lastT = -1;
  private dt = 0;
  private camWas = [0, 0];
  private camV = [0, 0];
  private thrust = 0;
  cols = 1;
  rows = 1;
  ms = [0, 0, 0, 0];
  /** Oberkante des Boss-Balkens in CSS-Pixeln (unter der Waffenleiste), 0 = Standard */
  bossTop = 0;


  /** CSS-Pixel je Pufferpixel */
  private px = 1;
  private dpr = 1;
  private e = 0;
  private f = 0;

  constructor(
    private cv: HTMLCanvasElement,
    private k: number,
  ) {
    this.ctx = cv.getContext('2d')!;
    this.bx = this.buf.getContext('2d', { willReadFrequently: true })!;
    this.ox = this.out.getContext('2d')!;
  }

  /** Pufferpixel je Welteinheit: kleiner = gröbere Pixel, schneller */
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
    // CSS-Pixel je Welteinheit: hochkant ~110 Einheiten breit sichtbar
    const unit = Math.min(r.width / 110, r.height / 80);
    this.px = unit / this.k;
    this.cols = this.buf.width = this.out.width = Math.ceil(r.width / this.px);
    this.rows = this.buf.height = this.out.height = Math.ceil(r.height / this.px);
    this.img = this.ox.createImageData(this.cols, this.rows);
    this.o32 = new Uint32Array(this.img.data.buffer);
  }

  /** Bildschirm (CSS-Pixel) zu Welt, auf Höhe z */
  toWorld(cx: number, cy: number, z: number): { x: number; y: number } {
    const r = this.cv.getBoundingClientRect();
    const bx = (cx - r.left) / this.px,
      by = (cy - r.top) / this.px;
    return { x: (bx - this.e) / this.k, y: (by - this.f + z * this.k * Z) / (this.k * Q) };
  }

  /** Welt zu Pufferkoordinaten */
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
    // unter der Feldebene (etwas taucht auf): Schichten einzeln, untere fallen weg
    for (let i = 0; i < m.h; i++) {
      const l = m.L[i];
      if (!l || s.z + i < 0) continue;
      // HD: jede Schicht so dick wie ihr Abstand, damit keine Lücken entstehen
      const y = Math.round(yb - (s.z + i) * k * Z);
      const fill = Math.max(1, Math.ceil(k * Z));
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
    // Zeit seit dem letzten Bild und Tempo der Kamera: für Staubstriche und Triebwerke
    const dt = this.lastT < 0 ? 0 : Math.max(0, Math.min(0.1, g.time - this.lastT));
    this.dt = dt;
    this.lastT = g.time;
    if (dt > 0) {
      const jx = g.cam.x - this.camWas[0]!,
        jy = g.cam.y - this.camWas[1]!,
        jump = Math.abs(jx) + Math.abs(jy) > 60,
        a = Math.min(1, dt * 10);
      // neuer Sektor: die Kamera springt, das ist kein Flug
      this.camV[0] = jump ? 0 : this.camV[0]! + ((jx * k) / dt - this.camV[0]!) * a;
      this.camV[1] = jump ? 0 : this.camV[1]! + ((jy * k * Q) / dt - this.camV[1]!) * a;
    }
    this.camWas[0] = g.cam.x;
    this.camWas[1] = g.cam.y;
    // Offener Sektor: kein Boden, keine Wände, keine Schatten. Figuren von hinten nach vorn stapeln.
    const spr = g.sprites();
    spr.sort((p, q) => p.y - q.y);
    // Brandflecken brauchen einen Boden: verwerfen
    g.scorchQ.length = 0;
    // Der Ausgang ist ein Wurmloch, das der Renderer selbst zeichnet: die Figuren des alten Tors bleiben weg
    const old = (g as unknown as { md?: { gate?: Model; bars?: Model } }).md,
      gate = old?.gate,
      bars = old?.bars;
    const dark: [number, number, number, number][] = [];
    for (const s of spr) {
      if (s.m === gate || s.m === bars || (!s.hero && s.y < 0 && s.x === room.gateX)) continue;
      if (s.hero) this.heroZ = s.z + Math.min(s.m.h, 14) * 0.45;
      this.stack(s);
      if (s.tint !== undefined && s.tint < 1) {
        const wD = s.m.w * k;
        dark.push([k * s.x + e - wD, k * Q * s.y + f - (s.m.h + s.z) * k * Z - wD, wD * 2, (s.m.h + s.z) * k * Z + wD * 2]);
      }
    }
    // Pufferpixel als 32-Bit-Werte: 0 = frei, sonst Material (Bits 0–7), Helligkeit (8–15), Kennung (16–23)
    const px = new Uint32Array(bx.getImageData(0, 0, cols, rows).data.buffer);
    const t1 = performance.now();

    // Grundlicht gedämpft, Licht kommt von Bojen, Schüssen und dem Schiff; Stromausfall fast dunkel
    const amb = room.amb.map((v) => v * (g.dark ? 0.15 : 0.7)) as RGB,
      o = this.img.data,
      o32 = this.o32;
    // Lichtkarte: halbe Auflösung, jedes Licht nur in seinem Rahmen. Spart drei Viertel der Rechnung
    // und jede Schleife über alle Lichter je Pixel.
    const LW = (cols + 1) >> 1,
      LH = (rows + 1) >> 1;
    if (this.lr.length !== LW * LH) {
      this.lr = new Float32Array(LW * LH);
      this.lg = new Float32Array(LW * LH);
      this.lb = new Float32Array(LW * LH);
      this.hz = new Uint32Array(LW * LH);
    }
    const LR = this.lr,
      LG = this.lg,
      LB = this.lb,
      HZ = this.hz;
    LR.fill(amb[0]);
    LG.fill(amb[1]);
    LB.fill(amb[2]);
    const wh = (this.hole = holeState(g.gateOpen ? g.gateAnim : 0, g.time));
    const shine = (L: Light): void => {
      const ly = L.y < 0 ? L.y : L.y - (g.gz(L.x, L.y) * Z) / Q,
        rr = L.r,
        r2 = rr * rr,
        inv = 1 / rr;
      // Zellmitte (2c + 1) in Weltkoordinaten: x = (2c + 1 - e) / k, y = (2c + 1 - f) / d
      const c0 = Math.max(0, Math.floor(((L.x - rr) * k + e - 1) / 2)),
        c1 = Math.min(LW - 1, Math.ceil(((L.x + rr) * k + e - 1) / 2)),
        r0 = Math.max(0, Math.floor(((ly - rr) * d + f - 1) / 2)),
        r1 = Math.min(LH - 1, Math.ceil(((ly + rr) * d + f - 1) / 2));
      if (c0 > c1 || r0 > r1) return;
      const cr = L.c[0] * L.i,
        cg = L.c[1] * L.i,
        cb = L.c[2] * L.i;
      for (let cj = r0; cj <= r1; cj++) {
        const dy = (2 * cj + 1 - f) / d - ly,
          dy2 = dy * dy;
        if (dy2 >= r2) continue;
        let q = cj * LW + c0;
        for (let ci = c0; ci <= c1; ci++, q++) {
          const dx = (2 * ci + 1 - e) / k - L.x,
            dd = dx * dx + dy2;
          if (dd < r2) {
            let fall = 1 - Math.sqrt(dd) * inv;
            fall *= fall;
            LR[q] += cr * fall;
            LG[q] += cg * fall;
            LB[q] += cb * fall;
          }
        }
      }
    };
    for (const L of g.lights()) shine(L);
    // Schein: starkes Licht hellt auch den leeren Sektor auf (Staub), so bleiben Blitze und Bojen ohne Boden sichtbar
    const h0 = amb[0] + HAZE.from,
      h1 = amb[1] + HAZE.from,
      h2 = amb[2] + HAZE.from;
    for (let q = LW * LH - 1; q >= 0; q--) {
      const r = (LR[q]! - h0) * HAZE.k,
        gg = (LG[q]! - h1) * HAZE.k,
        b = (LB[q]! - h2) * HAZE.k;
      HZ[q] = r < 1 && gg < 1 && b < 1 ? 0 : (r > 255 ? 255 : r < 0 ? 0 : r) | ((gg > 255 ? 255 : gg < 0 ? 0 : gg) << 8) | ((b > 255 ? 255 : b < 0 ? 0 : b) << 16);
    }
    // Das Wurmloch leuchtet auf alle Figuren im Sektor: als Riss schwach, offen weit. Seinen Schein im Sektor zeichnet es selbst.
    if (g.phase !== 'hangar') shine({ x: room.gateX, y: HOLE.y, r: wh.lr, i: wh.li, c: HOLE.c });
    // Hintergrund: im Hangar der Ort der Raststätte, im Lauf das Reiseziel, das mit jedem Sektor wächst
    const hang = g.phase === 'hangar',
      body = hang ? (BODY[save.at] ?? HOME) : g.goal,
      step = hang ? HANGAR_STEP : body ? Math.max(0, Math.min(4, g.roomIndex - stageStart(body))) : 0,
      sp = space(body, step, g.th, cols, rows),
      B = sp.pix,
      BW = sp.w,
      pad = sp.pad;
    // Parallaxe: quer durch den Sektor wandert das Ziel um den Rand des Bilds, viel langsamer als die Kamera
    const bgx = pad + Math.max(-pad, Math.min(pad, Math.round((g.cam.x / room.w - 0.5) * 2 * pad))),
      bgy = pad + Math.max(-pad, Math.min(pad, Math.round((g.cam.y / room.h - 0.5) * 2 * pad)));
    // Leuchtkante des eigenen Schiffs in seiner Lack-Leuchtfarbe, Randlicht aller Figuren in der Farbe des Ziels
    const RIM = MATS[M.P3]!.c,
      rimR = sp.rim[0] * RIM_K,
      rimG = sp.rim[1] * RIM_K,
      rimB = sp.rim[2] * RIM_K;
    // Schild: blaue Ummantelung über dem eigenen Schiff, flackert kurz vor dem Ende
    const hs = g.hero.shield,
      coat = hs > 0 && g.phase === 'play' && !(hs < 0.6 && Math.floor(g.time * 16) % 2),
      cw = 0.85 + 0.15 * Math.sin(g.time * 9),
      nd = dark.length;
    for (let j = 0; j < rows; j++) {
      const lrow = (j >> 1) * LW,
        bo = (j + bgy) * BW + bgx;
      for (let i = 0; i < cols; i++) {
        const n = j * cols + i,
          v = px[n]!,
          m = v ? MATS[v & 255] : undefined;
        if (!m) {
          // freier Sektor
          const c = B[bo + i]!,
            a = HZ[lrow + (i >> 1)]!;
          if (a === 0) o32[n] = c;
          else {
            const r = (c & 255) + (a & 255),
              gg = ((c >>> 8) & 255) + ((a >>> 8) & 255),
              b = ((c >>> 16) & 255) + (a >>> 16);
            o32[n] = 0xff000000 | ((b > 255 ? 255 : b) << 16) | ((gg > 255 ? 255 : gg) << 8) | (r > 255 ? 255 : r);
          }
          continue;
        }
        const p = n * 4,
          li = lrow + (i >> 1),
          sh = ((v >>> 8) & 255) / 255,
          hero = ((v >>> 16) & 255) === HERO_TAG;
        // Kanten: das eigene Schiff auch gegen andere Figuren (im Schwarm), alle anderen gegen den freien Sektor
        const up = px[n - cols]!,
          lf = px[n - 1]!,
          lit = hero ? ((up >>> 16) & 255) !== HERO_TAG || ((lf >>> 16) & 255) !== HERO_TAG : !up || !lf,
          edge = lit || (hero ? ((px[n + 1]! >>> 16) & 255) !== HERO_TAG || ((px[n + cols]! >>> 16) & 255) !== HERO_TAG : !px[n + 1] || !px[n + cols]);
        let r: number, gg: number, b: number;
        if (m.em) {
          const kk = 0.85 + 0.3 * sh;
          r = m.c[0] * kk + 50 * m.em;
          gg = m.c[1] * kk + 50 * m.em;
          b = m.c[2] * kk + 50 * m.em;
        } else {
          // Umriss: die Kante im Schatten wird dunkler, die Kante zum Licht bekommt das Randlicht
          const kk = (0.35 + sh * 0.65) * (hero ? (edge ? 0.5 : 1.12) : lit ? 0.95 : edge ? 0.5 : 1);
          const nz = 0.92 + hsh(i, j, 3) * 0.14;
          r = m.c[0] * kk * (0.55 + LR[li]!) * nz;
          gg = m.c[1] * kk * (0.55 + LG[li]!) * nz;
          b = m.c[2] * kk * (0.55 + LB[li]!) * nz;
          if (lit) {
            if (hero) {
              r += RIM[0] * 0.6;
              gg += RIM[1] * 0.6;
              b += RIM[2] * 0.6;
            } else {
              r += rimR;
              gg += rimG;
              b += rimB;
            }
          }
        }
        if (coat && hero) {
          if (edge) {
            r = 150 * cw;
            gg = 232 * cw;
            b = 255;
          } else {
            const L = (r * 0.3 + gg * 0.5 + b * 0.2) * cw;
            r = r * 0.3 + L * 0.2 + 25;
            gg = gg * 0.3 + L * 0.55 + 70;
            b = b * 0.3 + L * 0.85 + 125;
          }
        }
        for (let di = 0; di < nd; di++) {
          const D = dark[di]!;
          if (i >= D[0] && i < D[0] + D[2] && j >= D[1] && j < D[1] + D[3]) {
            r *= 0.25;
            gg *= 0.27;
            b *= 0.5;
            break;
          }
        }
        o[p] = r > 255 ? 255 : r;
        o[p + 1] = gg > 255 ? 255 : gg;
        o[p + 2] = b > 255 ? 255 : b;
        o[p + 3] = 255;
      }
    }
    // Sterne: drei Schichten, jede zieht langsamer als die Kamera; davor Staub, der im Flug zu Strichen wird
    drawStars(o32, px, cols, rows, sp, bgx, bgy, k * g.cam.x, d * g.cam.y, g.time, this.camV[0], this.camV[1]);
    // Wurmloch am Ausgang: verzieht Hintergrund und Sterne, Figuren liegen davor
    if (!hang) drawHole(o32, px, cols, rows, k * room.gateX + e, d * HOLE.y + f, k, wh, g.time);
    this.ox.putImageData(this.img, 0, 0);
    const t2 = performance.now();

    // Ausgabe: Puffer hochskalieren, Effekte darüber in Bildschirmkoordinaten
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

  /** Wegweiser: Pfeile entlang des Wegs zum offenen Wurmloch (blau) oder zur nächsten Sonde (rot), ein Puls läuft voraus */
  private guide(g: Game, S: number, P: (x: number, y: number, z: number) => [number, number]): void {
    if (g.phase !== 'play') return;
    if (g.gateOpen) this.trail(g, S, P, g.exitPath, '95,232,255');
    else this.trail(g, S, P, g.huntPath, '255,90,68');
  }
  private trail(g: Game, S: number, P: (x: number, y: number, z: number) => [number, number], pts: [number, number][], rgb: string): void {
    if (pts.length < 2) return;
    const ctx = this.ctx,
      K = this.k * S,
      n = Math.min(pts.length, 26),
      head = (g.time * 10) % 6,
      r = 1.6 * K,
      tips: number[] = [];
    for (let i = 1; i < n; i += 2) {
      const [ax, ay] = pts[i - 1]!,
        [bx, by] = pts[i]!;
      const [x, y] = P(bx, by, 1);
      const [px, py] = P(ax, ay, 1);
      const a = Math.atan2(y - py, x - px);
      tips.push(x - Math.cos(a - 0.7) * r, y - Math.sin(a - 0.7) * r, x, y, x - Math.cos(a + 0.7) * r, y - Math.sin(a + 0.7) * r);
    }
    const path = (q: number): void => {
      ctx.moveTo(tips[q]!, tips[q + 1]!);
      ctx.lineTo(tips[q + 2]!, tips[q + 3]!);
      ctx.lineTo(tips[q + 4]!, tips[q + 5]!);
    };
    // dunkler Grund unter allen Pfeilen: so lesen sie sich auch vor einem hellen Planeten
    ctx.strokeStyle = 'rgba(2,4,10,0.5)';
    ctx.lineWidth = 3.6 * this.dpr;
    ctx.beginPath();
    for (let q = 0; q < tips.length; q += 6) path(q);
    ctx.stroke();
    ctx.lineWidth = 1.8 * this.dpr;
    for (let q = 0, i = 1; q < tips.length; q += 6, i += 2) {
      const pulse = Math.max(0, 1 - Math.abs(((i / 2) % 6) - head) / 1.5);
      ctx.strokeStyle = `rgba(${rgb},${(1 - i / n) * (0.4 + 0.6 * pulse)})`;
      ctx.beginPath();
      path(q);
      ctx.stroke();
    }
  }

  /** Randpfeile: zum Wurmloch, wenn es offen ist; zur nächsten Sonde, wenn länger keine auf dem Bild war */
  private arrows(g: Game, P: (x: number, y: number, z: number) => [number, number]): void {
    if (g.phase !== 'play') return;
    const ctx = this.ctx,
      W = ctx.canvas.width,
      H = ctx.canvas.height,
      m = 34 * this.dpr,
      h = g.hero;
    const [hx, hy] = P(h.x, h.y, 10);
    const inside = (x: number, y: number) => x > m && x < W - m && y > m * 2 && y < H - m * 2;
    const arrow = (wx: number, wy: number, c: string, label: string) => {
      const [x, y] = P(wx, wy, 6);
      if (inside(x, y)) return;
      // Strahl vom Schiff zum Ziel, am Rand abschneiden
      const dx = x - hx,
        dy = y - hy;
      const t = Math.min(Math.abs((dx > 0 ? W - m - hx : m - hx) / (dx || 1e-6)), Math.abs((dy > 0 ? H - m * 2 - hy : m * 2 - hy) / (dy || 1e-6)));
      const ex = hx + dx * t,
        ey = hy + dy * t,
        a = Math.atan2(dy, dx),
        r = 9 * this.dpr;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(ex + Math.cos(a) * r, ey + Math.sin(a) * r);
      ctx.lineTo(ex + Math.cos(a + 2.5) * r, ey + Math.sin(a + 2.5) * r);
      ctx.lineTo(ex + Math.cos(a - 2.5) * r, ey + Math.sin(a - 2.5) * r);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
      if (label) {
        ctx.font = `700 ${Math.round(10 * this.dpr)}px "JetBrains Mono", monospace`;
        ctx.strokeText(label, ex - Math.cos(a) * r * 2.2, ey - Math.sin(a) * r * 2.2);
        ctx.fillText(label, ex - Math.cos(a) * r * 2.2, ey - Math.sin(a) * r * 2.2);
      }
    };
    ctx.lineWidth = 3 * this.dpr;
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    if (g.gateOpen) {
      const d = Math.round(Math.hypot(g.room.gateX - h.x, h.y) / 8);
      arrow(g.room.gateX, HOLE.y, '#5fe8ff', `${t('Wurmloch').toUpperCase()} ${d}`);
    } else {
      // Eine Sonde ist auf dem Bild: der Wegweiser wartet wieder
      for (const f of g.foes)
        if (!f.dead && !f.def.loot && g.seen(f)) {
          const [x, y] = P(f.x, f.y, 6);
          if (inside(x, y)) {
            g.foeSeen = g.time;
            break;
          }
        }
      const f = g.huntFoe;
      if (f && !f.dead) arrow(f.x, f.y, '#ff5a44', `${t('Sonde').toUpperCase()} ${Math.round(Math.hypot(f.x - h.x, f.y - h.y) / 8)}`);
    }
  }

  /** Rand des Sektors: gestrichelte Energielinie um das Feld, am Wurmloch offen. Wird heller, wenn das Schiff nah kommt. */
  private border(g: Game, S: number): void {
    const ctx = this.ctx,
      { w, h, gateX } = g.room,
      hr = g.hero,
      near = g.phase === 'play' ? Math.max(0, 1 - Math.min(hr.x, w - hr.x, hr.y, h - hr.y) / 36) : 0,
      al = 0.2 + 0.5 * near,
      c = g.th.light,
      mx = Math.max(c[0], c[1], c[2]) || 1,
      rgb = `${Math.round((c[0] / mx) * 150 + 90)},${Math.round((c[1] / mx) * 150 + 90)},${Math.round((c[2] / mx) * 150 + 90)}`;
    const X = (x: number) => (this.k * x + this.e) * S,
      Y = (y: number) => (this.k * Q * y + this.f) * S,
      x0 = X(0),
      x1 = X(w),
      y0 = Y(0),
      y1 = Y(h),
      dash = 5 * this.dpr,
      // Lücke am Wurmloch: so breit wie der Riss oder der Strudel
      gap = g.phase === 'hangar' ? 0 : Math.max(5, this.hole.r * this.hole.asp + 2);
    const path = (): void => {
      ctx.beginPath();
      ctx.moveTo(X(gateX + gap), y0);
      ctx.lineTo(x1, y0);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x0, y1);
      ctx.lineTo(x0, y0);
      ctx.lineTo(X(gateX - gap), y0);
    };
    ctx.lineCap = 'butt';
    // breiter, schwacher Saum, darauf die Striche, die langsam umlaufen
    ctx.strokeStyle = `rgba(${rgb},${al * 0.22})`;
    ctx.lineWidth = 5 * this.dpr;
    path();
    ctx.stroke();
    ctx.strokeStyle = `rgba(${rgb},${al})`;
    ctx.lineWidth = 1.4 * this.dpr;
    ctx.setLineDash([dash * 1.6, dash]);
    ctx.lineDashOffset = -g.time * 9 * this.dpr;
    path();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineCap = 'round';
    // Ecken als Winkel
    const cl = 7 * this.dpr;
    ctx.strokeStyle = `rgba(${rgb},${Math.min(1, al * 2)})`;
    ctx.lineWidth = 2 * this.dpr;
    ctx.beginPath();
    for (const [cx, cy, sx, sy] of [
      [x0, y0, 1, 1],
      [x1, y0, -1, 1],
      [x1, y1, -1, -1],
      [x0, y1, 1, -1],
    ] as const) {
      ctx.moveTo(cx + sx * cl, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + sy * cl);
    }
    ctx.stroke();
  }

  /** Wurmloch, Teil über dem Pixelbild: beim Aufreissen läuft ein Stoss als Ring nach aussen */
  private holeFx(g: Game, S: number): void {
    const st = this.hole;
    if (st.q <= 0 || st.q >= 1 || g.phase === 'hangar') return;
    const ctx = this.ctx,
      K = this.k * S,
      x = (this.k * g.room.gateX + this.e) * S,
      y = (this.k * Q * HOLE.y + this.f) * S,
      rr = HOLE.open * (0.5 + 2.6 * st.q) * K;
    if (x < -rr || x > ctx.canvas.width + rr || y < -rr || y > ctx.canvas.height + rr) return;
    ctx.globalCompositeOperation = 'lighter';
    for (const [f, al, w] of [
      [1, 0.75, 1.2],
      [0.82, 0.3, 4],
    ] as const) {
      ctx.strokeStyle = `rgba(170,238,255,${(1 - st.q) * al})`;
      ctx.lineWidth = w * (1 + 2 * (1 - st.q)) * this.dpr;
      ctx.beginPath();
      ctx.arc(x, y, rr * f, 0, 7);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  /**
   * Triebwerke in Puffer-Auflösung, additiv: Spur und Glut hinter dem eigenen Schiff (in der Leuchtfarbe des Lacks),
   * kurze Strahlen hinter jeder fliegenden Sonde. Hell am Heck, nach hinten verblassend.
   */
  private jets(g: Game): void {
    const fx = this.fx,
      k = this.k,
      dt = this.dt,
      h = g.hero,
      W = this.wake,
      J = this.jetB,
      cols = this.cols,
      rows = this.rows;
    fx.setTransform(1, 0, 0, 1, 0, 0);
    fx.globalCompositeOperation = 'lighter';
    fx.lineCap = 'round';
    // Sonden: Strahl gegen die Flugrichtung, Länge nach Tempo
    J.length = 0;
    const a = Math.min(1, dt * 14);
    for (const f of g.foes) {
      if (f.dead || f.def.loot || f.def.ai === 'boss' || f.def.ai === 'static') continue;
      let w = this.was.get(f);
      if (!w) {
        this.was.set(f, (w = [f.x, f.y, 0, 0]));
        continue;
      }
      if (dt > 0) {
        w[2] += ((f.x - w[0]) / dt - w[2]) * a;
        w[3] += ((f.y - w[1]) / dt - w[3]) * a;
        w[0] = f.x;
        w[1] = f.y;
      }
      const sp = Math.hypot(w[2], w[3]);
      if (sp < JET.from || sp > 400 || !g.seen(f)) continue;
      const ux = w[2] / sp,
        uy = w[3] / sp,
        len = Math.min(JET.max, sp * JET.len) * (0.8 + 0.2 * Math.sin(g.time * 40 + f.id)),
        z = f.def.ht * 0.4 + (f.lift ?? f.def.float ?? 0) + g.gz(f.x, f.y),
        [x0, y0] = this.proj(f.x - ux * f.def.r * 0.7, f.y - uy * f.def.r * 0.7, z);
      if (x0 < -20 || x0 > cols + 20 || y0 < -20 || y0 > rows + 20) continue;
      const [x1, y1] = this.proj(f.x - ux * (f.def.r * 0.7 + len), f.y - uy * (f.def.r * 0.7 + len), z);
      J.push(x0, y0, x1, y1);
    }
    if (J.length) {
      for (const [col, lw, part] of [
        ['rgba(255,84,40,0.3)', 1.6 * k, 1],
        ['rgba(255,150,70,0.55)', 0.9 * k, 0.6],
        ['rgba(255,236,190,0.9)', Math.max(1, 0.45 * k), 0.28],
      ] as const) {
        fx.strokeStyle = col;
        fx.lineWidth = lw;
        fx.beginPath();
        for (let n = 0; n < J.length; n += 4) {
          fx.moveTo(J[n]!, J[n + 1]!);
          fx.lineTo(J[n]! + (J[n + 2]! - J[n]!) * part, J[n + 1]! + (J[n + 3]! - J[n + 1]!) * part);
        }
        fx.stroke();
      }
    }
    // Eigenes Schiff: das Heck zieht eine Spur, die dem Flugweg folgt (so sieht man auch das Driften)
    if ((g.phase === 'play' || g.phase === 'hangar') && !(g.phase === 'play' && g.burrowed())) {
      const rx = h.x - Math.cos(h.a) * WAKE.back,
        ry = h.y - Math.sin(h.a) * WAKE.back,
        rz = this.heroZ;
      if (dt > 0) {
        const n = W.length,
          step = n ? Math.hypot(rx - W[n - 3]!, ry - W[n - 2]!) : 0;
        // neuer Sektor oder Sprung: alte Spur verwerfen
        if (step > 40) W.length = 0;
        W.push(rx, ry, rz);
        if (W.length > WAKE.n * 3) W.splice(0, W.length - WAKE.n * 3);
        const want = h.dash > 0 ? 1.4 : Math.min(1, step / dt / WAKE.full);
        this.thrust += (want - this.thrust) * Math.min(1, dt * 9);
      }
      const ec = MATS[M.P3]!.c,
        th = this.thrust,
        fl = 0.86 + 0.14 * Math.sin(g.time * 53) * Math.sin(g.time * 31),
        hot = `${Math.round(ec[0] * 0.3 + 178)},${Math.round(ec[1] * 0.3 + 178)},${Math.round(ec[2] * 0.3 + 178)}`,
        glow = `${ec[0] | 0},${ec[1] | 0},${ec[2] | 0}`,
        n = W.length / 3;
      let [px, py] = n ? this.proj(W[0]!, W[1]!, W[2]!) : [0, 0];
      for (let i = 1; i < n; i++) {
        const t = i / (n - 1),
          [x, y] = this.proj(W[i * 3]!, W[i * 3 + 1]!, W[i * 3 + 2]!);
        if (Math.abs(x - px) + Math.abs(y - py) > 0.2) {
          fx.beginPath();
          fx.moveTo(px, py);
          fx.lineTo(x, y);
          fx.strokeStyle = `rgba(${glow},${0.55 * t * t})`;
          fx.lineWidth = (0.5 + 1.9 * t) * k;
          fx.stroke();
          fx.strokeStyle = `rgba(${hot},${0.95 * t * t * t})`;
          fx.lineWidth = Math.max(1, (0.2 + 0.7 * t) * k);
          fx.stroke();
        }
        px = x;
        py = y;
      }
      // Glut am Heck und eine kurze Flamme gegen die Blickrichtung, auch im Stand
      const [ex, ey] = this.proj(rx, ry, rz),
        fl2 = (1.6 + 3.4 * th) * fl,
        [tx, ty] = this.proj(rx - Math.cos(h.a) * fl2, ry - Math.sin(h.a) * fl2, rz),
        r = (0.9 + 0.8 * th) * k * fl;
      fx.strokeStyle = `rgba(${glow},0.6)`;
      fx.lineWidth = 1.5 * k;
      fx.beginPath();
      fx.moveTo(ex, ey);
      fx.lineTo(tx, ty);
      fx.stroke();
      fx.fillStyle = `rgba(${glow},0.5)`;
      fx.beginPath();
      fx.arc(ex, ey, r * 1.9, 0, 7);
      fx.fill();
      fx.fillStyle = `rgba(${hot},0.95)`;
      fx.beginPath();
      fx.arc(ex, ey, r * 0.9, 0, 7);
      fx.fill();
    }
    fx.globalCompositeOperation = 'source-over';
  }

  private effects(g: Game, S: number): void {
    const ctx = this.ctx,
      K = this.k * S;
    const P = (x: number, y: number, z: number): [number, number] => {
      const [a, b] = this.proj(x, y, z + g.gz(x, y));
      return [a * S, b * S];
    };
    /** absolute Höhe (Geschosse) */
    const PA = (x: number, y: number, z: number): [number, number] => {
      const [a, b] = this.proj(x, y, z);
      return [a * S, b * S];
    };
    const col = (c: RGB, al = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${al})`;
    const lw = 2 * this.dpr;
    this.border(g, S);
    this.holeFx(g, S);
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
    // Flächen im Feld
    for (const z of g.zones) {
      const [x, y] = P(z.x, z.y, 0);
      const al = Math.min(1, z.t) * (0.18 + 0.06 * Math.sin(g.time * 6 + z.x));
      ctx.fillStyle = col(z.c, al);
      ell(x, y, z.r);
      ctx.fill();
      ctx.strokeStyle = col(z.c, al * 2);
      ctx.lineWidth = lw * 0.6;
      ctx.stroke();
      const za = Math.min(1, z.t);
      if (z.kind === 'wind') {
        // Windhose: drei Bögen drehen sich nach innen
        ctx.strokeStyle = col(z.c, za * 0.7);
        ctx.lineWidth = lw * 0.8;
        for (let n = 0; n < 3; n++) {
          const a0 = g.time * 5 + n * 2.1;
          ctx.beginPath();
          for (let t = 0; t <= 1.001; t += 0.1) {
            const rr = z.r * (1 - t * 0.75) * K,
              a = a0 + t * 2.4,
              sx = x + Math.cos(a) * rr,
              sy = y + Math.sin(a) * rr * Q;
            if (t) ctx.lineTo(sx, sy);
            else ctx.moveTo(sx, sy);
          }
          ctx.stroke();
        }
      } else if (z.kind === 'gas') {
        // Giftwolke: fünf weiche Blasen, die langsam wabern
        ctx.fillStyle = col(z.c, za * 0.16);
        for (let n = 0; n < 5; n++) {
          const a = n * 1.26 + g.time * 0.7,
            rr = z.r * 0.45;
          ell(x + Math.cos(a) * rr * K, y + Math.sin(a) * rr * K * Q, z.r * (0.45 + 0.08 * Math.sin(g.time * 2 + n)));
          ctx.fill();
        }
      } else if (z.kind === 'web' || z.kind === 'eweb') {
        // Fangnetz: acht Speichen, zwei Ringe
        ctx.strokeStyle = col(z.c, za * 0.55);
        ctx.lineWidth = lw * 0.5;
        ctx.beginPath();
        for (let n = 0; n < 8; n++) {
          const a = (n * Math.PI) / 4 + z.x;
          ctx.moveTo(x, y);
          ctx.lineTo(x + Math.cos(a) * z.r * K, y + Math.sin(a) * z.r * K * Q);
        }
        ctx.stroke();
        for (const f of [0.4, 0.72]) {
          ell(x, y, z.r * f);
          ctx.stroke();
        }
      }
    }
    // Bastion verankert: fester Energiering um den Rumpf, vier Streben nach aussen
    if (g.braced()) {
      const [x, y] = PA(g.hero.x, g.hero.y, this.heroZ);
      ctx.strokeStyle = 'rgba(150,255,130,0.7)';
      ctx.lineWidth = lw;
      ell(x, y, 13);
      ctx.stroke();
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + Math.PI / 4;
        ctx.moveTo(x + Math.cos(a) * 13 * K, y + Math.sin(a) * 13 * K * Q);
        ctx.lineTo(x + Math.cos(a) * 17 * K, y + Math.sin(a) * 17 * K * Q);
      }
      ctx.stroke();
    }
    // Verwandlung: gestrichelter Energiering dreht sich um den Rumpf
    if (g.hero.ult > 0 && g.phase === 'play') {
      const [x, y] = PA(g.hero.x, g.hero.y, this.heroZ);
      ctx.strokeStyle = col(g.ultC(), 0.6);
      ctx.lineWidth = lw;
      ctx.setLineDash([lw * 2, lw * 1.5]);
      ctx.lineDashOffset = -g.time * 30 * this.dpr;
      ell(x, y, 11);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // Warnungen: Kreis oder Linie, wird dichter bis zum Einschlag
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
          ext = w.kind === 'snipe' ? 200 : w.kind === 'charge' ? 0 : 60;
        const z0 = w.kind === 'snipe' ? 14 : w.kind === 'charge' ? 2 : 15;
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
        if (w.kind === 'strike' || w.kind === 'zap') {
          ctx.beginPath();
          ctx.moveTo(x - w.r * K * 0.4, y);
          ctx.lineTo(x + w.r * K * 0.4, y);
          ctx.moveTo(x, y - w.r * K * 0.3);
          ctx.lineTo(x, y + w.r * K * 0.3);
          ctx.stroke();
        }
      }
    }
    // Fund im Asteroiden: drei Bögen in der Farbe des Inhalts kreisen um den Brocken (Peilung, kein Ring am Boden).
    // Sonden und Asteroiden tragen sonst keine Marke: im freien Sektor gibt es keinen Boden, sie heben sich durch Umriss und Randlicht ab.
    for (const f of g.foes) {
      if (f.dead || !f.sig) continue;
      const c = SIG_C[f.sig];
      const [x, y] = P(f.x, f.y, f.def.ht * 0.5 + (f.def.float ?? 0));
      const q = 0.5 + 0.5 * Math.sin(g.time * 4 + f.id);
      const rr = (f.def.r * 1.5 + 1.5 + q * 1.2) * K,
        a0 = g.time * 1.6 + f.id;
      for (const [w, al] of [
        [lw * 2.6, 0.2 + 0.16 * q],
        [lw * 0.9, 0.95],
      ] as const) {
        ctx.strokeStyle = col(c, al);
        ctx.lineWidth = w;
        ctx.beginPath();
        for (let n = 0; n < 3; n++) {
          const a = a0 + (n * Math.PI * 2) / 3;
          ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
          ctx.arc(x, y, rr, a, a + 1.25);
        }
        ctx.stroke();
      }
    }
    // Ringe: Schockwelle, EMP, Explosionen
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

    // Ereignisse: Energiering im Feld, Ladung als Bogen, Name; Händler mit Feldern und Preisen
    const tag = (s: string, x: number, y: number, c: string) => {
      ctx.font = `700 ${Math.round(9 * this.dpr)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3 * this.dpr;
      ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.strokeText(s, x, y);
      ctx.fillStyle = c;
      ctx.fillText(s, x, y);
    };
    for (const e of g.events) {
      const c = EVENTS[e.kind].c;
      if (e.pads) {
        for (const p of e.pads) {
          const [x, y] = P(p.x, p.y, 1);
          ctx.strokeStyle = col(c, p.sold ? 0.2 : 0.8);
          ctx.lineWidth = lw * 1.4;
          ctx.strokeRect(x - 6 * K, y - 6 * K * Q, 12 * K, 12 * K * Q);
          if (p.q > 0 && !p.sold) {
            ctx.fillStyle = col(c, 0.35);
            ctx.fillRect(x - 6 * K, y - 6 * K * Q, 12 * K * Math.min(1, p.q / EVENT.hold), 12 * K * Q);
          }
          if (!p.sold) {
            tag(WARES[p.ware].name, x, y - 9 * K * Q, col(c));
            tag(`${p.price} ¢`, x, y + 3 * K * Q, save.credits >= p.price ? '#ffffff' : '#ff6a5a');
          }
        }
        if (!e.done) {
          const [x, y] = P(e.x, e.y, 30);
          tag(EVENTS[e.kind].name, x, y, col(c));
        }
        continue;
      }
      if (e.done) continue;
      const [x, y] = P(e.x, e.y, 1);
      glow(c, 10);
      ctx.strokeStyle = col(c, 0.5 + 0.2 * Math.sin(g.time * 4));
      ctx.lineWidth = lw * 1.4;
      ell(x, y, EVENT.r);
      ctx.stroke();
      if (e.q > 0) {
        ctx.strokeStyle = col(c);
        ctx.lineWidth = lw * 2.4;
        ctx.beginPath();
        ctx.ellipse(x, y, EVENT.r * K, EVENT.r * K * Q, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, e.q / EVENT.hold));
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      const [tx, ty] = P(e.x, e.y, e.kind === 'shrine' ? 32 : 20);
      tag(EVENTS[e.kind].name, tx, ty, col(c));
    }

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
    // Beute: Chips, Fragmente, Skillpunkte, Boosts
    for (const p of g.pickups) {
      if (p.kind === 'repair') continue;
      const c = g.pickColor(p.kind);
      const bob = Math.sin(g.time * 4 + p.x) * 1.2;
      const [x, y] = P(p.x, p.y, (p.kind === 'cr' ? 2 : 4) + bob);
      if (p.t < 4 && Math.floor(p.t * 6) % 2) continue;
      if (p.kind === 'cr') {
        // Credit-Chip: kleines Sechseck, dreht sich
        const r = 1.1 * K * (0.8 + Math.min(1, (p.v ?? 5) / 30) * 0.5),
          sq = Math.abs(Math.cos(g.time * 5 + p.x));
        ctx.fillStyle = col(c);
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          ctx.lineTo(x + Math.cos(a) * r * (0.35 + 0.65 * sq), y + Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        continue;
      }
      if (p.kind === 'gun' && p.w) {
        // Waffenfund: Strahl und drehender Rahmen in der Farbe der Seltenheit, Name darüber
        const hex = RARE[rareOf(p.w)]!.c;
        const rc: RGB = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
        const [bx, by] = P(p.x, p.y, 46);
        const gr = ctx.createLinearGradient(x, y, bx, by);
        gr.addColorStop(0, col(rc, 0.5));
        gr.addColorStop(1, col(rc, 0));
        ctx.fillStyle = gr;
        ctx.fillRect(x - 1 * K, by, 2 * K, y - by);
        glow(rc, 12);
        const a = g.time * 2;
        ctx.strokeStyle = col(rc);
        ctx.lineWidth = lw * 1.3;
        ctx.beginPath();
        for (let k = 0; k < 4; k++) ctx.lineTo(x + Math.cos(a + (k * Math.PI) / 2) * 3.4 * K, y + Math.sin(a + (k * Math.PI) / 2) * 2.6 * K);
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = col(rc);
        ctx.fillRect(x - 1.2 * K, y - 0.5 * K, 2.4 * K, 1 * K);
        ctx.shadowBlur = 0;
        ctx.font = `700 ${Math.round(9 * this.dpr)}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3 * this.dpr;
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        const name = WEAPONS[p.w].name,
          tag = g.gunTag(p.w),
          ny = y - 5 * K - (tag ? 9 * this.dpr : 0);
        ctx.strokeText(name, x, ny);
        ctx.fillStyle = hex;
        ctx.fillText(name, x, ny);
        // was der Fund bringt: Stern, Leihgabe oder Tausch
        if (tag) {
          ctx.font = `600 ${Math.round(7 * this.dpr)}px "JetBrains Mono", monospace`;
          ctx.strokeText(tag, x, y - 5 * K);
          ctx.fillStyle = 'rgba(235,242,250,0.9)';
          ctx.fillText(tag, x, y - 5 * K);
        }
        continue;
      }
      glow(c, 12);
      ctx.fillStyle = col(c);
      if (p.kind === 'frag' || p.kind === 'core' || p.kind === 'relic') {
        // Beute-Strahl macht Wertvolles von weitem sichtbar
        const [bx, by] = P(p.x, p.y, 40);
        const gr = ctx.createLinearGradient(x, y, bx, by);
        gr.addColorStop(0, col(c, 0.45));
        gr.addColorStop(1, col(c, 0));
        ctx.fillStyle = gr;
        ctx.fillRect(x - 0.7 * K, by, 1.4 * K, y - by);
        ctx.fillStyle = col(c);
      }
      ctx.beginPath();
      if (p.kind === 'sp' || p.kind === 'star') {
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2 - Math.PI / 2,
            r = (k % 2 ? 1.1 : 2.6) * K;
          ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
      } else if (p.kind === 'relic') {
        // Relikt: Sechseck-Rahmen dreht sich um einen Kern
        const a = g.time * 1.5;
        for (let k = 0; k < 6; k++) ctx.lineTo(x + Math.cos(a + (k * Math.PI) / 3) * 3.2 * K, y + Math.sin(a + (k * Math.PI) / 3) * 3.2 * K * 0.8);
        ctx.closePath();
        ctx.strokeStyle = col(c);
        ctx.lineWidth = lw * 1.2;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y - 1.6 * K);
        ctx.lineTo(x + 1.1 * K, y);
        ctx.lineTo(x, y + 1.6 * K);
        ctx.lineTo(x - 1.1 * K, y);
      } else if (p.kind === 'core') {
        const a = g.time * 3;
        for (let k = 0; k < 4; k++) ctx.lineTo(x + Math.cos(a + (k * Math.PI) / 2) * 2.4 * K, y + Math.sin(a + (k * Math.PI) / 2) * 2.4 * K);
      } else {
        ctx.moveTo(x, y - 2.6 * K);
        ctx.lineTo(x + 1.8 * K, y);
        ctx.lineTo(x, y + 2.6 * K);
        ctx.lineTo(x - 1.8 * K, y);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    this.guide(g, S, P);
    // Hiebe der Säge und der Gegner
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
    // Strahlen und Blitze: absolute Höhen
    for (const bo of g.bolts) {
      const fade = bo.t / bo.life;
      glow(bo.c, 16);
      for (const [w, al] of [
        [lw * (bo.w ?? 1) * 3, 0.3 * fade],
        [lw * (bo.w ?? 1), fade],
      ] as const) {
        ctx.strokeStyle = col(bo.pts.length > 2 ? bo.c : [Math.min(255, bo.c[0] + 60), Math.min(255, bo.c[1] + 60), Math.min(255, bo.c[2] + 60)], al);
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
    // Schild um das Schiff
    if (h.shield > 0 && g.phase === 'play') {
      const [x, y] = PA(h.x, h.y, g.hz + 9);
      const fl = h.shield < 0.6 && Math.floor(g.time * 16) % 2 ? 0.3 : 1;
      ctx.strokeStyle = `rgba(120,220,255,${0.45 * fl})`;
      ctx.fillStyle = `rgba(70,170,255,${0.07 * fl})`;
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
    // Kryo: gefrorene Sonden in einer Eishülle, Kälte als Bogen um den Rumpf
    for (const f of g.foes) {
      if (f.dead || (!f.frz && !f.chill)) continue;
      const [x, y] = P(f.x, f.y, f.def.ht * 0.5 + (f.def.float ?? 0));
      if ((f.frz ?? 0) > 0) {
        ctx.fillStyle = 'rgba(170,230,255,0.22)';
        ctx.strokeStyle = 'rgba(220,245,255,0.85)';
        ctx.lineWidth = lw * 0.7;
        ctx.beginPath();
        ctx.ellipse(x, y, (f.def.r + 2) * K, (f.def.ht * 0.6 + 3) * K, 0, 0, 7);
        ctx.fill();
        ctx.stroke();
      } else if ((f.chill ?? 0) > 0.05) {
        const [bx, by] = [x, y];
        ctx.strokeStyle = 'rgba(170,230,255,0.8)';
        ctx.lineWidth = lw * 0.8;
        ctx.beginPath();
        ctx.ellipse(bx, by, (f.def.r + 3) * K, (f.def.r + 3) * K * Q, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, f.chill!));
        ctx.stroke();
      }
    }
    // Bastion: Schutzwälle als leuchtende Fläche
    for (const w of g.walls) {
      const nx = Math.cos(w.a),
        ny = Math.sin(w.a),
        hl = w.len / 2,
        x1 = w.x + ny * hl,
        y1 = w.y - nx * hl,
        x2 = w.x - ny * hl,
        y2 = w.y + nx * hl,
        al = Math.min(1, w.t) * (0.75 + 0.1 * Math.sin(g.time * 8));
      const [ax, ay] = P(x1, y1, 0),
        [bx, by] = P(x2, y2, 0),
        [cx, cy] = P(x2, y2, 16),
        [dx, dy] = P(x1, y1, 16);
      const c: RGB = w.aug === 2 ? [150, 230, 255] : w.aug === 1 ? [255, 200, 120] : [190, 130, 255];
      ctx.fillStyle = col(c, 0.18 * al);
      ctx.strokeStyle = col(c, 0.9 * al);
      ctx.lineWidth = lw * 0.8;
      glow(c, 10);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.lineTo(cx, cy);
      ctx.lineTo(dx, dy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = col(c, 0.35 * al);
      ctx.beginPath();
      for (const q of [0.33, 0.66]) {
        const [px, py] = P(x1 + (x2 - x1) * q, y1 + (y2 - y1) * q, 0),
          [qx, qy] = P(x1 + (x2 - x1) * q, y1 + (y2 - y1) * q, 16);
        ctx.moveTo(px, py);
        ctx.lineTo(qx, qy);
      }
      ctx.stroke();
    }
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
    // Pixel-Ebene in Puffer-Auflösung: Rauch, Feuer, Geschosse und Partikel. Zehnmal weniger Pixel als der
    // Bildschirm, am Ende ein scharfes Hochskalieren. Darum bleiben auch über tausend Schüsse flüssig.
    const fc = this.fxc,
      fx = this.fx,
      iS = 1 / S;
    if (fc.width !== this.cols || fc.height !== this.rows) {
      fc.width = this.cols;
      fc.height = this.rows;
    }
    fx.setTransform(1, 0, 0, 1, 0, 0);
    fx.clearRect(0, 0, fc.width, fc.height);
    this.jets(g);
    fx.lineCap = 'round';
    if (g.puffs.length) {
      fx.setTransform(1, 0, 0, 1, 0, 0);
      // Rauch: dunkler Kern, hellere Kappe oben links, wächst und verblasst
      for (const tone of [0, 1] as const) {
        for (const s of g.puffs) {
          if (s.k !== tone) continue;
          const q = s.t / s.life,
            [x, y] = PA(s.x, s.y, s.z),
            r = (s.r * K) * iS;
          fx.globalAlpha = (1 - q) * 0.55 * Math.min(1, s.t * 10);
          fx.fillStyle = tone ? '#4c4c54' : '#24242a';
          fx.beginPath();
          fx.arc(x * iS, y * iS, r, 0, 7);
          fx.fill();
          fx.fillStyle = tone ? '#77777f' : '#3c3c44';
          fx.beginPath();
          fx.arc(x * iS - r * 0.25, y * iS - r * 0.3, r * 0.6, 0, 7);
          fx.fill();
        }
      }
      // Feuerball: additiv, von Weissgelb über Orange zu Dunkelrot
      fx.globalCompositeOperation = 'lighter';
      for (const s of g.puffs) {
        if (s.k !== 2) continue;
        const q = s.t / s.life,
          [x, y] = PA(s.x, s.y, s.z);
        fx.globalAlpha = (1 - q) * 0.9;
        fx.fillStyle = q < 0.3 ? '#ffe7a0' : q < 0.6 ? '#ff9636' : '#b03c18';
        fx.beginPath();
        fx.arc(x * iS, y * iS, s.r * K * iS, 0, 7);
        fx.fill();
      }
      fx.globalCompositeOperation = 'source-over';
      fx.globalAlpha = 1;
    }
    // Geschosse: gleiche Farbe und Stärke in einem Pfad; Leuchten als breite, schwache Linie darunter.
    // So bleiben auch Hunderte Schüsse billig.
    const LB = this.lineB,
      DB = this.dotB,
      RB = this.rectB;
    for (const a of LB.values()) a.length = 0;
    for (const a of DB.values()) a.length = 0;
    for (const a of RB.values()) a.length = 0;
    const tips = this.tipB;
    tips.length = 0;
    const add = (m: Map<number, number[]>, key: number): number[] => {
      let a = m.get(key);
      if (!a) m.set(key, (a = []));
      return a;
    };
    for (const p of g.projs) {
      const [x, y] = PA(p.x, p.y, p.z);
      const sz = (p.sz ?? 1) * K,
        ck = (p.c[0] << 16) | (p.c[1] << 8) | p.c[2];
      const kd = p.kind;
      if (kd === 'bolt' || kd === 'gat' || kd === 'pellet' || kd === 'e' || kd === 'blade' || kd === 'needle') {
        const tl = kd === 'gat' ? 0.05 : kd === 'pellet' ? 0.025 : kd === 'needle' ? 0.02 : 0.035;
        const [x1, y1] = PA(p.x - p.vx * tl, p.y - p.vy * tl, p.z);
        add(LB, ck * 4 + (kd === 'pellet' || kd === 'needle' ? 0 : kd === 'e' ? 2 : 1)).push(x1, y1, x, y);
        if (kd === 'e' || kd === 'needle') tips.push(x, y);
      } else if (kd === 'rocket' || kd === 'erocket') add(RB, kd === 'erocket' ? 0xff7a50 : 0xffd27a).push(x - sz * 0.9, y - sz * 0.9, sz * 1.8, sz * 1.8);
      else if (kd === 'drone') add(RB, ck).push(x - sz, y - sz * 0.5, sz * 2, sz);
      else if (kd === 'crawl' || kd === 'anchor' || kd === 'meteor') {
        if (p.kind === 'crawl') {
          // Spinnling: dunkler Körper, sechs zappelnde Beine, Auge in Waffenfarbe
          const a = Math.atan2(p.vy, p.vx),
            wig = Math.sin(g.time * 30 + p.x) * 0.4,
            s2 = p.sz ?? 1;
          ctx.strokeStyle = '#1c1f28';
          ctx.lineWidth = lw * 0.6;
          ctx.beginPath();
          for (const sd of [-1, 1])
            for (const o of [-0.6, 0, 0.6]) {
              const la = a + sd * (Math.PI / 2 + o + wig * sd);
              ctx.moveTo(x, y);
              ctx.lineTo(x + Math.cos(la) * 1.7 * K * s2, y + Math.sin(la) * 1.7 * K * s2 * Q);
            }
          ctx.stroke();
          ctx.fillStyle = '#2a2e3a';
          ctx.beginPath();
          ctx.ellipse(x, y, K * s2, 0.8 * K * s2, 0, 0, 7);
          ctx.fill();
          ctx.fillStyle = col(p.c);
          ctx.fillRect(x + Math.cos(a) * 0.6 * K * s2 - lw * 0.4, y + Math.sin(a) * 0.5 * K * s2 - lw * 0.4, lw * 0.8, lw * 0.8);
        } else if (p.kind === 'anchor') {
          // Kettenanker: Kette zum Schiff, Kopf mit zwei Flunken
          const [hx, hy] = PA(h.x, h.y, g.hz + 11);
          ctx.strokeStyle = 'rgba(200,210,225,0.85)';
          ctx.lineWidth = lw * 0.7;
          ctx.setLineDash([lw * 1.2, lw * 0.8]);
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(x, y);
          ctx.stroke();
          ctx.setLineDash([]);
          const a = Math.atan2(y - hy, x - hx);
          ctx.fillStyle = '#cfd6e2';
          ctx.beginPath();
          ctx.moveTo(x + Math.cos(a) * 2 * K, y + Math.sin(a) * 2 * K);
          ctx.lineTo(x + Math.cos(a + 2.4) * 1.7 * K, y + Math.sin(a + 2.4) * 1.7 * K);
          ctx.lineTo(x - Math.cos(a) * 0.5 * K, y - Math.sin(a) * 0.5 * K);
          ctx.lineTo(x + Math.cos(a - 2.4) * 1.7 * K, y + Math.sin(a - 2.4) * 1.7 * K);
          ctx.closePath();
          ctx.fill();
        } else if (p.kind === 'meteor') {
          // Glutkugel: heller Kern, glühender Rand, Funken dahinter
          const r = (p.sz ?? 2) * 1.3 * K;
          glow([255, 120, 40], 16);
          const gr = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
          gr.addColorStop(0, '#fff2c0');
          gr.addColorStop(0.45, '#ffa040');
          gr.addColorStop(1, 'rgba(190,40,10,0.85)');
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, 7);
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = 'rgba(255,170,70,0.8)';
          const L = Math.hypot(p.vx, p.vy) || 1;
          for (let n = 1; n <= 3; n++) {
            const d = r * (0.9 + n * 0.7) + Math.sin(g.time * 20 + n) * K * 0.4;
            ctx.fillRect(x - (p.vx / L) * d - lw * 0.5, y - (p.vy / L) * d * Q - lw * 0.5, lw, lw);
          }
        }
      } else add(DB, ck).push(x, y, (kd === 'orb' ? 1.4 : 1.2) * sz);
    }
    const rgb = (ck: number): RGB => [(ck >> 16) & 255, (ck >> 8) & 255, ck & 255];
    fx.setTransform(iS, 0, 0, iS, 0, 0);
    const LW = [Math.max(S, lw * 0.75), Math.max(S, lw * 1.2), Math.max(S, lw * 1.6)];
    // Detailstufe: bei sehr vielen Schüssen ohne Schimmer, im Getümmel fällt er nicht auf
    const shine = g.projs.length < 350;
    for (const [key, a] of LB) {
      if (!a.length) continue;
      const c = rgb(Math.floor(key / 4)),
        w = LW[key % 4]!;
      fx.beginPath();
      for (let n = 0; n < a.length; n += 4) {
        fx.moveTo(a[n]!, a[n + 1]!);
        fx.lineTo(a[n + 2]!, a[n + 3]!);
      }
      if (shine) {
        fx.strokeStyle = col(c, 0.25);
        fx.lineWidth = w * 3;
        fx.stroke();
      }
      fx.strokeStyle = col(c);
      fx.lineWidth = w;
      fx.stroke();
    }
    for (const [ck, a] of DB) {
      if (!a.length) continue;
      const c = rgb(ck);
      for (const [f, al] of [
        [2, 0.22],
        [1, 1],
      ] as const) {
        if (f === 2 && !shine) continue;
        fx.beginPath();
        for (let n = 0; n < a.length; n += 3) {
          fx.moveTo(a[n]! + a[n + 2]! * f, a[n + 1]!);
          fx.arc(a[n]!, a[n + 1]!, a[n + 2]! * f, 0, 7);
        }
        fx.fillStyle = col(c, al);
        fx.fill();
      }
    }
    for (const [ck, a] of RB) {
      if (!a.length) continue;
      fx.fillStyle = col(rgb(ck));
      for (let n = 0; n < a.length; n += 4) fx.fillRect(a[n]!, a[n + 1]!, a[n + 2]!, a[n + 3]!);
    }
    fx.fillStyle = '#fff';
    for (let n = 0; n < tips.length; n += 2) fx.fillRect(tips[n]! - lw * 0.4, tips[n + 1]! - lw * 0.4, lw * 0.8, lw * 0.8);
    // Partikel: nach Farbe und Deckkraft gebündelt
    const PB = this.partB;
    for (const a of PB.values()) a.length = 0;
    for (const p of g.parts) {
      const [x, y] = P(p.x, p.y, p.z);
      add(PB, (((p.c[0] << 16) | (p.c[1] << 8) | p.c[2]) * 4) + Math.min(3, Math.floor(p.t * 8))).push(x, y);
    }
    const ps = Math.max(S, 2.5 * this.dpr);
    for (const [key, a] of PB) {
      if (!a.length) continue;
      fx.globalAlpha = ((key % 4) + 1) / 4;
      fx.fillStyle = col(rgb(Math.floor(key / 4)));
      for (let n = 0; n < a.length; n += 2) fx.fillRect(a[n]! - ps / 2, a[n + 1]! - ps / 2, ps, ps);
    }
    fx.globalAlpha = 1;
    ctx.drawImage(fc, 0, 0, this.cols * S, this.rows * S);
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
    // im Hangar ist die Szene nur Kulisse: keine Namensschilder
    for (const l of g.phase === 'hangar' ? [] : g.labels()) {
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
    const bo = g.bossBar();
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
      ctx.fillText((g.room.boss ? g.room.name : bo.rv ? `Rivale · ${MECHS[bo.rv.mech].name}${bo.rv.ult > 0 ? ' · verwandelt' : ''}` : `Wächter · ${bo.def.name}`).toUpperCase() + (bo.elite.length ? ` · ${bo.elite.map((a) => AFFIXES[a].name.toUpperCase()).join(' ')}` : ''), W / 2, by0 - 9 * this.dpr);
    }
    // Warnzeichen und Zahlen
    ctx.font = `700 ${Math.round(12 * this.dpr)}px "JetBrains Mono", monospace`;
    ctx.lineWidth = 3 * this.dpr;
    ctx.strokeStyle = 'rgba(0,0,0,0.75)';
    for (const w of g.windups()) {
      const [x, y] = P(w.x, w.y, w.z);
      ctx.fillStyle = '#ff7850';
      ctx.strokeText('!', x, y);
      ctx.fillText('!', x, y);
    }
    const fN = `700 ${Math.round(12 * this.dpr)}px "JetBrains Mono", monospace`,
      fB = `800 ${Math.round(15 * this.dpr)}px "JetBrains Mono", monospace`;
    let cf = '';
    for (const t of g.texts) {
      const [x, y] = P(t.x, t.y, t.z),
        f = t.big ? fB : fN;
      if (f !== cf) ctx.font = cf = f;
      ctx.fillStyle = col(t.c, Math.min(1, t.t * 3));
      ctx.strokeText(t.s, x, y);
      ctx.fillText(t.s, x, y);
    }
    this.arrows(g, P);
  }
}
