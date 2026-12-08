// Touch zuerst: Joystick fest unten links (oder auf Wunsch dort, wo der Daumen aufsetzt). Feuerknopf rechts: halten = feuern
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
  private edge = { shield: false, dash: false, ult: false, comp: false, cycle: 0 };
  private slot = -1;
  private keys = new Set<string>();
  /** Maus über der Spielfläche (CSS-Pixel), null = keine Maus */
  private mouse: { x: number; y: number } | null = null;
  private mouseDown = false;
  /** Gamepad: vorige Tasten für Flanken */
  private padPrev: boolean[] = [];
  /** Joystick fest unten links statt unter dem Daumen */
  private fixed = true;

  constructor(
    zone: HTMLElement,
    cv: HTMLElement,
    private base: HTMLElement,
    private knob: HTMLElement,
    b: { fire: HTMLElement; shield: HTMLElement; dash: HTMLElement; ult: HTMLElement; comp: HTMLElement },
  ) {
    const R = 56;
    this.zone = zone;
    zone.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      // Jede neue Berührung übernimmt: geht ein Loslassen verloren (iOS-Randgeste), bleibt der Joystick nie hängen
      this.jid = e.pointerId;
      try {
        zone.setPointerCapture(e.pointerId);
      } catch {
        /* Zeiger schon weg */
      }
      base.classList.add('on');
      if (this.fixed) {
        // fester Joystick: Richtung immer von seiner Mitte aus
        const r = base.getBoundingClientRect();
        this.ox = r.left + r.width / 2;
        this.oy = r.top + r.height / 2;
        this.move(e.clientX - this.ox, e.clientY - this.oy, R);
      } else {
        // unter dem Daumen, aber nie über den Rand hinaus
        this.ox = Math.min(Math.max(e.clientX, 70), innerWidth - 70);
        this.oy = Math.min(Math.max(e.clientY, 70), innerHeight - 70);
        base.style.transform = `translate(${this.ox}px, ${this.oy}px)`;
        this.move(e.clientX - this.ox, e.clientY - this.oy, R);
      }
    });
    zone.addEventListener('pointermove', (e) => {
      if (e.pointerId === this.jid) this.move(e.clientX - this.ox, e.clientY - this.oy, R);
    });
    const end = (e: PointerEvent) => {
      if (e.pointerId !== this.jid) return;
      this.stick0();
    };
    zone.addEventListener('pointerup', end);
    zone.addEventListener('pointercancel', end);
    zone.addEventListener('lostpointercapture', end);
    // App im Hintergrund: alles loslassen
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') this.reset();
    });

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

    for (const k of ['shield', 'dash', 'ult', 'comp'] as const) {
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
      if (e.code === 'KeyR' || e.code === 'KeyL' || e.code === 'Digit0') this.edge.ult = true;
      if (e.code === 'KeyF' || e.code === 'KeyC') this.edge.comp = true;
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

  private zone: HTMLElement | null = null;

  /** Joystick loslassen: Knopf zurück in die Mitte */
  private stick0(): void {
    this.jid = -1;
    this.jx = this.jy = 0;
    this.knob.style.transform = '';
    this.base.classList.remove('on');
  }

  /** fest unten links (true) oder unter dem Daumen (false) */
  setFixed(v: boolean): void {
    this.fixed = v;
    this.base.classList.toggle('fix', v);
    if (v) this.base.style.transform = '';
    this.zone?.parentElement?.classList.toggle('joyfix', v);
    this.stick0();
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

  /** Gamepad lesen (Standard-Belegung, z. B. Xbox, PlayStation, Steam Deck) */
  private pad(): { mx: number; my: number; ax: number; ay: number; fire: boolean } | null {
    const pads = navigator.getGamepads?.() ?? [];
    const g = [...pads].find((p) => p && p.connected);
    if (!g) return null;
    const dz = (v: number) => (Math.abs(v) < 0.18 ? 0 : v);
    const btn = (i: number) => !!g.buttons[i]?.pressed;
    const edge = (i: number) => btn(i) && !this.padPrev[i];
    if (edge(0)) this.edge.dash = true;
    if (edge(1)) this.edge.shield = true;
    if (edge(2)) this.edge.comp = true;
    if (edge(3)) this.edge.ult = true;
    if (edge(4) || edge(14)) this.edge.cycle = -1;
    if (edge(5) || edge(15)) this.edge.cycle = 1;
    this.padPrev = g.buttons.map((b) => b.pressed);
    return { mx: dz(g.axes[0] ?? 0), my: dz(g.axes[1] ?? 0), ax: dz(g.axes[2] ?? 0), ay: dz(g.axes[3] ?? 0), fire: btn(7) || btn(6) };
  }

  poll(toWorld: (x: number, y: number) => { x: number; y: number }): InputState {
    const K = (...c: string[]) => c.some((x) => this.keys.has(x));
    const gp = this.pad();
    let mx = this.jx,
      my = this.jy;
    if (gp && (gp.mx || gp.my)) {
      mx = gp.mx;
      my = gp.my;
    }
    const kx = (K('KeyD', 'ArrowRight') ? 1 : 0) - (K('KeyA', 'ArrowLeft') ? 1 : 0);
    const ky = (K('KeyS', 'ArrowDown') ? 1 : 0) - (K('KeyW', 'ArrowUp') ? 1 : 0);
    if (kx || ky) {
      const l = Math.hypot(kx, ky);
      mx = kx / l;
      my = ky / l;
    }
    const touchFire = this.fireId !== -1;
    // rechter Stick zielt wie Ziehen am Feuerknopf; ausgelenkt und RT = feuern
    const padAim = gp && Math.hypot(gp.ax, gp.ay) > 0.3 ? { dx: gp.ax * 90, dy: gp.ay * 90 } : null;
    const s: InputState = {
      mx,
      my,
      fire: touchFire || this.mouseDown || K('KeyJ', 'Enter') || !!gp?.fire,
      drag: touchFire ? { dx: this.fdx, dy: this.fdy } : padAim,
      mouse: this.mouse && !touchFire ? toWorld(this.mouse.x, this.mouse.y) : null,
      shield: this.edge.shield,
      dash: this.edge.dash,
      slot: this.slot,
      cycle: this.edge.cycle,
      ult: this.edge.ult,
      comp: this.edge.comp,
    };
    this.edge = { shield: false, dash: false, ult: false, comp: false, cycle: 0 };
    this.slot = -1;
    return s;
  }

  reset(): void {
    this.stick0();
    this.fireId = -1;
    this.mouseDown = false;
  }
}
