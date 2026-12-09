// Produktkatalog und Berechtigungen. Vorbild Vampire Survivors: kleiner Preis, faire Inhalte,
// keine bezahlte Spielwährung, keine Zufallskäufe, nichts, was man sich nicht auch erspielen könnte,
// ausser reiner Optik und neuen Inhalten (Schiffe als DLC).
// Die Käufe selbst laufen später über die Plattform (Steam, Google Play, App Store, itch.io), siehe platform.ts.

export type ProductKind = 'game' | 'dlc' | 'supporter';

export interface Product {
  id: string;
  kind: ProductKind;
  name: string;
  info: string;
  /** Richtpreis in USD, die Plattform rechnet um */
  usd: number;
  /** was der Kauf freischaltet */
  grants: string[];
  /** schon im Spiel nutzbar? Sonst nur im Katalog sichtbar */
  live: boolean;
}

export const PRODUCTS: Product[] = [
  { id: 'a1x.game', kind: 'game', name: 'Space Explorer X', info: 'Das ganze Spiel. Auf dem Handy: Demo bis Sektor 15, dann einmal freischalten.', usd: 4.99, grants: ['game'], live: false },
  { id: 'a1x.supporter', kind: 'supporter', name: 'Unterstützer-Paket', info: '2 Lackierungen und der Soundtrack. Reine Optik, kein Vorteil.', usd: 1.99, grants: ['paint:chrom', 'paint:tarn', 'ost'], live: false },
  { id: 'a1x.dlc.mechs1', kind: 'dlc', name: 'Erweiterung: Prototypen', info: '2 neue Schiffe mit eigenen Waffen, 1 neues Thema, 1 neuer Boss.', usd: 2.99, grants: ['mech:dlc1a', 'mech:dlc1b', 'theme:dlc1'], live: false },
];

/** Berechtigungen, die der Spieler hat (lokal zwischengespeichert, von der Plattform bestätigt) */
const owned = new Set<string>();

export function grant(list: string[]): void {
  for (const g of list) owned.add(g);
}
export function has(ent: string): boolean {
  return owned.has(ent);
}
export function entitlements(): string[] {
  return [...owned];
}
