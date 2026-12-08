// Waffen, Mechs, Verwandlungen, Skills als Daten.
// Slots 1-6 sind Waffenklassen für alle Mechs (Pistole, Flinte, MG, Gewehr, Scharfschütze, Schwer).
// Je Klasse rüstest du eine Waffe aus: die Basiswaffe oder eine spätere Variante. Slots 7-9 sind je Mech eigene Waffen.
// Es feuert immer nur eine Waffe. Zwei zugleich nur in der Verwandlung oder mit dem späten Zweitarm.
// Jede Waffe hat drei Formen: Basis (Stufe 1-4), Erweitert (ab Stufe 5), Augmentiert (Stufe 10 + Augment).

export type MechId = 'android' | 'rover' | 'hover' | 'falcon' | 'weaver' | 'breaker' | 'driller' | 'bastion' | 'cryo' | 'prism' | 'liquid';

export type WeaponId = BaseWeaponId | EvoId;
export type BaseWeaponId =
  // Klassen-Basis
  | 'pistol'
  | 'slug'
  | 'lmg'
  | 'rifle'
  | 'sniper'
  // Varianten (und Gatling als Basis der schweren Klasse)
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
  // Falke
  | 'needle'
  | 'gust'
  | 'carpet'
  // Weber
  | 'net'
  | 'brood'
  | 'venom'
  // Brecher
  | 'hammer'
  | 'anchor'
  | 'meteor'
  // Bohrer
  | 'drill'
  | 'spike'
  | 'tmine'
  // Bastion
  | 'turret'
  | 'mortar'
  | 'wall'
  // Kryo
  | 'frost'
  | 'shard'
  | 'cold'
  // Prisma
  | 'beam'
  | 'mirror'
  | 'lens'
  // Flüssigmetall
  | 'staff'
  | 'sbolt'
  | 'chain';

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
  /** Schuss je Munitionspaket, 0 = unendlich */
  pack: number;
  /** Freischalten in Credits, 0 = von Anfang an */
  price: number;
  /** Verschmelzung: entsteht im Lauf aus Waffe a (5 Sterne) und Zutat b */
  evo?: { a: WeaponId; b: WeaponId };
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

const BASE_W: Record<BaseWeaponId, WeaponDef> = {
  // Klassen-Basis: klein anfangen
  pistol: W('pistol', 'Pistole', 'Einzelschuss, mittlere Reichweite', 'Doppelschuss: zwei Kugeln kurz nacheinander', ['Salvenpistole', '3 Kugeln nacheinander'], ['Panzerbrecher', 'Kugeln durchschlagen 2 Gegner und lassen sie taumeln'], 110, 0.45, 16, 0, 0),
  slug: W('slug', 'Leichte Flinte', 'Einzelschuss, kurz, mehr Wucht als die Pistole', 'Schrotkern: 3 Kugeln im engen Fächer, Gegner taumeln', ['Wuchtgeschoss', 'ein schweres Geschoss, wirft weit zurück'], ['Brandladung', 'Kugeln setzen in Brand'], 70, 0.75, 34, 0, 400),
  lmg: W('lmg', 'Leichtes MG', 'Dauerfeuer, kurze Reichweite, streut', 'Gurtzufuhr: streut weniger, durchschlägt 1 Gegner', ['Leuchtspur', 'jeder 4. Schuss setzt in Brand'], ['Schwerer Lauf', '+40 % Schaden, Treffer bremsen'], 85, 0.15, 7, 0, 1000),
  rifle: W('rifle', 'Gewehr', 'weit, schnelle Einzelschüsse', 'durchschlägt 1 Gegner, feuert schneller', ['Splittermantel', 'Treffer zerspringen in 3 Splitter'], ['Durchschlag', 'durchschlägt 3 Gegner, +20 % Schaden'], 150, 0.3, 12, 0, 1500),
  sniper: W('sniper', 'Scharfschützengewehr', 'sehr weit, langsam, schwerer Einzelschuss', 'durchschlägt 3 Gegner, lädt schneller', ['Kopfschuss', '25 % Chance auf dreifachen Schaden'], ['Sprenggeschoss', 'Explosion am ersten Ziel'], 210, 1.5, 80, 24, 3000),
  saw: W('saw', 'Kettensäge', 'Nahkampf, Dauerschaden', 'Doppelblatt: breiter, bremst Gegner', ['Funkensturm', 'Funken springen auf 2 Gegner über'], ['Häcksler', 'zieht Gegner heran, jeder Treffer repariert dich'], 24, 0.1, 6, 0, 3500),
  shotgun: W('shotgun', 'Streuflinte', 'kurz, Fächer aus 6 Kugeln', '9 Kugeln, Gegner taumeln', ['Querschläger', 'Kugeln prallen ab und durchschlagen'], ['Brandschrot', 'Kugeln setzen in Brand'], 60, 0.6, 7, 0, 5000),
  plasma: W('plasma', 'Plasma-Laser', 'grüner Bolzen, mittel', 'Doppelschuss, durchschlägt 1 Gegner', ['Säurekern', 'Treffer hinterlassen Säure'], ['Überladung', 'jeder 4. Schuss: grosse Plasmakugel'], 115, 0.32, 13, 0, 6000),
  gatling: W('gatling', 'Laser-Gatling', 'Dauerfeuer, wird heiss', 'Doppellauf, weniger Hitze', ['Hitzestau', 'je heisser, desto mehr Schaden'], ['Kühlschleife', 'überhitzt nie, Strahlen durchschlagen'], 120, 0.08, 5, 300, 5000),
  rocket: W('rocket', 'Raketenwerfer', 'weit, zielsuchend', 'Salve aus 3 Raketen', ['Schwarmsalve', '7 kleine Raketen'], ['Bunkerbrecher', 'eine schwere Rakete, riesige Explosion'], 160, 1.1, 24, 30, 9000),
  rail: W('rail', 'Schienenkanone', 'sehr weit, durchschlägt alles', 'lädt schneller, bricht Schilde', ['Doppelschiene', 'zwei parallele Strahlen'], ['Glutspur', 'reisst eine brennende Spur auf'], 200, 1.3, 55, 20, 12000),
  grenade: W('grenade', 'Granatwerfer', 'Bogenwurf, Explosion', 'Splitter: 3 kleine Nachexplosionen', ['Napalm', 'hinterlässt eine Brandfläche'], ['Magnetkern', 'zieht Gegner vor der Explosion zusammen'], 115, 0.8, 28, 30, 4000),
  shock: W('shock', 'Schockwelle', 'Ring um dich, stösst weg', 'grösserer Ring, lähmt', ['Nachbeben', 'zwei weitere Wellen'], ['Reflektor', 'Ring wirft Geschosse auf Gegner zurück'], 48, 1.6, 26, 20, 6500),
  acid: W('acid', 'Säure-Plasmabombe', 'fliegt durch Wände, Säurepfütze', 'grössere Pfütze, hält länger', ['Kettenreaktion', 'wer in der Säure stirbt, explodiert'], ['Ätzregen', 'teilt sich in 4 Bomben'], 140, 2.2, 20, 12, 9000),
  tesla: W('tesla', 'Tesla-Bogen', 'Blitz springt auf 2 Gegner', '4 Sprünge, lähmt kurz', ['Gewitter', '8 Sprünge'], ['Tesla-Feld', 'Feld am Ziel, blitzt 3 s'], 85, 0.55, 15, 60, 4000),
  blades: W('blades', 'Klingensturm', 'Klingen kreisen 3 s um dich', 'grösserer Kreis, 5 s', ['Schnitter', 'Klingen zerschneiden Geschosse'], ['Wurfklingen', 'am Ende fliegen die Klingen los'], 32, 3, 9, 15, 6500),
  orbital: W('orbital', 'Orbitalschlag', 'Laser aus dem All, durch Wände', '2 Einschläge', ['Lanze', 'Strahl folgt dem Ziel 2 s'], ['Bombardement', '6 kleine Einschläge'], 150, 2.5, 50, 12, 9000),
  mines: W('mines', 'Magnetminen', 'Mine, explodiert bei Nähe', '2 Minen, ziehen Gegner an', ['Streumine', 'Explosion streut 3 kleine Minen'], ['Haftmine', 'wird geworfen und haftet am Gegner'], 60, 0.9, 32, 30, 4000),
  emp: W('emp', 'EMP-Puls', 'lähmt alle nah, löscht Geschosse', 'grösserer Puls, lähmt länger', ['Überspannung', 'Gelähmte nehmen +50 % Schaden'], ['Kaskade', 'zweiter Puls nach 1 s'], 62, 4, 10, 12, 6500),
  staff: W('staff', 'Silberstab', 'weiter Hieb im Halbkreis, stösst Gegner zurück', 'grösserer Bogen, jeder dritte Hieb wirbelt rundum', ['Wirbelstab', '3 Wirbel rundum hintereinander'], ['Doppelstab', 'nach dem Hieb ein Stoss nach vorn, durchschlägt alles'], 36, 0.55, 24, 40, 4000),
  sbolt: W('sbolt', 'Silberbolzen', '3 Chrombolzen, durchschlagen 2 Gegner', 'durchschlagen 4, Treffer nageln kurz fest', ['Bolzensturm', '6 Bolzen im Fächer'], ['Splitterbolzen', 'Bolzen zerspringen beim Treffer in 3 Splitter'], 140, 0.4, 11, 30, 6500),
  chain: W('chain', 'Zugkette', 'Kette hakt das Ziel ein und reisst es heran', 'hakt bis zu 3 Ziele ein', ['Kettensturm', '6 Ketten rundum'], ['Kettenschlag', 'Herangerissene schlagen mit einer Druckwelle auf'], 120, 1.6, 26, 16, 9000),
  swarm: W('swarm', 'Drohnenschwarm', '4 Kampfdrohnen, durch Wände', '6 Drohnen', ['Jäger', 'Drohnen jagen 6 s lang weiter'], ['Kamikaze', 'Drohnen explodieren beim Treffer'], 150, 2.5, 16, 15, 9000),
  // Falke: Luft, Tempo, Bomben von oben
  needle: W('needle', 'Nadelwerfer', '5 Nadeln im Fächer, stecken fest und zünden nach 0,8 s', '7 Nadeln, grössere Zündung', ['Doppelsalve', 'zweite Salve gleich hinterher'], ['Splitterkern', 'jede Zündung streut 3 Nadeln'], 110, 0.7, 9, 40, 4000),
  gust: W('gust', 'Windhose', 'Wirbel am Ziel, saugt Gegner 2 s an', '3 s, stärkerer Sog', ['Sturmzelle', 'zwei Wirbel'], ['Blitzwirbel', 'der Wirbel blitzt um sich'], 120, 2.2, 14, 16, 6500),
  carpet: W('carpet', 'Bombenteppich', '5 Bomben fallen in einer Linie bis zum Ziel', '8 Bomben, breiter', ['Brandteppich', 'Bomben lassen Feuer zurück'], ['Streubomben', 'jede Bombe zerfällt in 3'], 150, 2.4, 30, 12, 9000),
  // Weber: Fallen, Brut, Gift
  net: W('net', 'Fangnetz', 'Netz am Ziel, fesselt Gegner 1,5 s', 'grösseres Netz, Gefesselte nehmen +50 % Schaden', ['Klebenetz', 'Netz bleibt 4 s liegen und bremst'], ['Stromnetz', 'Netz steht unter Strom'], 100, 1.1, 10, 30, 4000),
  brood: W('brood', 'Brutkapseln', '3 Kapseln, aus jeder krabbelt ein Spinnling zum Gegner und platzt', '5 Kapseln', ['Giftbrut', 'Spinnlinge hinterlassen Säure'], ['Mutterkapsel', 'ein grosser Spinnling, der 6 s lang beisst'], 120, 2.4, 22, 16, 6500),
  venom: W('venom', 'Giftstachel', 'langer Stachel durchschlägt alle, vergiftet', '3 Stacheln im Fächer', ['Lähmgift', 'Getroffene erstarren 1 s'], ['Seuche', 'Gift springt auf 2 Gegner in der Nähe über'], 170, 1.6, 34, 12, 9000),
  // Brecher: Wucht, Ketten, Glut
  hammer: W('hammer', 'Rammhammer', 'schwerer Schlag nach vorn, wirft zurück, lähmt kurz', 'breiter, Druckwelle bis weit nach vorn', ['Erdspalte', 'reisst den Boden vor dir auf'], ['Doppelschlag', 'zweiter Schlag gleich hinterher'], 30, 0.85, 30, 40, 4000),
  anchor: W('anchor', 'Kettenanker', 'Anker trifft und reisst den Gegner zu dir', 'reisst auch Gegner um das Ziel mit', ['Abrissbirne', 'Anker kreist 1 s um dich'], ['Widerhaken', 'Gezogene bluten 3 s'], 110, 1.8, 26, 20, 6500),
  meteor: W('meteor', 'Glutkugel', 'grosse Glutkugel rollt durch alles, Brandspur, Explosion am Ende', 'grösser, längere Brandspur', ['Kernschmelze', 'riesige Explosion am Ende'], ['Dreifach', 'drei kleinere Kugeln im Fächer'], 150, 2.8, 40, 12, 9000),
  // Bohrer
  drill: W('drill', 'Bohrkopf', 'Bohrer vorn, Dauerschaden, bremst', 'länger und breiter, bricht Panzer (Getroffene nehmen kurz mehr Schaden)', ['Spiralbohrer', 'jeder 5. Stoss schleudert einen Bohrkopf durch alles'], ['Glutbohrer', 'setzt in Brand'], 28, 0.12, 6, 40, 4000),
  spike: W('spike', 'Erdstachel', 'Reihe aus Felsstacheln bis zum Ziel, wirft hoch und lähmt', 'zwei Reihen im Fächer', ['Stachelkranz', 'Stacheln brechen in zwei Ringen um dich aus'], ['Felsgrab', 'am Ende ein grosser Felsen, der 3 s festhält'], 110, 1.1, 22, 30, 6500),
  tmine: W('tmine', 'Tunnelmine', 'gräbt sich zum nächsten Gegner und bricht unter ihm aus', 'zwei Minen, grössere Explosion', ['Minenkette', 'bricht dreimal hintereinander aus'], ['Erdsog', 'zieht Gegner zusammen, bevor sie bricht'], 140, 1.6, 34, 20, 9000),
  // Bastion
  turret: W('turret', 'Wachturm', 'stellt einen Turm auf, der 12 s lang auf Gegner feuert (2 gleichzeitig)', '3 Türme, feuern schneller', ['Flakturm', 'Türme feuern Sprenggeschosse'], ['Lenkturm', 'Türme feuern zielsuchende Raketen'], 110, 2, 9, 30, 4000),
  mortar: W('mortar', 'Mörser', 'schwere Granate im hohen Bogen, grosse Explosion', '3 Granaten verteilt', ['Brandmörser', 'Einschläge hinterlassen Feuer'], ['Sperrfeuer', '8 kleine Granaten über die Fläche'], 170, 1.8, 36, 20, 6500),
  wall: W('wall', 'Schutzwall', 'Energiewand vor dir hält 6 s lang Gegner und ihre Schüsse auf', 'breiter, hält 9 s', ['Stachelwall', 'Gegner an der Wand nehmen Schaden'], ['Spiegelwall', 'Schüsse prallen zu den Gegnern zurück'], 40, 3.2, 10, 12, 9000),
  // Kryo
  frost: W('frost', 'Frostlanze', 'Eisspeer durchschlägt 2 Gegner und kühlt stark', 'durchschlägt alle, fliegt schneller', ['Eisdorn', 'Gefrorene nehmen dreifachen Schaden'], ['Gletscherspalte', 'Speer hinterlässt eine Eisspur'], 150, 0.9, 20, 40, 4000),
  shard: W('shard', 'Eissplitter', 'Fächer aus 7 Eissplittern, kurz, jeder kühlt', '11 Splitter, prallen einmal ab', ['Hagelsturm', 'zwei Fächer kurz nacheinander'], ['Frostbiss', 'Splitter kühlen doppelt'], 70, 0.8, 7, 30, 6500),
  cold: W('cold', 'Kältefeld', 'Feld am Ziel kühlt und bremst alles darin 4 s lang', 'grösser, hält 6 s', ['Schneesturm', 'das Feld wandert mit dir'], ['Dauerfrost', 'am Ende friert alles im Feld ein'], 130, 2.6, 8, 16, 9000),
  // Prisma
  beam: W('beam', 'Lichtstrahl', 'gerader Lichtstrahl bis zum ersten Gegner, Spiegel lenken ihn auf weitere um', 'durchschlägt alle, Spiegel lenken stärker um', ['Doppelstrahl', 'zwei parallele Strahlen'], ['Blendstrahl', 'Getroffene sind 1 s geblendet'], 160, 0.55, 15, 40, 4000),
  mirror: W('mirror', 'Spiegelscheibe', 'Spiegeldrohne kreist 10 s um dich und lenkt deine Strahlen um (2 gleichzeitig)', '3 Drohnen, sie schneiden Gegner beim Kreisen', ['Prismenfächer', 'jede Drohne lenkt auf 2 Gegner um'], ['Spiegelbruch', 'Drohne zerspringt am Ende in Lichtsplitter'], 60, 2.2, 14, 20, 6500),
  lens: W('lens', 'Brennglas', 'gebündelter Strahl, wird auf demselben Ziel immer heisser (bis dreifach)', 'heizt schneller auf, setzt in Brand', ['Sonnenfleck', 'am Ziel brennt der Boden'], ['Linsenkette', 'Strahl springt auf einen zweiten Gegner'], 120, 0.1, 4, 30, 9000),
};

/** Bohrer: unter der Erde beim Ausweichen, Beben beim Auftauchen (Radius, Grundschaden, Lähmung) */
export const BURROW = { r: 40, dmg: 18, stun: 0.6 };
/** Bastion: nach t Sekunden Stillstand verankert, dann mehr Schaden und weniger Schaden genommen. Türme: Lebenszeit, Anzahl, Feuerpause, Reichweite. */
export const BRACE = { t: 0.6, dmg: 1.3, taken: 0.7 };
export const TURRET = { life: 12, max: 2, maxExt: 3, cd: 0.6, cdExt: 0.45, range: 110 };
/**
 * Kryo: Kälte baut sich je Treffer auf, bei 1 friert der Gegner ein (Bosse nur kurz und langsamer).
 * Gefrorene nehmen mehr Schaden und zerspringen beim Zerstören in Eissplitter, die weiter kühlen.
 */
export const FROST = { freeze: 1.6, brittle: 1.25, boss: 0.35, bossFreeze: 0.8, shards: 6, shardDmg: 14, shardChill: 0.4 };
/** Prisma: Weite des Lichtsprungs, Spiegel: Abstand, Drehtempo, Lebenszeit, Anteil des umgelenkten Schadens */
export const PRISM = { blink: 64, orbit: 22, spin: 2.2, life: 10, max: 2, maxExt: 3, redirect: 0.55, redirectExt: 0.75, heat: 0.15, heatExt: 0.25, heatMax: 3 };

/**
 * Lauf-Sterne: Waffen werden im Lauf stärker, je mehr Gegner du mit ihnen zerstörst (gezählt wird die gewählte Waffe).
 * kills = nötige Zerstörungen bis Stern 1 bis 5, je Stern +dmg Schaden und +rate Feuertempo. need = Sterne der Zutat für eine Verschmelzung.
 */
export const STAR = { max: 5, kills: [6, 14, 26, 42, 62], dmg: 0.08, rate: 0.04, need: 2 };

/**
 * Verschmelzungen: Hat Waffe a 5 Sterne und die Zutat b mindestens STAR.need Sterne, verschmilzt a beim Räumen des Raums zu einer neuen Waffe.
 * Sie gilt nur in diesem Lauf, braucht keine Munition und wächst mit der Stufe von a. Zutaten sind immer Klassen-Basiswaffen: so bleiben alte Waffen wichtig.
 */
export type EvoId = 'hail' | 'thunder' | 'storm' | 'eagle' | 'lance' | 'shredder' | 'dragon' | 'sun' | 'inferno' | 'hive' | 'rift' | 'front' | 'cluster' | 'minefield' | 'tempest' | 'snare' | 'quake' | 'mercury' | 'mill' | 'battery' | 'glacier' | 'spectrum';
export interface EvoDef {
  id: EvoId;
  name: string;
  info: string;
  a: WeaponId;
  b: WeaponId;
  range: number;
  cd: number;
  dmg: number;
}
const E = (id: EvoId, name: string, info: string, a: BaseWeaponId, b: BaseWeaponId, range: number, cd: number, dmg: number): EvoDef => ({ id, name, info, a, b, range, cd, dmg });
export const EVOS: EvoDef[] = [
  // Klassen: für alle Mechs
  E('hail', 'Kugelhagel', '4 Kugeln in schneller Folge, suchen ihr Ziel und durchschlagen 1 Gegner', 'pistol', 'rifle', 130, 0.42, 12),
  E('thunder', 'Donnerbüchse', 'schweres Geschoss, explodiert am Ziel und streut Splitter, wirft weit zurück', 'slug', 'lmg', 90, 0.75, 48),
  E('storm', 'Sturmkanone', 'Dauerfeuer ohne Streuung, durchschlägt 2 Gegner, jeder 8. Schuss ist eine Rakete', 'lmg', 'pistol', 125, 0.11, 9),
  E('eagle', 'Adlerauge', 'schnelle Schüsse durchschlagen 3 Gegner, jeder 5. trifft dreifach', 'rifle', 'sniper', 175, 0.25, 17),
  E('lance', 'Sternenlanze', 'Strahl durch den ganzen Raum, durchschlägt alles, hinterlässt eine Brandspur', 'sniper', 'slug', 240, 1.3, 120),
  E('shredder', 'Reisswolf', 'breite Doppelsäge, dazu kreisen 2 Sägeblätter um dich', 'saw', 'rifle', 30, 0.1, 8),
  E('dragon', 'Drachenatem', 'Fächer aus 10 Brandkugeln, lässt Feuer am Boden', 'shotgun', 'pistol', 70, 0.6, 8),
  E('sun', 'Plasmasonne', 'langsame Plasmakugel blitzt laufend auf 2 Gegner und explodiert am Ende', 'plasma', 'sniper', 130, 1.1, 28),
  E('inferno', 'Glutwalze', 'Doppellauf ohne Überhitzen, Strahlen durchschlagen 2 und setzen in Brand', 'gatling', 'lmg', 130, 0.07, 7),
  E('hive', 'Schwarmwerfer', 'Salve aus 6 Raketen, die ihr Ziel suchen', 'rocket', 'slug', 170, 1, 16),
  E('rift', 'Spaltstrahl', 'Schienenstrahl fächert in 3 Strahlen auf, alle durchschlagen alles', 'rail', 'lmg', 210, 1.1, 70),
  // Mechs: die erste eigene Waffe mit einer Klassen-Basiswaffe
  E('front', 'Sturmfront', 'Blitz springt auf 8 Gegner und lässt an den ersten 3 ein Tesla-Feld', 'tesla', 'lmg', 100, 0.5, 15),
  E('cluster', 'Splitterhagel', 'Granate mit Brandfläche, zerplatzt in 6 Nachexplosionen', 'grenade', 'slug', 125, 0.75, 34),
  E('minefield', 'Minenteppich', 'wirft 5 Minen im Ring um das Ziel, sie ziehen Gegner an', 'mines', 'pistol', 90, 1.1, 34),
  E('tempest', 'Nadelorkan', '12 Nadeln rundum, stecken fest und zünden', 'needle', 'rifle', 110, 0.75, 10),
  E('snare', 'Todesnetz', 'grosses Stromnetz fesselt 2,5 s, Gefesselte nehmen doppelten Schaden', 'net', 'sniper', 130, 1, 16),
  E('quake', 'Erdbrecher', 'Schlag reisst eine Erdspalte weit nach vorn auf, alles darin wird betäubt', 'hammer', 'slug', 34, 0.85, 40),
  E('mercury', 'Silbersturm', 'Hieb rundum, dazu 6 Silberbolzen in alle Richtungen', 'staff', 'rifle', 40, 0.6, 28),
  E('mill', 'Gesteinsfräse', 'breiter Doppelbohrer, schleudert laufend Gesteinsbrocken nach vorn', 'drill', 'lmg', 34, 0.1, 9),
  E('battery', 'Geschützstellung', 'schwerer Doppelturm feuert 16 s lang durchschlagende Salven', 'turret', 'rifle', 140, 2.2, 14),
  E('glacier', 'Eiskern', 'Eisstrahl durch den ganzen Raum, friert alles sofort ein', 'frost', 'sniper', 220, 1.2, 60),
  E('spectrum', 'Spektralstrahl', 'Strahl fächert am ersten Ziel in 3 Strahlen auf, Spiegel lenken alle um', 'beam', 'pistol', 170, 0.45, 18),
];
export const EVO = Object.fromEntries(EVOS.map((e) => [e.id, e])) as Record<EvoId, EvoDef>;
export const isEvo = (id: WeaponId): id is EvoId => id in EVO;
const evoW = (e: EvoDef): WeaponDef => ({ id: e.id, name: e.name, info: e.info, ext: '', aug: [{ name: '', info: '' }, { name: '', info: '' }], range: e.range, cd: e.cd, dmg: e.dmg, pack: 0, price: 0, evo: { a: e.a, b: e.b } });
export const WEAPONS: Record<WeaponId, WeaponDef> = { ...BASE_W, ...(Object.fromEntries(EVOS.map((e) => [e.id, evoW(e)])) as Record<EvoId, WeaponDef>) };
/** Waffen ohne Verschmelzungen (Hangar, Sammlung, Wiki) */
export const BASE_IDS = Object.keys(BASE_W) as BaseWeaponId[];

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
  /** Preis in Bauplänen (der erste Mech ist frei) */
  bp: number;
  /** eigene Waffen auf Slot 7, 8, 9 */
  uniq: [WeaponId, WeaponId, WeaponId];
  /** Spezialfähigkeit statt Schild */
  special?: 'pool';
  /** nur mit Admin-Freischaltung */
  admin?: boolean;
  /** erlittener Schaden mal diesen Faktor */
  armor?: number;
  /** Säure und Brand am Boden schaden nicht */
  acidProof?: boolean;
  /** Verwandlung */
  ult: UltDef;
}

/** Verwandlung: Kampfform auf Zeit. Schneller feuern, mehr Schaden, weniger einstecken, dazu eine Dauerattacke. */
export interface UltDef {
  name: string;
  info: string;
  /** Dauer in Sekunden */
  dur: number;
  /** Abklingzeit danach */
  cd: number;
  /** Sekunden zwischen den Schlägen der Dauerattacke */
  tick: number;
}
/** Verwandlung ist eine kurze Überladung: Feuertempo, Schaden, erlittener Schaden, Tempo */
export const ULT = { rate: 2, dmg: 1.5, taken: 0.6, speed: 1.2 };
/** Overdrive-Pickup: kurz und heftig. Dauer, Schaden, Feuertempo */
export const OVER = { t: 6, dmg: 2, rate: 1.4 };
/** Schild: Abklingzeit nach dem Schild (Sekunden), je Skillpunkt kürzer, nie unter min */
export const SHIELD = { cd: 12, skill: 0.6, min: 4 };
/** Parade: Schild höchstens win Sekunden vor dem Treffer einschalten. Geschosse fliegen verstärkt zurück (dmg-fach, mindestens minDmg mal Kraft),
 *  Nahkämpfer nehmen melee-fach Schaden und taumeln. Die erste Parade je Schild: kurze Zeitlupe (slow s mit Tempo slowK) und refund der Ladezeit zurück. */
export const PARRY = { win: 0.3, dmg: 2.5, minDmg: 8, spd: 1.5, slow: 0.4, slowK: 0.3, refund: 0.5, melee: 3, stun: 0.8 };
/** Rammstoss: Ausweichen in einen Gegner (kein Boss) stösst ihn weg und lässt ihn taumeln. Fällt er in einen Schacht, gibt es Bonus-Credits (Anteil seiner Credits). */
export const SHOVE = { r: 12, v: 340, t: 0.6, heavy: 0.55, fallCr: 0.6 };
/** Grund-Feuertempo aller Waffen */
export const FIRE_PACE = 0.88;

export const MECHS: Record<MechId, MechDef> = {
  android: {
    id: 'android', name: 'Android', info: 'läuft, wendig, schnelle Ausweichschritte', move: 'läuft', hp: 100, speed: 58, turn: Infinity, grip: 1, dashCD: 0.5, dash: 0.22, shield: 3, hover: false, bp: 3, uniq: ['tesla', 'blades', 'orbital'],
    ult: { name: 'Klingenform', info: 'Lichtklingen am Rücken, Blitze springen von selbst auf Gegner', dur: 5, cd: 34, tick: 0.45 },
  },
  rover: {
    id: 'rover', name: 'Radpanzer', info: 'rollt, viel Panzerung, rammt beim Ausweichen', move: 'rollt', hp: 160, speed: 66, turn: 4.5, grip: 1, dashCD: 1.1, dash: 0.4, shield: 3, hover: false, bp: 3, uniq: ['grenade', 'shock', 'acid'],
    ult: { name: 'Belagerung', info: 'fährt Werfer aus, Granaten hageln auf alles in Reichweite', dur: 5, cd: 36, tick: 0.5 },
  },
  hover: {
    id: 'hover', name: 'Schwebe-Mech', info: 'gleitet, schwebt über Abgründe', move: 'schwebt', hp: 120, speed: 60, turn: 9, grip: 0.22, dashCD: 0.75, dash: 0.26, shield: 2.4, hover: true, bp: 4, uniq: ['mines', 'emp', 'swarm'],
    ult: { name: 'Schwarmträger', info: 'Ring aus Drohnenbuchten, laufend neue Jagddrohnen', dur: 5, cd: 35, tick: 0.55 },
  },
  falcon: {
    id: 'falcon', name: 'Falke', info: 'fliegt, sehr schnell, wenig Panzerung, Düsenstoss als Ausweichen', move: 'fliegt', hp: 92, speed: 68, turn: 11, grip: 0.45, dashCD: 0.6, dash: 0.24, shield: 2.6, hover: true, bp: 4, uniq: ['needle', 'gust', 'carpet'],
    ult: { name: 'Überschall', info: 'Schwingen klappen aus, Nadelsalven auf alles in der Nähe', dur: 5, cd: 34, tick: 0.4 },
  },
  weaver: {
    id: 'weaver', name: 'Weber', info: 'krabbelt, säurefest, springt beim Ausweichen über Abgründe', move: 'krabbelt', hp: 135, speed: 60, turn: Infinity, grip: 1, dashCD: 0.7, dash: 0.3, shield: 3, hover: false, bp: 4, uniq: ['net', 'brood', 'venom'], acidProof: true,
    ult: { name: 'Brutmutter', info: 'Brutsack auf dem Rücken, laufend neue Spinnlinge', dur: 5, cd: 36, tick: 0.5 },
  },
  breaker: {
    id: 'breaker', name: 'Brecher', info: 'stampft, sehr schwer, nimmt 15 % weniger Schaden, Ausweichen ist ein Stampfer', move: 'stampft', hp: 210, speed: 50, turn: 6, grip: 1, dashCD: 1, dash: 0.3, shield: 3.4, hover: false, bp: 5, uniq: ['hammer', 'anchor', 'meteor'], armor: 0.85,
    ult: { name: 'Bollwerk', info: 'Panzerplatten und Glutofen, jeder Schritt bebt', dur: 5.5, cd: 37, tick: 0.7 },
  },
  driller: {
    id: 'driller', name: 'Bohrer', info: 'gräbt sich beim Ausweichen ein, unverwundbar unter der Erde, bricht mit einem Beben wieder aus', move: 'gräbt', hp: 150, speed: 56, turn: Infinity, grip: 1, dashCD: 1.3, dash: 0.5, shield: 3, hover: false, bp: 5, uniq: ['drill', 'spike', 'tmine'],
    ult: { name: 'Beben', info: 'Felsstacheln brechen laufend unter Gegnern in der Nähe aus', dur: 5, cd: 35, tick: 0.5 },
  },
  bastion: {
    id: 'bastion', name: 'Bastion', info: 'langsam und schwer, stellt Türme auf. Steht er kurz still, verankert er sich: +30 % Schaden, 30 % weniger Schaden genommen', move: 'stapft', hp: 190, speed: 48, turn: Infinity, grip: 1, dashCD: 1.2, dash: 0.25, shield: 3.6, hover: false, bp: 5, uniq: ['turret', 'mortar', 'wall'],
    ult: { name: 'Festung', info: 'Mörser feuern von selbst auf die nächsten Gegner, Türme schiessen doppelt so schnell', dur: 5.5, cd: 37, tick: 0.6 },
  },
  cryo: {
    id: 'cryo', name: 'Kryo', info: 'schlittert, kühlt mit jedem Treffer. Gefrorene nehmen mehr Schaden und zerspringen. Ausweichen hinterlässt eine Eisspur', move: 'schlittert', hp: 115, speed: 60, turn: Infinity, grip: 0.5, dashCD: 0.7, dash: 0.3, shield: 3, hover: false, bp: 5, uniq: ['frost', 'shard', 'cold'],
    ult: { name: 'Eiszeit', info: 'Kältewellen kühlen alles in der Nähe, Eissplitter fliegen rundum', dur: 5, cd: 35, tick: 0.5 },
  },
  prism: {
    id: 'prism', name: 'Prisma', info: 'schwebt knapp über dem Boden, Lichtsprung statt Ausweichen, Spiegeldrohnen lenken Strahlen um', move: 'gleitet', hp: 105, speed: 62, turn: Infinity, grip: 0.6, dashCD: 0.9, dash: 0.12, shield: 2.6, hover: false, bp: 5, uniq: ['beam', 'mirror', 'lens'],
    ult: { name: 'Lichtkrone', info: 'Strahlen schiessen von selbst auf die nächsten 3 Gegner, Spiegel lenken mit', dur: 5, cd: 35, tick: 0.35 },
  },
  liquid: {
    id: 'liquid', name: 'Silver', info: 'Flüssigmetall mit acht Zauberkugeln: Mana statt Munition, Ringmenü statt Waffenleiste. Silberstab, Silberbolzen, Zugkette. Wird zur Pfütze, dann Eisendornen.', move: 'fliesst', hp: 130, speed: 62, turn: Infinity, grip: 1, dashCD: 0.55, dash: 0.2, shield: 0, hover: false, bp: 0, uniq: ['staff', 'sbolt', 'chain'], special: 'pool', admin: true,
    ult: { name: 'Dornenflut', info: 'Dornen brechen unter Gegnern in der Nähe aus', dur: 5, cd: 34, tick: 0.5 },
  },
};

/**
 * Baupläne: eigene Währung für Mechs und Kerne. Es gibt sie nur aus Siegen, nicht für Credits, damit volle Konten
 * nicht alles freikaufen. Duell: 1, beim ersten Sieg je Raum-Nummer 1 mehr. Boss beim ersten Sieg je Raum-Nummer 1, Leitkern 3.
 */
export const BP = { duel: 1, first: 1, boss: 1, core: 3 };

/** Dein Mech: Faktor auf allen Schaden und auf Leben (klein anfangen, langsam stärker werden) */
export const PLAYER = { dmg: 0.5, hp: 0.5 };
/** Zweitarm (Werkstatt, spät): die zuletzt gewählte Waffe feuert mit, beide langsamer */
export const TWIN = { slow: 0.3 };
/** Reichweite wächst mit der Waffenstufe: Stufe 1 75 %, Stufe 10 100 % */
export const rangeK = (L: number): number => 0.75 + (0.25 * (Math.max(1, L) - 1)) / 9;
/** Kill-Kombo: Zeitfenster zwischen zwei Abschüssen, Bonus je 10er-Stufe */
export const KILL_WINDOW = 2.5;
export const KILL_STEP = 10;
export const KILL_DMG = 0.03;
export const KILL_MAX = 5;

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

/** Waffenklassen auf Slot 1-6: Basiswaffe zuerst, dann die späten Varianten */
export type ClassId = 'pistol' | 'shotgun' | 'mg' | 'rifle' | 'sniper' | 'heavy';
export const CLASSES: { id: ClassId; name: string; list: WeaponId[] }[] = [
  { id: 'pistol', name: 'Pistole', list: ['pistol', 'plasma'] },
  { id: 'shotgun', name: 'Flinte', list: ['slug', 'saw', 'shotgun'] },
  { id: 'mg', name: 'Maschinengewehr', list: ['lmg'] },
  { id: 'rifle', name: 'Gewehr', list: ['rifle'] },
  { id: 'sniper', name: 'Scharfschütze', list: ['sniper', 'rail'] },
  { id: 'heavy', name: 'Schwere Waffe', list: ['gatling', 'rocket'] },
];
export const classOf = (id: WeaponId): ClassId | null => CLASSES.find((c) => c.list.includes(id))?.id ?? null;

/**
 * Seltenheit: Standard bis Mythisch, mit fester Farbe (Standard, Selten, Episch wie bei den Modulen).
 * Jede Waffe hat eine Grundseltenheit nach ihrer Freischalt-Stufe; die erweiterte Form hebt sie um 1, ein Augment um 2.
 */
export const RARE = [
  { name: 'Standard', c: '#c8d6e6' },
  { name: 'Verbessert', c: '#5fe07a' },
  { name: 'Selten', c: '#6ebeff' },
  { name: 'Episch', c: '#c88cff' },
  { name: 'Legendär', c: '#ff9a3a' },
  { name: 'Mythisch', c: '#ff5fb4' },
] as const;
/** Grundseltenheit der Klassenwaffen (Index in RARE) */
export const W_RARE: Partial<Record<WeaponId, number>> = { pistol: 0, slug: 0, lmg: 1, rifle: 1, sniper: 2, gatling: 2, saw: 2, shotgun: 3, plasma: 3, rocket: 3, rail: 3 };
/** Grundseltenheit der eigenen Mech-Waffen nach Slot 7, 8, 9 */
export const UNIQ_RARE = [1, 2, 3];
/** Grundseltenheit einer Waffe */
export function rareOf(id: WeaponId): number {
  if (isEvo(id)) return RARE.length - 1;
  const k = W_RARE[id];
  if (k !== undefined) return k;
  const m = Object.values(MECHS).find((d) => d.uniq.includes(id));
  return m ? UNIQ_RARE[m.uniq.indexOf(id)]! : 0;
}
/** Seltenheit einer Form (0 Basis, 1 Erweitert, 2 Augmentiert) */
export const formRare = (id: WeaponId, form: number): number => Math.min(RARE.length - 1, rareOf(id) + form);

/**
 * Freischalt-Kette: Vorgänger auf Mindeststufe, Pilotstufe, besiegte Bosse. Preis steht an der Waffe.
 * Ein Verweis ist eine feste Waffe oder die eigene Waffe des Mechs (0, 1, 2 = Slot 7, 8, 9).
 */
export type Ref = WeaponId | 0 | 1 | 2;
export interface Unlock {
  need: [Ref, number][];
  pilot: number;
  bosses: number;
}
export const UNLOCK: Partial<Record<WeaponId, Unlock>> = {
  slug: { need: [], pilot: 1, bosses: 0 },
  lmg: { need: [['pistol', 3]], pilot: 2, bosses: 0 },
  rifle: { need: [['pistol', 4]], pilot: 3, bosses: 0 },
  sniper: { need: [['rifle', 4]], pilot: 6, bosses: 1 },
  gatling: { need: [['lmg', 5]], pilot: 8, bosses: 1 },
  // Varianten: spät und teuer
  saw: { need: [['slug', 5]], pilot: 7, bosses: 1 },
  shotgun: { need: [['slug', 7]], pilot: 11, bosses: 2 },
  plasma: { need: [['pistol', 7]], pilot: 12, bosses: 2 },
  rocket: { need: [['gatling', 5]], pilot: 16, bosses: 3 },
  rail: { need: [['sniper', 7]], pilot: 20, bosses: 4 },
};
/** eigene Waffen je Position (Slot 7, 8, 9) */
export const UNIQ_UNLOCK: Unlock[] = [
  { need: [['slug', 3], ['lmg', 3]], pilot: 5, bosses: 0 },
  { need: [[0, 4]], pilot: 10, bosses: 2 },
  { need: [[1, 4], ['sniper', 4]], pilot: 14, bosses: 3 },
];

/** Mech-Stufen: Leben und Tempo, Panzerteile sichtbar ab Stufe 4 und 8 */
export const MECH_LVL = {
  max: 10,
  hp: 0.08,
  speed: 0.015,
  price: (l: number): number => Math.round(400 * Math.pow(1.6, l - 1)),
};
/** Ausbaustufe des Modells: 0 schlank, 1 erste Panzerteile, 2 volle Panzerung */
export const tierOf = (lvl: number): 0 | 1 | 2 => (lvl >= 8 ? 2 : lvl >= 4 ? 1 : 0);

/** Höchste Waffenstufe: ohne Boss-Sieg 4, jeder besiegte Boss +2 (Stufe 5 = erweiterte Form nach dem ersten Boss) */
export const lvlCap = (bosses: number): number => Math.min(MAX_LVL, 4 + 2 * bosses);
/** Preis der nächsten Stufe: die ersten Stufen billig, dann jede 60 % teurer; teure Waffen kosten mehr */
export const upgradePrice = (w: WeaponDef, l: number): number => Math.round((40 + w.price * 0.03) * Math.pow(1.6, l - 1));
export const ammoPrice = (w: WeaponDef): number => Math.round(15 + w.price * 0.008);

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

/** Pilot-Stufen: EXP für die erste Stufe, jede weitere braucht so viel mal mehr. Jede Stufe gibt 1 Skillpunkt. */
export const PILOT = { first: 100, mul: 1.18 };

export type SkillId = 'armor' | 'speed' | 'shield' | 'power';
export const SKILLS: Record<SkillId, { name: string; info: string; max: number }> = {
  armor: { name: 'Panzerung', info: '+10 % Leben je Punkt', max: 10 },
  speed: { name: 'Antrieb', info: '+4 % Tempo je Punkt', max: 10 },
  shield: { name: 'Schild', info: '+0,3 s Dauer, −0,6 s Abklingzeit', max: 10 },
  power: { name: 'Waffenkern', info: '+5 % Schaden aller Waffen', max: 20 },
};

/** Kalibrierung: Skillpunkte ohne Ende, sobald alle Pilot-Skills voll sind.
 *  Wert nach n Punkten: cap · (1 − (1 − k)^n). Der erste Punkt bringt cap · k, jeder weitere etwas weniger, die Grenze cap wird nie erreicht. */
export type CalId = 'dmg' | 'hp' | 'cr' | 'cd';
export const CAL: Record<CalId, { name: string; what: string; cap: number; k: number }> = {
  dmg: { name: 'Feinzielung', what: 'Schaden', cap: 0.4, k: 0.025 },
  hp: { name: 'Panzerguss', what: 'Leben', cap: 0.4, k: 0.025 },
  cr: { name: 'Beutescanner', what: 'Credits', cap: 1, k: 0.02 },
  cd: { name: 'Kühlzyklus', what: 'Abklingzeit von Verwandlung, Schild und Pfütze', cap: 0.2, k: 0.025 },
};
export const calVal = (id: CalId, n: number): number => CAL[id].cap * (1 - Math.pow(1 - CAL[id].k, n));
