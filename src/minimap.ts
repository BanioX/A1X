// Minimap oben rechts: Rand des Sektors und Gesteinsbrocken einmal je Sektor vorgezeichnet, darüber Wurmloch, Weg, Asteroiden mit Beute, Sonden und Schiff.
// Antippen schaltet zwischen klein und gross. Lange Sektoren zeigen einen Ausschnitt um das Schiff, der mitläuft.
import type { Game } from './game';
import { CRATE_C, SIG_C, isCrate } from './loot';
import { EVENTS } from './events';
import { AFFIXES } from './foes';

/** Kartenpixel je 8 Welteinheiten */
const S = 3;
/** Höchstens so hoch wie breit (mal diesen Faktor), klein und gross; längere Karten werden zum mitlaufenden Ausschnitt */
const TALL = { small: 1.15, big: 1.5 };

export class MiniMap {
  private base = document.createElement('canvas');
  private ctx: CanvasRenderingContext2D;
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

  /** Offenes Feld: Rand als Linie (am Wurmloch offen), ein schwaches Raster für den Massstab, Brocken und Bojen */
  private bake(g: Game): void {
    const r = g.room,
      k = S / 8,
      w = Math.max(S, Math.round(r.w * k)),
      h = Math.max(S, Math.round(r.h * k));
    this.base.width = this.cv.width = w;
    this.base.height = this.cv.height = h;
    this.viewH = 0;
    const c = this.base.getContext('2d')!;
    c.clearRect(0, 0, w, h);
    c.fillStyle = 'rgba(4,7,14,0.55)';
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(140,180,220,0.16)';
    for (let y = 15; y < h - 3; y += 15) for (let x = 15; x < w - 3; x += 15) c.fillRect(x, y, 1, 1);
    for (const p of r.props) {
      const x = Math.round(p.x * k),
        y = Math.round(p.y * k);
      if (p.r) {
        const q = Math.max(1, Math.round(p.r * k * 0.8));
        c.fillStyle = p.light ? '#6a86a8' : '#5c6472';
        c.fillRect(x - q, y - q, q * 2, q * 2);
        c.fillStyle = p.light ? '#9fd8ff' : '#8a93a6';
        c.fillRect(x - q, y - q, q, q);
      } else if (p.light) {
        c.fillStyle = '#7fd4ff';
        c.fillRect(x, y, 1, 1);
      }
    }
    // Rand: an der Oberkante bleibt das Wurmloch frei
    const gx = Math.round(r.gateX * k);
    c.fillStyle = 'rgba(95,232,255,0.6)';
    c.fillRect(0, 0, 1, h);
    c.fillRect(w - 1, 0, 1, h);
    c.fillRect(0, h - 1, w, 1);
    c.fillRect(0, 0, Math.max(0, gx - 5), 1);
    c.fillRect(gx + 5, 0, Math.max(0, w - gx - 5), 1);
  }

  draw(g: Game): void {
    if (!g.room) return;
    // Im Bosskampf klappt die Karte von selbst ein, damit Boss und Lebensbalken frei sind
    if (g.room !== this.room) {
      this.room = g.room;
      this.bake(g);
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
    // Ausschnitt: so hoch, wie es die Grösse erlaubt, das Schiff etwas unter der Mitte (der Weg führt nach oben)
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
    // Weg zum Wurmloch
    if (g.gateOpen) {
      c.fillStyle = 'rgba(95,232,255,0.85)';
      g.exitPath.forEach(([x, y], i) => {
        if (i % 2 === 0) c.fillRect(Math.round(x * k) - 1, Math.round(y * k - oy) - 1, 2, 2);
      });
    }
    // Wurmloch: zu ein schwacher violetter Riss, offen ein heller Wirbel mit dunkler Mitte.
    // Liegt es ausserhalb des Ausschnitts, zeigt ein Pfeil oben die Richtung.
    const gx = Math.round(g.room.gateX * k);
    c.fillStyle = g.gateOpen ? (blink ? '#eaffff' : '#5fe8ff') : '#7a6ad8';
    if (oy <= 0) {
      if (g.gateOpen) {
        c.fillRect(gx - 4, 0, 8, 1);
        c.fillRect(gx - 5, 1, 10, 3);
        c.fillRect(gx - 3, 4, 6, 1);
        c.fillStyle = '#04070e';
        c.fillRect(gx - 2, 1, 4, 2);
      } else c.fillRect(gx - 1, 0, 2, 4);
    } else {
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
    // Beute, Waffenfunde gross in Pink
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
    // Asteroiden mit Beute und Sonden
    for (const f of g.foes) {
      if (f.dead) continue;
      // Asteroid: grauer Brocken mit abgeschrägten Ecken, innen leuchtet die Farbe des Inhalts; die Geode gross und blinkend
      if (isCrate(f.kind)) {
        const col = f.sig ? SIG_C[f.sig] : CRATE_C[f.kind as keyof typeof CRATE_C],
          big = f.kind === 'vault',
          r = big ? 3 : 2,
          x = Math.round(f.x * k),
          y = Math.round(f.y * k - oy);
        c.fillStyle = '#8a8f9c';
        c.fillRect(x - r, y - r - 1, r * 2, r * 2 + 2);
        c.fillRect(x - r - 1, y - r, r * 2 + 2, r * 2);
        c.fillStyle = big && !blink ? '#fff' : `rgb(${col[0]},${col[1]},${col[2]})`;
        c.fillRect(x - r + 1, y - r + 1, r * 2 - 2, r * 2 - 2);
        continue;
      }
      if (f.def.blast) {
        dot(f.x, f.y, 1, '#ff7a30');
        continue;
      }
      if (!g.seen(f)) continue;
      // Sonden: immer rot (dunkler Rand), Elite mit Rand in ihrer Farbe, Wächter gross
      if (f.def.ai === 'boss') dot(f.x, f.y, 5, '#ff3a30', '#000');
      else if (f.elite.length) {
        const a = AFFIXES[f.elite[0]!].c;
        dot(f.x, f.y, 3, '#ff2a1a', `rgb(${a[0]},${a[1]},${a[2]})`);
      } else dot(f.x, f.y, 2.5, '#ff4a3a', '#000');
    }
    // Schiff mit Blickrichtung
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
