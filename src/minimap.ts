// Minimap oben rechts: Gelände einmal je Raum vorgebacken, darüber Schleuse, Weg, Kisten, Gegner und Mech.
// Antippen schaltet zwischen klein und gross. Lange Karten zeigen einen Ausschnitt um den Mech, der mitläuft.
import type { Game } from './game';
import { CRATE_C, SIG_C, isCrate } from './loot';
import { EVENTS } from './events';
import { AFFIXES } from './foes';
import type { Terrain } from './terrain';

const S = 3;
/** Höchstens so hoch wie breit (mal diesen Faktor), klein und gross; längere Karten werden zum mitlaufenden Ausschnitt */
const TALL = { small: 1.15, big: 1.5 };

export class MiniMap {
  private base = document.createElement('canvas');
  private ctx: CanvasRenderingContext2D;
  private terr: Terrain | null = null;
  private n = 0;
  private room: unknown = null;
  private fight = false;
  private wasFold = false;
  /** sichtbare Zeilen (Pixel) des Ausschnitts und oberste Zeile */
  private viewH = 0;
  private y0 = 0;

  constructor(private cv: HTMLCanvasElement) {
    this.ctx = cv.getContext('2d')!;
    cv.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      // eingeklappt (Bosskampf): Antippen klappt auf, sonst klein ↔ gross
      if (cv.classList.contains('fold')) cv.classList.remove('fold');
      else cv.classList.toggle('big');
      this.viewH = 0;
    });
  }

  private bake(T: Terrain, floor: [number, number, number]): void {
    this.terr = T;
    const w = T.cols * S,
      h = T.rows * S;
    this.base.width = this.cv.width = w;
    this.base.height = this.cv.height = h;
    this.viewH = 0;
    const g = this.base.getContext('2d')!;
    const img = g.createImageData(w, h),
      d = img.data;
    const mx = Math.max(1, T.maxL);
    for (let r = 0; r < T.rows; r++)
      for (let c = 0; c < T.cols; c++) {
        const n = r * T.cols + c,
          v = T.at(n);
        let col: [number, number, number];
        if (T.isWall(n)) col = [16, 20, 28];
        else if (T.isPit(n)) col = [3, 4, 6];
        else {
          const k = 0.32 + 0.5 * (v / mx);
          col = [floor[0] * k, floor[1] * k, floor[2] * k];
        }
        for (let y = 0; y < S; y++)
          for (let x = 0; x < S; x++) {
            const p = ((r * S + y) * w + c * S + x) * 4;
            // Kanten zwischen Ebenen dunkel absetzen
            const edge = !T.isWall(n) && !T.isPit(n) && ((x === 0 && c > 0 && T.at(n - 1) !== v) || (y === 0 && r > 0 && T.at(n - T.cols) !== v));
            const e = edge ? 0.55 : 1;
            d[p] = col[0] * e;
            d[p + 1] = col[1] * e;
            d[p + 2] = col[2] * e;
            d[p + 3] = 235;
          }
      }
    g.putImageData(img, 0, 0);
  }

  draw(g: Game): void {
    const T = g.terr;
    if (!T || !g.room) return;
    if (T !== this.terr) this.bake(T, g.th.floorRGB);
    // Im Bosskampf klappt die Karte von selbst ein, damit Boss und Lebensbalken frei sind
    if (g.room !== this.room) {
      this.room = g.room;
      this.cv.classList.toggle('fold', !!g.room.boss);
      if (g.room.boss) this.cv.classList.remove('big');
      this.fight = false;
    }
    // Wächter wach: Karte klappt ein, danach wieder wie vorher
    const fight = !g.room.boss && !!g.bossBar();
    if (fight !== this.fight) {
      this.fight = fight;
      if (fight) {
        this.wasFold = this.cv.classList.contains('fold');
        this.cv.classList.add('fold');
        this.cv.classList.remove('big');
      } else this.cv.classList.toggle('fold', this.wasFold);
    }
    // jedes zweite Bild reicht
    if (this.n++ % 2) return;
    const c = this.ctx,
      k = S / 8,
      W = this.base.width,
      H = this.base.height;
    // Ausschnitt: so hoch, wie es die Grösse erlaubt, der Mech etwas unter der Mitte (der Weg führt nach oben)
    const vh = Math.min(H, Math.round(W * (this.cv.classList.contains('big') ? TALL.big : TALL.small)));
    const want = g.hero.y * k - vh * 0.55;
    if (vh !== this.viewH) {
      this.viewH = vh;
      this.cv.height = vh;
      this.y0 = want;
    }
    this.y0 = Math.max(0, Math.min(H - vh, Math.round(this.y0 + (want - this.y0) * 0.2)));
    const oy = this.y0;
    c.clearRect(0, 0, W, vh);
    c.drawImage(this.base, 0, oy, W, vh, 0, 0, W, vh);
    const dot = (x: number, y: number, r: number, col: string, line = '') => {
      const px = Math.round(x * k - r),
        py = Math.round(y * k - oy - r);
      if (line) {
        c.fillStyle = line;
        c.fillRect(px - 1, py - 1, r * 2 + 2, r * 2 + 2);
      }
      c.fillStyle = col;
      c.fillRect(px, py, r * 2, r * 2);
    };
    const blink = Math.floor(g.time * 4) % 2 === 0;
    // Weg zur Schleuse
    if (g.gateOpen) {
      c.fillStyle = 'rgba(95,232,255,0.85)';
      g.exitPath.forEach(([x, y], i) => {
        if (i % 2 === 0) c.fillRect(Math.round(x * k) - 1, Math.round(y * k - oy) - 1, 2, 2);
      });
    }
    // Schleuse; liegt sie ausserhalb des Ausschnitts, zeigt ein Pfeil oben die Richtung
    c.fillStyle = g.gateOpen ? (blink ? '#6aff7a' : '#2fae48') : '#ff3a30';
    const gx = Math.round(g.room.gateX * k);
    if (oy <= 0) c.fillRect(gx - 4, 0, 8, 3);
    else {
      c.beginPath();
      c.moveTo(gx, 0);
      c.lineTo(gx + 5, 5);
      c.lineTo(gx - 5, 5);
      c.fill();
    }
    // Rand: hier geht die Karte weiter
    if (vh < H) {
      c.fillStyle = 'rgba(95,232,255,0.5)';
      if (oy > 0) c.fillRect(0, 0, W, 1);
      if (oy + vh < H) c.fillRect(0, vh - 1, W, 1);
    }
    // Beute am Boden, Waffenfunde gross in Pink
    for (const p of g.pickups) if (p.kind === 'cr' || p.kind === 'frag' || p.kind === 'sp') dot(p.x, p.y, 1, p.kind === 'cr' ? '#ffc23a' : p.kind === 'frag' ? '#c88cff' : '#fff2a0');
    for (const p of g.pickups) if (p.kind === 'gun') dot(p.x, p.y, 2.5, '#ff5fb4', '#fff');
    // Ereignisse: Raute in ihrer Farbe
    for (const e of g.events) {
      if (e.done && !e.pads) continue;
      const [r, gg, b] = EVENTS[e.kind].c;
      const x = e.x * k,
        y = e.y * k - oy;
      c.fillStyle = blink ? '#fff' : `rgb(${r},${gg},${b})`;
      c.beginPath();
      c.moveTo(x, y - 4);
      c.lineTo(x + 4, y);
      c.lineTo(x, y + 4);
      c.lineTo(x - 4, y);
      c.fill();
    }
    // Kisten und Gegner
    for (const f of g.foes) {
      if (f.dead) continue;
      // Kisten: Quadrat mit goldenem Rand, innen die Farbe des Inhalts; Tresor gross und blinkend
      if (isCrate(f.kind)) {
        const col = f.sig ? SIG_C[f.sig] : CRATE_C[f.kind as keyof typeof CRATE_C];
        dot(f.x, f.y, f.kind === 'vault' ? 3.5 : 2.5, f.kind === 'vault' && !blink ? '#fff' : `rgb(${col[0]},${col[1]},${col[2]})`, '#ffc23a');
        continue;
      }
      if (f.def.blast) {
        dot(f.x, f.y, 1, '#ff7a30');
        continue;
      }
      if (!g.seen(f)) continue;
      // Gegner: immer rot (dunkler Rand), Elite mit Rand in ihrer Farbe, Boss gross
      if (f.def.ai === 'boss') dot(f.x, f.y, 5, '#ff3a30', '#000');
      else if (f.elite.length) {
        const a = AFFIXES[f.elite[0]!].c;
        dot(f.x, f.y, 3, '#ff2a1a', `rgb(${a[0]},${a[1]},${a[2]})`);
      } else dot(f.x, f.y, 2.5, '#ff4a3a', '#000');
    }
    // Mech mit Blickrichtung
    const h = g.hero;
    c.strokeStyle = '#5fe8ff';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(h.x * k, h.y * k - oy);
    c.lineTo(h.x * k + Math.cos(h.a) * 7, h.y * k - oy + Math.sin(h.a) * 7);
    c.stroke();
    dot(h.x, h.y, 2.5, '#eaffff', '#0a3040');
  }
}
