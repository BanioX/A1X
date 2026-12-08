// Waffen, Mechs, Skills und Elite-Eigenschaften als Daten.
// Slots 1-4, 6 und 8 haben alle Mechs gemeinsam. Slots 5, 7 und 9 sind je Mech eigene Spezialwaffen.
// Jede Waffe hat drei Formen: Basis (Stufe 1-4), Erweitert (ab Stufe 5), Augmentiert (Stufe 10 + Augment).

export type MechId = 'android' | 'rover' | 'hover' | 'liquid';

export type WeaponId =
  | 'saw'
  | 'shotgun'
  | 'plasma'
  | 'gatling'
  | 'rocket'
  | 'rail'
  // Radpanzer
  | 'grenade'
  | 'shock'
  | 'acid'
  // Android
  | 'tesla'
  | 'blades'
  | 'orbital'
  // Schwebe-Mech
  | 'mines'
  | 'emp'
  | 'swarm'
  // Flüssigmetall
  | 'lblade'
  | 'spears'
  | 'flood';

export interface WeaponDef {
  id: WeaponId;
  name: string;
  /** Basis-Form */
  info: string;
  /** Erweiterte Form ab Stufe 5 */
  ext: string;
  /** zwei Augmente zur Wahl ab Stufe 10 */
  aug: [{ name: string; info: string }, { name: string; info: string }];
  /** Reichweite in Welteinheiten (Zielhilfe) */
  range: number;
  /** Sekunden zwischen Schüssen */
  cd: number;
  /** Grundschaden auf Stufe 1 */
  dmg: number;
  /** Schuss je Munitionspaket, 0 = unendlich (Slots 1-3) */
  pack: number;
  /** Freischalten in Credits, 0 = von Anfang an */
  price: number;
}

const W = (id: WeaponId, name: string, info: string, ext: string, a: [string, string], b: [string, string], range: number, cd: number, dmg: number, pack: number, price: number): WeaponDef => ({
  id,
  name,
  info,
  ext,
  aug: [
    { name: a[0], info: a[1] },
    { name: b[0], info: b[1] },
  ],
  range,
  cd,
  dmg,
  pack,
  price,
});

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  saw: W('saw', 'Kettensäge', 'Nahkampf, Dauerschaden', 'Doppelblatt: breiter, bremst Gegner', ['Funkensturm', 'Funken springen auf 2 Gegner über'], ['Häcksler', 'zieht Gegner heran, jeder Treffer repariert dich'], 24, 0.1, 6, 0, 0),
  shotgun: W('shotgun', 'Streuflinte', 'kurz, Fächer aus 6 Kugeln', '9 Kugeln, Gegner taumeln', ['Querschläger', 'Kugeln prallen ab und durchschlagen'], ['Brandschrot', 'Kugeln setzen in Brand'], 60, 0.6, 7, 0, 0),
  plasma: W('plasma', 'Plasma-Laser', 'grüner Bolzen, mittel', 'Doppelschuss, durchschlägt 1 Gegner', ['Säurekern', 'Treffer hinterlassen Säure'], ['Überladung', 'jeder 4. Schuss: grosse Plasmakugel'], 115, 0.32, 13, 0, 0),
  gatling: W('gatling', 'Laser-Gatling', 'Dauerfeuer, wird heiss', 'Doppellauf, weniger Hitze', ['Hitzestau', 'je heisser, desto mehr Schaden'], ['Kühlschleife', 'überhitzt nie, Strahlen durchschlagen'], 120, 0.08, 5, 300, 250),
  rocket: W('rocket', 'Raketenwerfer', 'weit, zielsuchend', 'Salve aus 3 Raketen', ['Schwarmsalve', '7 kleine Raketen'], ['Bunkerbrecher', 'eine schwere Rakete, riesige Explosion'], 160, 1.1, 24, 30, 600),
  rail: W('rail', 'Schienenkanone', 'sehr weit, durchschlägt alles', 'lädt schneller, bricht Schilde', ['Doppelschiene', 'zwei parallele Strahlen'], ['Glutspur', 'reisst eine brennende Spur auf'], 200, 1.3, 55, 20, 1000),
  grenade: W('grenade', 'Granatwerfer', 'Bogenwurf, Explosion', 'Splitter: 3 kleine Nachexplosionen', ['Napalm', 'hinterlässt eine Brandfläche'], ['Magnetkern', 'zieht Gegner vor der Explosion zusammen'], 115, 0.8, 28, 30, 400),
  shock: W('shock', 'Schockwelle', 'Ring um dich, stösst weg', 'grösserer Ring, lähmt', ['Nachbeben', 'zwei weitere Wellen'], ['Reflektor', 'Ring wirft Geschosse auf Gegner zurück'], 48, 1.6, 26, 20, 800),
  acid: W('acid', 'Säure-Plasmabombe', 'fliegt durch Wände, Säurepfütze', 'grössere Pfütze, hält länger', ['Kettenreaktion', 'wer in der Säure stirbt, explodiert'], ['Ätzregen', 'teilt sich in 4 Bomben'], 140, 2.2, 20, 12, 1500),
  tesla: W('tesla', 'Tesla-Bogen', 'Blitz springt auf 2 Gegner', '4 Sprünge, lähmt kurz', ['Gewitter', '8 Sprünge'], ['Tesla-Feld', 'Feld am Ziel, blitzt 3 s'], 85, 0.55, 15, 60, 400),
  blades: W('blades', 'Klingensturm', 'Klingen kreisen 3 s um dich', 'grösserer Kreis, 5 s', ['Schnitter', 'Klingen zerschneiden Geschosse'], ['Wurfklingen', 'am Ende fliegen die Klingen los'], 32, 3, 9, 15, 800),
  orbital: W('orbital', 'Orbitalschlag', 'Laser aus dem All, durch Wände', '2 Einschläge', ['Lanze', 'Strahl folgt dem Ziel 2 s'], ['Bombardement', '6 kleine Einschläge'], 150, 2.5, 50, 12, 1500),
  mines: W('mines', 'Magnetminen', 'Mine, explodiert bei Nähe', '2 Minen, ziehen Gegner an', ['Streumine', 'Explosion streut 3 kleine Minen'], ['Haftmine', 'wird geworfen und haftet am Gegner'], 60, 0.9, 32, 30, 400),
  emp: W('emp', 'EMP-Puls', 'lähmt alle nah, löscht Geschosse', 'grösserer Puls, lähmt länger', ['Überspannung', 'Gelähmte nehmen +50 % Schaden'], ['Kaskade', 'zweiter Puls nach 1 s'], 62, 4, 10, 12, 800),
  lblade: W('lblade', 'Klingenarm', 'Stoss nach vorn, schneidet alles auf dem Weg', 'längerer Stoss, Schnitte bluten', ['Sichelsturm', '3 Stösse hintereinander'], ['Spiegelklinge', 'ein Abbild schneidet 0,4 s später noch einmal'], 46, 0.9, 30, 40, 400),
  spears: W('spears', 'Quecksilberspeere', '5 Speere im Fächer, durchschlagen 1 Gegner', '7 Speere, Treffer nageln fest', ['Splitterregen', '11 Speere'], ['Rückruf', 'Speere kehren zurück und treffen erneut'], 130, 0.75, 14, 30, 800),
  flood: W('flood', 'Metallflut', 'Dornenreihe bricht vom Mech bis zum Ziel aus', 'breiter, hebt Gegner aus (1 s gelähmt)', ['Dornenfeld', 'Dornen bleiben 3 s stehen'], ['Eiserne Jungfrau', 'Dornenkäfig um das Ziel, grosser Schaden'], 120, 2.4, 34, 12, 1500),
  swarm: W('swarm', 'Drohnenschwarm', '4 Kampfdrohnen, durch Wände', '6 Drohnen', ['Jäger', 'Drohnen jagen 6 s lang weiter'], ['Kamikaze', 'Drohnen explodieren beim Treffer'], 150, 2.5, 16, 15, 1500),
};

export interface MechDef {
  id: MechId;
  name: string;
  info: string;
  move: string;
  hp: number;
  speed: number;
  /** Drehtempo in rad/s, Infinity = sofort */
  turn: number;
  /** Trägheit der Bewegung (1 = keine) */
  grip: number;
  dashCD: number;
  /** Dauer des Ausweichens */
  dash: number;
  shield: number;
  /** schwebt über Abgründe */
  hover: boolean;
  price: number;
  /** 9 Slots */
  slots: WeaponId[];
  /** Spezialfähigkeit statt Schild */
  special?: 'pool';
  /** nur mit Admin-Freischaltung */
  admin?: boolean;
}

const shared = (s5: WeaponId, s7: WeaponId, s9: WeaponId): WeaponId[] => ['saw', 'shotgun', 'plasma', 'gatling', s5, 'rocket', s7, 'rail', s9];

export const MECHS: Record<MechId, MechDef> = {
  android: { id: 'android', name: 'Android', info: 'läuft, wendig, schnelle Ausweichschritte', move: 'läuft', hp: 100, speed: 58, turn: Infinity, grip: 1, dashCD: 0.5, dash: 0.22, shield: 3, hover: false, price: 2000, slots: shared('tesla', 'blades', 'orbital') },
  rover: { id: 'rover', name: 'Radpanzer', info: 'rollt, viel Panzerung, rammt beim Ausweichen', move: 'rollt', hp: 160, speed: 66, turn: 4.5, grip: 1, dashCD: 1.1, dash: 0.4, shield: 3, hover: false, price: 2000, slots: shared('grenade', 'shock', 'acid') },
  liquid: { id: 'liquid', name: 'Quecksilber', info: 'Flüssigmetall. Wird zur Pfütze, dann Eisendornen.', move: 'fliesst', hp: 130, speed: 62, turn: Infinity, grip: 1, dashCD: 0.55, dash: 0.2, shield: 0, hover: false, price: 0, slots: shared('lblade', 'spears', 'flood'), special: 'pool', admin: true },
  hover: { id: 'hover', name: 'Schwebe-Mech', info: 'gleitet, schwebt über Abgründe', move: 'schwebt', hp: 120, speed: 60, turn: 9, grip: 0.22, dashCD: 0.75, dash: 0.26, shield: 2.4, hover: true, price: 2000, slots: shared('mines', 'emp', 'swarm') },
};

export const MAX_LVL = 10;
/** ab dieser Stufe: erweiterte Form */
export const EXT_LVL = 5;
/** Fragmente für ein Augment */
export const AUG_COST = 6;
export const FORMS = ['Basis', 'Erweitert', 'Augmentiert'] as const;
/** 0 Basis, 1 Erweitert, 2 Augmentiert */
export const formOf = (lvl: number, aug: number): 0 | 1 | 2 => (lvl >= MAX_LVL && aug > 0 ? 2 : lvl >= EXT_LVL ? 1 : 0);
/** +15 % Schaden je Stufe */
export const lvlMul = (l: number): number => 1 + 0.15 * (l - 1);

/**
 * Freischalt-Kette je Slot (0 = Slot 1). Vorgänger als Slot-Nummer, damit Slot 5, 7, 9
 * bei jedem Mech dessen eigene Waffe meinen. Dazu Mindest-Pilotstufe und besiegte Bosse.
 * Jede Starter-Waffe wird irgendwo gebraucht: niemand kommt weiter, ohne sie aufzurüsten.
 */
export interface SlotReq {
  /** [Slot, Mindeststufe] */
  need: [number, number][];
  pilot: number;
  bosses: number;
}
export const SLOT_REQ: (SlotReq | null)[] = [
  null, // 1 Kettensäge: von Anfang an
  null, // 2 Streuflinte
  null, // 3 Plasma-Laser
  { need: [[2, 3]], pilot: 2, bosses: 0 }, // 4 Laser-Gatling: Plasma 3
  { need: [[3, 3], [0, 3]], pilot: 4, bosses: 0 }, // 5 Mech-Waffe: Gatling 3, Säge 3
  { need: [[1, 5]], pilot: 6, bosses: 1 }, // 6 Raketenwerfer: Streuflinte 5
  { need: [[5, 3], [4, 4]], pilot: 9, bosses: 1 }, // 7 Mech-Waffe: Raketen 3, Slot 5 auf 4
  { need: [[2, 7], [3, 5]], pilot: 12, bosses: 2 }, // 8 Schienenkanone: Plasma 7, Gatling 5
  { need: [[7, 3], [6, 4]], pilot: 15, bosses: 3 }, // 9 Mech-Waffe: Schiene 3, Slot 7 auf 4
];

/** Höchste Waffenstufe: ohne Boss-Sieg 4, jeder besiegte Boss +2 (Stufe 5 = erweiterte Form nach dem ersten Boss) */
export const lvlCap = (bosses: number): number => Math.min(MAX_LVL, 4 + 2 * bosses);
/** Preis der nächsten Stufe: am Anfang billig, dann jede Stufe gut die Hälfte teurer */
export const upgradePrice = (w: WeaponDef, l: number): number => Math.round((40 + w.price * 0.12) * Math.pow(1.55, l - 1));
export const ammoPrice = (w: WeaponDef): number => Math.round(15 + w.price * 0.03);

/** Pfütze des Flüssigmetall-Mechs: Stufen je Wert, Preise in Credits */
export const POOL = {
  /** Dauer: 3 s bis 9 s */
  dur: (l: number): number => 3 + l,
  durMax: 6,
  /** Radius in Welteinheiten (Modell-Stufe = l) */
  rad: (l: number): number => [22, 26, 30, 34][l]!,
  radMax: 3,
  /** Dornen am Ende: Schaden-Faktor und Lähmung */
  spike: (l: number): number => 1 + 0.4 * l,
  spikeMax: 5,
  /** Schaden je Sekunde in der Pfütze (vor Stufen und Skills) */
  dps: 22,
  /** Grundschaden der Dornen */
  spikeDmg: 70,
  /** Anteil des Schadens, der repariert */
  heal: 0.15,
  cd: 11,
  price: (k: 'dur' | 'rad' | 'spike', l: number): number => Math.round({ dur: 500, rad: 800, spike: 600 }[k] * Math.pow(1.7, l)),
};

export type SkillId = 'armor' | 'speed' | 'shield' | 'power';
export const SKILLS: Record<SkillId, { name: string; info: string; max: number }> = {
  armor: { name: 'Panzerung', info: '+10 % Leben je Punkt', max: 10 },
  speed: { name: 'Antrieb', info: '+4 % Tempo je Punkt', max: 10 },
  shield: { name: 'Schild', info: '+0,3 s Dauer, −0,6 s Abklingzeit', max: 10 },
  power: { name: 'Waffenkern', info: '+5 % Schaden aller Waffen', max: 20 },
};
