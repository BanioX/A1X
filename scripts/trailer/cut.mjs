// Trailer schneiden: Szenenbilder aus shoot.mjs, Tafeln aus cards.mjs und Musik aus music.mjs zu einem MP4 (H.264, AAC).
// Der Schnitt folgt dem Aufbau der Musik (siehe music.mjs): Schlag bei 3,2 s, Titel bei 4 s, Steigerung ab 30 s, Höhepunkt bei 38 s, Schluss bei 42 s.
// Aufruf: node scripts/trailer/cut.mjs <bilderordner> <tafelordner> <musik.wav> <ziel.mp4> <quer|hoch>
//   bilderordner: wie bei shoot.mjs (darin <format>/<szene>/0000.jpg ...), tafelordner: Ausgabe von cards.mjs für dieses Format
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [frames, cards, music, out, fmt = 'quer'] = process.argv.slice(2);
if (!out) {
  console.error('Aufruf: node scripts/trailer/cut.mjs <bilderordner> <tafelordner> <musik.wav> <ziel.mp4> <quer|hoch>');
  process.exit(1);
}
const FPS = 30;
const [W, H] = fmt === 'hoch' ? [1080, 1920] : [1920, 1080];

/** Schnittliste: Szene ab Sekunde from, Dauer dur, optional Untertitel (cap-<name>.png aus cards.mjs). Summe 45 s. */
const EDL = [
  { scene: 'intro', from: 9.75, dur: 4 }, // Kollision im Beschleuniger (Blitz ab 12,87 s der Aufnahme) auf dem Schlag bei 3,2 s
  { card: 'title', dur: 2 },
  { scene: 'android', from: 0, dur: 4, cap: 'mech' },
  { scene: 'hangar', from: 0, dur: 3, cap: 'arsenal' },
  { scene: 'falcon', from: 0.5, dur: 3, cap: 'mechs' },
  { scene: 'comps', from: 0, dur: 4, cap: 'comps' },
  { scene: 'boss', from: 0, dur: 4, cap: 'boss' }, // der Boss fällt kurz vor dem Schnitt
  { scene: 'breaker', from: 0.5, dur: 3 }, // Duell gegen einen Rivalen
  { scene: 'guard', from: 1, dur: 3 }, // Wächter mit Eiszeit
  { scene: 'silver', from: 0, dur: 6, cap: 'gift' }, // Steigerung ab 30 s
  { scene: 'opus', from: 0, dur: 6 }, // Höhepunkt ab 38 s
  { card: 'end', dur: 3 },
];
const total = EDL.reduce((s, e) => s + e.dur, 0);

const ff = (args) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
const tmp = mkdtempSync(join(tmpdir(), 'a1x-cut-'));
const list = [];
let t = 0;
EDL.forEach((e, i) => {
  const seg = join(tmp, `${String(i).padStart(2, '0')}.mp4`);
  const n = Math.round(e.dur * FPS);
  const fx = [];
  if (i === 0) fx.push('fade=t=in:st=0:d=0.4');
  if (i === EDL.length - 1) fx.push(`fade=t=out:st=${(e.dur - 0.9).toFixed(2)}:d=0.9`);
  const tail = `scale=${W}:${H}:flags=lanczos,setsar=1,${fx.length ? `${fx.join(',')},` : ''}format=yuv420p`;
  let input;
  if (e.card) input = ['-loop', '1', '-framerate', String(FPS), '-t', String(e.dur), '-i', join(cards, `${e.card}.png`)];
  else {
    const dir = join(frames, fmt, e.scene);
    const have = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.jpg')).length : 0;
    const start = Math.round(e.from * FPS);
    if (have < start + n) throw new Error(`${e.scene}: ${have} Bilder, gebraucht ${start + n}`);
    input = ['-framerate', String(FPS), '-start_number', String(start), '-i', join(dir, '%04d.jpg')];
  }
  const args = [...input];
  let graph;
  if (e.cap) {
    args.push('-loop', '1', '-framerate', String(FPS), '-t', String(e.dur), '-i', join(cards, `cap-${e.cap}.png`));
    const a = 0.25,
      b = Math.max(a + 0.5, e.dur - 0.55);
    graph = `[1:v]format=rgba,fade=t=in:st=${a}:d=0.3:alpha=1,fade=t=out:st=${b.toFixed(2)}:d=0.3:alpha=1[c];[0:v][c]overlay=0:0,${tail}[v]`;
  } else graph = `[0:v]${tail}[v]`;
  args.push('-filter_complex', graph, '-map', '[v]', '-frames:v', String(n), '-r', String(FPS), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', seg);
  ff(args);
  list.push(`file '${seg}'`);
  console.log(`${t.toFixed(1).padStart(5)} s  ${e.card ? `Tafel ${e.card}` : e.scene}${e.cap ? ` + ${e.cap}` : ''} (${e.dur} s)`);
  t += e.dur;
});
writeFileSync(join(tmp, 'list.txt'), list.join('\n'));
ff([
  '-f', 'concat', '-safe', '0', '-i', join(tmp, 'list.txt'),
  '-i', music,
  '-map', '0:v', '-map', '1:a',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-maxrate', '6M', '-bufsize', '12M', '-pix_fmt', 'yuv420p', '-r', String(FPS),
  '-c:a', 'aac', '-b:a', '192k', '-af', `afade=t=out:st=${(total - 1.5).toFixed(2)}:d=1.5`,
  '-t', String(total), '-movflags', '+faststart', out,
]);
rmSync(tmp, { recursive: true, force: true });
console.log(`${out}: ${total} s, ${W}x${H}`);
