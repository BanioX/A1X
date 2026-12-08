// Minimap oben rechts: Gelände einmal je Raum vorgebacken, darüber Schleuse, Weg, Kisten, Gegner und Mech.
// Antippen schaltet zwischen klein und gross (im Bosskampf eingeklappt bis zum Antippen).
import type { Game } from './game';
import { AFFIXES, FOES } from './foes';
import { MATS } from './models';
import type { Terrain } from './terrain';

const S = 3;

export class MiniMap {
  private base = document.createElement('canvas');
  private ctx: CanvasRenderingContext2D;
  private terr: Terrain | null = null;
  private themeKey = '';
  private n = 0;
  private room: unknown = null;

  constructor(private cv: HTMLCanvasElement) {
    this.ctx = cv.getContext('2d')!;
    cv.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      // eingeklappt (Bosskampf): Antippen klappt auf, sonst klein ↔ gross
      if (cv.classList.contains('fold')) cv.classList.remove('fold');
      else cv.classList.toggle('big');
    });
  }

  private bake(T: Terrain, floor: readonly [number, number, number], themeKey: string): void {
    this.terr = T;
    this.themeKey = themeKey;
    const w = T.cols * S,
      h = T.rows * S;
    this.base.width = this.cv.width = w;
    this.base.height = this.cv.height = h;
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
    const themeKey = `${g.th.id}:${g.th.mats[0]}`;
    if (T !== this.terr || themeKey !== this.themeKey) {
      const floor = MATS[g.th.mats[0]]?.c ?? ([90, 96, 110] as const);
      this.bake(T, floor, themeKey);
    }
    if (g.room !== this.room) {
      this.room = g.room;
      this.cv.classList.toggle('fold', !!g.room.boss);
      if (g.room.boss) this.cv.classList.remove('big');
    }
    // jedes zweite Bild reicht für 60 FPS
    if (this.n++ % 2) return;
    const c = this.ctx,
      k = S / 8;
    c.clearRect(0, 0, this.cv.width, this.cv.height);
    c.drawImage(this.base, 0, 0);
    const dot = (x: number, y: number, r: number, col: string) => {
      c.fillStyle = col;
      c.fillRect(Math.round(x * k - r), Math.round(y * k - r), r * 2, r * 2);
    };
    const blink = Math.floor(g.time * 4) % 2 === 0;
    // Weg zur Schleuse
    if (g.gateOpen) {
      c.fillStyle = 'rgba(95,232,255,0.85)';
      g.terr!.exitPath(g.hero.x, g.hero.y).forEach(([x, y], i) => {
        if (i % 2 === 0) c.fillRect(Math.round(x * k) - 1, Math.round(y * k) - 1, 2, 2);
      });
    }
    // Schleuse
    c.fillStyle = g.gateOpen ? (blink ? '#6aff7a' : '#2fae48') : '#ff3a30';
    c.fillRect(Math.round(g.room.gateX * k) - 4, 0, 8, 3);
    // Beute am Boden
    for (const p of g.pickups) {
      const col = p.kind === 'credits' ? '#ffc23a' : p.kind === 'frag' ? '#c88cff' : p.kind === 'upgrade' ? '#5fe8ff' : p.kind === 'relic' ? '#ff5fdc' : p.kind === 'repair' ? '#6aff7a' : '';
      if (col) dot(p.x, p.y, 1, col);
    }
    // Kisten und Gegner
    for (const f of g.foes) {
      if (f.dead) continue;
      if (f.kind === 'crate' || f.kind === 'tcrate') {
        c.fillStyle = '#000';
        c.fillRect(Math.round(f.x * k) - 3, Math.round(f.y * k) - 3, 6, 6);
        dot(f.x, f.y, 2, f.kind === 'tcrate' ? (blink ? '#46f5ff' : '#ffffff') : '#ffcd37');
        continue;
      }
      if (!g.seen(f)) continue;
      if (FOES[f.kind].ai === 'boss') dot(f.x, f.y, 4, '#ff3a30');
      else if (f.elite.length) {
        const a = AFFIXES[f.elite[0]!].c;
        dot(f.x, f.y, 2, `rgb(${a[0]},${a[1]},${a[2]})`);
      } else dot(f.x, f.y, 1.5, '#ff5a44');
    }
    // Mech mit Blickrichtung
    const h = g.hero;
    c.strokeStyle = '#5fe8ff';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(h.x * k, h.y * k);
    c.lineTo(h.x * k + Math.cos(h.a) * 6, h.y * k + Math.sin(h.a) * 6);
    c.stroke();
    dot(h.x, h.y, 2, '#eaffff');
  }
}
