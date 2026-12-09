/* Typen für collider.js: der Beschleuniger des ONESTRAND-Zeichens, unverändert aus dem Marken-Repo übernommen.
   Zwei Lichter prallen im Band zusammen, heraus kommt der Name. */
import type { MarkState } from './strand-core.js';
import type { Stage } from './strand-gl.js';

/** Sekunden nach dem Schliessen des Bandes bis zum Knall */
export const BANG: number;

export interface ColliderOptions {
  /** ab dieser Zeit macht der Name Platz für das nächste Band */
  gone?: number;
  /** heller Ton eines Feldes, [r, g, b] in 0..255; ohne: Silber und Blau des Hauses */
  light?: number[];
  icons?: string[];
  /** true: der Strich unter dem Namen bleibt stehen */
  line?: boolean;
  /** Breite, für die alles gezeichnet wird, in CSS-Pixeln */
  width?: () => number;
  /** höchstens so viele Pixel hat die Schicht */
  pixels?: () => number;
}

export interface Collider {
  /** life: Sekunden seit sich das Band geschlossen hat; fresh: false, solange es sich noch nie geschlossen hat */
  frame(st: MarkState, life: number, fresh: boolean): void;
  /** ohne Bewegung: der Name steht einfach da */
  rest(): void;
  remove(): void;
}

/** hero: enthält [data-word] mit den Buchstaben; box: die Bühne. null, wenn es keinen Platz für den Namen gibt. */
export function collider(hero: HTMLElement, box: HTMLElement, stage: Stage, opts?: ColliderOptions): Collider | null;
