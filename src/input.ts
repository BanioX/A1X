// Touch zuerst: Joystick erscheint dort, wo der linke Daumen aufsetzt. Feuerknopf rechts: halten = feuern
// (automatisch zielen), halten und ziehen = in diese Richtung zielen. Am Rechner: WASD, Maus zielt und feuert.
import type { InputState } from './game';

export class Input {
  private jx = 0;
  private jy = 0;
  private jid = -1;
  private ox = 0;
  private oy = 0;
  private fireId = -1;
  private fx0 = 0;
  private fy0 = 0;
  private fdx = 0;
  private fdy = 0;
  private edge = { shield: false, dash: false, cycle: 0 };
  private slot = -1;
  private keys = new Set<string>();
  /** Maus über der Spielfläche (CSS-Pixel), null = keine Maus */
  private mouse: { x: number; y: number } | null = null;
  private mouseDown = false;

  constructor(
    zone: HTMLElement,
    cv: HTMLElement,
    private base: HTMLElement,
    private knob: HTMLElement,
    b: { fire: HTMLElement; shield: HTMLElement; dash: HTMLElement },
  ) {
    const R = 56;
    zone.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' || this.jid !== -1) return;
      this.jid = e.pointerId;
      zone.setPointerCapture(e.pointerId);
      this.ox = e.clientX;
      this.oy = e.clientY;
      base.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      base.classList.add('on');
      this.move(0, 0, R);
    });
    zone.addEventListener('pointermove', (e) => {
      if (e.pointerId === this.jid) this.move(e.clientX - this.ox, e.clientY - this.oy, R);
    });
    const end = (e: PointerEvent) => {
      if (e.pointerId !== this.jid) return;
      this.jid = -1;
      this.jx = this.jy = 0;
      base.classList.remove('on');
    };
    zone.addEventListener('pointerup', end);
    zone.addEventListener('pointercancel', end);

    // Feuerknopf
    const F = b.fire;
    F.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this.fireId !== -1) return;
      this.fireId = e.pointerId;
      F.setPointerCapture(e.pointerId);
      this.fx0 = e.clientX;
      this.fy0 = e.clientY;
      this.fdx = this.fdy = 0;
      F.classList.add('down');
    });
    F.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.fireId) return;
      this.fdx = e.clientX - this.fx0;
      this.fdy = e.clientY - this.fy0;
    });
    const fEnd = (e: PointerEvent) => {
      if (e.pointerId !== this.fireId) return;
      this.fireId = -1;
      F.classList.remove('down');
    };
    F.addEventListener('pointerup', fEnd);
    F.addEventListener('pointercancel', fEnd);

    for (const k of ['shield', 'dash'] as const) {
      const el = b[k];
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.edge[k] = true;
        el.classList.add('down');
      });
      const up = () => el.classList.remove('down');
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
      el.addEventListener('pointerleave', up);
    }

    // Maus: zielen mit dem Zeiger, linke Taste feuert
    cv.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') this.mouse = { x: e.clientX, y: e.clientY };
    });
    cv.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') this.mouse = null;
    });
    zone.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') this.mouse = { x: e.clientX, y: e.clientY };
    });
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      this.mouse = { x: e.clientX, y: e.clientY };
      this.mouseDown = true;
    };
    cv.addEventListener('pointerdown', down);
    zone.addEventListener('pointerdown', down);
    addEventListener('pointerup', (e) => {
      if (e.pointerType === 'mouse') this.mouseDown = false;
    });
    addEventListener(
      'wheel',
      (e) => {
        if (Math.abs(e.deltaY) > 4) this.edge.cycle = e.deltaY > 0 ? 1 : -1;
      },
      { passive: true },
    );

    addEventListener('keydown', (e) => {
      if (e.repeat) return;
      this.keys.add(e.code);
      if (e.code === 'Space') {
        this.edge.shield = true;
        e.preventDefault();
      }
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyK') this.edge.dash = true;
      if (e.code === 'KeyQ') this.edge.cycle = -1;
      if (e.code === 'KeyE') this.edge.cycle = 1;
      const n = /^Digit([1-9])$/.exec(e.code);
      if (n) this.slot = Number(n[1]) - 1;
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => {
      this.keys.clear();
      this.mouseDown = false;
    });
  }

  private move(dx: number, dy: number, R: number): void {
    const d = Math.hypot(dx, dy);
    const k = d > R ? R / d : 1;
    this.knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
    this.jx = (dx * k) / R;
    this.jy = (dy * k) / R;
  }

  /** Waffenleiste antippen */
  pick(i: number): void {
    this.slot = i;
  }

  poll(toWorld: (x: number, y: number) => { x: number; y: number }): InputState {
    const K = (...c: string[]) => c.some((x) => this.keys.has(x));
    let mx = this.jx,
      my = this.jy;
    const kx = (K('KeyD', 'ArrowRight') ? 1 : 0) - (K('KeyA', 'ArrowLeft') ? 1 : 0);
    const ky = (K('KeyS', 'ArrowDown') ? 1 : 0) - (K('KeyW', 'ArrowUp') ? 1 : 0);
    if (kx || ky) {
      const l = Math.hypot(kx, ky);
      mx = kx / l;
      my = ky / l;
    }
    const touchFire = this.fireId !== -1;
    const s: InputState = {
      mx,
      my,
      fire: touchFire || this.mouseDown || K('KeyJ', 'Enter'),
      drag: touchFire ? { dx: this.fdx, dy: this.fdy } : null,
      mouse: this.mouse && !touchFire ? toWorld(this.mouse.x, this.mouse.y) : null,
      shield: this.edge.shield,
      dash: this.edge.dash,
      slot: this.slot,
      cycle: this.edge.cycle,
    };
    this.edge = { shield: false, dash: false, cycle: 0 };
    this.slot = -1;
    return s;
  }

  reset(): void {
    this.jid = -1;
    this.jx = this.jy = 0;
    this.fireId = -1;
    this.mouseDown = false;
    this.base.classList.remove('on');
  }
}
