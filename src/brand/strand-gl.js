/* ONESTRAND · the living mark, drawn with WebGL.

   Polished silver and blue metal on black: two rails, the rungs between them, a bit on every rung of the
   machine. Once the loop closes, a sheet of glass spans the rails: the one surface of the Möbius band, with
   fine fibres of light running along it. On the machine's half the fibres carry data, and zeros and ones
   flow beside its rails. The geometry comes from strand-core.js and is rebuilt every frame, so the mark can
   breathe, divide and close. A second pass at half size collects the light (the seams, the light that travels the strand) and lays
   it back over the picture as a soft glow. No library, nothing loaded from anywhere. */
import * as C from './strand-core.js';

const S = 192;          // samples along one half of a rail
const M = 12;           // sides of a rail
const RM = 6;           // sides of a rung
const STRIDE = 10;      // position 3, normal 3, data 4 (machine share, strand coordinate, light, kind)
const NG = 34;          // places for a digit on each rail of the machine
const FLOW = 0.22;      // how fast the data runs: halves of the loop per second
const FIBRES = 5;       // fibres of light across the band
const CELLS = 64;       // places for a dash of data on one lap of a fibre
const GSTRIDE = 8;      // a digit's corner: position 3, place in the atlas 2, light 3
const STREAM = '0110 1 0011 10 1011 00 110 1 0100 11 01 101 1001 0 ';   // what the machine says: words of zeros and ones

/* The colours of the mark, as the shaders reckon: linear light, red green blue. Two metals, the human's silver
   and the machine's blue, each with the colour of its mirror image (F0), the glass between the rails, and the
   lights. Silver is the same wherever the mark stands. Blue is the house's: in the world of a field (st.world,
   see render) the machine wears that field's tone instead (the field entries), and the ground behind the mark
   is the field's deep colour. A field brings its own with worldTheme(). */
export const THEME = {
  human: [0.86, 0.88, 0.92], humanF0: [0.74, 0.76, 0.80], glassHuman: [0.74, 0.80, 0.92],
  machine: [0.0, 0.11, 1.0], machineF0: [0.0, 0.10, 0.92], glassMachine: [0.05, 0.30, 1.0],
  seam: [0.30, 0.55, 1.0], pulse: [0.55, 0.76, 1.0], data: [0.25, 0.55, 1.0], sheen: [0.9, 0.93, 1.0], bit: [0.35, 0.62, 1.0],
  digit: [0.30, 0.58, 1.0], digitLit: [0.80, 0.91, 1.0],
  field: [0.0, 0.11, 1.0], fieldF0: [0.0, 0.10, 0.92], fieldGlass: [0.05, 0.30, 1.0], fieldLight: [0.30, 0.55, 1.0],
  fieldDigit: [0.30, 0.58, 1.0], fieldDigitLit: [0.80, 0.91, 1.0],
  ground: [0, 0, 0]                                       // as it is written for the screen, 0..1
};
/* A colour as it is written for the screen (#rrggbb): in 0..1, and in linear light. */
export function screen(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}
export function tone(hex) { return screen(hex).map((v) => Math.pow(v, 2.2)); }
/* The colours of a field's world: `ground` is its deep colour behind the mark, `tint` the pale tone the
   machine's half takes there, both #rrggbb. */
export function worldTheme(ground, tint) {
  const t = tone(tint), mix = (x, y, a) => x.map((v, i) => v + (y[i] - v) * a);
  return { ground: screen(ground), field: t, fieldF0: t.map((v) => v * 0.9), fieldGlass: t, fieldLight: t, fieldDigit: t, fieldDigitLit: mix(t, [1, 1, 1], 0.6) };
}

const VERT = `
attribute vec3 aPos; attribute vec3 aNor; attribute vec4 aDat;
uniform mat4 uMvp; uniform mat3 uRot;
varying vec3 vNor; varying vec3 vPos; varying vec4 vDat;
void main() { vNor = uRot * aNor; vPos = uRot * aPos; vDat = aDat; gl_Position = uMvp * vec4(aPos, 1.0); }`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vNor; varying vec3 vPos; varying vec4 vDat;
uniform float uDist, uTime, uPulse, uPulseGain, uGlowPass, uFlow, uWorld, uReach, uAspect, uLoop;
uniform vec2 uRes, uOrigin;
uniform vec3 uHuman, uHumanF0, uMachine, uMachineF0, uSeam, uPulseCol, uData, uSheen, uBit, uField, uFieldF0, uFieldLight, uGroundLin;   // see THEME

float hash(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453); }

/* The room the metal reflects: a dark studio with one large soft box above and to the left, a narrow strip
   to the right and a light behind that draws the edges. The boxes have edges, so the metal gets lines. */
float studio(vec3 d) {
  float sky = smoothstep(-0.35, 0.95, d.y);
  float key = smoothstep(0.62, 0.86, dot(d, normalize(vec3(-0.46, 0.70, 0.55))));
  float strip = smoothstep(0.935, 0.975, dot(d, normalize(vec3(0.90, 0.10, 0.42))));
  float rim = smoothstep(0.50, 0.98, dot(d, normalize(vec3(0.15, 0.42, -0.90))));
  float under = smoothstep(0.80, 0.97, dot(d, normalize(vec3(-0.25, -0.90, 0.36))));
  return 0.03 + 0.20 * sky + 1.75 * key + 1.5 * strip + 1.1 * rim * rim + 0.34 * under;
}

void main() {
  float share = clamp(vDat.x, 0.0, 1.0), sig = vDat.y, light = vDat.z, kind = vDat.w;
  vec3 n = normalize(vNor), v = normalize(vec3(0.0, 0.0, uDist) - vPos);
  float ndv = clamp(dot(n, v), 0.0, 1.0);
  vec3 r = reflect(-v, n);

  float tint = pow(share, 1.7);                                 // blue is the louder colour: let silver hold its half
  // a field's world opens from the point of the collision: 'there' is how much of it has reached this place.
  // In it the machine wears the field's tone; the human's silver stays as it is.
  vec2 at = (gl_FragCoord.xy / uRes * 2.0 - 1.0) * vec2(uAspect, 1.0);
  float there = 1.0 - smoothstep(uReach - 0.55, uReach, distance(at, uOrigin * vec2(uAspect, 1.0)));
  vec3 machine = mix(uMachine, uField, there), seamCol = mix(uSeam, uFieldLight, there);
  vec3 base = mix(uHuman, machine, tint);
  vec3 f0 = mix(uHumanF0, mix(uMachineF0, uFieldF0, there), tint);
  vec3 fres = f0 + (1.0 - f0) * pow(1.0 - ndv, 5.0);
  float env = studio(r);
  vec3 col = env * fres + env * tint * 0.07;                    // metal, and a thin clear coat on the machine's colour
  float wrap = 0.5 + 0.5 * dot(n, normalize(vec3(-0.42, 0.70, 0.58)));
  col += base * (0.02 + 0.07 * wrap * wrap);                    // a body light, so nothing drowns in the black
  col += machine * tint * 0.11;                                 // the machine carries a little light of its own
  if (kind > 0.5 && kind < 1.5) col *= 0.72;                    // rungs step back behind the rails

  float depth = smoothstep(-1.3, 0.95, vPos.z);
  if (uWorld > 0.0) col = mix(uGroundLin * there * 0.5 + col * 0.22, col, depth);   // the far side sinks into the ground
  else col *= mix(0.22, 1.0, depth);                            // the far side sinks into the night

  vec3 glow = vec3(0.0);
  if (kind < 1.5) {
    glow += light * seamCol * 0.38;                             // the seams: where one becomes the other
    float behind = mod(uPulse - sig + 2.0, 2.0);                // the light that travels the one strand
    float head = exp(-pow(min(behind, 2.0 - behind) / 0.006, 2.0));
    float tail = exp(-behind / 0.022);
    glow += (head * 0.8 + tail * 0.16) * uPulseGain * mix(uPulseCol, uFieldLight * 0.5 + 0.5, there) * (kind > 0.5 ? 0.4 : 1.0);
    if (kind < 0.5) {
      float cell = sig * 110.0 - uFlow, id = floor(cell), f = fract(cell);
      float on = step(0.80, hash(uLoop > 0.5 ? mod(id, 220.0) : id)) * smoothstep(0.0, 0.3, f) * (1.0 - smoothstep(0.7, 1.0, f));   // in a film loop the packets repeat after one round of the strand
      glow += on * tint * mix(uData, uFieldLight, there) * 0.22;   // data: packets of light on the machine's rails
      float beat = pow(max(sin(sig * 18.85 - uTime * 1.15), 0.0), 12.0);
      col += beat * (1.0 - tint) * uSheen * 0.16 * depth;       // the human pulse: a sheen, not a lamp
    }
  } else {
    glow += light * mix(uBit, uFieldLight, there) * 0.7;        // a bit that is a one
    col = col * 0.55 + light * seamCol * 0.5;
  }
  glow *= mix(0.45, 1.0, depth);

  if (uGlowPass > 0.5) {
    gl_FragColor = vec4(glow, 1.0);
  } else {
    vec3 c = col + glow;
    c = 1.0 - exp(-c * 1.25);                                   // soft shoulder for the highlights
    gl_FragColor = vec4(pow(c, vec3(0.4545)), 1.0);
  }
}`;

/* The surface of the band: glass that is faint seen from the front and brighter at a glancing angle, and on
   it the fibres. On the human half they are still lines, on the machine half dashes of light that run along.
   Everything here is light: it is added to the picture. `deriv` says whether the browser can tell how fast a
   value changes from pixel to pixel; with it the fibres stay hairlines at every size. */
const surfFrag = (deriv) => (deriv ? '#extension GL_OES_standard_derivatives : enable\n' : '') + `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vNor; varying vec3 vPos; varying vec4 vDat;
uniform float uDist, uRun, uGain, uReach, uAspect;
uniform vec2 uRes, uOrigin;
uniform vec3 uGlassH, uGlassM, uSeam, uFieldGlass, uFieldLight;
float hash(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453); }
void main() {
  float share = clamp(vDat.x, 0.0, 1.0), along = vDat.y, across = vDat.z, seam = vDat.w;
  vec3 n = normalize(vNor), view = normalize(vec3(0.0, 0.0, uDist) - vPos);
  float tint = pow(share, 1.7);
  vec2 at = (gl_FragCoord.xy / uRes * 2.0 - 1.0) * vec2(uAspect, 1.0);
  float there = 1.0 - smoothstep(uReach - 0.55, uReach, distance(at, uOrigin * vec2(uAspect, 1.0)));
  vec3 base = mix(uGlassH, mix(uGlassM, uFieldGlass, there), tint);
  float glass = 0.030 + 0.20 * pow(max(1.0 - abs(dot(n, view)), 0.0), 3.0);

  float x = across * ${(FIBRES + 1).toFixed(1)}, id = floor(x + 0.5), d = abs(x - id);
  ${deriv ? 'float w = fwidth(x) * 1.25;' : 'float w = 0.07;'}
  float line = (1.0 - smoothstep(w * 0.35, w, d)) * step(0.5, id) * step(id, ${FIBRES.toFixed(1)} + 0.5);
  float fibre = min(id, ${(FIBRES + 1).toFixed(1)} - id);            // a fibre and its mirror are one: it runs around twice
  float cell = along * ${CELLS.toFixed(1)} - uRun, f = fract(cell);
  float on = step(0.5, hash(mod(floor(cell), ${CELLS.toFixed(1)}) * 7.0 + fibre * 13.0)) * smoothstep(0.0, 0.14, f) * (1.0 - smoothstep(0.86, 1.0, f));
  float light = mix(0.30, 0.10 + 1.15 * on, tint);                   // still on the human half, data on the machine's

  vec3 col = base * (glass + line * light) + seam * mix(uSeam, uFieldLight, there) * 0.10;
  col *= mix(0.40, 1.0, smoothstep(-1.3, 0.95, vPos.z));             // the far side sinks into the night
  gl_FragColor = vec4(col * uGain, 1.0);
}`;

const GLYPH_VERT = `
attribute vec3 aPos; attribute vec2 aUv; attribute vec3 aCol;
uniform mat4 uMvp; varying vec2 vUv; varying vec3 vCol;
void main() { vUv = aUv; vCol = aCol; gl_Position = uMvp * vec4(aPos, 1.0); }`;

const GLYPH_FRAG = `
precision mediump float;
varying vec2 vUv; varying vec3 vCol; uniform sampler2D uTex; uniform float uGain;
void main() { gl_FragColor = vec4(vCol * texture2D(uTex, vUv).a * uGain, 1.0); }`;

const QUAD_VERT = `
attribute vec2 aXy; varying vec2 vUv;
void main() { vUv = aXy * 0.5 + 0.5; gl_Position = vec4(aXy, 0.0, 1.0); }`;

const BLUR_FRAG = `
precision mediump float;
varying vec2 vUv; uniform sampler2D uTex; uniform vec2 uStep; uniform float uIn, uOut;
vec3 take(vec2 uv) { vec3 t = texture2D(uTex, uv).rgb; return uIn > 0.5 ? t * t : t; }     // roots in, see the soft glow below
void main() {
  vec3 c = take(vUv) * 0.2270;
  c += (take(vUv + uStep * 1.3846) + take(vUv - uStep * 1.3846)) * 0.3162;
  c += (take(vUv + uStep * 3.2308) + take(vUv - uStep * 3.2308)) * 0.0703;
  gl_FragColor = vec4(uOut > 0.5 ? sqrt(c) : c, 1.0);
}`;

/* The ground of a field's world. It opens from the point of the collision like light let into a room, a
   brighter front ahead of it, and grows darker towards the corners. */
const GROUND_FRAG = `
precision mediump float;
varying vec2 vUv; uniform vec3 uGround; uniform vec2 uOrigin; uniform float uWorld, uReach, uAspect;
void main() {
  vec2 at = (vUv * 2.0 - 1.0) * vec2(uAspect, 1.0);
  float d = distance(at, uOrigin * vec2(uAspect, 1.0));
  float there = 1.0 - smoothstep(uReach - 0.55, uReach, d);
  float front = exp(-pow((d - uReach + 0.3) / 0.16, 2.0)) * (1.0 - smoothstep(0.6, 1.0, uWorld));
  float shade = 1.0 - 0.62 * smoothstep(0.35, 1.7, length(at));
  gl_FragColor = vec4(uGround * (there * shade + front * 0.55), 1.0);
}`;

const ADD_FRAG = `
precision mediump float;
varying vec2 vUv; uniform sampler2D uTex; uniform float uGain, uIn, uToe;
void main() {
  vec3 t = texture2D(uTex, vUv).rgb;
  if (uIn > 0.5) t *= t;
  vec3 c = t * uGain, o = pow(1.0 - exp(-c), vec3(0.4545));
  float most = max(c.r, max(c.g, c.b));
  if (uIn > 0.5) o *= smoothstep(0.0, 0.008, most);                        // the faintest outskirts go out gently, about where the coarse glow broke off
  o *= mix(1.0, smoothstep(0.0, 0.07, most), uToe);                        // on a field's ground the glow keeps close to the band
  gl_FragColor = vec4(o, 1.0);
}`;

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src); gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || 'shader');
  return sh;
}
function program(gl, vs, fs, attribs) {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  attribs.forEach((name, i) => gl.bindAttribLocation(p, i, name));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'program');
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); u[info.name] = gl.getUniformLocation(p, info.name); }
  return { p, u };
}
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
const GLOW_WIDE = 390;           // the widest the glow's own picture gets, in pixels: as on a phone

export class Stage {
  /* opts: shape (overrides of SHAPE), theme (overrides of THEME), tilt, pad, fov, shiftY, glow (0 switches the glow off), maxDpr, dpr (fixed),
     minDpr and pixels (see resize), samples and sides: how finely the rails are built (S and M; a film wants more),
     soft: the glow keeps its faintest outskirts. Its pictures hold eight bits a colour, and the faint end of
     a glow kept that way breaks off in a step: nothing to see on black, an edge round the band on a coloured
     ground. With soft the blurred glow is kept as roots, which have their steps where the eye has them. */
  constructor(canvas, opts = {}) {
    this.canvas = canvas; this.opts = opts;
    this.shape = Object.assign({}, C.SHAPE, opts.shape);
    this.theme = Object.assign({}, THEME, opts.theme);
    const gl = canvas.getContext('webgl', { antialias: true, alpha: false, depth: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('webgl');
    this.gl = gl; this.lost = false;
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; });
    canvas.addEventListener('webglcontextrestored', () => {
      this.lost = false; this._setup(); this.resize();
      if (this.last) this.render(this.last);            // nobody else may be drawing (reduced motion): show the mark again
    });
    this.S = opts.samples || S; this.M = opts.sides || M;           // how finely the rails are built (more for a film)
    this._topology();
    this._setup();
    this.width = 0; this.height = 0; this.dpr = 1; this.rot = C.rotation(0, 0); this.mvp = null; this.dist = 8;
    this.resize();
  }

  /* The mesh never changes its wiring, only its points: count once, index once. */
  _topology() {
    const S = this.S, M = this.M, NR = this.shape.rungs;
    this.railVerts = (S + 1) * M + 2;
    this.halfVerts = 2 * this.railVerts + NR * (2 * RM + 24);
    const idx = [];
    for (let h = 0; h < 2; h++) {
      const hb = h * this.halfVerts;
      for (let w = 0; w < 2; w++) {
        const b = hb + w * this.railVerts;
        for (let i = 0; i < S; i++) for (let j = 0; j < M; j++) {
          const a0 = b + i * M + j, a1 = b + i * M + (j + 1) % M, b0 = a0 + M, b1 = a1 + M;
          idx.push(a0, b0, b1, a0, b1, a1);
        }
        const c0 = b + (S + 1) * M, c1 = c0 + 1, last = b + S * M;
        for (let j = 0; j < M; j++) { idx.push(c0, b + (j + 1) % M, b + j); idx.push(c1, last + j, last + (j + 1) % M); }
      }
      let b = hb + 2 * this.railVerts;
      for (let q = 0; q < NR; q++) {
        for (let j = 0; j < RM; j++) {
          const a0 = b + j, a1 = b + (j + 1) % RM, b0 = a0 + RM, b1 = a1 + RM;
          idx.push(a0, b0, b1, a0, b1, a1);
        }
        b += 2 * RM;
        for (let f = 0; f < 6; f++) { const c = b + f * 4; idx.push(c, c + 1, c + 2, c, c + 2, c + 3); }
        b += 24;
      }
    }
    this.indices = new Uint16Array(idx);
    this.halfIndices = idx.length / 2;
    const si = [];                                                // the surface: one strip per half, from rail to rail
    for (let h = 0; h < 2; h++) for (let i = 0; i < S; i++) {
      const a = (h * (S + 1) + i) * 2;
      si.push(a, a + 1, a + 3, a, a + 3, a + 2);
    }
    this.sindices = new Uint16Array(si);
    this.sdata = new Float32Array(2 * (S + 1) * 2 * STRIDE);
    const gi = [];
    for (let q = 0; q < 2 * NG; q++) gi.push(q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3);
    this.gindices = new Uint16Array(gi);
    this.gdata = new Float32Array(2 * NG * 4 * GSTRIDE);
    this.glyphs = 0;                                              // how many index entries of digits to draw
    this.data = new Float32Array(2 * this.halfVerts * STRIDE);
    this.P = new Float64Array((S + 3) * 3); this.A = new Float64Array((S + 3) * 3); this.cen = new Float64Array(9);
    this.COS = []; this.SIN = [];
    for (let j = 0; j < M; j++) { this.COS.push(Math.cos(j / M * C.TAU)); this.SIN.push(Math.sin(j / M * C.TAU)); }
    this.RCOS = []; this.RSIN = [];
    for (let j = 0; j < RM; j++) { this.RCOS.push(Math.cos(j / RM * C.TAU)); this.RSIN.push(Math.sin(j / RM * C.TAU)); }
  }

  _setup() {
    const S = this.S, M = this.M;
    const gl = this.gl;
    this.main = program(gl, VERT, FRAG, ['aPos', 'aNor', 'aDat']);
    this.blur = program(gl, QUAD_VERT, BLUR_FRAG, ['aXy']);
    this.add = program(gl, QUAD_VERT, ADD_FRAG, ['aXy']);
    this.under = program(gl, QUAD_VERT, GROUND_FRAG, ['aXy']);
    this.vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo); gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    this.ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.indices, gl.STATIC_DRAW);
    this.quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const deriv = !!gl.getExtension('OES_standard_derivatives');
    this.surface = program(gl, VERT, surfFrag(deriv), ['aPos', 'aNor', 'aDat']);
    this.svbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.svbo); gl.bufferData(gl.ARRAY_BUFFER, this.sdata.byteLength, gl.DYNAMIC_DRAW);
    this.sibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.sibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.sindices, gl.STATIC_DRAW);
    this.digits = program(gl, GLYPH_VERT, GLYPH_FRAG, ['aPos', 'aUv', 'aCol']);
    this.gvbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.gvbo); gl.bufferData(gl.ARRAY_BUFFER, this.gdata.byteLength, gl.DYNAMIC_DRAW);
    this.gibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.gibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.gindices, gl.STATIC_DRAW);
    this.atlas = this._atlas();
    this.targets = null;
  }

  /* The two characters of the machine, drawn once into a small picture: 0 on the left, 1 on the right. */
  _atlas() {
    const gl = this.gl, c = document.createElement('canvas');
    c.width = 512; c.height = 256;                                // two square cells, each digit with air around it,
    const x = c.getContext('2d');                                 // so nothing bleeds in when the picture is drawn small;
    x.clearRect(0, 0, 512, 256);                                  // large enough to stay sharp on a large stage
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.font = '600 172px ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, "DejaVu Sans Mono", monospace';
    const m = x.measureText('0'), up = m.actualBoundingBoxAscent || 124, down = m.actualBoundingBoxDescent || 0;
    const base = 128 + (up - down) / 2;                           // the digits stand in the middle of their cell
    x.fillText('0', 128, base); x.fillText('1', 384, base);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  _target(w, h, depth) {
    const gl = this.gl, tex = gl.createTexture(), fbo = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    let rb = null;
    if (depth) {
      rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    }
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return ok ? { tex, fbo, rb, w, h } : null;
  }

  resize() {
    const gl = this.gl, c = this.canvas;
    const w = Math.max(1, c.clientWidth), h = Math.max(1, c.clientHeight);
    // How many pixels of the canvas go into one of the page. A screen that has only one each (a large monitor, a
    // television) shows every step in a fine rail: with minDpr the mark is drawn finer than the screen and the
    // browser brings it down, which is what keeps it sharp there. `pixels` caps the canvas on very large stages.
    let dpr = this.opts.dpr || Math.min(Math.max(window.devicePixelRatio || 1, this.opts.minDpr || 1), this.opts.maxDpr || 2);
    if (!this.opts.dpr && this.opts.pixels && w * h * dpr * dpr > this.opts.pixels) dpr = Math.max(1, Math.sqrt(this.opts.pixels / (w * h)));
    if (w === this.width && h === this.height && dpr === this.dpr && this.targets !== null) return;
    this.width = w; this.height = h; this.dpr = dpr;
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    if (this.targets) this.targets.forEach((t) => { if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); if (t.rb) gl.deleteRenderbuffer(t.rb); } });
    this.targets = [];
    if (this.opts.glow !== 0) {
      // half size: fine rails must not flicker in the glow. And never more than GLOW_WIDE across: the glow is
      // blurred by a fixed number of its own pixels, so this keeps it the same share of the mark on a large stage.
      const part = Math.min(0.5, GLOW_WIDE / c.width);
      const gw = Math.max(2, Math.round(c.width * part)), gh = Math.max(2, Math.round(c.height * part));
      const a = this._target(gw, gh, true), b = this._target(gw, gh, false);
      if (a && b) this.targets = [a, b];
    }
  }

  /* Other colours from now on: any of THEME's, for instance those of a field's world (see worldTheme). */
  paint(colours) { Object.assign(this.theme, colours); }

  /* Fill one half of the mark for the state `st`. */
  _fill(h, st) {
    const S = this.S, M = this.M;
    const sh = this.shape, f = this.data, P = this.P, A = this.A, cen = this.cen, NR = sh.rungs;
    const k = st.k, digit = st.m * st.m;
    const breath = (st.breath || 0) * (1 - 0.6 * k) * (h === 1 ? 1 - digit * (1 - k) : 1);
    const rho = C.radius(st, sh) * (1 + breath), tube = sh.tube, COS = this.COS, SIN = this.SIN, sf = this.sdata;
    let o = h * this.halfVerts * STRIDE;
    for (let w = 0; w < 2; w++) {
      // one sample beyond each end as well: the rail's direction in the seam is then the same seen from
      // either half, and the two halves meet without a step
      for (let i = -1; i <= S + 1; i++) {
        const s = i / S, n = (i + 1) * 3;
        C.centre(h, s, st, sh, cen);
        const al = C.railAngle(h, w, s, st, sh), ca = rho * Math.cos(al), sa = rho * Math.sin(al);
        P[n] = cen[0] + ca * cen[3]; P[n + 1] = cen[1] + ca * cen[4]; P[n + 2] = sa;
        A[n] = cen[0]; A[n + 1] = cen[1];
      }
      const cap = o + (S + 1) * M * STRIDE, out = tube * 0.6 * (1 - k);
      for (let i = 0; i <= S; i++) {
        const n = (i + 1) * 3, i0 = n - 3, i1 = n + 3, s = i / S;
        let tx = P[i1] - P[i0], ty = P[i1 + 1] - P[i0 + 1], tz = P[i1 + 2] - P[i0 + 2];
        let l = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1; tx /= l; ty /= l; tz /= l;
        let ax = P[n] - A[n], ay = P[n + 1] - A[n + 1], az = P[n + 2];
        const d = ax * tx + ay * ty + az * tz; ax -= d * tx; ay -= d * ty; az -= d * tz;
        l = Math.sqrt(ax * ax + ay * ay + az * az) || 1; ax /= l; ay /= l; az /= l;
        const bx = ty * az - tz * ay, by = tz * ax - tx * az, bz = tx * ay - ty * ax;
        const share = C.machineShare(h, s, st), sig = C.strandCoord(h, w, s), light = C.seamGlow(s, st);
        const px = P[n], py = P[n + 1], pz = P[n + 2];
        // the surface runs from the middle of one rail to the middle of the other; b stands upright on it
        const sq = ((h * (S + 1) + i) * 2 + w) * STRIDE, side = w === 0 ? 1 : -1;
        sf[sq] = px; sf[sq + 1] = py; sf[sq + 2] = pz; sf[sq + 3] = side * bx; sf[sq + 4] = side * by; sf[sq + 5] = side * bz;
        sf[sq + 6] = share; sf[sq + 7] = h === 1 ? s * 0.5 : 1 - s * 0.5; sf[sq + 8] = w; sf[sq + 9] = light;
        for (let j = 0; j < M; j++) {
          const nx = COS[j] * ax + SIN[j] * bx, ny = COS[j] * ay + SIN[j] * by, nz = COS[j] * az + SIN[j] * bz;
          f[o] = px + tube * nx; f[o + 1] = py + tube * ny; f[o + 2] = pz + tube * nz;
          f[o + 3] = nx; f[o + 4] = ny; f[o + 5] = nz; f[o + 6] = share; f[o + 7] = sig; f[o + 8] = light; f[o + 9] = 0;
          o += STRIDE;
        }
        if (i === 0 || i === S) {                                  // the two end caps
          const q = cap + (i === 0 ? 0 : STRIDE), sgn = i === 0 ? -1 : 1;
          f[q] = px + sgn * out * tx; f[q + 1] = py + sgn * out * ty; f[q + 2] = pz + sgn * out * tz;
          f[q + 3] = sgn * tx; f[q + 4] = sgn * ty; f[q + 5] = sgn * tz; f[q + 6] = share; f[q + 7] = sig; f[q + 8] = light; f[q + 9] = 0;
        }
      }
      o += 2 * STRIDE;
    }
    const rr = sh.rung, RCOS = this.RCOS, RSIN = this.RSIN, tick = st.tick || 0;
    for (let q = 0; q < NR; q++) {
      const s = (q + 0.5) / NR;
      C.centre(h, s, st, sh, cen);
      const al = C.railAngle(h, 0, s, st, sh), ca = Math.cos(al), sa = Math.sin(al);
      const dx = ca * cen[3], dy = ca * cen[4], dz = sa;           // from the axis to rail 0
      const e1x = cen[6], e1y = cen[7], e1z = 0;                   // along the centreline
      const e2x = dy * e1z - dz * e1y, e2y = dz * e1x - dx * e1z, e2z = dx * e1y - dy * e1x;
      const share = C.machineShare(h, s, st), sig = 1 + (h === 1 ? s * 0.5 : 1 - s * 0.5), light = C.seamGlow(s, st) * 0.5;
      for (let end = 0; end < 2; end++) {
        const sgn = end === 0 ? 1 : -1, cx = cen[0] + sgn * rho * dx, cy = cen[1] + sgn * rho * dy, cz = sgn * rho * dz;
        for (let j = 0; j < RM; j++) {
          const nx = RCOS[j] * e1x + RSIN[j] * e2x, ny = RCOS[j] * e1y + RSIN[j] * e2y, nz = RCOS[j] * e1z + RSIN[j] * e2z;
          f[o] = cx + rr * nx; f[o + 1] = cy + rr * ny; f[o + 2] = cz + rr * nz;
          f[o + 3] = nx; f[o + 4] = ny; f[o + 5] = nz; f[o + 6] = share; f[o + 7] = sig; f[o + 8] = light; f[o + 9] = 1;
          o += STRIDE;
        }
      }
      // the bit on the rung: a small cube, lit when it is a one; the human carries none
      const size = h === 1 ? sh.rung * 1.35 * digit : 0, lit = h === 1 && hash(q * 7 + (tick % 24)) > 0.5 ? digit : 0;
      const ax3 = [dx, dy, dz, e1x, e1y, e1z, e2x, e2y, e2z];
      for (let face = 0; face < 6; face++) {
        const a = face >> 1, sgn = face & 1 ? -1 : 1, b = (a + 1) % 3, c = (a + 2) % 3;
        const nx = sgn * ax3[a * 3], ny = sgn * ax3[a * 3 + 1], nz = sgn * ax3[a * 3 + 2];
        for (let v = 0; v < 4; v++) {
          const sb = (v === 0 || v === 3) ? -1 : 1, sc = v < 2 ? -1 : 1;
          f[o] = cen[0] + size * (nx + sb * ax3[b * 3] + sc * ax3[c * 3]);
          f[o + 1] = cen[1] + size * (ny + sb * ax3[b * 3 + 1] + sc * ax3[c * 3 + 1]);
          f[o + 2] = size * (nz + sb * ax3[b * 3 + 2] + sc * ax3[c * 3 + 2]);
          f[o + 3] = nx; f[o + 4] = ny; f[o + 5] = nz; f[o + 6] = share; f[o + 7] = sig; f[o + 8] = lit; f[o + 9] = 2;
          o += STRIDE;
        }
      }
    }
  }

  /* The data of the machine: zeros and ones that flow along its two rails, steadily, from seam to seam.
     Each digit is a small sheet that faces the viewer and follows the rail's direction on screen. */
  _digits(st) {
    const sh = this.shape, f = this.gdata, R = this.rot, cen = this.cen;
    const k = st.k, digit = st.m * st.m;
    this.glyphs = 0;
    if (digit < 0.02 || sh.glyph <= 0) return;
    const rho = C.radius(st, sh) * (1 + (st.breath || 0) * (1 - 0.6 * k) * (1 - digit * (1 - k)));
    const gh = sh.glyph * 2, gw = gh, off = sh.tube + sh.glyph * 0.62;      // the sheet is twice the digit: air around it
    const run = st.data === undefined ? (st.time || 0) * FLOW * NG : st.data;            // places per second, or set by a film
    const T = this.theme, there = C.smooth(0.25, 0.75, st.world || 0);                    // the digits change colour as the world passes over them
    const p = [0, 0, 0], p2 = [0, 0, 0];
    let o = 0;
    for (let w = 0; w < 2; w++) for (let g = 0; g < NG; g++) {
      const place = g + run, wraps = Math.floor(place / NG), s = place / NG - wraps, lap = st.cycle ? wraps % st.cycle : wraps;   // lap: the round, counted as a film loop counts it
      const ch = STREAM.charAt((g + w * 11 + lap * 5) % STREAM.length);
      if (ch === ' ') continue;
      const share = C.machineShare(1, s, st);
      let alpha = digit * C.smooth(0.55, 0.97, share / Math.max(digit, 1e-3)) * C.smooth(0, 0.06, Math.min(s, 1 - s));   // none in the seams, none popping up at the ends
      if (alpha < 0.01) continue;
      C.centre(1, s, st, sh, cen);
      const al = C.railAngle(1, w, s, st, sh), ca = Math.cos(al), sa = Math.sin(al);
      const ox = ca * cen[3], oy = ca * cen[4], oz = sa;                                   // outwards from the helix
      p[0] = cen[0] + (rho + off) * ox; p[1] = cen[1] + (rho + off) * oy; p[2] = (rho + off) * oz;
      C.railPoint(1, w, s + 0.004, st, sh, rho, p2);
      const qx = cen[0] + rho * ox, qy = cen[1] + rho * oy, qz = rho * oz;
      let tx = p2[0] - qx, ty = p2[1] - qy, tz = p2[2] - qz;
      // the rail's direction as the viewer sees it; the digit stays upright
      let vx = R[0] * tx + R[3] * ty + R[6] * tz, vy = R[1] * tx + R[4] * ty + R[7] * tz;
      const vl = Math.sqrt(vx * vx + vy * vy) || 1; vx /= vl; vy /= vl;
      if (vx < 0) { vx = -vx; vy = -vy; }
      vy *= C.smooth(0, 0.6, vx); vx = Math.sqrt(1 - vy * vy);       // a steep rail: the digit goes level instead of turning over
      // where the eye looks along the rail the digits would pile up on one another: there they step back
      alpha *= C.smooth(0.42, 0.8, vl / (Math.sqrt(tx * tx + ty * ty + tz * tz) || 1));
      if (alpha < 0.01) continue;
      const rx = R[0] * vx + R[1] * vy, ry = R[3] * vx + R[4] * vy, rz = R[6] * vx + R[7] * vy;      // right, in the mark's own space
      const ux = -R[0] * vy + R[1] * vx, uy = -R[3] * vy + R[4] * vx, uz = -R[6] * vy + R[7] * vx;   // up
      const depth = C.smooth(-1.3, 0.95, R[2] * p[0] + R[5] * p[1] + R[8] * p[2]);
      const lit = (g + lap * 3 + w * 2) % 7 < 2;
      alpha *= (0.25 + 0.75 * depth) * (lit ? 1 : 0.72);
      const c0 = lit ? T.digitLit : T.digit, c1 = lit ? T.fieldDigitLit : T.fieldDigit;
      const cr = (c0[0] + (c1[0] - c0[0]) * there) * alpha, cg = (c0[1] + (c1[1] - c0[1]) * there) * alpha, cb = (c0[2] + (c1[2] - c0[2]) * there) * alpha;
      const u0 = ch === '1' ? 0.5 : 0, u1 = u0 + 0.5;
      for (let v = 0; v < 4; v++) {
        const sx = (v === 0 || v === 3) ? -1 : 1, sy = v < 2 ? -1 : 1;
        f[o] = p[0] + sx * gw * 0.5 * rx + sy * gh * 0.5 * ux;
        f[o + 1] = p[1] + sx * gw * 0.5 * ry + sy * gh * 0.5 * uy;
        f[o + 2] = p[2] + sx * gw * 0.5 * rz + sy * gh * 0.5 * uz;
        f[o + 3] = sx < 0 ? u0 : u1; f[o + 4] = sy < 0 ? 1 : 0;
        f[o + 5] = cr; f[o + 6] = cg; f[o + 7] = cb;
        o += GSTRIDE;
      }
      this.glyphs += 6;
    }
  }

  _drawScene(count, glowPass) {
    const gl = this.gl, m = this.main;
    gl.useProgram(m.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, STRIDE * 4, 0);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, STRIDE * 4, 12);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, STRIDE * 4, 24);
    gl.uniform1f(m.u.uGlowPass, glowPass);
    gl.uniform2fv(m.u.uRes, this.view.res);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
  }

  /* The surface is light as well: added to the picture behind the rails and rungs, both of its layers showing. */
  _drawSurface(gain, st, half) {
    if (gain < 0.004) return;
    const gl = this.gl, m = this.surface;
    gl.useProgram(m.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.svbo); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.sibo);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, STRIDE * 4, 0);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, STRIDE * 4, 12);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, STRIDE * 4, 24);
    gl.uniformMatrix4fv(m.u.uMvp, false, this.mvp32);
    gl.uniformMatrix3fv(m.u.uRot, false, this.rot32);
    gl.uniform1f(m.u.uDist, this.dist);
    gl.uniform1f(m.u.uRun, st.glass === undefined ? (st.time || 0) * FLOW * 0.5 * CELLS : st.glass);
    gl.uniform1f(m.u.uGain, gain);
    const T = this.theme, v = this.view;
    gl.uniform1f(m.u.uReach, v.reach); gl.uniform1f(m.u.uAspect, v.aspect); gl.uniform2fv(m.u.uRes, v.res); gl.uniform2fv(m.u.uOrigin, v.origin);
    gl.uniform3fv(m.u.uGlassH, T.glassHuman); gl.uniform3fv(m.u.uGlassM, T.glassMachine); gl.uniform3fv(m.u.uSeam, T.seam);
    gl.uniform3fv(m.u.uFieldGlass, T.fieldGlass); gl.uniform3fv(m.u.uFieldLight, T.fieldLight);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.CULL_FACE);
    gl.drawElements(gl.TRIANGLES, half ? this.sindices.length / 2 : this.sindices.length, gl.UNSIGNED_SHORT, 0);
    gl.depthMask(true); gl.disable(gl.BLEND);
  }

  /* The digits are light: they are added to the picture, hidden by what stands in front of them. */
  _drawDigits(gain) {
    if (!this.glyphs) return;
    const gl = this.gl, d = this.digits;
    gl.useProgram(d.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.gvbo); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.gibo);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, GSTRIDE * 4, 0);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, GSTRIDE * 4, 12);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, GSTRIDE * 4, 20);
    gl.uniformMatrix4fv(d.u.uMvp, false, this.mvp32);
    gl.uniform1f(d.u.uGain, gain);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.atlas); gl.uniform1i(d.u.uTex, 0);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.drawElements(gl.TRIANGLES, this.glyphs, gl.UNSIGNED_SHORT, 0);
    gl.depthMask(true); gl.disable(gl.BLEND);
  }

  /* Draw one frame.
     st: m, k, breath, sway, turn, tick      the shape (see strand-core.js)
         yaw, pitch, roll                     how the stage is turned, on top of the lean of the pose
         pulse (0..2), pulseGain              the light that travels the strand
         world (0..1)                         how far a field's world has opened from the point of the collision:
                                              its ground behind the mark, its tone on the machine's half
         time                                 seconds: the beat of the data, the pulses of light
         sheen, flow, glass, data, cycle      for a film that must close on itself: the clocks of the human
                                              pulse, the packets on the rails, the fibres in the glass and the
                                              digits, each set on its own; cycle: after so many rounds the
                                              digits and packets repeat */
  render(st) {
    this.last = st;
    if (this.lost) return;
    const gl = this.gl, c = this.canvas, opts = this.opts;
    const aspect = c.width / c.height;
    const pose = C.pose(st, aspect, { shape: this.shape, tilt: opts.tilt, pad: opts.pad, fov: opts.fov });
    st.cross = opts.tilt === undefined ? C.TILT : opts.tilt;
    this.rot = C.rotation(pose.tilt + (st.pitch || 0), st.yaw || 0, st.roll || 0);
    this.dist = pose.dist;
    this.mvp = C.viewProjection(this.rot, pose.dist, pose.fov, aspect, pose.lift + (opts.shiftY || 0) * pose.dist);
    this.mvp32 = new Float32Array(this.mvp); this.rot32 = new Float32Array(this.rot);
    const machine = st.m > 0.004, sheet = C.smooth(0.45, 1, st.k);     // the surface appears as the band forms
    this._fill(0, st);
    if (machine) { this._fill(1, st); this._digits(st); } else this.glyphs = 0;

    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, machine ? this.data : this.data.subarray(0, this.halfVerts * STRIDE));
    if (this.glyphs) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.gvbo);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.gdata.subarray(0, this.glyphs / 6 * 4 * GSTRIDE));
    }
    if (sheet > 0.004) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.svbo);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, machine ? this.sdata : this.sdata.subarray(0, this.sdata.length / 2));
    }
    const m = this.main;
    gl.useProgram(m.p);
    gl.uniformMatrix4fv(m.u.uMvp, false, this.mvp32);
    gl.uniformMatrix3fv(m.u.uRot, false, this.rot32);
    gl.uniform1f(m.u.uDist, pose.dist);
    gl.uniform1f(m.u.uTime, st.sheen === undefined ? (st.time || 0) : st.sheen);
    gl.uniform1f(m.u.uLoop, st.cycle ? 1 : 0);
    gl.uniform1f(m.u.uFlow, st.flow === undefined ? (st.time || 0) * 5 : st.flow);
    gl.uniform1f(m.u.uPulse, st.pulse || 0);
    gl.uniform1f(m.u.uPulseGain, st.pulseGain || 0);
    // a field's world: how far it has opened, and from where (the near seam, where the lights collide)
    const T = this.theme, world = st.world || 0, seam = C.project(this.mvp, this.rot, [0, -this.shape.R, 0]);
    const far = Math.hypot((1 + Math.abs(seam[0])) * aspect, 1 + Math.abs(seam[1]));      // from there to the farthest corner of the stage
    this.view = { world, reach: world * (far + 0.55), aspect, origin: [seam[0], seam[1]], res: [c.width, c.height] };
    gl.uniform1f(m.u.uWorld, world); gl.uniform1f(m.u.uReach, this.view.reach); gl.uniform1f(m.u.uAspect, aspect); gl.uniform2fv(m.u.uOrigin, this.view.origin);
    gl.uniform3fv(m.u.uHuman, T.human); gl.uniform3fv(m.u.uHumanF0, T.humanF0); gl.uniform3fv(m.u.uMachine, T.machine); gl.uniform3fv(m.u.uMachineF0, T.machineF0);
    gl.uniform3fv(m.u.uSeam, T.seam); gl.uniform3fv(m.u.uPulseCol, T.pulse); gl.uniform3fv(m.u.uData, T.data); gl.uniform3fv(m.u.uSheen, T.sheen); gl.uniform3fv(m.u.uBit, T.bit);
    gl.uniform3fv(m.u.uField, T.field); gl.uniform3fv(m.u.uFieldF0, T.fieldF0); gl.uniform3fv(m.u.uFieldLight, T.fieldLight);
    gl.uniform3fv(m.u.uGroundLin, T.ground.map((x) => Math.pow(x, 2.2)));
    const count = machine ? this.indices.length : this.halfIndices;

    const glow = this.targets && this.targets.length === 2 ? this.targets : null;
    if (glow) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, glow[0].fbo); gl.viewport(0, 0, glow[0].w, glow[0].h);
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      this.view.res = [glow[0].w, glow[0].h];
      this._drawScene(count, 1);
      this._drawSurface(sheet * 0.3, st, !machine);
      this._drawDigits(0.14);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, c.width, c.height);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.view.res = [c.width, c.height];
    if (world > 0) {                                                  // the ground first, behind everything
      const g = this.under;
      gl.useProgram(g.p); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
      gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.uniform3fv(g.u.uGround, T.ground); gl.uniform2fv(g.u.uOrigin, this.view.origin); gl.uniform1f(g.u.uWorld, world); gl.uniform1f(g.u.uReach, this.view.reach); gl.uniform1f(g.u.uAspect, aspect);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    this._drawScene(count, 0);
    this._drawSurface(sheet, st, !machine);
    this._drawDigits(1);

    if (glow) {
      gl.disable(gl.DEPTH_TEST);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
      gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.useProgram(this.blur.p); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(this.blur.u.uTex, 0);
      const passes = [1, 1, 2, 2, 3, 3, 4, 4];
      for (let i = 0; i < passes.length; i++) {
        const src = glow[i % 2], dst = glow[(i + 1) % 2], horizontal = i % 2 === 0;
        gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo); gl.viewport(0, 0, dst.w, dst.h);
        gl.bindTexture(gl.TEXTURE_2D, src.tex);
        gl.uniform2f(this.blur.u.uStep, horizontal ? passes[i] / src.w : 0, horizontal ? 0 : passes[i] / src.h);
        gl.uniform1f(this.blur.u.uIn, opts.soft && i > 0 ? 1 : 0); gl.uniform1f(this.blur.u.uOut, opts.soft ? 1 : 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, c.width, c.height);
      gl.useProgram(this.add.p); gl.uniform1i(this.add.u.uTex, 0);
      gl.uniform1f(this.add.u.uGain, opts.glow === undefined ? 0.7 : opts.glow);
      gl.uniform1f(this.add.u.uIn, opts.soft ? 1 : 0); gl.uniform1f(this.add.u.uToe, C.smooth(0, 0.25, world));
      gl.bindTexture(gl.TEXTURE_2D, glow[0].tex);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disable(gl.BLEND);
    }
  }

  /* Where a point of the centreline lands on the canvas, in CSS pixels: for the words around the mark.
     `out` moves the point outwards from the loop, in units of the loop radius. */
  anchor(half, s, st, out = 0) {
    const cen = C.centre(half, s, st, this.shape, this._cen || (this._cen = new Float64Array(9)));
    const p = C.project(this.mvp, this.rot, [cen[0] + out * cen[3], cen[1] + out * cen[4], 0]);
    return [(p[0] * 0.5 + 0.5) * this.width, (0.5 - p[1] * 0.5) * this.height];
  }

  /* Where a point given in the mark's own space (see strand-core.js) lands on the canvas, in CSS pixels, and how
     near it is: for layers that are drawn over the stage. */
  spot(x, y, z = 0) {
    const p = C.project(this.mvp, this.rot, [x, y, z]);
    return [(p[0] * 0.5 + 0.5) * this.width, (0.5 - p[1] * 0.5) * this.height, p[2]];
  }
}

export function supported() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && c.getContext('webgl')); }
  catch (e) { return false; }
}
