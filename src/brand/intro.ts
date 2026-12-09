/* Intro beim Start: das lebende Zeichen von ONESTRAND auf dem ganzen Bildschirm, in voller Länge.

   Schwarz, die zwei Stränge liegen übereinander und schliessen sich zum Möbius-Band, genau wie oben auf
   onestrand.ch (APART, JOIN in main.js der Seite). Dann läuft der Beschleuniger (collider.js) von Anfang an: zwei
   Lichter rasen sieben Runden gegeneinander um das Band und prallen einmal zusammen, aus dem Knall fliegt der Name,
   unter ihm wächst der Strich, unter dem Strich erscheint STUDIO. Alles steht kurz, dann blendet der Startschirm aus.

   Das Zeichen selbst (strand-core.js, strand-gl.js, collider.js) ist unverändert aus dem Repo von ONESTRAND
   übernommen. Hier steht nur, wie es auf dem Startschirm spielt: das Haus auf Schwarz, ohne Feld (kein light, keine
   icons), der Strich bleibt unter dem Namen (opts.line), und STUDIO steht darunter wie das Feld im Spieler
   (player.js): gleiche Schrift, 0.7 so gross wie der Name, in Blau.

   Steuerung in index.html (#splash): Dieses Modul meldet dort 'done' (fertig gespielt) oder 'still' (kein WebGL
   oder ein Fehler: dann steht der Name als Text). Ob Antippen überspringt, entscheidet index.html. Sobald #splash
   weg ist, läuft keine Schleife mehr, der WebGL-Kontext ist frei und die Leinwände sind entfernt. */
import { Stage } from './strand-gl.js';
import { collider, BANG, type Collider } from './collider.js';
import { clamp, smooth, ease, pose, rotation, viewProjection, project, type MarkState } from './strand-core.js';
import './intro.css';

/* Der Ablauf in Sekunden, wie auf onestrand.ch. */
const APART = 3.4; // die zwei Stränge liegen auseinander
const JOIN = 3.8; // sie schliessen sich zum Band; ab da zählt die Zeit des Beschleunigers (life), der Knall bei BANG
const FIELD = 1.45; // so lange nach dem Knall erscheint STUDIO, Buchstabe für Buchstabe (NAME im Spieler)
const HOLD = 1.2; // dann steht alles
const CALM = 1.5; // Bewegung reduzieren: so lange steht das Bild
const WANDER = 0.13; // wie schnell die halbe Drehung um das geschlossene Band wandert, wie auf der Seite

/* Masse wie im Spieler (player.js), gemessen an `across`, der Breite, für die alles gezeichnet wird. Dort zeigt eine
   Bühne von dieser Breite den Ring (die Mittellinie des Bandes) 0.616 so breit. */
const ACROSS = 1 / 0.616;
const WIDE = 1.07; // so viel der Breite darf `across` sein: das Band reicht dann fast an die Ränder
const FILL = 0.86; // so viel der Höhe darf das Ganze vom oberen Rand des Bandes bis unter STUDIO einnehmen

/* So scharf wie der Bildschirm zeigen kann, wie auf onestrand.ch: mindestens doppelt so fein wie die Seite, höchstens
   `fine.pixels`. Ein Gerät, das nicht mitkommt, zeichnet von selbst gröber (keepUp in main.js der Seite). Strenger als
   dort: schon ein verpasstes Bild bei 60 Bildern in der Sekunde zählt (SLOW), und nach 20 solchen wird es gröber. */
const fine = { pixels: 8.5e6, least: 1.2e6, slow: 0 };
const SLOW = 0.024;

const setOff = (held: number): number => WANDER * (held < 1.5 ? (held * held) / 3 : held - 0.75);
const letters = (word: string): string => Array.from(word, (c) => `<span>${c}</span>`).join('');

export function intro(s: HTMLElement): void {
  if (!s.isConnected || s.classList.contains('out') || s.classList.contains('still')) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const live = document.createElement('div');
  live.className = 'sp-live';
  live.setAttribute('aria-hidden', 'true');
  live.innerHTML = `<div class="sp-stage"><canvas></canvas></div><p class="sp-word" data-word>${letters('ONESTRAND')}</p><p class="sp-word sp-field">${letters('STUDIO')}</p>`;
  s.appendChild(live);
  const box = live.firstElementChild as HTMLElement,
    word = live.querySelector<HTMLElement>('[data-word]')!,
    field = live.querySelector<HTMLElement>('.sp-field')!;
  const signs = Array.from(field.children) as HTMLElement[];

  let stage: Stage | null = null,
    extra: Collider | null = null,
    raf = 0;
  /* Alles wieder weg: keine Schleife, kein Kontext, keine Leinwand. */
  const stop = (): void => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    extra?.remove();
    extra = null;
    const g = stage;
    stage = null;
    if (g && !g.lost) g.gl.getExtension('WEBGL_lose_context')?.loseContext();
    live.remove();
  };
  const still = (): void => {
    stop();
    s.dispatchEvent(new Event('still'));
  };
  try {
    stage = new Stage(box.querySelector('canvas')!, { pad: 1.12, minDpr: 2, maxDpr: 3, soft: true, pixels: fine.pixels });
  } catch {
    still();
    return;
  }
  const gl = stage;
  const R = gl.shape.R;
  let across = 390,
    raise = 0,
    seenW = 0,
    seenH = 0;

  /* Wo alles steht, wie im Spieler: das Band so gross, wie der Bildschirm es erlaubt, die Mitte des Namens ein
     Fünftel von `across` unter dem Punkt des Aufpralls, die Mitte von STUDIO eine halbe Zeile und 1.12 Schriftgrössen
     unter der Mitte des Namens, alles zusammen in der Mitte des Bildschirms. Das Band wird dafür nicht gezeichnet,
     nur gerechnet, mit derselben Mathematik wie die Bühne. `raise` hebt das geschlossene Band so weit über die Mitte,
     dass Name und STUDIO darunter Platz haben; die zwei Stränge stehen vorher in der Mitte (siehe frame). */
  const lay = (): void => {
    const w = live.clientWidth,
      h = live.clientHeight;
    if ((w === seenW && h === seenH) || !w || !h) return;
    seenW = w;
    seenH = h;
    const aspect = w / h,
      tan = Math.tan(0.21);
    const band: MarkState = { m: 1, k: 1 };
    const ring = (pad: number, shift: number) => {
      const p = pose(band, aspect, { shape: gl.shape, pad });
      const rot = rotation(p.tilt, 0, 0),
        mvp = viewProjection(rot, p.dist, p.fov, aspect, p.lift + shift * p.dist);
      const at = (x: number, y: number): number[] => {
        const q = project(mvp, rot, [x, y, 0]);
        return [(q[0] * 0.5 + 0.5) * w, (0.5 - q[1] * 0.5) * h];
      };
      let top = 1e9;
      for (let i = 0; i < 24; i++) top = Math.min(top, at(R * Math.sin((Math.PI * i) / 12), R * Math.cos((Math.PI * i) / 12))[1]);
      const wide = at(R, 0)[0] - at(-R, 0)[0],
        seam = at(0, -R)[1];
      const size = clamp(wide * ACROSS * 0.054, 14, 88),
        row = size * 1.3;
      // über dem Aufprall: der Ring und das Band über ihm; darunter der Name und STUDIO
      return { wide, seam, size, row, drop: wide * ACROSS * 0.2, under: row * 0.5 + size * 1.12, up: seam - top + 0.1 * wide };
    };
    let pad = 1.12;
    for (let i = 0; i < 4; i++) {
      const r = ring(pad, 0);
      pad /= Math.min((w * WIDE) / (r.wide * ACROSS), (h * FILL) / (r.up + r.drop + r.under + r.size * 0.5));
    }
    const r0 = ring(pad, 0),
      tall = r0.up + r0.drop + r0.under + r0.size * 0.5;
    const move = (h - tall) * 0.5 - (r0.seam - r0.up);
    const shift = ((-move * 2) / h) * tan,
      r = ring(pad, shift);
    gl.opts.pad = pad;
    gl.opts.shiftY = raise = shift;
    across = r.wide * ACROSS;
    const name = r.seam + r.drop; // die Mitte der Zeile des Namens
    word.style.top = Math.round(name - r.row / 2) + 'px';
    word.style.fontSize = r.size.toFixed(1) + 'px';
    field.style.top = Math.round(name + r.under - (r.size * 0.7 * 1.3) / 2) + 'px';
    field.style.fontSize = (r.size * 0.7).toFixed(1) + 'px';
  };
  /* STUDIO: Buchstabe für Buchstabe, wie das Feld unter dem Strich im Spieler. */
  const write = (since: number): void =>
    signs.forEach((el, i) => {
      const on = smooth(FIELD + i * 0.05, FIELD + 0.36 + i * 0.05, since);
      el.style.opacity = on.toFixed(3);
      el.style.transform = on < 1 ? `translateY(${((1 - on) * 8).toFixed(1)}px)` : 'none';
    });

  const st: MarkState = { m: 1, k: 0, breath: 0, sway: 0, turn: 0, roll: 0, yaw: 0, pitch: 0, pulse: 0, pulseGain: 0, time: 0, tick: 0 };
  const END = BANG + FIELD + 0.36 + (signs.length - 1) * 0.05 + HOLD; // `life`, bei der alles gestanden hat
  let done = false;
  /* Ein Bild: die Stränge und das Band wie in hero() auf onestrand.ch, darüber der Beschleuniger. t: Sekunden seit
     dem ersten Bild, wie die Uhr des Kreislaufs auf der Seite, nur ab 0 statt ab START. */
  const frame = (t: number, dt: number): void => {
    fine.slow = dt > SLOW ? fine.slow + 1 : Math.max(0, fine.slow - 0.25);
    if (fine.slow > 20 && fine.pixels > fine.least) {
      fine.pixels = Math.max(fine.least, fine.pixels * 0.6);
      fine.slow = 0;
    }
    gl.opts.pixels = fine.pixels;
    gl.resize();
    lay();
    const held = Math.max(0, t - APART - JOIN); // wie lange das Band steht
    st.k = smooth(0, 1, (t - APART) / JOIN);
    gl.opts.shiftY = raise * ease(st.k); // wie die Kamera auf der Seite: sie hält das Zeichen in jeder Form in der Mitte
    const loop = smooth(0.9, 1, st.k),
      alive = smooth(0, 1.5, held) * loop;
    st.roll = (-Math.PI / 2) * (1 - ease(st.k)); // quer über der Bühne, der Mensch oben, die Maschine unten
    st.breath = 0.05 * Math.sin(t * 0.9) * (1 - 0.7 * loop);
    st.sway = 0.35 * Math.sin(t * 0.5) * (1 - st.k);
    st.turn = setOff(held);
    st.yaw = 0.05 * Math.sin(t * 0.23) * loop;
    st.pitch = 0.03 * Math.sin(t * 0.19) * loop;
    st.pulse = (held * 0.17) % 2; // das Licht läuft los, sobald sich die Naht schliesst
    st.pulseGain = 0.75 * alive;
    st.time = t;
    st.tick = Math.floor(t * 2);
    gl.render(st);
    extra?.frame(st, held, t >= APART + JOIN);
    write(held - BANG);
    if (!done && held > END) {
      done = true;
      s.dispatchEvent(new Event('done'));
    }
  };
  /* Ohne Bewegung: das stehende Band, der Name mit dem Strich, STUDIO. */
  const rest = (): void => {
    gl.resize();
    lay();
    Object.assign(st, { k: 1, roll: 0, breath: 0, sway: 0, turn: 0, yaw: 0, pitch: 0, pulse: 0, pulseGain: 0, time: 2.3, tick: 3 });
    gl.render(st);
    extra?.rest();
    write(1e6);
  };

  try {
    lay();
    // gone: der Name bleibt, bis der Startschirm geht
    extra = collider(live, box, gl, { line: true, gone: END, width: () => across, pixels: () => fine.pixels });
    if (!extra) throw new Error('kein Platz für den Namen');
    if (reduce) rest();
    else frame(0, 0);
  } catch {
    still();
    return;
  }
  s.classList.add('live');
  box.classList.add('is-live');
  gl.canvas.addEventListener('webglcontextlost', () => {
    if (stage) still(); // der Browser hat den Kontext genommen: der Name steht als Text
  });
  if (reduce) setTimeout(() => s.dispatchEvent(new Event('done')), CALM * 1000);

  let last = performance.now(),
    t = 0,
    w = live.clientWidth,
    h = live.clientHeight;
  const tick = (now: number): void => {
    raf = 0;
    if (!s.isConnected || !stage) return stop();
    try {
      if (reduce) {
        // steht still; nur bei einer neuen Grösse neu zeichnen
        if (live.clientWidth !== w || live.clientHeight !== h) rest();
        w = live.clientWidth;
        h = live.clientHeight;
      } else {
        // höchstens eine Zehntelsekunde je Bild: hängt das Gerät beim Laden des Spiels, wartet das Intro
        const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
        last = now;
        t += dt;
        frame(t, dt);
      }
    } catch {
      return still();
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}
