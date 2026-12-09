/* Typen für strand-gl.js: das lebende ONESTRAND-Zeichen in WebGL, unverändert aus dem Marken-Repo übernommen.
   Hier steht nur, was das Intro davon braucht. */
import type { MarkState, Shape } from './strand-core.js';

export interface StageOptions {
  shape?: Partial<Shape>;
  tilt?: number;
  pad?: number;
  fov?: number;
  shiftY?: number;
  glow?: number;
  dpr?: number;
  minDpr?: number;
  maxDpr?: number;
  /** höchstens so viele Pixel zeichnet die Bühne */
  pixels?: number;
  samples?: number;
  sides?: number;
  soft?: boolean;
}

export class Stage {
  /** wirft, wenn es kein WebGL gibt */
  constructor(canvas: HTMLCanvasElement, opts?: StageOptions);
  readonly canvas: HTMLCanvasElement;
  readonly gl: WebGLRenderingContext;
  readonly shape: Shape;
  opts: StageOptions;
  lost: boolean;
  resize(): void;
  render(st: MarkState): void;
  /** wo ein Punkt des Zeichens auf der Bühne landet, in CSS-Pixeln, und wie nah er ist */
  spot(x: number, y: number, z?: number): [number, number, number];
}
