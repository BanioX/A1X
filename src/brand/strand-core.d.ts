/* Typen für strand-core.js: die Geometrie des ONESTRAND-Zeichens, unverändert aus dem Marken-Repo übernommen.
   Hier steht nur, was das Intro davon braucht. */

export const TAU: number;
/** Wie weit das geschlossene Band nach hinten kippt, in Bogenmass */
export const TILT: number;

export interface Shape {
  R: number;
  r: number;
  turns: number;
  band: number;
  spin: number;
  gap: number;
  rungs: number;
  tube: number;
  rung: number;
  glyph: number;
}
export const SHAPE: Shape;

/** Zustand des Zeichens: m Teilung, k Fusion (0 zwei Stränge, 1 das Band), der Rest siehe strand-gl.js render() */
export interface MarkState {
  m: number;
  k: number;
  breath?: number;
  sway?: number;
  turn?: number;
  roll?: number;
  yaw?: number;
  pitch?: number;
  pulse?: number;
  pulseGain?: number;
  time?: number;
  tick?: number;
  world?: number;
  cross?: number;
}

export function clamp(x: number, a?: number, b?: number): number;
export function lerp(a: number, b: number, t: number): number;
export function smooth(a: number, b: number, x: number): number;
export function ease(x: number): number;
export function pose(st: MarkState, aspect: number, opts?: { shape?: Shape; tilt?: number; pad?: number; fov?: number }): { tilt: number; fov: number; dist: number; lift: number };
export function rotation(tilt: number, yaw: number, roll?: number): number[];
export function viewProjection(rot: ArrayLike<number>, dist: number, fov: number, aspect: number, shiftY?: number): number[];
export function project(mvp: ArrayLike<number>, rot: ArrayLike<number>, p: ArrayLike<number>): [number, number, number];
