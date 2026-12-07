// Aufträge: Ziele über viele Läufe. Belohnung: Credits, Fragmente oder eine Lackierung.
// Sie geben Langzeitziele, ohne Druck: nichts läuft ab, nichts kostet Geld.
export type StatId = 'kills' | 'elites' | 'crates' | 'vaults' | 'bosses' | 'runs' | 'best' | 'ocBoss' | 'mechs';

export interface Quest {
  id: string;
  name: string;
  info: string;
  stat: StatId;
  need: number;
  reward: { cr?: number; frags?: number; paint?: string };
}

export const QUESTS: Quest[] = [
  { id: 'k100', name: 'Abrissbirne', info: 'Zerstöre 100 Gegner', stat: 'kills', need: 100, reward: { cr: 300 } },
  { id: 'b1', name: 'Erster Boss', info: 'Besiege einen Boss', stat: 'bosses', need: 1, reward: { cr: 1000, frags: 2 } },
  { id: 'c50', name: 'Plünderer', info: 'Öffne 50 Kisten', stat: 'crates', need: 50, reward: { cr: 600 } },
  { id: 'e25', name: 'Elitejäger', info: 'Zerstöre 25 Elite-Gegner', stat: 'elites', need: 25, reward: { frags: 3 } },
  { id: 'r10', name: 'Tiefe 10', info: 'Erreiche Raum 10', stat: 'best', need: 10, reward: { frags: 2 } },
  { id: 'm3', name: 'Fuhrpark', info: 'Besitze 3 Mechs', stat: 'mechs', need: 3, reward: { cr: 2000 } },
  { id: 'k1000', name: 'Schrottpresse', info: 'Zerstöre 1000 Gegner', stat: 'kills', need: 1000, reward: { paint: 'schrott' } },
  { id: 'v10', name: 'Tresorknacker', info: 'Knacke 10 Tresore', stat: 'vaults', need: 10, reward: { paint: 'gold' } },
  { id: 'r25', name: 'Tiefe 25', info: 'Erreiche Raum 25', stat: 'best', need: 25, reward: { paint: 'tiefsee' } },
  { id: 'e200', name: 'Schattenjäger', info: 'Zerstöre 200 Elite-Gegner', stat: 'elites', need: 200, reward: { paint: 'nacht' } },
  { id: 'b10', name: 'Bossbrecher', info: 'Besiege 10 Bosse', stat: 'bosses', need: 10, reward: { paint: 'glut' } },
  { id: 'oc3', name: 'Übertaktet', info: 'Besiege einen Boss auf Übertaktung 3', stat: 'ocBoss', need: 3, reward: { paint: 'neon' } },
  { id: 'r50', name: 'Tiefe 50', info: 'Erreiche Raum 50', stat: 'best', need: 50, reward: { frags: 10 } },
  { id: 'runs50', name: 'Dauerschicht', info: 'Starte 50 Einsätze', stat: 'runs', need: 50, reward: { cr: 5000 } },
];
