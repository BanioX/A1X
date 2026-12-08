// Kleine Klänge, im Code erzeugt. Startet erst nach der ersten Berührung.
let ac: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let lastTick = 0;

export function initAudio(): void {
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ac = ac ?? new Ctor();
    void ac.resume();
    if (!noise) {
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
  } catch {
    ac = null;
  }
}

function burst(dur: number, freq: number, q: number, vol: number, type: BiquadFilterType = 'bandpass'): void {
  if (!ac || !noise) return;
  const s = ac.createBufferSource();
  s.buffer = noise;
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ac.createGain();
  const t = ac.currentTime;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f).connect(g).connect(ac.destination);
  s.start(t, Math.random() * 0.5);
  s.stop(t + dur);
}

function tone(freq: number, dur: number, vol: number, type: OscillatorType = 'sine', slide = 1): void {
  if (!ac) return;
  const o = ac.createOscillator();
  const g = ac.createGain();
  const t = ac.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + dur);
}

export const sfx = {
  swish: () => burst(0.16, 1800, 0.8, 0.25),
  zap: (lvl: number) => {
    burst(0.25 + lvl * 0.08, 3200, 0.6, 0.3, 'highpass');
    tone(70 + lvl * 10, 0.35, 0.25, 'sawtooth', 0.5);
  },
  hit: () => {
    burst(0.08, 700, 1.2, 0.35);
    tone(120, 0.1, 0.2, 'square', 0.6);
  },
  hurt: () => tone(90, 0.25, 0.3, 'sawtooth', 0.6),
  bones: () => burst(0.4, 1200, 3, 0.25),
  chime: () => {
    tone(523, 0.6, 0.15);
    setTimeout(() => tone(784, 0.8, 0.15), 120);
  },
  gate: () => {
    tone(330, 0.25, 0.12, 'square', 1.5);
    setTimeout(() => tone(495, 0.4, 0.12, 'square', 1.2), 140);
  },
  /** 0 Plasma, 1 Schrot, 2 Gatling */
  shot: (k: number) => {
    if (k === 0) tone(880, 0.12, 0.08, 'square', 0.4);
    else if (k === 1) burst(0.22, 900, 0.7, 0.35, 'lowpass');
    else tone(1300, 0.05, 0.04, 'sawtooth', 0.5);
  },
  eshot: (s: string) => tone(s === 'red' ? 620 : s === 'green' ? 420 : s === 'blue' ? 520 : 300, 0.15, 0.05, 'triangle', 0.6),
  saw: () => tone(110, 0.2, 0.08, 'sawtooth', 1.3),
  rocket: () => burst(0.4, 500, 0.6, 0.25, 'lowpass'),
  rail: () => {
    tone(2200, 0.3, 0.1, 'sawtooth', 0.2);
    burst(0.3, 3000, 0.5, 0.2, 'highpass');
  },
  thump: () => tone(140, 0.15, 0.2, 'sine', 0.5),
  splash: () => burst(0.35, 1500, 1, 0.2),
  /** 0 klein, 1 mittel, 2 gross */
  boom: (k: number) => {
    burst(0.25 + k * 0.25, 300 - k * 80, 0.5, 0.3 + k * 0.1, 'lowpass');
    tone(80 - k * 15, 0.3 + k * 0.2, 0.2, 'sine', 0.4);
  },
  shield: () => {
    tone(300, 0.5, 0.12, 'sine', 3);
    burst(0.4, 2500, 2, 0.1);
  },
  dash: () => burst(0.18, 2200, 0.8, 0.2),
  hiss: () => burst(0.6, 4000, 0.5, 0.2, 'highpass'),
  swarm: () => tone(700, 0.3, 0.06, 'square', 1.6),
  /** Störsender lädt: steigender Summton */
  charge: () => tone(260, 0.9, 0.07, 'square', 3),
  click: () => tone(1500, 0.04, 0.06, 'square'),
  /** Credit-Chip eingesammelt: kurz und leise, damit viele nicht nerven */
  tick: () => {
    const now = performance.now();
    if (now - lastTick < 45) return;
    lastTick = now;
    tone(1900 + Math.random() * 300, 0.05, 0.035, 'triangle', 1.2);
  },
  /** Pfütze: Metall wird flüssig */
  melt: () => {
    tone(220, 0.5, 0.15, 'sine', 0.4);
    burst(0.5, 900, 1.5, 0.15, 'lowpass');
  },
  /** Eisendornen brechen aus */
  spikes: () => {
    burst(0.3, 2600, 0.7, 0.35, 'highpass');
    tone(160, 0.3, 0.25, 'square', 0.5);
  },
  /** Verwandlung: tiefer Anlauf, heller Abschluss */
  ult: () => {
    tone(90, 0.6, 0.25, 'sawtooth', 4);
    burst(0.6, 1200, 2.5, 0.25, 'lowpass');
    setTimeout(() => tone(880, 0.3, 0.12, 'triangle', 1.5), 250);
  },
  /** Kill-Kombo-Stufe */
  combo: () => tone(1100, 0.12, 0.08, 'triangle', 1.6),
  /** Relikt */
  relic: () => {
    tone(523, 0.3, 0.1, 'triangle');
    setTimeout(() => tone(784, 0.4, 0.1, 'triangle'), 120);
    setTimeout(() => tone(1046, 0.5, 0.1, 'triangle'), 260);
  },
  alarm: () => {
    tone(600, 0.25, 0.1, 'square', 0.7);
    setTimeout(() => tone(600, 0.25, 0.1, 'square', 0.7), 300);
  },
};
