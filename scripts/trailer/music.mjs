// Musik für den Trailer, ganz im Code erzeugt: keine Samples, keine fremden Töne.
// 120 BPM, ein Takt = 2 s, a-Moll (Am, F, C, G). Aufbau passt zu den Schnitten in cut.mjs:
//   0–4 s    Zeichen: dunkle Fläche, Sog, Schlag beim Knall des Beschleunigers
//   4–6 s    Titel A1X: Einschlag
//   6–14 s   Spiel beginnt: Bassdrum, Bass, Hi-Hats
//   14–30 s  alles: Arpeggio, Snare, Akkorde
//   30–38 s  Steigerung: Wirbel, Filter öffnet
//   38–42 s  Höhepunkt
//   42–45 s  Schlussbild: Schlag, Fläche klingt aus
// Aufruf: node scripts/trailer/music.mjs <ziel.wav> [länge in s]
import { writeFileSync } from 'node:fs';

const SR = 44100;
const LEN = Number(process.argv[3] ?? 45);
const N = Math.ceil(SR * (LEN + 2));
const L = new Float32Array(N),
  R = new Float32Array(N);
const BEAT = 0.5,
  BAR = 2;

// ---------- Bausteine ----------
let seed = 12345;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
/** Sägezahn ohne Aliasing-Knacken (polyBLEP) */
function saw(ph, dt) {
  let v = 2 * ph - 1;
  if (ph < dt) {
    const t = ph / dt;
    v -= t + t - t * t - 1;
  } else if (ph > 1 - dt) {
    const t = (ph - 1) / dt;
    v -= t * t + t + t + 1;
  }
  return v;
}
/** Tiefpass, zweipolig (Chamberlin State Variable) */
function svf() {
  let lo = 0,
    bp = 0;
  return (x, fc, q = 0.7) => {
    const f = 2 * Math.sin((Math.PI * Math.min(fc, SR / 6)) / SR);
    lo += f * bp;
    const hi = x - lo - (1 / q) * bp;
    bp += f * hi;
    return lo;
  };
}
function add(t0, buf, gain = 1, pan = 0) {
  const s = Math.round(t0 * SR),
    gl = gain * Math.cos(((pan + 1) * Math.PI) / 4),
    gr = gain * Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < buf.length; i++) {
    const k = s + i;
    if (k < 0 || k >= N) continue;
    L[k] += buf[i] * gl;
    R[k] += buf[i] * gr;
  }
}
const env = (t, a, d, s, rel, len) => (t < a ? t / a : t < a + d ? 1 - (1 - s) * ((t - a) / d) : t < len ? s : Math.max(0, s * (1 - (t - len) / rel)));

// ---------- Instrumente ----------
function kick(t0, g = 1) {
  const n = Math.round(0.45 * SR),
    b = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR,
      f = 42 + 130 * Math.exp(-t * 28);
    ph += f / SR;
    b[i] = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 7) + (t < 0.004 ? rnd() * 0.4 : 0);
  }
  add(t0, b, 0.9 * g);
}
function snare(t0, g = 1) {
  const n = Math.round(0.3 * SR),
    b = new Float32Array(n),
    hp = svf();
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR,
      x = rnd();
    ph += 190 / SR;
    b[i] = (x - hp(x, 1800)) * Math.exp(-t * 16) * 0.8 + Math.sin(2 * Math.PI * ph) * Math.exp(-t * 30) * 0.5;
  }
  add(t0, b, 0.42 * g, 0.05);
}
function hat(t0, g = 1, open = false) {
  const n = Math.round((open ? 0.22 : 0.05) * SR),
    b = new Float32Array(n),
    lp = svf();
  for (let i = 0; i < n; i++) {
    const t = i / SR,
      x = rnd();
    b[i] = (x - lp(x, 7000)) * Math.exp(-t * (open ? 14 : 70));
  }
  add(t0, b, 0.16 * g, 0.3);
}
/** Bass: zwei verstimmte Sägezähne durch einen Tiefpass mit Hüllkurve */
function bass(t0, m, dur, cut = 900, g = 1) {
  const n = Math.round((dur + 0.05) * SR),
    b = new Float32Array(n),
    f = svf(),
    fr = hz(m);
  let p1 = 0,
    p2 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    p1 = (p1 + fr / SR) % 1;
    p2 = (p2 + (fr * 1.006) / SR) % 1;
    const x = saw(p1, fr / SR) + saw(p2, (fr * 1.006) / SR);
    b[i] = f(x, 120 + cut * Math.exp(-t * 9), 1.2) * env(t, 0.004, 0.1, 0.7, 0.04, dur) * 0.45;
  }
  add(t0, b, 0.55 * g);
}
/** Arpeggio: kurzer heller Ton, Echo kommt im Bus */
function pluck(t0, m, g = 1, pan = 0) {
  const n = Math.round(0.28 * SR),
    b = new Float32Array(n),
    f = svf(),
    fr = hz(m);
  let p = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    p = (p + fr / SR) % 1;
    b[i] = f(saw(p, fr / SR) * 0.6 + (p < 0.5 ? 0.4 : -0.4), 600 + 5200 * Math.exp(-t * 18), 1.5) * Math.exp(-t * 9);
  }
  add(t0, b, 0.2 * g, pan);
  echo.push({ t0, b, g: 0.2 * g, pan: -pan });
}
/** Fläche: viele verstimmte Sägezähne, weicher Tiefpass, langsamer Anstieg */
function pad(t0, notes, dur, g = 1, cut = 1400) {
  const n = Math.round((dur + 1.5) * SR);
  for (const [k, m] of notes.entries()) {
    const b = new Float32Array(n),
      f = svf(),
      fr = hz(m);
    const ph = [0, 0.3, 0.7];
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      let x = 0;
      for (let v = 0; v < 3; v++) {
        const fv = fr * (1 + (v - 1) * 0.007);
        ph[v] = (ph[v] + fv / SR) % 1;
        x += saw(ph[v], fv / SR);
      }
      b[i] = f(x / 3, cut + 400 * Math.sin(t * 0.7 + k), 0.8) * env(t, 0.6, 0.4, 0.85, 1.4, dur);
    }
    add(t0, b, (0.1 * g) / Math.sqrt(notes.length), (k / Math.max(1, notes.length - 1)) * 1.2 - 0.6);
  }
}
/** Einschlag: tiefer Sinus-Fall, Rauschen, Ausklang */
function impact(t0, g = 1) {
  const n = Math.round(2.6 * SR),
    b = new Float32Array(n),
    lp = svf();
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (30 + 90 * Math.exp(-t * 6)) / SR;
    b[i] = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 1.6) * 0.9 + lp(rnd(), 1800 * Math.exp(-t * 2) + 200) * Math.exp(-t * 2.2) * 0.6;
  }
  add(t0, b, 0.9 * g);
}
/** Sog: Rauschen, dessen Filter bis zum Zeitpunkt t1 aufgeht */
function riser(t0, t1, g = 1) {
  const n = Math.round((t1 - t0) * SR),
    b = new Float32Array(n),
    f = svf();
  for (let i = 0; i < n; i++) {
    const q = i / n;
    b[i] = f(rnd(), 300 + 9000 * q * q, 2) * q * q * 0.7;
  }
  add(t0, b, 0.5 * g);
}

// ---------- Echo-Bus (punktierte Achtel) ----------
const echo = [];
function renderEcho() {
  const d = Math.round(BEAT * 0.75 * SR);
  for (const e of echo)
    for (let r = 1; r <= 3; r++) {
      const g = e.g * Math.pow(0.42, r);
      add(e.t0 + (r * d) / SR, e.b, g, r % 2 ? e.pan : -e.pan);
    }
}

// ---------- Satz ----------
const CH = [
  { root: 45, notes: [57, 60, 64] }, // Am
  { root: 41, notes: [53, 57, 60] }, // F
  { root: 48, notes: [55, 60, 64] }, // C
  { root: 43, notes: [55, 59, 62] }, // G
];
const chordAt = (bar) => CH[((bar % 4) + 4) % 4];

// 0–4 s: Zeichen
pad(0, [45, 52, 57], 4, 1.1, 700);
riser(0.6, 3.2, 0.8);
impact(3.2, 0.8);
// 4–6 s: Titel
riser(3.4, 4.0, 0.6);
impact(4.0, 1.1);
pad(4, [45, 52, 57, 60], 2, 0.9, 900);

for (let bar = 3; bar < 21; bar++) {
  const t = bar * BAR,
    c = chordAt(bar - 3);
  const full = t >= 14,
    build = t >= 30 && t < 38,
    peak = t >= 38;
  // Bassdrum: ab 6 s auf jedem Schlag; in der Steigerung bleibt sie, ab Takt 18 doppelt
  for (let b = 0; b < 4; b++) kick(t + b * BEAT, peak ? 1.1 : 1);
  if (build && bar >= 17) for (let b = 0; b < 4; b++) kick(t + b * BEAT + BEAT / 2, 0.55);
  // Bass: Achtel, Oktave springt am Taktende
  for (let e = 0; e < 8; e++) {
    const m = c.root + (e === 7 || e === 3 ? 12 : 0);
    const cut = build ? 600 + ((t - 30) / 8) * 2200 : peak ? 2600 : full ? 1300 : 800;
    bass(t + e * (BEAT / 2), m, BEAT / 2 - 0.02, cut, e % 2 ? 0.8 : 1);
  }
  // Hats: Achtel, offene auf den Zwischenschlägen ab 14 s
  for (let e = 0; e < 8; e++) hat(t + e * (BEAT / 2), e % 2 ? 1 : 0.6, full && e % 2 === 1 && e % 4 === 3);
  if (full) {
    // Snare auf 2 und 4, in der Steigerung als Wirbel
    if (!build) {
      snare(t + BEAT);
      snare(t + 3 * BEAT, 1.05);
    } else {
      const k = (t - 30) / 8,
        steps = bar >= 18 ? 16 : 8;
      for (let s = 0; s < steps; s++) snare(t + (s * BAR) / steps, 0.4 + 0.6 * k * (s / steps));
    }
    // Arpeggio: Sechzehntel über die Akkordtöne
    const arp = [...c.notes, c.notes[0] + 12, c.notes[1] + 12, c.notes[2], c.notes[1] + 12, c.notes[0] + 12];
    for (let s = 0; s < 16; s++) pluck(t + s * (BEAT / 4), arp[s % arp.length] + (peak ? 12 : 0), s % 4 === 0 ? 1 : 0.7, s % 2 ? 0.45 : -0.45);
    pad(t, c.notes.map((m) => m - 12), BAR, peak ? 1.3 : 0.9, peak ? 2400 : 1500);
  }
  if (bar === 7 || bar === 15) impact(t + BAR, 0.5);
}
riser(34, 38, 1);
impact(38, 1.2);
// 42–45 s: Schlussbild
impact(42, 1.3);
pad(42, [45, 52, 57, 64], 2.6, 1.2, 1100);

renderEcho();

// ---------- Hall (kurz, Schroeder) und Mastering ----------
function reverb(x, mix) {
  const combs = [1116, 1188, 1277, 1356].map((d) => ({ b: new Float32Array(d), i: 0, f: 0.78 }));
  const aps = [556, 441].map((d) => ({ b: new Float32Array(d), i: 0 }));
  const y = new Float32Array(x.length);
  for (let n = 0; n < x.length; n++) {
    let s = 0;
    for (const c of combs) {
      const o = c.b[c.i];
      c.b[c.i] = x[n] + o * c.f;
      c.i = (c.i + 1) % c.b.length;
      s += o;
    }
    s /= combs.length;
    for (const a of aps) {
      const o = a.b[a.i];
      const v = s + o * 0.5;
      a.b[a.i] = v;
      a.i = (a.i + 1) % a.b.length;
      s = o - v * 0.5;
    }
    y[n] = x[n] + s * mix;
  }
  return y;
}
const outL = reverb(L, 0.25),
  outR = reverb(R, 0.25);
// Lautheit: weicher Begrenzer, Ein- und Ausblenden
let peak = 0;
for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(outL[i]), Math.abs(outR[i]));
const pre = 1.6 / peak;
const total = Math.round(LEN * SR);
const pcm = Buffer.alloc(total * 4);
for (let i = 0; i < total; i++) {
  const t = i / SR,
    fade = Math.min(1, t / 0.05) * Math.min(1, (LEN - t) / 1.2);
  const l = Math.tanh(outL[i] * pre) * 0.89 * fade,
    r = Math.tanh(outR[i] * pre) * 0.89 * fade;
  pcm.writeInt16LE(Math.round(l * 32767), i * 4);
  pcm.writeInt16LE(Math.round(r * 32767), i * 4 + 2);
}
const h = Buffer.alloc(44);
h.write('RIFF', 0);
h.writeUInt32LE(36 + pcm.length, 4);
h.write('WAVEfmt ', 8);
h.writeUInt32LE(16, 16);
h.writeUInt16LE(1, 20);
h.writeUInt16LE(2, 22);
h.writeUInt32LE(SR, 24);
h.writeUInt32LE(SR * 4, 28);
h.writeUInt16LE(4, 32);
h.writeUInt16LE(16, 34);
h.write('data', 36);
h.writeUInt32LE(pcm.length, 40);
writeFileSync(process.argv[2] ?? 'trailer.wav', Buffer.concat([h, pcm]));
console.log(`Musik: ${LEN} s, ${(pcm.length / 1e6).toFixed(1)} MB`);
