// Erfolge: Ziele über viele Läufe. Sie schalten Inhalte frei: Mechs, Welten, Lauf-Module, Lackierungen, Titel.
// Dazu Credits und Fragmente. Nichts läuft ab, nichts kostet Geld. Die Sammlung in Prozent ist das grosse Ziel.
// Die IDs der früheren Aufträge sind geblieben, damit Abgeholtes abgeholt bleibt.
import type { MechId } from './arsenal';

/** Zähler im Spielstand (save.stats). Einige werden beim Abfragen berechnet (siehe statOf in meta.ts). */
export type StatId =
  /** Silver: Reaktionen zweier Kugeln, zu Silber verwandelte Gegner */
  | 'reacts'
  | 'transmute'
  | 'kills'
  | 'elites'
  | 'crates'
  | 'vaults'
  | 'bosses'
  | 'runs'
  | 'best'
  | 'ocBoss'
  | 'mechs'
  /** Räume ohne Schaden, überstandene Rudel, höchste Druck-Stufe, beste Kill-Kombo, Verwandlungen, Tagesläufe */
  | 'perfect'
  | 'packs'
  | 'press'
  | 'combo'
  | 'ults'
  | 'daily'
  /** Bosse ohne Schild, Bosse ohne Treffer, Leitkern besiegt */
  | 'noShield'
  | 'noHit'
  | 'core'
  /** ausgelöste Ereignisse (Schrein, Altar, Käufe), gebrochene Flüche */
  | 'events'
  | 'curses'
  /** höchste Härte bei einem Boss-Sieg, entdeckte Verschmelzungen (berechnet) */
  | 'heat'
  | 'evos'
  /** berechnet: höchste Meisterschaft, Mechs mit Meisterschaft 5 */
  | 'mast'
  | 'mast5'
  /** berechnet: Relikt-Stufen, Waffen auf voller Stufe, Augmente, höchste Mech-Stufe, Welten mit Relikt, Sammlung in Prozent */
  | 'relics'
  | 'wmax'
  | 'augs'
  | 'mlvl'
  | 'worlds'
  | 'collect'
  /** Gegner in Schächte gestossen, Paraden, beste Horden-Punkte, besiegte Superschurken, Jackpots (5 Belohnungen) */
  | 'falls'
  | 'parries'
  | 'horde'
  | 'villains'
  | 'jackpots';

export type FeatGroup = 'kampf' | 'tiefe' | 'bosse' | 'mechs' | 'sammeln';
export const GROUPS: Record<FeatGroup, string> = { kampf: 'Kampf', tiefe: 'Tiefe und Können', bosse: 'Bosse', mechs: 'Mechs', sammeln: 'Sammeln' };

export interface Reward {
  cr?: number;
  frags?: number;
  paint?: string;
  title?: string;
  /** Welt (Theme-ID), Lauf-Modul, Mech, Härtegrad: werden erst mit dem Erfolg verfügbar */
  world?: string;
  mod?: string;
  mech?: MechId;
  heat?: string;
}

export interface Feat {
  id: string;
  name: string;
  info: string;
  group: FeatGroup;
  /** Zähler und Ziel, oder bester Raum mit einem bestimmten Mech */
  stat?: StatId;
  mech?: MechId;
  need: number;
  reward: Reward;
  /** nur mit einem Admin-Mech erreichbar (Silver): die Demo blendet solche Erfolge aus */
  admin?: boolean;
}

const F = (id: string, group: FeatGroup, name: string, info: string, stat: StatId, need: number, reward: Reward): Feat => ({ id, group, name, info, stat, need, reward });
/** Erfolg, den nur Silver erreicht */
const AF = (...a: Parameters<typeof F>): Feat => ({ ...F(...a), admin: true });
const MF = (id: string, mech: MechId, name: string, info: string, need: number, reward: Reward): Feat => ({ id, group: 'mechs', name, info, mech, need, reward });

export const FEATS: Feat[] = [
  // Kampf
  F('k100', 'kampf', 'Abrissbirne', 'Zerstöre 100 Gegner', 'kills', 100, { cr: 300 }),
  F('k1000', 'kampf', 'Schrottpresse', 'Zerstöre 1000 Gegner', 'kills', 1000, { paint: 'schrott' }),
  F('k5000', 'kampf', 'Grosse Presse', 'Zerstöre 5000 Gegner', 'kills', 5000, { frags: 5, title: 'Schrottkönig' }),
  F('k20000', 'kampf', 'Endlose Schicht', 'Zerstöre 20 000 Gegner', 'kills', 20000, { paint: 'asche' }),
  F('e25', 'kampf', 'Elitejäger', 'Zerstöre 25 Elite-Gegner', 'elites', 25, { frags: 3, heat: 'elite' }),
  F('e50', 'kampf', 'Spurensucher', 'Zerstöre 50 Elite-Gegner', 'elites', 50, { mech: 'weaver' }),
  F('e200', 'kampf', 'Schattenjäger', 'Zerstöre 200 Elite-Gegner', 'elites', 200, { paint: 'nacht' }),
  F('e100', 'kampf', 'Kaltblütig', 'Zerstöre 100 Elite-Gegner', 'elites', 100, { frags: 4, mech: 'cryo' }),
  F('e1000', 'kampf', 'Elitebrecher', 'Zerstöre 1000 Elite-Gegner', 'elites', 1000, { frags: 10, title: 'Elitebrecher' }),
  F('combo50', 'kampf', 'Kettenreaktion', 'Erreiche eine Kill-Kombo von 50', 'combo', 50, { cr: 2000 }),
  F('combo150', 'kampf', 'Feuersturm', 'Erreiche eine Kill-Kombo von 150', 'combo', 150, { paint: 'funke' }),
  F('ult25', 'kampf', 'Wandler', 'Verwandle dich 25-mal', 'ults', 25, { cr: 1500 }),
  F('ult200', 'kampf', 'Daueraufladung', 'Verwandle dich 200-mal', 'ults', 200, { title: 'Wandler' }),
  AF('react100', 'kampf', 'Alchemist', 'Löse mit Silver 100 Reaktionen aus (zwei Kugeln auf demselben Gegner)', 'reacts', 100, { cr: 2500 }),
  AF('react1000', 'kampf', 'Elementlehre', 'Löse mit Silver 1000 Reaktionen aus', 'reacts', 1000, { frags: 6, title: 'Alchemist' }),
  AF('gold100', 'kampf', 'Grosses Werk', 'Verwandle mit dem Opus 100 Gegner zu Silber', 'transmute', 100, { frags: 8, title: 'Meister des Werks' }),
  F('pack10', 'kampf', 'Rudelbrecher', 'Überstehe 10 Rudel', 'packs', 10, { mod: 'cool' }),
  F('pack50', 'kampf', 'Hordenbrecher', 'Überstehe 50 Rudel', 'packs', 50, { paint: 'rudel' }),
  F('curse5', 'kampf', 'Fluchbrecher', 'Brich 5 Flüche (Fluch-Altar auslösen und den Raum räumen)', 'curses', 5, { frags: 4 }),
  F('curse30', 'kampf', 'Teufelsaustreiber', 'Brich 30 Flüche', 'curses', 30, { paint: 'fluch', title: 'Fluchbrecher' }),
  // Tiefe und Können
  F('r10', 'tiefe', 'Tiefe 10', 'Erreiche Raum 10', 'best', 10, { frags: 2, heat: 'harsh' }),
  F('r25', 'tiefe', 'Tiefe 25', 'Erreiche Raum 25', 'best', 25, { paint: 'tiefsee', heat: 'scarce' }),
  F('r30', 'tiefe', 'Tiefbohrung', 'Erreiche Raum 30', 'best', 30, { cr: 3000, mech: 'driller' }),
  F('r40', 'tiefe', 'Tiefe 40', 'Erreiche Raum 40', 'best', 40, { world: 'eis' }),
  F('r50', 'tiefe', 'Tiefe 50', 'Erreiche Raum 50', 'best', 50, { frags: 10 }),
  F('r75', 'tiefe', 'Tiefe 75', 'Erreiche Raum 75', 'best', 75, { title: 'Tiefgänger' }),
  F('r100', 'tiefe', 'Tiefe 100', 'Erreiche Raum 100', 'best', 100, { paint: 'abgrund' }),
  F('perfect10', 'tiefe', 'Unberührt', 'Räume 10 Räume, ohne Leben zu verlieren', 'perfect', 10, { mod: 'dash' }),
  F('perfect100', 'tiefe', 'Makellos', 'Räume 100 Räume, ohne Leben zu verlieren', 'perfect', 100, { title: 'Makellos' }),
  F('press3', 'tiefe', 'Unter Druck', 'Erreiche Druck 3', 'press', 3, { mod: 'reflex' }),
  F('runs50', 'tiefe', 'Dauerschicht', 'Starte 50 Einsätze', 'runs', 50, { cr: 5000 }),
  F('runs200', 'tiefe', 'Veteran', 'Starte 200 Einsätze', 'runs', 200, { title: 'Veteran' }),
  F('daily10', 'tiefe', 'Tagesform', 'Spiele 10 Tagesläufe', 'daily', 10, { paint: 'morgen' }),
  F('ev10', 'tiefe', 'Neugierig', 'Löse 10 Ereignisse aus (Schrein, Altar, Händler)', 'events', 10, { cr: 2500 }),
  F('ev100', 'tiefe', 'Glücksritter', 'Löse 100 Ereignisse aus', 'events', 100, { title: 'Glücksritter' }),
  // Bosse
  F('b1', 'bosse', 'Erster Boss', 'Besiege einen Boss', 'bosses', 1, { cr: 1000, frags: 2, heat: 'tough' }),
  F('b3', 'bosse', 'Bosskenner', 'Besiege 3 Bosse', 'bosses', 3, { mech: 'falcon', heat: 'swift' }),
  F('b5', 'bosse', 'Stellung halten', 'Besiege 5 Bosse', 'bosses', 5, { frags: 4, mech: 'bastion' }),
  F('b10', 'bosse', 'Bossbrecher', 'Besiege 10 Bosse', 'bosses', 10, { paint: 'glut' }),
  F('b50', 'bosse', 'Bossjäger', 'Besiege 50 Bosse', 'bosses', 50, { title: 'Bossjäger' }),
  F('oc3', 'bosse', 'Übertaktet', 'Besiege einen Boss auf Übertaktung 3', 'ocBoss', 3, { paint: 'neon' }),
  F('oc6', 'bosse', 'Volllast', 'Besiege einen Boss auf Übertaktung 6', 'ocBoss', 6, { frags: 5, title: 'Volllast' }),
  F('noshield', 'bosse', 'Ohne Deckung', 'Besiege einen Boss, ohne den Schild einzuschalten', 'noShield', 1, { world: 'giesserei', heat: 'noshield' }),
  F('nohit', 'bosse', 'Unantastbar', 'Besiege einen Boss, ohne Leben zu verlieren', 'noHit', 1, { paint: 'spiegel' }),
  F('core1', 'bosse', 'Kernschmelze', 'Zerstöre den Leitkern in Raum 50', 'core', 1, { frags: 20, title: 'Kernbrecher' }),
  F('core3', 'bosse', 'Dreifache Schmelze', 'Zerstöre den Leitkern 3-mal', 'core', 3, { paint: 'kernglut' }),
  F('heat5', 'bosse', 'Härtetest', 'Besiege einen Boss mit Härte 5', 'heat', 5, { frags: 4, heat: 'early' }),
  F('heat10', 'bosse', 'Gestählt', 'Besiege einen Boss mit Härte 10', 'heat', 10, { frags: 6, heat: 'pressure' }),
  F('heat15', 'bosse', 'Unbeugsam', 'Besiege einen Boss mit Härte 15', 'heat', 15, { frags: 10, title: 'Unbeugsam' }),
  F('heat20', 'bosse', 'Glühende Hölle', 'Besiege einen Boss mit Härte 20', 'heat', 20, { paint: 'hoelle' }),
  // Mechs
  F('m3', 'mechs', 'Fuhrpark', 'Besitze 3 Mechs', 'mechs', 3, { cr: 2000, mech: 'breaker' }),
  F('m5', 'mechs', 'Lichtblick', 'Besitze 5 Mechs', 'mechs', 5, { cr: 3000, mech: 'prism' }),
  F('m6', 'mechs', 'Ganze Halle', 'Besitze 6 Mechs', 'mechs', 6, { title: 'Hallenchef' }),
  F('mlvl10', 'mechs', 'Vollpanzer', 'Bring einen Mech auf Stufe 10', 'mlvl', 10, { title: 'Panzermeister' }),
  F('mast10', 'mechs', 'Meisterhand', 'Bring einen Mech auf Meisterschaft 10', 'mast', 10, { frags: 6, world: 'grube' }),
  F('mast20', 'mechs', 'Grossmeister', 'Bring einen Mech auf Meisterschaft 20', 'mast', 20, { frags: 15, title: 'Grossmeister' }),
  F('mast5x6', 'mechs', 'Vielseitig', 'Bring 6 Mechs auf Meisterschaft 5', 'mast5', 6, { cr: 10000, title: 'Allrounder' }),
  MF('android15', 'android', 'Laufprobe', 'Erreiche Raum 15 mit dem Android', 15, { cr: 1500 }),
  MF('rover20', 'rover', 'Panzerfahrt', 'Erreiche Raum 20 mit dem Radpanzer', 20, { cr: 2500 }),
  MF('hover20', 'hover', 'Schwebeflug', 'Erreiche Raum 20 mit dem Schwebe-Mech', 20, { cr: 2500 }),
  MF('falcon20', 'falcon', 'Sturzflug', 'Erreiche Raum 20 mit dem Falken', 20, { frags: 4 }),
  MF('weaver20', 'weaver', 'Netzwerk', 'Erreiche Raum 20 mit dem Weber', 20, { frags: 4 }),
  MF('breaker20', 'breaker', 'Abriss', 'Erreiche Raum 20 mit dem Brecher', 20, { title: 'Abrissmeister' }),
  MF('driller20', 'driller', 'Tiefgang', 'Erreiche Raum 20 mit dem Bohrer', 20, { frags: 4 }),
  MF('bastion20', 'bastion', 'Festungsbau', 'Erreiche Raum 20 mit der Bastion', 20, { frags: 4 }),
  MF('cryo20', 'cryo', 'Kältewelle', 'Erreiche Raum 20 mit dem Kryo', 20, { frags: 4 }),
  MF('prism20', 'prism', 'Lichtjahr', 'Erreiche Raum 20 mit dem Prisma', 20, { title: 'Lichtbrecher' }),
  F('m10', 'mechs', 'Volle Halle', 'Besitze 10 Mechs', 'mechs', 10, { frags: 10, title: 'Hallenmeister' }),
  // Sammeln
  F('c50', 'sammeln', 'Plünderer', 'Öffne 50 Kisten', 'crates', 50, { cr: 600 }),
  F('c500', 'sammeln', 'Lagerhalter', 'Öffne 500 Kisten', 'crates', 500, { frags: 5 }),
  F('v10', 'sammeln', 'Tresorknacker', 'Knacke 10 Tresore', 'vaults', 10, { paint: 'gold' }),
  F('v50', 'sammeln', 'Tresormeister', 'Knacke 50 Tresore', 'vaults', 50, { title: 'Tresormeister' }),
  F('relic10', 'sammeln', 'Reliktsammler', 'Sammle 10 Relikt-Stufen', 'relics', 10, { cr: 3000 }),
  F('relic40', 'sammeln', 'Reliktmeister', 'Sammle 40 Relikt-Stufen', 'relics', 40, { paint: 'relikt' }),
  F('worlds8', 'sammeln', 'Weltenbummler', 'Hol in 8 Welten ein Relikt', 'worlds', 8, { title: 'Weltenbummler' }),
  F('wmax3', 'sammeln', 'Feinschliff', 'Bring 3 Waffen auf volle Stufe', 'wmax', 3, { frags: 5 }),
  F('wmax12', 'sammeln', 'Arsenal', 'Bring 12 Waffen auf volle Stufe', 'wmax', 12, { title: 'Waffenmeister' }),
  F('aug5', 'sammeln', 'Tüftler', 'Schalte 5 Augmente frei', 'augs', 5, { cr: 3000 }),
  F('aug20', 'sammeln', 'Erfinder', 'Schalte 20 Augmente frei', 'augs', 20, { frags: 10 }),
  F('evo1', 'sammeln', 'Erste Schmelze', 'Verschmilz zwei Waffen im Lauf', 'evos', 1, { cr: 2000 }),
  F('evo6', 'sammeln', 'Schmelzer', 'Entdecke 6 Verschmelzungen', 'evos', 6, { frags: 5 }),
  F('evo18', 'sammeln', 'Meisterschmied', 'Entdecke alle 22 Verschmelzungen', 'evos', 22, { paint: 'schmelz', title: 'Schmied' }),
  F('col50', 'sammeln', 'Halbe Sammlung', 'Erreiche 50 % der Sammlung', 'collect', 50, { title: 'Sammler' }),
  F('col100', 'sammeln', 'Vollständig', 'Erreiche 100 % der Sammlung', 'collect', 100, { title: 'Legende' }),
];

/** Erfolg, der etwas freischaltet: Mech, Welt, Modul */
export const featFor = (kind: 'mech' | 'world' | 'mod' | 'heat', id: string): Feat | undefined => FEATS.find((f) => f.reward[kind] === id);
/** Titel in der Reihenfolge der Erfolge */
export const TITLES = FEATS.filter((f) => f.reward.title).map((f) => ({ feat: f.id, name: f.reward.title! }));
