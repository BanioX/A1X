// Waffen, Mechs, Verwandlungen (Slot 10), System-Upgrades, Relikte, Skills als Daten.
// Slots 1-4, 6 und 8 haben alle Mechs gemeinsam. Slots 5, 7 und 9 sind je Mech eigene Spezialwaffen.
// Slot 10 ist die einzigartige Verwandlung & Superwaffe jedes Mechs.
// Jede Waffe hat vier Formen: Basis (1-4), Erweitert (ab 5), Augmentiert (10 + A oder B), Meister-Fusion (10 + A & B).

export type MechId = 'android' | 'rover' | 'hover' | 'exo' | 'arach' | 'goliath';
export type ThemeId = 'cyberpunk' | 'tokyo' | 'matrix' | 'newyork' | 'orbital' | 'xeno';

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
  // Exo-Jet
  | 'micro'
  | 'unibeam'
  | 'repulsor'
  // Arachno-Mech
  | 'mortar'
  | 'web'
  | 'sentry'
  // Goliath-Titan
  | 'flak'
  | 'flame'
  | 'gravity';

export interface WeaponDef {
  id: WeaponId;
  name: string;
  icon: string;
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
  /** 0 = unendlich Munition (alle Waffen laufen über Cooldown & Verwandlung) */
  pack: number;
  /** Freischalten in Credits, 0 = von Anfang an */
  price: number;
}

const W = (
  id: WeaponId,
  name: string,
  icon: string,
  info: string,
  ext: string,
  a: [string, string],
  b: [string, string],
  range: number,
  cd: number,
  dmg: number,
  price: number,
): WeaponDef => ({
  id,
  name,
  icon,
  info,
  ext,
  aug: [
    { name: a[0], info: a[1] },
    { name: b[0], info: b[1] },
  ],
  range,
  cd,
  dmg,
  pack: 0,
  price,
});

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  // Gemeinsame Waffen (Slots 1-4, 6, 8)
  saw: W('saw', 'Kettensäge', '⚙️', 'Nahkampf, Dauerschaden', 'Doppelblatt: breiter, bremst Gegner', ['Funkensturm', 'Funken springen auf 2 Gegner über'], ['Häcksler', 'zieht Gegner heran, jeder Treffer repariert dich'], 26, 0.1, 7, 0),
  shotgun: W('shotgun', 'Streuflinte', '💥', 'kurz, Fächer aus 6 Kugeln', '9 Kugeln, Gegner taumeln', ['Querschläger', 'Kugeln prallen ab und durchschlagen'], ['Brandschrot', 'Kugeln setzen in Brand'], 65, 0.58, 7.5, 0),
  plasma: W('plasma', 'Plasma-Laser', '🟢', 'grüner Bolzen, mittel', 'Doppelschuss, durchschlägt 1 Gegner', ['Säurekern', 'Treffer hinterlassen Säure'], ['Überladung', 'jeder 4. Schuss: grosse Plasmakugel'], 120, 0.3, 14, 0),
  gatling: W('gatling', 'Laser-Gatling', '🔴', 'Dauerfeuer, wird heiss', 'Doppellauf, weniger Hitze', ['Hitzestau', 'je heisser, desto mehr Schaden'], ['Kühlschleife', 'überhitzt nie, Strahlen durchschlagen'], 125, 0.08, 5.5, 250),
  rocket: W('rocket', 'Raketenwerfer', '🚀', 'weit, zielsuchend', 'Salve aus 3 Raketen', ['Schwarmsalve', '7 kleine Raketen'], ['Bunkerbrecher', 'eine schwere Rakete, riesige Explosion'], 165, 1.0, 26, 600),
  rail: W('rail', 'Schienenkanone', '⚡️', 'sehr weit, durchschlägt alles', 'lädt schneller, bricht Schilde', ['Doppelschiene', 'zwei parallele Strahlen'], ['Glutspur', 'reisst eine brennende Spur auf'], 205, 1.2, 58, 1000),

  // Radpanzer (5, 7, 9)
  grenade: W('grenade', 'Granatwerfer', '💣', 'Bogenwurf, Explosion', 'Splitter: 3 kleine Nachexplosionen', ['Napalm', 'hinterlässt eine Brandfläche'], ['Magnetkern', 'zieht Gegner vor der Explosion zusammen'], 120, 0.78, 30, 400),
  shock: W('shock', 'Schockwelle', '🌀', 'Ring um dich, stösst weg', 'grösserer Ring, lähmt', ['Nachbeben', 'zwei weitere Wellen'], ['Reflektor', 'Ring wirft Geschosse auf Gegner zurück'], 52, 1.5, 28, 800),
  acid: W('acid', 'Säure-Plasmabombe', '🧪', 'fliegt durch Wände, Säurepfütze', 'grössere Pfütze, hält länger', ['Kettenreaktion', 'wer in der Säure stirbt, explodiert'], ['Ätzregen', 'teilt sich in 4 Bomben'], 145, 2.0, 22, 1450),

  // Android (5, 7, 9)
  tesla: W('tesla', 'Tesla-Bogen', '🌩️', 'Blitz springt auf 2 Gegner', '4 Sprünge, lähmt kurz', ['Gewitter', '8 Sprünge'], ['Tesla-Feld', 'Feld am Ziel, blitzt 3 s'], 92, 0.52, 16, 400),
  blades: W('blades', 'Klingensturm', '🌪️', 'Klingen kreisen 3 s um dich', 'grösserer Kreis, 5 s', ['Schnitter', 'Klingen zerschneiden Geschosse'], ['Wurfklingen', 'am Ende fliegen die Klingen los'], 38, 2.8, 10, 800),
  orbital: W('orbital', 'Orbitalschlag', '☄️', 'Laser aus dem All, durch Wände', '2 Einschläge', ['Lanze', 'Strahl folgt dem Ziel 2 s'], ['Bombardement', '6 kleine Einschläge'], 155, 2.2, 54, 1450),

  // Schwebe-Mech (5, 7, 9)
  mines: W('mines', 'Magnetminen', '🧲', 'Mine, explodiert bei Nähe', '2 Minen, ziehen Gegner an', ['Streumine', 'Explosion streut 3 kleine Minen'], ['Haftmine', 'wird geworfen und haftet am Gegner'], 70, 0.85, 34, 400),
  emp: W('emp', 'EMP-Puls', '📡', 'lähmt alle nah, löscht Geschosse', 'grösserer Puls, lähmt länger', ['Überspannung', 'Gelähmte nehmen +50 % Schaden'], ['Kaskade', 'zweiter Puls nach 1 s'], 66, 3.6, 12, 800),
  swarm: W('swarm', 'Drohnenschwarm', '🛸', '4 Kampfdrohnen, durch Wände', '6 Drohnen', ['Jäger', 'Drohnen jagen 6 s lang weiter'], ['Kamikaze', 'Drohnen explodieren beim Treffer'], 155, 2.1, 17, 1450),

  // Exo-Jet (5, 7, 9)
  micro: W('micro', 'Mikro-Raketen', '🎯', '3 flinke Zielsuch-Raketen', '5 Raketen im Fächer', ['Schwarm-Pod', '8 flinke Raketen mit Funkenflug'], ['Thermo-Sprengkopf', 'setzt Ziele in Brand & bricht Schilde'], 155, 0.75, 13, 450),
  unibeam: W('unibeam', 'Brust-Strahl', '🔆', 'breiter Energiestrahl durch alle', 'dickerer Strahl, lähmt kurz', ['Prisma-Spaltung', '3 Fächer-Strahlen gleichzeitig'], ['Supernova-Fokus', 'Explosion am Strahlende'], 175, 0.95, 38, 850),
  repulsor: W('repulsor', 'Impuls-Salve', '💠', 'Doppel-Impuls stösst weg & lähmt', '4 Impulse + wirft Geschosse zurück', ['Überschall-Echo', 'Schockringe beim Treffer'], ['Vakuum-Bruch', 'zieht Gegner vor dem Einschlag zusammen'], 115, 0.5, 20, 1400),

  // Arachno-Mech (5, 7, 9)
  mortar: W('mortar', 'Plasma-Mörser', '☄️', '2 Bogen-Plasmagranaten über Wände', '3 Granaten mit grossem Radius', ['Cluster-Regen', '6 Mini-Mörser beim Einschlag'], ['Schlacke-Krater', 'hinterlässt brennende Plasmafelder'], 145, 0.95, 22, 450),
  web: W('web', 'Stase-Netz', '🕸️', 'Elektro-Netz fesselt Gegnergruppe', 'grösseres Netz, längere Lähmung', ['Hochspannung', 'Netz blitzt Gefangene laufend'], ['Schwachstellen-Scan', 'Gefangene nehmen +50 % Schaden'], 120, 1.4, 16, 850),
  sentry: W('sentry', 'Geschütz-Pod', '🛰️', 'setzt autonome Geschütze ab (max 3)', 'bis zu 4 Doppellauf-Geschütze', ['Raketen-Pod', 'Geschütze feuern auch Mini-Raketen'], ['Blitz-Spule', 'Geschütze schocken mit Kettenblitzen'], 110, 2.2, 11, 1500),

  // Goliath-Titan (5, 7, 9)
  flak: W('flak', 'Zwillings-Flak', '🧨', 'Doppel-Sprenggranaten mit Schrapnell', '4er-Salve mit Streuung', ['Splitter-Wolke', 'durchschlägt & streut Funken'], ['Brecher-Kaliber', 'reisst Barrieren sofort ein & betäubt'], 130, 0.48, 16, 450),
  flame: W('flame', 'Thermal-Brenner', '🔥', 'breiter Flammenkegel, verbrennt Feinde', 'langer blauer Plasma-Flammenstrahl', ['Schmelzschild', 'verbrennt feindliche Geschosse im Kegel'], ['Napalm-Teppich', 'hinterlässt Feuerflächen am Ziel'], 72, 0.11, 7.5, 850),
  gravity: W('gravity', 'Gravitations-Kern', '⚫', 'Schwarzes Loch saugt an & implodiert', 'stärkerer Sog, grössere Implosion', ['Ereignishorizont', 'saugt Gegner-Geschosse für +60 % Schaden'], ['Binär-Singularität', 'erzeugt zwei Schwarze Löcher'], 140, 2.1, 34, 1600),
};

export interface UltDef {
  name: string;
  icon: string;
  info: string;
  dur: number;
  cd: number;
}

export interface MechDef {
  id: MechId;
  code: string;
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
  /** immun gegen Säure/Verlangsamung am Boden */
  immuneFloor?: boolean;
  /** Schadens-Multiplikator für erlittene Treffer */
  armorDmgMul?: number;
  price: number;
  /** 9 Slots */
  slots: WeaponId[];
  /** Slot 10: Verwandlung & einzigartige Superwaffe */
  ult: UltDef;
}

const shared = (s5: WeaponId, s7: WeaponId, s9: WeaponId): WeaponId[] => ['saw', 'shotgun', 'plasma', 'gatling', s5, 'rocket', s7, 'rail', s9];

export const MECHS: Record<MechId, MechDef> = {
  android: {
    id: 'android',
    code: 'VX-01',
    name: 'Seraph-Frame',
    info: 'wendig, schnelle Ausweichschritte, V-Kamm & Energieklinge',
    move: 'läuft',
    hp: 110,
    speed: 60,
    turn: Infinity,
    grip: 1,
    dashCD: 0.5,
    dash: 0.22,
    shield: 3,
    hover: false,
    price: 2000,
    slots: shared('tesla', 'blades', 'orbital'),
    ult: {
      name: 'Seraph-Überladung',
      icon: '⚡',
      info: '6-fedrige Lichtflügel: 3,2× Spam-Feuerrate + automatische Orbital-Lanzen & Lichtklingen',
      dur: 7.5,
      cd: 25,
    },
  },
  rover: {
    id: 'rover',
    code: 'RX-88',
    name: 'Cerberus-Panzer',
    info: '6×6-Radpanzer mit Zwillings-Turm, viel Panzerung, rammt beim Ausweichen',
    move: 'rollt',
    hp: 170,
    speed: 66,
    turn: 4.5,
    grip: 1,
    dashCD: 1.1,
    dash: 0.4,
    shield: 3,
    hover: false,
    price: 2000,
    slots: shared('grenade', 'shock', 'acid'),
    ult: {
      name: 'Belagerungs-Festung',
      icon: '🔥',
      info: 'Vierfach-Haubitzen: 3,2× Spam-Feuerrate + Napalm-Spur & endloser Raketenhagel',
      dur: 8,
      cd: 27,
    },
  },
  hover: {
    id: 'hover',
    code: 'HX-7',
    name: 'Spectre-Gleiter',
    info: 'Stealth-Delta-Gleiter, schwebt über Abgründe',
    move: 'schwebt',
    hp: 125,
    speed: 62,
    turn: 9,
    grip: 0.22,
    dashCD: 0.75,
    dash: 0.26,
    shield: 2.6,
    hover: true,
    price: 2000,
    slots: shared('mines', 'emp', 'swarm'),
    ult: {
      name: 'Archon-Singularität',
      icon: '🛸',
      info: 'X-Flügel & Orbit-Kern: 3,2× Spam-Feuerrate + Hyper-Drohnenschwarm & Ketten-EMP-Blitze',
      dur: 7.5,
      cd: 26,
    },
  },
  exo: {
    id: 'exo',
    code: 'AX-9',
    name: 'Valkyrie-Exo',
    info: 'Fluganzug mit Reaktorkern, Jet-Dash feuert 3 Mikroraketen',
    move: 'düsenflug',
    hp: 130,
    speed: 65,
    turn: 14,
    grip: 0.45,
    dashCD: 0.6,
    dash: 0.25,
    shield: 3,
    hover: true,
    price: 2200,
    slots: shared('micro', 'unibeam', 'repulsor'),
    ult: {
      name: 'Apex-Vollarsenal',
      icon: '🌟',
      info: '4-Flügel-Buster-Modul: 3,5× Spam-Feuerrate + Dauer-Brustlaser & 360°-Raketensturm',
      dur: 8,
      cd: 26,
    },
  },
  arach: {
    id: 'arach',
    code: 'SX-4',
    name: 'Widower-Läufer',
    info: '4-beiniger Spinnen-Mecha, immun gegen Säure, Sprung-Dash über Abgründe',
    move: 'krabbelt',
    hp: 145,
    speed: 61,
    turn: Infinity,
    grip: 1,
    dashCD: 0.7,
    dash: 0.3,
    shield: 3,
    hover: false,
    immuneFloor: true,
    price: 2400,
    slots: shared('mortar', 'web', 'sentry'),
    ult: {
      name: 'Schwarm-Matriarch',
      icon: '🕷️',
      info: 'Plasmadornen-Krone: 3,2× Spam-Feuerrate + wirft Geschütze ab & lässt Mörser regnen',
      dur: 8,
      cd: 27,
    },
  },
  goliath: {
    id: 'goliath',
    code: 'TX-99',
    name: 'Dreadnought-Titan',
    info: 'Festungs-Titan (−15 % Schaden), Flak & Flammenwerfer, Stampf-Dash',
    move: 'stampft',
    hp: 215,
    speed: 54,
    turn: 8,
    grip: 1,
    dashCD: 0.95,
    dash: 0.34,
    shield: 3.5,
    hover: false,
    armorDmgMul: 0.85,
    price: 2800,
    slots: shared('flak', 'flame', 'gravity'),
    ult: {
      name: 'Omega-Dreadnought',
      icon: '☢️',
      info: 'Omega-Schienenkanonen: 3,2× Spam-Feuerrate + Schwarze Löcher & Doppellaser',
      dur: 8.5,
      cd: 29,
    },
  },
};

export type SkinId = 'default' | 'cyber' | 'prime' | 'crimson' | 'stealth' | 'matrix' | 'gold' | 'sakura';
export interface SkinColors {
  c1: string;
  c2: string;
  glow: string;
  acc: string;
}

export const DEFAULT_SKIN: Record<MechId, SkinColors> = {
  android: { c1: '#2f6ee8', c2: '#dfe6f2', glow: '#5fe8ff', acc: '#ffc838' },
  rover: { c1: '#3d5478', c2: '#6e7b8f', glow: '#5fe8ff', acc: '#e8b020' },
  hover: { c1: '#2c3d5e', c2: '#1b2234', glow: '#5fe8ff', acc: '#c88cff' },
  exo: { c1: '#c82438', c2: '#e8b428', glow: '#5fe8ff', acc: '#ffe07a' },
  arach: { c1: '#2d3640', c2: '#556270', glow: '#28ff70', acc: '#8affaa' },
  goliath: { c1: '#4d5c40', c2: '#353e32', glow: '#ff9a30', acc: '#e8b020' },
};

export const SKINS: Record<SkinId, { name: string; sw: string } & Partial<SkinColors>> = {
  default: { name: 'Werks-Design', sw: 'linear-gradient(135deg,#3f73e6,#5fe8ff)' },
  cyber: { name: 'Cyber-Neon', sw: '#ff38b8', c1: '#2b1e48', c2: '#482870', glow: '#ff38b8', acc: '#5fe8ff' },
  prime: { name: 'Mecha-Prime', sw: '#eef4ff', c1: '#dfe6f2', c2: '#2d62d8', glow: '#5fe8ff', acc: '#ffc838' },
  crimson: { name: 'Karmesin-Apex', sw: '#d8243c', c1: '#c41e34', c2: '#28242c', glow: '#5fe8ff', acc: '#ffc838' },
  stealth: { name: 'Stealth-Phantom', sw: '#1e222a', c1: '#1d212a', c2: '#353b4a', glow: '#ff3a30', acc: '#9aa4b8' },
  matrix: { name: 'Matrix-Code', sw: '#28ff70', c1: '#101c16', c2: '#1c3a28', glow: '#28ff70', acc: '#8affb0' },
  gold: { name: 'Gold-Imperator', sw: '#ffc838', c1: '#e0a824', c2: '#342450', glow: '#c88cff', acc: '#fff0a0' },
  sakura: { name: 'Sakura-Ronin', sw: '#ff88b8', c1: '#2e2a38', c2: '#a82e4c', glow: '#ff88b8', acc: '#ffd6e6' },
};

export const MAX_LVL = 10;
/** ab dieser Stufe: erweiterte Form */
export const EXT_LVL = 5;
/** Fragmente für ein Augment */
export const AUG_COST = 6;
export const FORMS = ['Basis', 'Erweitert', 'Augmentiert', 'Meister-Fusion'] as const;
/** 0 Basis, 1 Erweitert, 2 Augmentiert, 3 Meister-Fusion (A+B) */
export const formOf = (lvl: number, aug: number): 0 | 1 | 2 | 3 => (lvl >= MAX_LVL && aug >= 3 ? 3 : lvl >= MAX_LVL && aug > 0 ? 2 : lvl >= EXT_LVL ? 1 : 0);
/** +18 % Schaden je Stufe */
export const lvlMul = (l: number): number => 1 + 0.18 * (l - 1);
/** Preis der nächsten Stufe */
export const upgradePrice = (w: WeaponDef, l: number): number => Math.round((40 + w.price * 0.11) * Math.pow(1.52, l - 1));

// ---------- Hangar System-Upgrades ----------
export type UpgradeId = 'combiner' | 'ultCore' | 'ultCharge' | 'multishot' | 'shoulderPod' | 'critCore' | 'vampCore' | 'magnet' | 'shieldNova' | 'phoenix';

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  icon: string;
  info: string;
  max: number;
  baseCr: number;
  mul: number;
  fragFrom?: number;
  fragCost?: number;
}

export const UPGRADES: Record<UpgradeId, UpgradeDef> = {
  combiner: {
    id: 'combiner',
    name: 'Waffen-Kombinator',
    icon: '🔗',
    info: 'Start: 2 Waffen gleichzeitig feuern! Jede Stufe: +1 weitere Kombo-Waffe (bis 6 gleichzeitig!) & +7 % Kombo-Schaden',
    max: 4,
    baseCr: 300,
    mul: 1.9,
    fragFrom: 1,
    fragCost: 2,
  },
  ultCore: {
    id: 'ultCore',
    name: 'Verwandlungs-Reaktor',
    icon: '⚛️',
    info: '+0,9 s Verwandlungs-Dauer & −1,6 s Verwandlungs-Cooldown je Stufe',
    max: 8,
    baseCr: 220,
    mul: 1.55,
  },
  ultCharge: {
    id: 'ultCharge',
    name: 'Überladungs-Dynamo',
    icon: '🔋',
    info: 'Jeder Kill verkürzt den Verwandlungs-Cooldown um 0,35 s je Stufe',
    max: 6,
    baseCr: 250,
    mul: 1.65,
  },
  multishot: {
    id: 'multishot',
    name: 'Zwillings-Kammer',
    icon: '♊',
    info: '+10 % Chance je Stufe auf sofortigen Doppelschuss / Bonus-Projektil bei jedem Feuern',
    max: 8,
    baseCr: 260,
    mul: 1.6,
  },
  shoulderPod: {
    id: 'shoulderPod',
    name: 'Autonomer Schulter-Pod',
    icon: '🚀',
    info: 'Feuert im Kampf automatisch Zielsuch-Mikroraketen (mehr & schneller je Stufe)',
    max: 8,
    baseCr: 280,
    mul: 1.6,
  },
  critCore: {
    id: 'critCore',
    name: 'Krit-Prozessor',
    icon: '💥',
    info: '+6 % Krit-Chance je Stufe für 2,2× kritischen Überladungsschaden',
    max: 8,
    baseCr: 220,
    mul: 1.55,
  },
  vampCore: {
    id: 'vampCore',
    name: 'Nano-Absorber',
    icon: '🩸',
    info: 'Jeder Kill repariert +1,2 % Max-Leben je Stufe',
    max: 6,
    baseCr: 300,
    mul: 1.65,
  },
  magnet: {
    id: 'magnet',
    name: 'Beute-Magnet & Scanner',
    icon: '🧲',
    info: 'Zieht leuchtende Items aus grösserer Distanz ein & +15 % mehr Credits und Loot-Drops je Stufe',
    max: 6,
    baseCr: 150,
    mul: 1.55,
  },
  shieldNova: {
    id: 'shieldNova',
    name: 'Schild-Reflektor',
    icon: '🛡️',
    info: 'Schild reflektiert feindliche Geschosse & zündet beim Aktivieren eine Schock-Nova',
    max: 5,
    baseCr: 260,
    mul: 1.7,
  },
  phoenix: {
    id: 'phoenix',
    name: 'Notfall-Matrix',
    icon: '🔥',
    info: 'Rettet dich 1× pro Einsatz vor der Zerstörung mit Reparatur, Schild & Schockwelle',
    max: 3,
    baseCr: 750,
    mul: 2.1,
    fragFrom: 1,
    fragCost: 3,
  },
};

export function upgradeCost(id: UpgradeId, cur: number): { cr: number; frags: number } {
  const u = UPGRADES[id];
  const cr = Math.round(u.baseCr * Math.pow(u.mul, cur));
  const frags = u.fragFrom !== undefined && cur >= u.fragFrom ? (u.fragCost ?? 2) + (cur - u.fragFrom) : 0;
  return { cr, frags };
}

export type SkillId = 'armor' | 'power' | 'speed' | 'shield' | 'haste' | 'fortune';
export const SKILLS: Record<SkillId, { name: string; info: string; max: number }> = {
  armor: { name: 'Panzerung', info: '+12 % Leben je Punkt', max: 15 },
  power: { name: 'Waffenkern', info: '+6 % Schaden aller Waffen', max: 25 },
  speed: { name: 'Antrieb', info: '+4 % Tempo & −4 % Dash-CD je Punkt', max: 12 },
  shield: { name: 'Schild', info: '+0,35 s Dauer, −0,6 s Abklingzeit', max: 12 },
  haste: { name: 'Taktgeber', info: '+5 % Feuerrate aller Waffen je Punkt', max: 15 },
  fortune: { name: 'Beutejäger', info: '+10 % Credits/EXP & mehr Fragmente/Upgrades', max: 15 },
};

// ---------- Thematischer Loot & Welt-Relikte ----------
export const RELICS: Record<ThemeId, { name: string; item: string; icon: string; info: string }> = {
  cyberpunk: { name: 'Cyber-Distrikt', item: 'Neuro-Übertakter', icon: '🟣', info: '+4 % Feuerrate & +4 % Krit-Chance je Stufe' },
  tokyo: { name: 'Neo-Tokyo', item: 'Plasma-Siegel', icon: '🌸', info: '+5 % Waffenschaden & +4 % Tempo je Stufe' },
  matrix: { name: 'Daten-Matrix', item: 'Quanten-Matrix-Kern', icon: '🟢', info: '+0,5 s Verwandlung & −0,8 s Cooldown je Stufe' },
  newyork: { name: 'New York Metro', item: 'Titan-Panzerplatte', icon: '🚕', info: '+12 Max-Leben & +10 % Explosionsschaden je Stufe' },
  orbital: { name: 'Orbital-Ring', item: 'Solar-Kondensator', icon: '🛰️', info: '+0,4 s Schild & +10 % Energie-/Strahlschaden je Stufe' },
  xeno: { name: 'Xeno-Labor', item: 'Bio-Nano-Katalysator', icon: '🧬', info: '+1 HP/s Heilung & +12 % Säure-/Brandschaden je Stufe' },
};
