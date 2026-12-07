// Lackierungen: reine Optik, kein Vorteil. Die meisten kommen aus Aufträgen,
// zwei sind für ein späteres Unterstützer-Paket vorgesehen (siehe store.ts).
import { MATS, M, type RGB } from './models';

export interface Paint {
  id: string;
  name: string;
  /** Hauptfarbe, dunkle Teile, Leuchten */
  a: string;
  b: string;
  glow: string;
  /** frei, Auftrag (quests.ts) oder Produkt (store.ts) */
  from: { free: true } | { quest: string } | { product: string };
}

export const PAINTS: Paint[] = [
  { id: 'werk', name: 'Werkslack', a: '#3f73e6', b: '#24407e', glow: '#5fe8ff', from: { free: true } },
  { id: 'schrott', name: 'Schrottplatz', a: '#9a5a32', b: '#4e3020', glow: '#ff9a30', from: { quest: 'k1000' } },
  { id: 'nacht', name: 'Nachtjagd', a: '#2a2838', b: '#141320', glow: '#c070ff', from: { quest: 'e200' } },
  { id: 'gold', name: 'Tresorgold', a: '#d8a830', b: '#7a5a18', glow: '#fff2a0', from: { quest: 'v10' } },
  { id: 'glut', name: 'Glutkern', a: '#7a1a14', b: '#3a0c0a', glow: '#ff6a30', from: { quest: 'b10' } },
  { id: 'tiefsee', name: 'Tiefsee', a: '#1a6a6a', b: '#0c3436', glow: '#6affe0', from: { quest: 'r25' } },
  { id: 'neon', name: 'Neon', a: '#2a2a2a', b: '#121212', glow: '#ff3ad8', from: { quest: 'oc3' } },
  { id: 'chrom', name: 'Chromjäger', a: '#c8d0dc', b: '#5a6270', glow: '#ff3a30', from: { product: 'a1x.supporter' } },
  { id: 'tarn', name: 'Wüstentarn', a: '#a8945a', b: '#5a5030', glow: '#e8ff60', from: { product: 'a1x.supporter' } },
];

const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];

/** Lackierung auf die Spieler-Materialien legen: wirkt sofort, ohne Modelle neu zu bauen */
export function applyPaint(id: string): void {
  const p = PAINTS.find((q) => q.id === id) ?? PAINTS[0]!;
  MATS[M.P1] = { c: hex(p.a), g: '#', p: 0, em: 0 };
  MATS[M.P2] = { c: hex(p.b), g: '#', p: 0, em: 0 };
  MATS[M.P3] = { c: hex(p.glow), g: '#', p: 0, em: 1 };
}
