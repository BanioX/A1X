// Räume als Daten. Gelände, Schleuse und Deko entstehen aus diesen Angaben (siehe gen.ts).
import type { ThemeId } from './arsenal';
import type { FoeKind } from './foes';
import type { Anomaly } from './gen';
import type { Models } from './models';

export interface Prop {
  m: keyof Models;
  x: number;
  y: number;
  a?: number;
  z?: number;
  /** Radius für Kollision, 0 = begehbar */
  r?: number;
  /** wirft Licht */
  light?: boolean;
}

export interface RoomDef {
  id: string;
  name: string;
  task: string;
  /** Thema (themes.ts) */
  theme: ThemeId;
  boss?: boolean;
  w: number;
  h: number;
  gateX: number;
  start: { x: number; y: number };
  amb: [number, number, number];
  /** Höhenkarte (siehe terrain.ts) */
  hmap: string[];
  props: Prop[];
  guards: { kind: FoeKind; x: number; y: number }[];
  /** Lage des Raums (gen.ts) */
  anomaly: Anomaly;
  /** Nachschub: diese Arten kommen als zweite Welle */
  wave?: FoeKind[];
}
