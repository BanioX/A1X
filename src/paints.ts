// Lackierungen: reine Optik, kein Vorteil. Die meisten kommen aus Erfolgen (feats.ts),
// zwei sind für ein späteres Unterstützer-Paket vorgesehen (siehe store.ts).
import { MATS, M, type RGB } from './models';
import { MECHS, type MechId } from './arsenal';
import { MAST_PAINT } from './mastery';

export interface Paint {
  id: string;
  name: string;
  /** Hauptfarbe, dunkle Teile, Leuchten */
  a: string;
  b: string;
  glow: string;
  /** frei, Erfolg (feats.ts), Mech-Meisterschaft (mastery.ts) oder Produkt (store.ts) */
  from: { free: true } | { feat: string } | { mastery: MechId } | { product: string };
}

export const PAINTS: Paint[] = [
  { id: 'werk', name: 'Werkslack', a: '#3f73e6', b: '#24407e', glow: '#5fe8ff', from: { free: true } },
  { id: 'schrott', name: 'Schrottplatz', a: '#9a5a32', b: '#4e3020', glow: '#ff9a30', from: { feat: 'k1000' } },
  { id: 'nacht', name: 'Nachtjagd', a: '#2a2838', b: '#141320', glow: '#c070ff', from: { feat: 'e200' } },
  { id: 'gold', name: 'Tresorgold', a: '#d8a830', b: '#7a5a18', glow: '#fff2a0', from: { feat: 'v10' } },
  { id: 'glut', name: 'Glutkern', a: '#7a1a14', b: '#3a0c0a', glow: '#ff6a30', from: { feat: 'b10' } },
  { id: 'tiefsee', name: 'Tiefsee', a: '#1a6a6a', b: '#0c3436', glow: '#6affe0', from: { feat: 'r25' } },
  { id: 'neon', name: 'Neon', a: '#2a2a2a', b: '#121212', glow: '#ff3ad8', from: { feat: 'oc3' } },
  { id: 'asche', name: 'Asche', a: '#5a5a5e', b: '#2a2a2e', glow: '#ff7a40', from: { feat: 'k20000' } },
  { id: 'funke', name: 'Funkenflug', a: '#e8c840', b: '#5a4410', glow: '#ffffff', from: { feat: 'combo150' } },
  { id: 'rudel', name: 'Rudelführer', a: '#6a2a2a', b: '#2a1010', glow: '#ff4a3a', from: { feat: 'pack50' } },
  { id: 'abgrund', name: 'Abgrund', a: '#141826', b: '#06080e', glow: '#6ec8ff', from: { feat: 'r100' } },
  { id: 'morgen', name: 'Morgenschicht', a: '#e89a6a', b: '#6a3a2a', glow: '#ffe0a0', from: { feat: 'daily10' } },
  { id: 'spiegel', name: 'Spiegel', a: '#e8eef6', b: '#8a96a8', glow: '#a0f0ff', from: { feat: 'nohit' } },
  { id: 'kernglut', name: 'Kernglut', a: '#3a1410', b: '#140604', glow: '#ffb040', from: { feat: 'core3' } },
  { id: 'relikt', name: 'Reliktgold', a: '#6a5a3a', b: '#2a2414', glow: '#ffd060', from: { feat: 'relic40' } },
  { id: 'hoelle', name: 'Glühende Hölle', a: '#2a0a0a', b: '#120404', glow: '#ff3a10', from: { feat: 'heat20' } },
  { id: 'fluch', name: 'Fluchglut', a: '#3a1018', b: '#16060a', glow: '#ff2a50', from: { feat: 'curse30' } },
  { id: 'schmelz', name: 'Schmelzfluss', a: '#5a2a6a', b: '#24102a', glow: '#ff5fb4', from: { feat: 'evo18' } },
  // Meisterlack: je Mech ab Meisterschaft 5
  ...(Object.keys(MAST_PAINT) as MechId[])
    .filter((m) => !MECHS[m].admin)
    .map((m): Paint => {
      const [a, b, glow] = MAST_PAINT[m];
      return { id: `meister-${m}`, name: `${MECHS[m].name}: Meisterlack`, a, b, glow, from: { mastery: m } };
    }),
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
