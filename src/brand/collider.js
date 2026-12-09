/* ONESTRAND · the collider: what the living mark does once its band stands.

   While the band stands, it works as a particle accelerator. Two lights leave the near seam in opposite
   directions, a silver one for the human and a blue one for the machine. They race around the band against
   each other, seven rounds, slowly at first and then faster and faster, at the end nearly four rounds a
   second, and at the end of the seventh they meet where they set out. That collision is the event: a cross of
   light in the shape of the ×, tracks flying apart as in the picture of a detector, zeros and ones leaping
   out of it in all directions, and with them the nine letters of the name. They are thrown up in a bow over
   the band, already in their order, and come down into their places below the mark one after the other,
   a line of light growing under them from the O to the D: O N E S T R A N D. The name glows, cools, and
   stays until the next band begins to form.

   This is a layer of its own on top of the stage: a 2D canvas for the lights, the flare, the tracks, the
   digits, the letters' streaks and the line, and the name as text. It changes nothing in the picture
   underneath. main.js loads it after the first picture (see hero there); without it the mark lives on and
   the name simply stands. Everything it shows is a function of `life`, the seconds since the band closed,
   so it can be recorded frame by frame. */
import { clamp, smooth, lerp, TAU } from './strand-core.js';

/* The score, in seconds of `life`. */
const CALM = 0.9;                 // the band rests, then the two lights set out
const RUN = 5.0;                  // so long they are accelerated
const LAPS = 7;                   // so many rounds each of them flies, against the other
const SLOW = 0.08, RISE = 2.8;    // their pace: a little of it from the start, the rest rising steeply (see flown)
export const BANG = CALM + RUN;   // the one collision, and the name
const TOP = LAPS * (SLOW + (1 - SLOW) * RISE) / RUN;   // the lights' pace at the end, in rounds a second
const FALL = 0.75;                // so long the first letter takes from the collision into its place
const EVERY = 0.05;               // each following one this much longer
const BOW = 108;                  // how high over the collision the letters are thrown, in pixels on a phone
const APART = 36;                 // and how far apart they are up there
const DEBRIS = 40;                // digits leaping out of the collision
const MONO = 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, "DejaVu Sans Mono", monospace';   // the digits' type, as on the band
const BURST = 1.4;                // how long the collision can be seen: so long the digits fly
const SIGNS = 11, SEEN = 2.7;     // a field's drawings instead of the digits: so many, and so long they can be seen
const TRACKS = 26, TRAIL = 1.2;   // the tracks of the collision, and how long they last
const EDGE = 40;                  // what reaches the rim of the layer fades over this many pixels
const PIXELS = 6e6;               // the layer never holds more pixels than this, however large the stage
const SILVER = [226, 232, 242], BLUE = [90, 162, 255], WHITE = [255, 255, 255];

/* How many rounds a light has flown at `life`: slowly away, very fast into the collision. */
const flown = (life) => { const u = clamp((life - CALM) / RUN); return LAPS * (SLOW * u + (1 - SLOW) * Math.pow(u, RISE)); };

function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
const rgba = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + clamp(a).toFixed(3) + ')';

/* hero: the section, box: the stage, stage: its Stage. opts.gone: the `life` at which the next band begins to
   form and the name makes room. Returns { frame, rest, remove } or null if the page has no place for the name.

   A field of the house (fields.js) plays the same collision in its own world, and says so with:
   opts.light   the field's pale tint, [r, g, b] in 0..255. Up to the collision the lights are the house's,
                silver and blue; everything that comes out of it wears the tint where the house wears blue:
                the flare, the tracks, the right end of the name, the line under it.
   opts.icons   what leaps out instead of zeros and ones: a list of drawings as SVG path data on a 24 by 24
                grid (see icons.js). They are few and big enough to be told apart, drawn in silver, and they
                rise into two bows over the band, so the name has the room below to itself.
   opts.line    true: the line under the name stays as long as the name does, a rule between it and what
                stands under it.
   opts.width   a function giving the width everything is drawn for, in CSS pixels, where that is not the
                width of the stage.
   opts.pixels  a function giving the most pixels this layer may hold (see PIXELS); the page lowers it on a
                machine that cannot keep up. */
export function collider(hero, box, stage, opts = {}) {
  const word = hero.querySelector('[data-word]');
  const letters = word ? Array.from(word.children) : [], n = letters.length;
  const canvas = document.createElement('canvas'), ctx = canvas.getContext && canvas.getContext('2d');
  if (!n || !ctx) return null;
  canvas.className = 'collider'; canvas.setAttribute('aria-hidden', 'true');
  hero.insertBefore(canvas, box.nextSibling);
  const gone = opts.gone === undefined ? 1e9 : opts.gone;
  const mach = opts.light || BLUE;                                    // what the machine's colour is after the collision: the house's blue, or a field's tint
  const dust = mach, pale0 = opts.light ? mach.map((v) => Math.round(lerp(v, 255, 0.6))) : [200, 224, 255];   // what leaps out, and its lighter face
  const hot = opts.light ? mach.map((v) => Math.round(lerp(v, 255, 0.5))) : [175, 208, 255];                 // the flare just outside its white heart
  const halo = opts.light ? mach : [150, 196, 255];                    // the glow of a letter that has just landed
  const shapes = (opts.icons || []).map((d) => new Path2D(d));
  const pieces = shapes.length ? SIGNS : DEBRIS, lasts = shapes.length ? SEEN : BURST;
  const stays = opts.line ? 0.5 : 0;                                  // how much of the line under the name is left once the name stands
  const tones = letters.map((el, i) => SILVER.map((v, c) => Math.round(lerp(v, mach[c], i / Math.max(1, n - 1)))));   // silver to blue, like the band
  const pale = tones.map((t) => t.map((v) => Math.round(lerp(v, 255, 0.45))));                                      // the same, lighter: for what trails behind a letter
  const slots = letters.map(() => [0, 0]);
  const lands = (i) => BANG + FALL + i * EVERY;                       // when a letter has come down into its place
  const R = stage.shape.R;
  let dpr = 1, cw = 0, ch = 0, up = 0, side = 0, seen = '', unit = 1, step = 24, heart = [0, 0, 0];   // heart: the middle of the band on the canvas

  /* The canvas lies over the stage and reaches beyond it: a little above, to both sides as far as the things
     that fly out of the collision need (and the section allows), and down over the row of the name.
     Everything is measured from the corner of the stage. */
  const fit = () => {
    const key = hero.offsetWidth + '/' + box.offsetLeft + '/' + box.offsetTop + '/' + box.offsetWidth + '/' + box.offsetHeight + '/' + word.offsetTop + '/' + word.offsetWidth + '/' + (window.devicePixelRatio || 1) + '/' + (opts.pixels ? opts.pixels() : 0);
    if (key === seen) return;
    seen = key;
    const ox = box.offsetLeft, oy = box.offsetTop, room = Math.max(0, Math.min(ox, hero.offsetWidth - ox - box.offsetWidth));
    letters.forEach((el, i) => { slots[i][0] = word.offsetLeft + el.offsetLeft + el.offsetWidth / 2 - ox; slots[i][1] = word.offsetTop + el.offsetTop + el.offsetHeight / 2 - oy; });
    step = n > 1 ? (slots[n - 1][0] - slots[0][0]) / (n - 1) : 24;
    unit = clamp((opts.width ? opts.width() : box.offsetWidth) / 390, 0.85, 4.2);       // everything is drawn for a phone and grows with the stage
    up = Math.min(oy, Math.round(box.offsetHeight * 0.3));
    side = Math.min(room, Math.max(Math.round(140 * unit), Math.ceil(step - slots[0][0])));
    cw = box.offsetWidth + 2 * side; ch = up + word.offsetTop + word.offsetHeight + 24 + EDGE - oy;
    dpr = Math.min(clamp(window.devicePixelRatio || 1, 2, 3), Math.max(1, Math.sqrt((opts.pixels ? opts.pixels() : PIXELS) / (cw * ch))));     // at least twice as fine as the page: sharp on a large monitor too
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    canvas.style.cssText = 'left:' + (ox - side) + 'px;top:' + (oy - up) + 'px;width:' + cw + 'px;height:' + ch + 'px';
  };

  /* The ring: the middle of the closed band. Rounds are counted from the near seam, up the human half first.
     Returns the place on the canvas and how near it is (-1..1). */
  const ring = (rounds) => { const phi = TAU * rounds; return stage.spot(-R * Math.sin(phi), -R * Math.cos(phi), 0); };
  const nearness = (p) => 0.62 + 0.38 * clamp(p[2] / R, -1, 1);

  /* A light on its rounds: no ball, only a streak with a glow around it. The streak grows longer the faster the
     light goes, white at the head and its own colour behind, and at the head sits a glint with four points,
     long along the way and short across it. dir 1 runs up the human half first, -1 up the machine's. */
  const light = (dir, life, c, show) => {
    const now = flown(life), pace = clamp((now - flown(life - 0.02)) / 0.02 / TOP);
    const length = Math.min(now, 0.04 + 0.13 * pace), N = 22, pts = [];                 // never so long that the two close the ring
    for (let j = 0; j <= N; j++) pts.push(ring(dir * (now - length * j / N)));
    ctx.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 1; j <= N; j++) {
        const a = 1 - (j - 0.5) / N, near = nearness(pts[j]), hot = a * a * a;
        ctx.strokeStyle = pass ? rgba(c.map((v) => Math.round(lerp(v, 255, hot))), a * a * show * near) : rgba(c, 0.2 * a * show * near);
        ctx.lineWidth = unit * (pass ? 0.9 + 3.1 * a : 4 + 10 * a) * near;
        ctx.beginPath(); ctx.moveTo(pts[j - 1][0], pts[j - 1][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke();
      }
    }
    const head = pts[0], near = nearness(head), reach = unit * (17 + 30 * pace) * near;
    const along = length > 0 ? Math.atan2(head[1] - pts[1][1], head[0] - pts[1][0]) : 0;
    for (let arm = 0; arm < 2; arm++) {
      ctx.save(); ctx.translate(head[0], head[1]); ctx.rotate(along + arm * Math.PI / 2); ctx.scale(1, arm ? 0.13 : 0.2);
      const r = reach * (arm ? 0.62 : 1), g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, rgba(WHITE, show)); g.addColorStop(0.3, rgba(c, 0.75 * show)); g.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
      ctx.restore();
    }
  };

  /* The collision: a flare of two long lights crosses in the point like the × between HUMAN and MACHINE, and
     tracks curl away from it like the tracks of particles in a detector's magnetic field. A few of them run
     straight and far. */
  const burst = (age, c) => {
    const out = 1 - Math.pow(1 - clamp(age / 0.5), 3), fade = Math.pow(Math.max(0, 1 - age / TRAIL), 1.6);
    const flash = Math.pow(Math.max(0, 1 - age / 0.6), 1.5);
    if (flash > 0) {
      const reach = unit * (90 + 150 * out);
      for (let arm = 0; arm < 2; arm++) {
        ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(arm ? -0.46 : 0.46); ctx.scale(1, 0.05);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, reach);
        g.addColorStop(0, rgba(WHITE, flash)); g.addColorStop(0.22, rgba(hot, 0.85 * flash)); g.addColorStop(1, rgba(mach, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, reach, 0, TAU); ctx.fill();
        ctx.restore();
      }
    }
    ctx.lineCap = 'round';
    for (let j = 0; j < TRACKS; j++) {
      const straight = j < 4;
      const angle = (j + hash(j * 7)) / TRACKS * TAU;
      const length = unit * (straight ? 150 + 50 * hash(j * 7 + 4) : 38 + 100 * hash(j * 7 + 1)) * out;
      const curl = straight ? 0 : (hash(j * 7 + 2) < 0.5 ? -1 : 1) * (0.009 + 0.024 * hash(j * 7 + 3)) / unit;
      ctx.strokeStyle = rgba(straight ? WHITE : j % 2 ? mach : SILVER, (straight ? 1 : 0.85) * fade);
      ctx.lineWidth = unit * (straight ? 1.9 : 1.3);
      ctx.beginPath(); ctx.moveTo(c[0], c[1]);
      let x = c[0], y = c[1];
      for (let q = 1; q <= 12; q++) {
        const d = length / 12, t = angle + curl * d * (q - 0.5);
        x += Math.cos(t) * d; y += Math.sin(t) * d; ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  };

  /* Zeros and ones leap out of the collision, in the type of the digits on the band: each its own way,
     turning a little, changing between 0 and 1, growing fainter. A field sends its own things instead: the
     drawings in `shapes`, in silver. They rise out of the collision into two bows over the band, five in the
     lower one and six in the upper, the same to the left as to the right, stand there for a moment, each
     drawn upright, and fade while they drift on upwards. */
  const debris = (age, c) => {
    const fade = Math.pow(Math.max(0, 1 - age / lasts), 1.3);
    ctx.lineCap = 'round'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let k = 0; k < pieces; k++) {
      const quick = 0.55 + 0.45 * hash(k * 9 + 1), out = 1 - Math.pow(1 - clamp(age / (0.7 + 0.5 * quick)), 3);
      if (shapes.length) {
        const low = k < 5, among = low ? 5 : pieces - 5, lean = (low ? 0.92 : 1.08) * (((low ? k : k - 5) + 0.5) / among * 2 - 1);   // radians from straight up
        const tx = heart[0] + unit * (low ? 150 : 182) * Math.sin(lean), ty = heart[1] - (c[1] - heart[1] + unit * (low ? 58 : 110)) * Math.cos(lean);
        const since = age - 0.06 - 0.12 * Math.abs(lean), go = 1 - Math.pow(1 - clamp(since / (0.5 + 0.3 * quick)), 3);   // the middle ones first: the bows open like a fan
        const x = lerp(c[0], tx, go), y = lerp(c[1], ty, go) - unit * 7 * Math.max(0, since), alpha = smooth(0, 0.14, since) * (1 - smooth(lasts - 1, lasts, age));
        const big = unit * (low ? 30 : 27) / 24, shape = shapes[k % shapes.length];
        ctx.strokeStyle = rgba(dust, 0.5 * (1 - go) * alpha); ctx.lineWidth = unit * 1.4;
        ctx.beginPath(); ctx.moveTo(lerp(c[0], tx, go * 0.72), lerp(c[1], ty, go * 0.72)); ctx.lineTo(x, y); ctx.stroke();
        ctx.save(); ctx.translate(x, y); ctx.rotate((hash(k * 9 + 8) - 0.5) * 1.6 * (1 - go)); ctx.scale(big * (0.4 + 0.6 * go), big * (0.4 + 0.6 * go)); ctx.translate(-12, -12);
        ctx.lineJoin = 'round';
        ctx.strokeStyle = rgba(dust, 0.2 * alpha); ctx.lineWidth = 4.4; ctx.stroke(shape);
        ctx.strokeStyle = rgba(SILVER, alpha); ctx.lineWidth = 1.5; ctx.stroke(shape);
        ctx.restore();
        continue;
      }
      const far = unit * (70 + 200 * hash(k * 9 + 2)) * out, angle = (k + hash(k * 9 + 3)) / DEBRIS * TAU * 3 + (hash(k * 9 + 4) - 0.5) * 1.4 * out;
      const x = c[0] + Math.cos(angle) * far, y = c[1] + Math.sin(angle) * far * 0.8, alpha = fade * (0.55 + 0.45 * hash(k * 9 + 7));
      ctx.strokeStyle = rgba(dust, 0.5 * fade * (1 - out)); ctx.lineWidth = unit * 1.4;
      ctx.beginPath(); ctx.moveTo(x - Math.cos(angle) * far * 0.3, y - Math.sin(angle) * far * 0.24); ctx.lineTo(x, y); ctx.stroke();
      const sign = hash(k * 9 + 6 + Math.floor(age * 7 + hash(k * 9 + 8) * 7) * 31) < 0.5 ? '0' : '1';
      ctx.font = '600 ' + (unit * (11 + 10 * hash(k * 9 + 5))).toFixed(1) + 'px ' + MONO;
      ctx.fillStyle = rgba(dust, 0.55 * alpha); ctx.fillText(sign, x + 0.6, y + 0.6);
      ctx.fillStyle = rgba(pale0, alpha); ctx.fillText(sign, x, y);
    }
  };

  /* Where letter i is the share s of its way from the collision into its place. A third of the way it is at
     the top of its bow, over the band, the letters already apart and in their order; then it comes down. */
  const flight = (i, s, c) => {
    const to = slots[i], k = i - (n - 1) / 2, edge = 2 * k / Math.max(1, n - 1);
    const tx = c[0] + k * APART * unit, ty = c[1] - unit * (BOW + 14 * (1 - edge * edge));      // the top of the bow
    const vx = (tx - 0.7407 * c[0] - 0.2593 * to[0]) / 0.1481, vy = (ty - 0.7407 * c[1] - 0.2593 * to[1]) / 0.1481;
    const h0 = 1 - 3 * s * s + 2 * s * s * s, h1 = s - 2 * s * s + s * s * s, h2 = 3 * s * s - 2 * s * s * s;
    return [c[0] * h0 + vx * h1 + to[0] * h2, c[1] * h0 + vy * h1 + to[1] * h2];
  };
  const share = (i, life) => clamp((life - BANG) / (FALL + i * EVERY));
  /* The streak behind a letter. */
  const streak = (i, life, c) => {
    const show = 1 - smooth(lands(i) - 0.1, lands(i) + 0.15, life);
    if (show <= 0) return;
    ctx.lineCap = 'round';
    let prev = flight(i, share(i, life - 0.024), c);        // it begins behind the letter, not in it
    for (let j = 3; j <= 13; j++) {
      const past = life - j * 0.012;
      if (past <= BANG) break;
      const p = flight(i, share(i, past), c), a = 1 - (j - 2) / 12;
      ctx.strokeStyle = rgba(pale[i], 0.7 * a * a * show); ctx.lineWidth = unit * (0.5 + 2.4 * a);
      ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
      prev = p;
    }
  };
  /* A letter of the name: out of the collision small, over the bow a little bigger than in the row, down into
     its place, glowing, cooling to its colour. */
  const place = (i, life, whole, c) => {
    const el = letters[i].style, since = life - BANG, shown = since >= 0 && whole > 0, s = share(i, life);
    el.willChange = shown && s < 1 ? 'transform' : '';                    // a layer of its own only while it flies: standing letters are painted with the page
    if (!shown) { el.opacity = '0'; return; }
    const t = tones[i], glow = 1 - smooth(lands(i) - 0.1, lands(i) + 1.0, life);
    el.opacity = (whole * smooth(0, 0.07, since)).toFixed(3);
    if (s >= 1) el.transform = 'none';
    else { const p = flight(i, s, c); el.transform = 'translate(' + (p[0] - slots[i][0]).toFixed(1) + 'px,' + (p[1] - slots[i][1]).toFixed(1) + 'px) scale(' + (lerp(0.25, 1.14, smooth(0, 0.28, s)) - 0.14 * smooth(0.45, 1, s)).toFixed(3) + ')'; }
    el.color = 'rgb(' + Math.round(lerp(t[0], 255, glow)) + ',' + Math.round(lerp(t[1], 255, glow)) + ',' + Math.round(lerp(t[2], 255, glow)) + ')';
    el.textShadow = glow > 0.01 ? '0 0 ' + (4 + 14 * glow).toFixed(1) + 'px rgba(' + halo.join(',') + ',' + (0.8 * glow).toFixed(3) + ')' : 'none';
  };
  /* The one strand: a line of light under the row, silver on the left and blue on the right. It grows with
     every letter that lands, from the O to the D, a glint at its tip, and fades once the name stands (in a
     field's world a part of it stays, see opts.line). */
  const strand = (life, whole) => {
    let lit = 0;
    for (let i = 0; i < n; i++) lit += smooth(lands(i) - 0.14, lands(i) + 0.06, life);
    const last = lands(n - 1), show = whole * (1 - (1 - stays) * smooth(last + 0.5, last + 1.9, life));
    if (lit <= 0 || show <= 0) return;
    const y = slots[0][1] + step * 0.62, mid = (slots[0][0] + slots[n - 1][0]) / 2, wide = step * n / 2, x0 = mid - wide, x1 = x0 + step * lit;
    ctx.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {                  // a soft glow, then the line itself
      const g = ctx.createLinearGradient(mid - wide, 0, mid + wide, 0);
      g.addColorStop(0, rgba(pass ? SILVER : mach, (pass ? 0.8 : 0.2) * show)); g.addColorStop(1, rgba(pass ? halo : mach, (pass ? 0.9 : 0.28) * show));
      ctx.strokeStyle = g; ctx.lineWidth = unit * (pass ? 1.2 : 5);
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    }
    const tip = 0.8 * show * (1 - smooth(last - 0.2, last + 0.12, life)), reach = unit * 20;   // gone when the line is whole
    if (tip <= 0) return;
    ctx.save(); ctx.translate(x1, y); ctx.scale(1, 0.16);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, reach);
    g.addColorStop(0, rgba(WHITE, tip)); g.addColorStop(0.3, rgba(mach, 0.7 * tip)); g.addColorStop(1, rgba(mach, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, reach, 0, TAU); ctx.fill();
    ctx.restore();
  };

  const clear = () => { fit(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cw, ch); ctx.setTransform(dpr, 0, 0, dpr, side * dpr, up * dpr); };
  /* What flies as far as the rim of the layer fades there instead of being cut off. */
  const veil = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'destination-out';
    for (let rim = 0; rim < 4; rim++) {
      const across = rim < 2, far = rim % 2, at = far ? (across ? cw : ch) - EDGE : 0;
      const g = across ? ctx.createLinearGradient(far ? at : EDGE, 0, far ? at + EDGE : 0, 0) : ctx.createLinearGradient(0, far ? at : EDGE, 0, far ? at + EDGE : 0);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
      ctx.fillStyle = g;
      if (across) ctx.fillRect(at, 0, EDGE, ch); else ctx.fillRect(0, at, cw, EDGE);
    }
  };

  return {
    /* st: the state the stage has just drawn. life: seconds since the band closed. fresh: false before the
       first band of a visit has closed, when there is nothing to show yet. */
    frame(st, life, fresh) {
      clear();
      const closed = fresh && st.k > 0.999 && !stage.lost;                   // nothing flies over the still picture:
      const still = stage.lost && life < lands(n - 1);                       // there the name only appears once it would stand
      const whole = fresh && !still ? 1 - smooth(gone, gone + 0.7, life) : 0;   // the name makes room for the next fusion
      const seam = ring(0);
      heart = stage.spot(0, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      if (closed && life > CALM && life < BANG) {
        const show = smooth(CALM, CALM + 0.5, life);
        light(1, life, SILVER, show); light(-1, life, BLUE, show);
      }
      if (closed && life >= BANG) {
        if (life < BANG + BURST) burst(life - BANG, seam);
        if (life < BANG + lasts) debris(life - BANG, seam);
        for (let i = 0; i < n; i++) streak(i, life, seam);
      }
      strand(life, whole);
      for (let i = 0; i < n; i++) place(i, life, whole, seam);
      if (closed && life >= BANG && life < BANG + lasts) veil();
      ctx.globalCompositeOperation = 'source-over';
    },
    /* No motion: the name simply stands there. */
    rest() {
      clear();
      letters.forEach((el, i) => { el.style.willChange = ''; el.style.opacity = '1'; el.style.transform = 'none'; el.style.textShadow = 'none'; el.style.color = 'rgb(' + tones[i].join(',') + ')'; });
      if (stays) { ctx.globalCompositeOperation = 'lighter'; strand(1e6, 1); ctx.globalCompositeOperation = 'source-over'; }   // and the line that stays, under it
    },
    /* Take the layer away again, for whoever wants to put another in its place. */
    remove() {
      canvas.remove();
      letters.forEach((el) => { el.style.willChange = ''; el.style.opacity = ''; el.style.transform = ''; el.style.textShadow = ''; el.style.color = ''; });
    }
  };
}
