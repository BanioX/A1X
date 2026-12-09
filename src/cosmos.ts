// Sternenkatalog: die Ziele der Entdeckungsreise, alle echt, mit echten Daten.
// Jedes Ziel ist eine Etappe (4 Räume und ein Wächter am Ende). Die Stufe bestimmt die Räume und damit die Härte.
// Die Hauptroute führt von der Erde bis zur Heliopause (Stufe 0 bis 9), danach zu den Sternen. Abstecher liegen auf der Stufe ihres Ausgangsorts.
// Quellen der Zahlen: NASA Planetary Fact Sheets, NASA Science (Solar System Exploration), JPL Small-Body Database, ESA,
// NASA Exoplanet Archive, SIMBAD (Koordinaten, Epoche J2000), IAU. Stand der Mond-Zahlen und Missionen: 2025.

export type BodyKind = 'planet' | 'mond' | 'zwerg' | 'asteroid' | 'sonde' | 'region' | 'stern' | 'exo' | 'haufen' | 'nebel' | 'loch';
export const KIND_NAME: Record<BodyKind, string> = {
  planet: 'Planet',
  mond: 'Mond',
  zwerg: 'Zwergplanet',
  asteroid: 'Kleinkörper',
  sonde: 'Raumsonde',
  region: 'Region',
  stern: 'Stern',
  exo: 'Planetensystem',
  haufen: 'Sternhaufen',
  nebel: 'Nebel',
  loch: 'Schwarzes Loch',
};

export interface Body {
  id: string;
  name: string;
  kind: BodyKind;
  /** Stufe der Reise ab 0: Räume 5·Stufe+1 bis 5·Stufe+5 */
  tier: number;
  /** liegt auf der Hauptroute (sonst Abstecher) */
  main: boolean;
  /** von diesem entdeckten Ort aus erreichbar */
  from: string;
  /** Farbwelt der Räume (src/themes.ts) */
  theme: string;
  /** Farbe auf der Karte */
  c: string;
  /** Entfernung, eine Zeile */
  dist: string;
  /** Datenblatt: Bezeichnung und Wert */
  data: [string, string][];
  /** entdeckt oder gebaut von */
  found: string;
  /** Besuche durch Sonden und Menschen */
  visit?: string;
  facts: string[];
  /** Grundsatz aus Physik oder Mathematik, der hier sichtbar wird: Name und Erklärung */
  law?: [string, string];
  /** nachgewiesene Elemente (Symbole des Periodensystems) */
  elems?: string[];
  /** echte Orte dort, als Namen der Räume */
  sites?: string[];
}

interface Opt {
  found: string;
  visit?: string;
  law?: [string, string];
  elems?: string[];
  sites?: string[];
}
const B = (id: string, name: string, kind: BodyKind, tier: number, from: string, theme: string, c: string, dist: string, data: [string, string][], facts: string[], o: Opt, main = false): Body => ({
  id,
  name,
  kind,
  tier,
  main,
  from,
  theme,
  c,
  dist,
  data,
  facts,
  ...o,
});
const M = (...a: Parameters<typeof B> extends [...infer R, boolean?] ? R : never): Body => B(...a, true);

/** Start und Heimat: kein Ziel, aber der erste Eintrag im Logbuch */
export const HOME: Body = B(
  'erde',
  'Erde',
  'planet',
  -1,
  '',
  'orbit',
  '#4f9bff',
  '1 AE von der Sonne, Licht braucht 8 min 20 s',
  [
    ['Durchmesser', '12 742 km'],
    ['Schwerkraft', '9,81 m/s²'],
    ['Tag', '24 h'],
    ['Jahr', '365,25 Tage'],
    ['Monde', '1'],
  ],
  ['Der einzige bekannte Ort mit Leben.', 'Alles, was Menschen je gebaut, gesagt und gedacht haben, geschah hier.'],
  { found: 'Heimat', law: ['Astronomische Einheit', 'Der mittlere Abstand zwischen Erde und Sonne: 149 597 870,7 km. Seit 2012 ist die AE auf genau diesen Wert festgelegt.'], elems: ['O', 'Si', 'Fe', 'Mg', 'N', 'C', 'H'] },
);

export const BODIES: Body[] = [
  // ---------- Stufe 0 ----------
  M(
    'mond',
    'Mond',
    'mond',
    0,
    'erde',
    'regolith',
    '#c9ccd4',
    '384 400 km von der Erde, Licht braucht 1,3 s',
    [
      ['Durchmesser', '3 475 km'],
      ['Schwerkraft', '1,62 m/s² (ein Sechstel der Erde)'],
      ['Umlauf', '27,3 Tage'],
      ['Temperatur', '−173 bis 127 °C'],
    ],
    [
      'Der Mond entfernt sich jedes Jahr um 3,8 cm von der Erde.',
      'Er zeigt der Erde immer dieselbe Seite: Eine Drehung dauert genau so lang wie ein Umlauf.',
      'Die Fussabdrücke der Apollo-Astronauten bleiben Millionen Jahre erhalten, weil es weder Wind noch Regen gibt.',
    ],
    {
      found: 'seit jeher bekannt',
      visit: 'Luna 2 (1959, erster Einschlag), Apollo 11 (20. Juli 1969, erste Menschen). Bis 1972 betraten ihn 12 Menschen.',
      law: ['Gezeitenkraft', 'Die Schwerkraft des Mondes zieht an der nahen Seite der Erde stärker als an der fernen. Daraus entstehen Ebbe und Flut.'],
      elems: ['O', 'Si', 'Fe', 'Ca', 'Al', 'Mg', 'Ti'],
      sites: ['Mare Tranquillitatis', 'Krater Tycho', 'Krater Kopernikus', 'Oceanus Procellarum', 'Shackleton-Krater'],
    },
  ),
  // ---------- Stufe 1 ----------
  M(
    'mars',
    'Mars',
    'planet',
    1,
    'mond',
    'rost',
    '#d2603a',
    '1,52 AE von der Sonne (228 Mio. km)',
    [
      ['Durchmesser', '6 779 km'],
      ['Schwerkraft', '3,72 m/s²'],
      ['Tag', '24 h 39 min 35 s'],
      ['Jahr', '687 Erdtage'],
      ['Temperatur', 'im Mittel −63 °C'],
      ['Monde', '2'],
    ],
    [
      'Olympus Mons ist mit rund 22 km Höhe der höchste bekannte Vulkan im Sonnensystem, fast dreimal so hoch wie der Mount Everest.',
      'Valles Marineris ist ein Grabenbruch von 4 000 km Länge.',
      'Die rote Farbe ist Rost: Eisenoxid im Staub.',
      'Der Helikopter Ingenuity flog 2021 als erstes Fluggerät mit eigenem Antrieb auf einem anderen Planeten.',
    ],
    {
      found: 'seit dem Altertum bekannt',
      visit: 'Mariner 4 (1965, erste Nahaufnahmen), Viking 1 (1976, erste erfolgreiche Landung), Curiosity (seit 2012), Perseverance (seit 2021).',
      law: ['Keplers erstes Gesetz', 'Aus Tycho Brahes Messungen der Marsbahn fand Johannes Kepler 1609: Planeten laufen auf Ellipsen, die Sonne steht in einem Brennpunkt.'],
      elems: ['Fe', 'O', 'Si', 'C', 'Mg', 'S'],
      sites: ['Jezero-Krater', 'Gale-Krater', 'Valles Marineris', 'Olympus Mons', 'Utopia Planitia'],
    },
  ),
  B(
    'venus',
    'Venus',
    'planet',
    1,
    'mond',
    'venus',
    '#e8c27a',
    '0,72 AE von der Sonne (108 Mio. km)',
    [
      ['Durchmesser', '12 104 km'],
      ['Schwerkraft', '8,87 m/s²'],
      ['Drehung', '243 Erdtage, rückwärts'],
      ['Jahr', '225 Erdtage'],
      ['Temperatur', '464 °C'],
      ['Luftdruck', '92 bar'],
      ['Monde', '0'],
    ],
    ['Eine Drehung der Venus dauert länger als ihr Jahr.', 'Sie ist der heisseste Planet, heisser als Merkur, obwohl sie weiter von der Sonne entfernt ist.', 'Die Sonne geht dort im Westen auf, weil sich die Venus rückwärts dreht.'],
    {
      found: 'seit dem Altertum bekannt',
      visit: 'Mariner 2 (1962, erster Vorbeiflug an einem Planeten), Venera 7 (1970, erste Landung auf einem anderen Planeten), Magellan (1990 bis 1994, Radarkarte).',
      law: ['Treibhauseffekt', 'Die Atmosphäre aus 96 % Kohlendioxid lässt Sonnenlicht hinein und hält die Wärme fest.'],
      elems: ['C', 'O', 'S', 'N'],
      sites: ['Maxwell Montes', 'Aphrodite Terra', 'Ishtar Terra', 'Maat Mons'],
    },
  ),
  B(
    'phobos',
    'Phobos',
    'mond',
    1,
    'mars',
    'fels',
    '#8d7f74',
    '6 000 km über dem Mars',
    [
      ['Grösse', '27 × 22 × 18 km'],
      ['Schwerkraft', '0,006 m/s²'],
      ['Umlauf', '7 h 39 min'],
    ],
    [
      'Phobos umrundet den Mars schneller, als der Mars sich dreht. Er geht im Westen auf und zweimal am Tag unter.',
      'Er kommt dem Mars pro Jahrhundert etwa 1,8 m näher und wird in rund 50 Millionen Jahren zerbrechen oder abstürzen.',
      'Der Krater Stickney ist 9 km breit, fast die Hälfte des Mondes.',
    ],
    {
      found: 'Asaph Hall, 18. August 1877',
      visit: 'Mariner 9 (1971), Viking-Orbiter (1977), Mars Express (seit 2004).',
      law: ['Roche-Grenze', 'Kommt ein Mond seinem Planeten zu nah, werden die Gezeitenkräfte stärker als sein eigener Zusammenhalt. Er zerbricht zu einem Ring.'],
      elems: ['C', 'Si', 'O', 'Fe'],
      sites: ['Krater Stickney', 'Kepler Dorsum'],
    },
  ),
  B(
    'deimos',
    'Deimos',
    'mond',
    1,
    'mars',
    'fels',
    '#a39684',
    'Bahnradius 23 460 km um den Mars',
    [
      ['Grösse', '15 × 12 × 11 km'],
      ['Umlauf', '30,3 Stunden'],
      ['Fluchtgeschwindigkeit', '20 km/h'],
    ],
    ['Deimos ist so klein, dass er vom Mars aus wie ein heller Stern aussieht.', 'Die Fluchtgeschwindigkeit liegt bei 20 km/h. Ein Radfahrer wäre schnell genug, um den Mond für immer zu verlassen.', 'Phobos und Deimos bedeuten Furcht und Schrecken, nach den Begleitern des Kriegsgottes Ares.'],
    {
      found: 'Asaph Hall, 12. August 1877',
      visit: 'Viking-Orbiter (1977), Mars Reconnaissance Orbiter.',
      law: ['Fluchtgeschwindigkeit', 'Wer schneller ist als die Wurzel aus 2·G·M/r, kommt nie zurück. Auf der Erde sind das 11,2 km/s.'],
      elems: ['C', 'Si', 'O'],
      sites: ['Krater Swift', 'Krater Voltaire'],
    },
  ),
  // ---------- Stufe 2 ----------
  M(
    'ceres',
    'Ceres',
    'zwerg',
    2,
    'mars',
    'fels',
    '#9a9a96',
    '2,77 AE von der Sonne (414 Mio. km)',
    [
      ['Durchmesser', '940 km'],
      ['Schwerkraft', '0,28 m/s²'],
      ['Tag', '9 h 4 min'],
      ['Jahr', '4,6 Erdjahre'],
    ],
    ['Ceres enthält etwa ein Drittel der gesamten Masse des Asteroidengürtels.', 'Die hellen Flecken im Krater Occator sind Salz: Natriumkarbonat aus Sole, die aus der Tiefe aufstieg.', 'Sie wurde als Planet entdeckt, dann zum Asteroiden erklärt und 2006 zum Zwergplaneten.'],
    {
      found: 'Giuseppe Piazzi, 1. Januar 1801, Palermo',
      visit: 'Dawn (2015 bis 2018 im Orbit, erste Sonde an einem Zwergplaneten).',
      law: ['Methode der kleinsten Quadrate', 'Ceres ging nach wenigen Wochen hinter der Sonne verloren. Der 24-jährige Carl Friedrich Gauss berechnete aus 41 Tagen Beobachtung ihre Bahn, und sie wurde genau dort wiedergefunden.'],
      elems: ['H', 'O', 'C', 'Na', 'N'],
      sites: ['Krater Occator', 'Ahuna Mons', 'Krater Kerwan'],
    },
  ),
  B(
    'vesta',
    'Vesta',
    'asteroid',
    2,
    'ceres',
    'fels',
    '#b5ada0',
    '2,36 AE von der Sonne',
    [
      ['Durchmesser', '525 km im Mittel'],
      ['Schwerkraft', '0,25 m/s²'],
      ['Tag', '5 h 20 min'],
      ['Jahr', '3,6 Erdjahre'],
    ],
    ['Der Zentralberg im Krater Rheasilvia ragt rund 22 km auf und gehört zu den höchsten Bergen im Sonnensystem.', 'Etwa jeder zwanzigste Meteorit, der auf die Erde fällt, stammt von Vesta.', 'Vesta ist der hellste Asteroid und unter dunklem Himmel manchmal mit blossem Auge zu sehen.'],
    {
      found: 'Heinrich Olbers, 29. März 1807, Bremen',
      visit: 'Dawn (2011 bis 2012 im Orbit).',
      law: ['Titius-Bode-Reihe', 'Eine einfache Zahlenreihe sagte zwischen Mars und Jupiter einen Planeten voraus. Gefunden wurde dort der Asteroidengürtel. Heute gilt die Reihe als Zufall.'],
      elems: ['Fe', 'Mg', 'Si', 'O', 'Ca'],
      sites: ['Rheasilvia', 'Veneneia', 'Krater Marcia'],
    },
  ),
  B(
    'merkur',
    'Merkur',
    'planet',
    2,
    'venus',
    'regolith',
    '#a89f94',
    '0,39 AE von der Sonne (58 Mio. km)',
    [
      ['Durchmesser', '4 879 km'],
      ['Schwerkraft', '3,70 m/s²'],
      ['Drehung', '58,6 Erdtage'],
      ['Jahr', '88 Erdtage'],
      ['Temperatur', '−180 bis 430 °C'],
      ['Monde', '0'],
    ],
    ['Merkur dreht sich genau dreimal, während er zweimal die Sonne umrundet.', 'In Kratern an den Polen, die nie Sonne sehen, liegt Wassereis.', 'Sein Eisenkern füllt rund 85 % seines Radius.'],
    {
      found: 'seit dem Altertum bekannt',
      visit: 'Mariner 10 (1974 und 1975), MESSENGER (2011 bis 2015 im Orbit), BepiColombo (ESA und JAXA, gestartet 2018).',
      law: ['Periheldrehung', 'Merkurs Bahn dreht sich pro Jahrhundert um 43 Bogensekunden mehr, als Newtons Gesetze erklären. Erst Einsteins allgemeine Relativitätstheorie (1915) traf den Wert.'],
      elems: ['Fe', 'Si', 'O', 'S', 'Na'],
      sites: ['Caloris-Becken', 'Rachmaninoff-Becken', 'Discovery Rupes'],
    },
  ),
  // ---------- Stufe 3 ----------
  M(
    'jupiter',
    'Jupiter',
    'planet',
    3,
    'ceres',
    'gas',
    '#d9a066',
    '5,2 AE von der Sonne (778 Mio. km)',
    [
      ['Durchmesser', '139 820 km'],
      ['Schwerkraft', '24,8 m/s²'],
      ['Tag', '9 h 56 min'],
      ['Jahr', '11,9 Erdjahre'],
      ['Temperatur', 'an den Wolken −110 °C'],
      ['Monde', '95 (Stand 2023)'],
    ],
    ['Jupiter hat mehr als doppelt so viel Masse wie alle anderen Planeten zusammen.', 'Der Grosse Rote Fleck ist ein Sturm, grösser als die Erde, der seit mindestens 1831 beobachtet wird.', 'Er hat keine feste Oberfläche: Unter den Wolken wird Wasserstoff erst flüssig, dann metallisch.'],
    {
      found: 'seit dem Altertum bekannt',
      visit: 'Pioneer 10 (1973), Voyager 1 und 2 (1979), Galileo (1995 bis 2003 im Orbit), Juno (seit 2016).',
      law: ['Keplers drittes Gesetz', 'Das Quadrat der Umlaufzeit wächst wie die dritte Potenz des Bahnradius. An den vier grossen Monden lässt sich das in wenigen Nächten nachmessen.'],
      elems: ['H', 'He', 'C', 'N', 'S'],
      sites: ['Grosser Roter Fleck', 'Nördliches Äquatorband', 'Polarwirbel', 'Ringsystem'],
    },
  ),
  B(
    'io',
    'Io',
    'mond',
    3,
    'jupiter',
    'schwefel',
    '#e6d24a',
    'Bahnradius 421 800 km um Jupiter',
    [
      ['Durchmesser', '3 643 km'],
      ['Schwerkraft', '1,80 m/s²'],
      ['Umlauf', '1,77 Tage'],
      ['Temperatur', '−130 °C, Lava über 1 300 °C'],
    ],
    ['Io ist der vulkanisch aktivste Körper im Sonnensystem, mit über 400 aktiven Vulkanen.', 'Die Vulkane schleudern Schwefel mehrere hundert Kilometer hoch ins All.', 'Linda Morabito entdeckte 1979 auf einem Voyager-Bild die erste Eruptionswolke: der erste aktive Vulkan ausserhalb der Erde.'],
    {
      found: 'Galileo Galilei, Januar 1610',
      visit: 'Voyager 1 (1979), Galileo, Juno (nahe Vorbeiflüge 2023 und 2024).',
      law: ['Lichtgeschwindigkeit', 'Ole Rømer bemerkte 1676, dass Ios Verfinsterungen später kommen, wenn Jupiter weiter weg ist. Daraus folgte zum ersten Mal: Licht braucht Zeit.'],
      elems: ['S', 'O', 'Si', 'Na', 'Fe'],
      sites: ['Loki Patera', 'Pele', 'Prometheus', 'Tvashtar Paterae'],
    },
  ),
  B(
    'europa',
    'Europa',
    'mond',
    3,
    'jupiter',
    'eismond',
    '#d8d2c2',
    'Bahnradius 671 000 km um Jupiter',
    [
      ['Durchmesser', '3 122 km'],
      ['Schwerkraft', '1,31 m/s²'],
      ['Umlauf', '3,55 Tage'],
      ['Temperatur', '−160 °C'],
    ],
    ['Unter einer Eiskruste von 15 bis 25 km liegt ein Ozean mit etwa doppelt so viel Wasser wie alle Meere der Erde.', 'Europa hat die glatteste Oberfläche aller festen Körper im Sonnensystem.', 'Sie gilt als einer der besten Orte, um nach Leben ausserhalb der Erde zu suchen.'],
    {
      found: 'Galileo Galilei, Januar 1610',
      visit: 'Voyager 2 (1979), Galileo (1995 bis 2003). Europa Clipper ist seit Oktober 2024 unterwegs und kommt 2030 an.',
      law: ['Gezeitenheizung', 'Jupiter knetet den Mond bei jedem Umlauf durch. Die Reibung im Inneren hält den Ozean flüssig, weit weg von der Sonne.'],
      elems: ['H', 'O', 'Na', 'Cl', 'S', 'Mg'],
      sites: ['Conamara Chaos', 'Krater Pwyll', 'Thera Macula'],
    },
  ),
  B(
    'ganymed',
    'Ganymed',
    'mond',
    3,
    'jupiter',
    'eismond',
    '#b9aa96',
    'Bahnradius 1,07 Mio. km um Jupiter',
    [
      ['Durchmesser', '5 268 km'],
      ['Schwerkraft', '1,43 m/s²'],
      ['Umlauf', '7,15 Tage'],
    ],
    ['Ganymed ist der grösste Mond im Sonnensystem, grösser als der Planet Merkur.', 'Er ist der einzige Mond mit eigenem Magnetfeld.', 'Das Hubble-Teleskop sah seine Polarlichter schwanken und schloss daraus auf einen Salzwasserozean in der Tiefe.'],
    {
      found: 'Galileo Galilei, Januar 1610',
      visit: 'Pioneer 10 (1973), Voyager, Galileo, Juno (2021). Die ESA-Sonde JUICE ist seit 2023 unterwegs und soll 2034 in eine Umlaufbahn um Ganymed gehen.',
      law: ['Bahnresonanz', 'Während Ganymed einmal um Jupiter läuft, schafft Europa zwei Runden und Io vier. Die drei Monde halten sich gegenseitig im Takt.'],
      elems: ['H', 'O', 'Si', 'Fe', 'Mg'],
      sites: ['Galileo Regio', 'Uruk Sulcus', 'Krater Tros'],
    },
  ),
  B(
    'kallisto',
    'Kallisto',
    'mond',
    3,
    'jupiter',
    'fels',
    '#7d7466',
    'Bahnradius 1,88 Mio. km um Jupiter',
    [
      ['Durchmesser', '4 821 km'],
      ['Schwerkraft', '1,24 m/s²'],
      ['Umlauf', '16,7 Tage'],
    ],
    ['Kallistos Oberfläche ist rund 4 Milliarden Jahre alt und gehört zu den am dichtesten bekraterten im Sonnensystem.', 'Das Einschlagbecken Valhalla ist von Ringen umgeben, die sich über 3 800 km erstrecken.', 'Weil sie ausserhalb von Jupiters stärkstem Strahlungsgürtel liegt, gilt sie als möglicher Ort für eine Basis.'],
    {
      found: 'Galileo Galilei, Januar 1610',
      visit: 'Voyager 1 und 2 (1979), Galileo.',
      law: ['Bewegungsenergie', 'Ein Brocken mit Masse m und Tempo v trägt die Energie ½·m·v². Bei 20 km/s sprengt er einen Krater, der zehn- bis zwanzigmal so gross ist wie er selbst.'],
      elems: ['H', 'O', 'C', 'Si'],
      sites: ['Valhalla', 'Asgard', 'Krater Lofn'],
    },
  ),
  // ---------- Stufe 4 ----------
  M(
    'saturn',
    'Saturn',
    'planet',
    4,
    'jupiter',
    'gas',
    '#e3cf96',
    '9,58 AE von der Sonne (1,43 Mrd. km)',
    [
      ['Durchmesser', '116 460 km'],
      ['Schwerkraft', '10,4 m/s²'],
      ['Tag', '10 h 33 min'],
      ['Jahr', '29,5 Erdjahre'],
      ['Temperatur', 'an den Wolken −140 °C'],
      ['Monde', '274 (Stand 2025)'],
    ],
    ['Saturn ist der einzige Planet, der leichter ist als Wasser: Seine mittlere Dichte beträgt 0,69 g/cm³.', 'Die Hauptringe sind 280 000 km breit, aber meist nur etwa 10 m dick.', 'Am Nordpol steht ein sechseckiger Wolkenwirbel, jede Seite länger als der Durchmesser der Erde.'],
    {
      found: 'seit dem Altertum bekannt. Ringe: Christiaan Huygens, 1655',
      visit: 'Pioneer 11 (1979), Voyager 1 (1980), Voyager 2 (1981), Cassini (2004 bis 2017 im Orbit).',
      law: ['Dichte', 'Masse geteilt durch Volumen. Saturn hat 95 Erdmassen, aber das 764-fache Volumen der Erde.'],
      elems: ['H', 'He', 'C', 'N', 'O'],
      sites: ['Cassini-Teilung', 'B-Ring', 'Nordpol-Sechseck', 'F-Ring'],
    },
  ),
  B(
    'titan',
    'Titan',
    'mond',
    4,
    'saturn',
    'titan',
    '#e09a3e',
    'Bahnradius 1,22 Mio. km um Saturn',
    [
      ['Durchmesser', '5 150 km'],
      ['Schwerkraft', '1,35 m/s²'],
      ['Umlauf', '15,9 Tage'],
      ['Temperatur', '−179 °C'],
      ['Luftdruck', '1,45 bar'],
    ],
    [
      'Titan ist der einzige Mond mit dichter Atmosphäre und neben der Erde der einzige Ort mit Seen und Flüssen an der Oberfläche, allerdings aus flüssigem Methan und Ethan.',
      'Die Landung der Sonde Huygens ist die am weitesten entfernte Landung, die Menschen je gelungen ist.',
      'Bei dichter Luft und schwacher Schwerkraft könnte ein Mensch mit angeschnallten Flügeln fliegen.',
    ],
    {
      found: 'Christiaan Huygens, 25. März 1655',
      visit: 'Cassini (127 Vorbeiflüge), Landung der ESA-Sonde Huygens am 14. Januar 2005. Der NASA-Drehflügler Dragonfly soll 2028 starten.',
      law: ['Stoffkreislauf', 'Auf der Erde regnet Wasser, auf Titan Methan: verdunsten, Wolken, Regen, Flüsse, Seen. Derselbe Kreislauf mit einem anderen Stoff bei −179 °C.'],
      elems: ['N', 'C', 'H', 'O'],
      sites: ['Kraken Mare', 'Ligeia Mare', 'Xanadu', 'Shangri-La'],
    },
  ),
  B(
    'enceladus',
    'Enceladus',
    'mond',
    4,
    'saturn',
    'eismond',
    '#f2f6fa',
    'Bahnradius 238 000 km um Saturn',
    [
      ['Durchmesser', '504 km'],
      ['Schwerkraft', '0,11 m/s²'],
      ['Umlauf', '32,9 Stunden'],
      ['Temperatur', '−200 °C'],
    ],
    [
      'Am Südpol schiessen Fontänen aus Wassereis hunderte Kilometer hoch ins All. Sie speisen Saturns E-Ring.',
      'Cassini fand in den Fontänen Salz, organische Moleküle und Wasserstoff: Hinweise auf heisse Quellen am Meeresgrund.',
      '2023 wurde in den Eiskörnern Phosphor nachgewiesen, ein Grundbaustein des Lebens, der bis dahin gefehlt hatte.',
    ],
    {
      found: 'Wilhelm Herschel, 28. August 1789',
      visit: 'Voyager 2 (1981), Cassini (flog mehrmals durch die Fontänen).',
      law: ['Albedo', 'Der Anteil des Lichts, den eine Fläche zurückwirft. Kohle: 0,04. Frischer Schnee: 0,9. Enceladus: fast 1, heller als alles andere im Sonnensystem.'],
      elems: ['H', 'O', 'Na', 'Cl', 'C', 'N', 'P', 'Si'],
      sites: ['Tigerstreifen', 'Damascus Sulcus', 'Baghdad Sulcus'],
    },
  ),
  B(
    'mimas',
    'Mimas',
    'mond',
    4,
    'saturn',
    'eismond',
    '#c4c8cc',
    'Bahnradius 185 500 km um Saturn',
    [
      ['Durchmesser', '396 km'],
      ['Umlauf', '22,6 Stunden'],
    ],
    ['Der Krater Herschel ist rund 130 km breit, ein Drittel des ganzen Mondes. Ein etwas grösserer Einschlag hätte Mimas zerrissen.', '2024 zeigten Bahndaten von Cassini, dass unter der Eiskruste ein junger Ozean liegt.', 'Mimas hält die Cassini-Teilung in Saturns Ringen frei: Teilchen dort umrunden Saturn genau zweimal, während Mimas einmal umläuft.'],
    {
      found: 'Wilhelm Herschel, 17. September 1789',
      visit: 'Voyager 1 (1980), Cassini.',
      law: ['Resonanz', 'Ein kleiner Stoss im immer gleichen Takt schaukelt sich auf, wie bei einer Schaukel.'],
      elems: ['H', 'O'],
      sites: ['Krater Herschel'],
    },
  ),
  B(
    'iapetus',
    'Iapetus',
    'mond',
    4,
    'saturn',
    'eismond',
    '#8a7a66',
    'Bahnradius 3,56 Mio. km um Saturn',
    [
      ['Durchmesser', '1 469 km'],
      ['Umlauf', '79,3 Tage'],
    ],
    ['Eine Hälfte ist schwarz wie Kohle, die andere hell wie Schnee.', 'Am Äquator verläuft ein Gebirgsgrat von bis zu 20 km Höhe und 1 300 km Länge.', 'Cassini sah den Mond nur auf einer Seite des Saturn und schloss daraus richtig: Eine Hälfte ist dunkel, und er zeigt Saturn immer dieselbe Seite.'],
    {
      found: 'Giovanni Domenico Cassini, 25. Oktober 1671',
      visit: 'Voyager 2 (1981), Cassini (naher Vorbeiflug 2007).',
      elems: ['H', 'O', 'C'],
      sites: ['Cassini Regio', 'Roncevaux Terra'],
    },
  ),
  // ---------- Stufe 5 ----------
  M(
    'uranus',
    'Uranus',
    'planet',
    5,
    'saturn',
    'uranus',
    '#9fe0e4',
    '19,2 AE von der Sonne (2,87 Mrd. km)',
    [
      ['Durchmesser', '50 724 km'],
      ['Schwerkraft', '8,87 m/s²'],
      ['Tag', '17 h 14 min'],
      ['Jahr', '84 Erdjahre'],
      ['Temperatur', 'bis −224 °C'],
      ['Monde', '29 (Stand 2025)'],
    ],
    ['Uranus liegt auf der Seite: Seine Achse ist um 98° gekippt. Ein Pol hat 42 Jahre Tag, dann 42 Jahre Nacht.', 'Er war der erste Planet, der mit einem Teleskop entdeckt wurde. Herschel hielt ihn zuerst für einen Kometen.', 'Seine Atmosphäre ist mit −224 °C die kälteste aller Planeten, kälter als die des ferneren Neptun.'],
    {
      found: 'Wilhelm Herschel, 13. März 1781, Bath',
      visit: 'Voyager 2 (Januar 1986), bisher der einzige Besuch.',
      law: ['Drehimpuls', 'Was sich dreht, behält seine Achse, solange nichts von aussen einwirkt. Uranus wurde vermutlich früh von einem Körper von Erdgrösse getroffen und gekippt.'],
      elems: ['H', 'He', 'C', 'O', 'N'],
      sites: ['Epsilon-Ring', 'Südpol', 'Wolkenband'],
    },
  ),
  B(
    'miranda',
    'Miranda',
    'mond',
    5,
    'uranus',
    'eismond',
    '#b8bcc0',
    'Bahnradius 129 900 km um Uranus',
    [
      ['Durchmesser', '472 km'],
      ['Schwerkraft', '0,08 m/s²'],
      ['Umlauf', '1,41 Tage'],
    ],
    ['Verona Rupes ist die höchste bekannte Klippe im Sonnensystem, bis zu 20 km hoch.', 'Wer dort abspringt, fällt bei der schwachen Schwerkraft über zehn Minuten lang.', 'Die Oberfläche sieht aus wie aus Bruchstücken zusammengesetzt.'],
    {
      found: 'Gerard Kuiper, 16. Februar 1948',
      visit: 'Voyager 2 (1986).',
      law: ['Freier Fall', 'Fallzeit = Wurzel aus 2·Höhe/Schwerkraft. Ohne Luft fällt eine Feder so schnell wie ein Hammer.'],
      elems: ['H', 'O'],
      sites: ['Verona Rupes', 'Inverness Corona', 'Arden Corona'],
    },
  ),
  B(
    'titania',
    'Titania',
    'mond',
    5,
    'uranus',
    'eismond',
    '#a8a29a',
    'Bahnradius 436 300 km um Uranus',
    [
      ['Durchmesser', '1 577 km'],
      ['Umlauf', '8,7 Tage'],
    ],
    ['Titania ist der grösste Mond des Uranus.', 'Die Monde des Uranus tragen Namen aus Werken von William Shakespeare und Alexander Pope.', 'Voyager 2 konnte nur die Südhalbkugel fotografieren, der Norden lag im Dunkeln.'],
    {
      found: 'Wilhelm Herschel, 11. Januar 1787',
      visit: 'Voyager 2 (1986).',
      elems: ['H', 'O', 'C'],
      sites: ['Messina Chasmata', 'Krater Gertrude'],
    },
  ),
  // ---------- Stufe 6 ----------
  M(
    'neptun',
    'Neptun',
    'planet',
    6,
    'uranus',
    'neptun',
    '#4666e0',
    '30,1 AE von der Sonne (4,5 Mrd. km)',
    [
      ['Durchmesser', '49 244 km'],
      ['Schwerkraft', '11,2 m/s²'],
      ['Tag', '16 h 6 min'],
      ['Jahr', '165 Erdjahre'],
      ['Temperatur', '−214 °C'],
      ['Monde', '16'],
    ],
    [
      'Neptun wurde am Schreibtisch gefunden: Aus Störungen der Uranusbahn berechnete Urbain Le Verrier, wo ein unbekannter Planet stehen muss. Galle fand ihn in der ersten Nacht, weniger als 1° daneben.',
      'Hier wehen die schnellsten Winde im Sonnensystem, bis 2 100 km/h.',
      'Seit seiner Entdeckung hat Neptun erst eine einzige Runde um die Sonne vollendet, im Jahr 2011.',
    ],
    {
      found: 'Johann Gottfried Galle, 23. September 1846, Berlin, nach der Rechnung von Urbain Le Verrier',
      visit: 'Voyager 2 (August 1989), bisher der einzige Besuch.',
      law: ['Gravitationsgesetz', 'F = G·m₁·m₂/r². Newtons Formel sagte einen Planeten voraus, den noch niemand gesehen hatte.'],
      elems: ['H', 'He', 'C'],
      sites: ['Grosser Dunkler Fleck', 'Adams-Ring', 'Südpolwirbel'],
    },
  ),
  B(
    'triton',
    'Triton',
    'mond',
    6,
    'neptun',
    'frost',
    '#d6c4c0',
    'Bahnradius 354 800 km um Neptun',
    [
      ['Durchmesser', '2 707 km'],
      ['Schwerkraft', '0,78 m/s²'],
      ['Umlauf', '5,88 Tage, rückwärts'],
      ['Temperatur', '−235 °C'],
    ],
    ['Triton läuft als einziger grosser Mond rückwärts um seinen Planeten. Er wurde vermutlich aus dem Kuipergürtel eingefangen.', 'Voyager 2 sah Geysire, die dunklen Stickstoff 8 km hoch schleudern.', 'Mit −235 °C ist seine Oberfläche einer der kältesten bekannten Orte im Sonnensystem.'],
    {
      found: 'William Lassell, 10. Oktober 1846, 17 Tage nach Neptun',
      visit: 'Voyager 2 (1989).',
      elems: ['N', 'C', 'O', 'H'],
      sites: ['Leviathan Patera', 'Ruach Planitia'],
    },
  ),
  // ---------- Stufe 7 ----------
  M(
    'pluto',
    'Pluto',
    'zwerg',
    7,
    'neptun',
    'frost',
    '#d9b99a',
    '30 bis 49 AE von der Sonne',
    [
      ['Durchmesser', '2 377 km'],
      ['Schwerkraft', '0,62 m/s²'],
      ['Tag', '6,4 Erdtage'],
      ['Jahr', '248 Erdjahre'],
      ['Temperatur', '−230 °C'],
      ['Monde', '5'],
    ],
    ['Das helle Herz heisst Tombaugh Regio. Seine linke Hälfte ist ein Gletscher aus gefrorenem Stickstoff, 1 000 km breit.', 'Den Namen schlug 1930 die elfjährige Venetia Burney aus Oxford vor.', 'An Bord von New Horizons reist ein Teil der Asche von Clyde Tombaugh.', 'Seit 2006 gilt Pluto als Zwergplanet.'],
    {
      found: 'Clyde Tombaugh, 18. Februar 1930, Lowell-Observatorium',
      visit: 'New Horizons (Vorbeiflug am 14. Juli 2015 nach neun Jahren Flug).',
      law: ['Resonanz 3:2', 'Pluto kreuzt Neptuns Bahn, kann aber nie mit ihm zusammenstossen: Auf drei Runden Neptuns kommen genau zwei von Pluto.'],
      elems: ['N', 'C', 'O', 'H'],
      sites: ['Sputnik Planitia', 'Tombaugh Regio', 'Wright Mons', 'Tenzing Montes'],
    },
  ),
  B(
    'charon',
    'Charon',
    'mond',
    7,
    'pluto',
    'frost',
    '#a9a4a0',
    '19 600 km von Pluto',
    [
      ['Durchmesser', '1 212 km'],
      ['Umlauf', '6,4 Tage'],
    ],
    ['Charon ist halb so gross wie Pluto. Im Verhältnis zu seinem Planeten ist kein anderer Mond im Sonnensystem so gross.', 'Beide zeigen einander immer dieselbe Seite: Von Pluto aus steht Charon unbeweglich am Himmel.', 'Die rötliche Polkappe besteht aus Stoffen, die von Plutos Atmosphäre herüberwehen und im Sonnenlicht dunkel werden.'],
    {
      found: 'James Christy, 22. Juni 1978',
      visit: 'New Horizons (2015).',
      law: ['Gemeinsamer Schwerpunkt', 'Zwei Körper kreisen immer um ihren gemeinsamen Schwerpunkt. Bei Pluto und Charon liegt er im freien Raum zwischen beiden.'],
      elems: ['H', 'O', 'N'],
      sites: ['Caleuche Chasma', 'Argo Chasma'],
    },
  ),
  // ---------- Stufe 8 ----------
  M(
    'arrokoth',
    'Arrokoth',
    'asteroid',
    8,
    'pluto',
    'fels',
    '#b06a52',
    '44 AE von der Sonne (6,6 Mrd. km), im Kuipergürtel',
    [
      ['Länge', '36 km'],
      ['Jahr', '298 Erdjahre'],
    ],
    ['Arrokoth ist das fernste Objekt, das je eine Raumsonde besucht hat.', 'Zwei Brocken haben sich hier im Schritttempo berührt und sind verschmolzen. So begannen vor 4,5 Milliarden Jahren alle Planeten.', 'Der Name bedeutet „Himmel“ in der Sprache der Powhatan.'],
    {
      found: 'Marc Buie und das Team von New Horizons mit dem Hubble-Teleskop, 26. Juni 2014',
      visit: 'New Horizons (1. Januar 2019).',
      law: ['Akkretion', 'Staub klumpt zu Kieseln, Kiesel zu Brocken, Brocken zu Planeten. Arrokoth ist ein Baustein, der übrig blieb.'],
      elems: ['C', 'H', 'O', 'N'],
      sites: ['Wenu', 'Weeyo', 'Akasa Linea'],
    },
  ),
  B(
    'eris',
    'Eris',
    'zwerg',
    8,
    'arrokoth',
    'frost',
    '#e4e2dc',
    '38 bis 98 AE von der Sonne',
    [
      ['Durchmesser', '2 326 km'],
      ['Jahr', 'rund 560 Erdjahre'],
      ['Temperatur', '−240 °C'],
      ['Monde', '1 (Dysnomia)'],
    ],
    ['Eris ist etwas kleiner als Pluto, aber 27 % schwerer.', 'Ihre Entdeckung zwang die Astronomen 2006, den Begriff Planet neu zu fassen. Pluto verlor dabei seinen Rang.', 'Benannt ist sie nach der griechischen Göttin der Zwietracht.'],
    {
      found: 'Mike Brown, Chad Trujillo und David Rabinowitz, Januar 2005',
      law: ['Was ein Planet ist', 'Seit 2006: Er kreist um die Sonne, ist durch eigene Schwerkraft rund und hat seine Bahn von anderen Körpern freigeräumt. Am dritten Punkt scheitern Pluto und Eris.'],
      elems: ['C', 'H', 'N'],
    },
  ),
  B(
    'haumea',
    'Haumea',
    'zwerg',
    8,
    'arrokoth',
    'frost',
    '#cfd6dc',
    '35 bis 51 AE von der Sonne',
    [
      ['Grösse', 'rund 2 100 × 1 700 × 1 100 km'],
      ['Tag', '3,9 Stunden'],
      ['Jahr', '284 Erdjahre'],
      ['Monde', '2 (Hiʻiaka, Namaka)'],
    ],
    ['Haumea dreht sich in weniger als vier Stunden, schneller als jeder andere grosse Körper im Sonnensystem. Die Fliehkraft hat sie zu einem Ei verformt.', '2017 wurde ein Ring um sie entdeckt, der erste bei einem Objekt jenseits von Neptun.', 'Benannt nach der hawaiianischen Göttin der Geburt.'],
    {
      found: 'Teams um Mike Brown (USA) und José Luis Ortiz (Spanien), 2004 und 2005',
      law: ['Fliehkraft', 'Je schneller sich ein Körper dreht, desto stärker wölbt sich sein Äquator nach aussen. Auch die Erde ist am Äquator 43 km dicker als von Pol zu Pol.'],
      elems: ['H', 'O'],
    },
  ),
  B(
    'makemake',
    'Makemake',
    'zwerg',
    8,
    'arrokoth',
    'frost',
    '#c98a66',
    '38 bis 53 AE von der Sonne',
    [
      ['Durchmesser', '1 430 km'],
      ['Jahr', '305 Erdjahre'],
      ['Monde', '1'],
    ],
    ['Entdeckt kurz nach Ostern, benannt nach dem Schöpfergott der Osterinsel.', 'Die Oberfläche ist mit gefrorenem Methan bedeckt und rötlich.', '2016 fand das Hubble-Teleskop einen kleinen dunklen Mond.'],
    {
      found: 'Mike Brown und Team, 31. März 2005',
      elems: ['C', 'H', 'N'],
    },
  ),
  // ---------- Stufe 9: Rand des Sonnensystems ----------
  M(
    'voyager1',
    'Voyager 1',
    'sonde',
    9,
    'arrokoth',
    'tiefraum',
    '#f2c94c',
    'rund 173 AE von der Sonne: ein Lichttag',
    [
      ['Start', '5. September 1977'],
      ['Tempo', '17 km/s (61 000 km/h)'],
      ['Masse', '722 kg'],
      ['Funksignal', 'rund 24 Stunden unterwegs'],
    ],
    [
      'Am 25. August 2012 verliess Voyager 1 als erstes Objekt von Menschenhand den Einflussbereich der Sonne und flog in den Raum zwischen den Sternen.',
      'An Bord ist die goldene Schallplatte: Grüsse in 55 Sprachen, 115 Bilder, Geräusche der Erde und 90 Minuten Musik. Auf der Hülle steht, wie man sie abspielt und wo die Erde liegt.',
      'Am 14. Februar 1990 drehte sich die Sonde ein letztes Mal um und fotografierte die Erde aus 6 Milliarden Kilometern: ein blassblauer Punkt, kleiner als ein Pixel.',
      'Im November 2026 hat sie rechnerisch einen Lichttag Abstand erreicht: 25,9 Milliarden Kilometer.',
    ],
    {
      found: 'NASA, Jet Propulsion Laboratory',
      law: ['Die Pulsarkarte', 'Pulsare blinken so gleichmässig wie Uhren, jeder in seinem eigenen Takt. 14 Richtungen und 14 Takte genügen, um die Sonne in der Milchstrasse zu finden. Die Zeiteinheit steht auch auf der Platte: ein Umklappen im Wasserstoffatom, 1 420 Megahertz.'],
      elems: ['Au', 'Cu', 'Al', 'U', 'Pu'],
      sites: ['Terminationsschock', 'Heliohülle', 'Heliopause', 'Raum zwischen den Sternen'],
    },
  ),
  B(
    'voyager2',
    'Voyager 2',
    'sonde',
    9,
    'voyager1',
    'tiefraum',
    '#e0b040',
    'rund 144 AE von der Sonne',
    [
      ['Start', '20. August 1977'],
      ['Tempo', '15,4 km/s'],
      ['Heliopause', '5. November 2018'],
    ],
    ['Voyager 2 ist die einzige Sonde, die alle vier Riesenplaneten besucht hat, und die einzige bei Uranus und Neptun.', 'Sie startete 16 Tage vor Voyager 1, flog aber die langsamere Route.', 'Auch sie trägt eine goldene Schallplatte.'],
    {
      found: 'NASA, Jet Propulsion Laboratory',
      law: ['Swing-by', 'Eine Sonde, die dicht an einem Planeten vorbeifliegt, nimmt etwas von dessen Bahnschwung mit. Die Stellung der äusseren Planeten, die Voyagers grosse Tour erlaubte, gibt es nur alle 175 Jahre.'],
      elems: ['Au', 'Cu', 'Al', 'Pu'],
    },
  ),
  B(
    'sedna',
    'Sedna',
    'zwerg',
    9,
    'voyager1',
    'frost',
    '#c2553a',
    '76 bis rund 940 AE von der Sonne',
    [
      ['Durchmesser', 'rund 1 000 km'],
      ['Jahr', 'rund 11 400 Erdjahre'],
      ['Temperatur', '−240 °C'],
    ],
    ['Sedna kommt der Sonne nie näher als 76 AE und entfernt sich auf über 900 AE.', 'Ein Umlauf dauert mehr als 11 000 Jahre. Als sie zuletzt an derselben Stelle stand, endete auf der Erde gerade die Eiszeit.', 'Benannt nach der Meeresgöttin der Inuit.'],
    {
      found: 'Mike Brown, Chad Trujillo und David Rabinowitz, 14. November 2003',
      law: ['Keplers zweites Gesetz', 'Auf ihrer langen Ellipse ist Sedna nah an der Sonne schnell und fern von ihr sehr langsam. Die Linie zur Sonne überstreicht in gleicher Zeit immer die gleiche Fläche.'],
      elems: ['C', 'H', 'N', 'O'],
    },
  ),
  // ---------- Stufe 10 und weiter: zu den Sternen ----------
  M(
    'oort',
    'Oortsche Wolke',
    'region',
    10,
    'voyager1',
    'tiefraum',
    '#7f9fc4',
    'etwa 2 000 bis 100 000 AE, bis 1,6 Lichtjahre',
    [
      ['Inhalt', 'Billionen Eisbrocken'],
      ['Form', 'Hülle rund um das Sonnensystem'],
    ],
    ['Direkt gesehen hat die Oortsche Wolke noch niemand. Man kennt sie nur aus den Bahnen der Kometen.', 'Von hier stammen die Kometen mit langen Umlaufzeiten.', 'Voyager 1 erreicht den inneren Rand in etwa 300 Jahren und braucht rund 30 000 Jahre bis zum äusseren.'],
    {
      found: 'vorhergesagt von Jan Oort, 1950',
      law: ['Lichtjahr', 'Die Strecke, die Licht in einem Jahr zurücklegt: 9,46 Billionen Kilometer oder 63 241 AE.'],
      elems: ['H', 'O', 'C', 'N'],
    },
  ),
  M(
    'proxima',
    'Proxima Centauri',
    'exo',
    11,
    'oort',
    'rotzwerg',
    '#e0563a',
    '4,25 Lichtjahre · RA 14h 29m 43s · Dek −62° 40′ 46″',
    [
      ['Stern', 'Roter Zwerg, 12 % der Sonnenmasse'],
      ['Planet b', 'mindestens 1,07 Erdmassen, Jahr 11,2 Tage'],
      ['Planet d', 'ein Viertel der Erdmasse, Jahr 5,1 Tage'],
    ],
    ['Proxima Centauri ist der nächste Stern nach der Sonne. Mit blossem Auge ist er trotzdem nicht zu sehen.', 'Planet b kreist in der Zone, in der Wasser flüssig sein könnte. Ob er eine Atmosphäre hat, weiss niemand.', 'Voyager 1 bräuchte für die Strecke rund 75 000 Jahre.'],
    {
      found: 'Stern: Robert Innes, 1915, Johannesburg. Planet b: Guillem Anglada-Escudé und Team, 2016',
      law: ['Radialgeschwindigkeit', 'Ein Planet zieht seinen Stern hin und her. Das Sternlicht wird dabei abwechselnd etwas blauer und röter. Bei Proxima beträgt das Wackeln nur gut 1 m/s, Schritttempo.'],
      elems: ['H', 'He'],
    },
  ),
  B(
    'alphacen',
    'Alpha Centauri',
    'stern',
    11,
    'proxima',
    'sonne',
    '#ffe9a8',
    '4,37 Lichtjahre · RA 14h 39m 36s · Dek −60° 50′',
    [
      ['Stern A', 'wie die Sonne, 1,1 Sonnenmassen'],
      ['Stern B', '0,9 Sonnenmassen'],
      ['Umlauf', '79,9 Jahre umeinander'],
    ],
    ['Von der Erde aus verschmelzen beide zum dritthellsten Stern am Nachthimmel, sichtbar von der Südhalbkugel und den Tropen.', 'Zusammen mit Proxima bilden sie ein Dreifachsystem. Proxima braucht für eine Runde um die beiden rund 550 000 Jahre.', 'Von hier aus stünde unsere Sonne als heller Stern im Sternbild Kassiopeia.'],
    {
      found: 'seit jeher bekannt. Als Doppelstern erkannt von Jean Richaud, 1689',
      law: ['Parallaxe', 'Ein naher Stern verschiebt sich vor dem Hintergrund, wenn die Erde auf die andere Seite ihrer Bahn wandert. Aus dem Winkel folgt die Entfernung. Thomas Henderson mass sie hier 1832 und 1833 als einer der Ersten.'],
      elems: ['H', 'He', 'Fe'],
    },
  ),
  M(
    'barnard',
    'Barnards Stern',
    'stern',
    12,
    'proxima',
    'rotzwerg',
    '#d4472e',
    '5,96 Lichtjahre · RA 17h 57m 48s · Dek +04° 41′ 36″',
    [
      ['Stern', 'Roter Zwerg, 16 % der Sonnenmasse'],
      ['Alter', 'rund 10 Milliarden Jahre'],
      ['Planeten', '4 bestätigt (2024 und 2025), alle leichter als die Erde'],
    ],
    ['Kein Stern wandert schneller über unseren Himmel: in rund 175 Jahren um eine Vollmondbreite.', 'Er kommt näher: In etwa 10 000 Jahren ist er nur noch 3,8 Lichtjahre entfernt.', 'Ein Planet wurde hier schon 1963 gemeldet und später widerlegt. Erst 2024 gelang der echte Nachweis.'],
    {
      found: 'Eigenbewegung gemessen von Edward Emerson Barnard, 1916',
      law: ['Eigenbewegung', 'Sterne stehen nicht still. Alle kreisen um das Zentrum der Milchstrasse, jeder auf eigener Bahn. Sternbilder sind Momentaufnahmen.'],
      elems: ['H', 'He'],
    },
  ),
  M(
    'sirius',
    'Sirius',
    'stern',
    13,
    'barnard',
    'blaustern',
    '#cfe4ff',
    '8,6 Lichtjahre · RA 06h 45m 09s · Dek −16° 42′ 58″',
    [
      ['Sirius A', '2 Sonnenmassen, 25-fache Leuchtkraft'],
      ['Sirius B', 'Weisser Zwerg: 1 Sonnenmasse in der Grösse der Erde'],
      ['Umlauf', '50 Jahre umeinander'],
    ],
    ['Sirius ist der hellste Stern am Nachthimmel.', 'Sein Begleiter Sirius B ist ein ausgebrannter Stern. Ein Teelöffel seiner Materie wöge auf der Erde mehrere Tonnen.', 'Im alten Ägypten kündigte sein erster Aufgang vor der Sonne die Nilflut an.'],
    {
      found: 'Sirius B: vorhergesagt von Friedrich Bessel 1844, gesehen von Alvan Graham Clark 1862',
      law: ['Entartete Materie', 'In einem Weissen Zwerg trägt nicht mehr Hitze den Stern, sondern ein Gesetz der Quantenphysik: Zwei Elektronen können nie denselben Zustand teilen. Über 1,4 Sonnenmassen hält auch das nicht mehr (Chandrasekhar-Grenze).'],
      elems: ['H', 'He', 'C', 'O'],
    },
  ),
  M(
    'epseri',
    'Epsilon Eridani',
    'stern',
    14,
    'sirius',
    'sonne',
    '#ffc978',
    '10,5 Lichtjahre · RA 03h 32m 56s · Dek −09° 27′ 30″',
    [
      ['Stern', '0,82 Sonnenmassen, jünger als 1 Milliarde Jahre'],
      ['Planet Ægir', 'etwa so schwer wie Jupiter, Jahr 7,3 Erdjahre'],
    ],
    ['Der Stern ist ein junges Abbild der Sonne, umgeben von Staubgürteln wie unser Sonnensystem in seiner Jugend.', '1960 richtete Frank Drake hier und auf Tau Ceti zum ersten Mal ein Radioteleskop auf Sterne, um nach Signalen fremder Zivilisationen zu horchen.', 'Seit 2015 heisst der Stern offiziell Ran, der Planet Ægir, nach nordischen Meeresgottheiten.'],
    {
      found: 'Planet: Artie Hatzes und Team, 2000',
      law: ['Drake-Gleichung', 'N = R·fp·ne·fl·fi·fc·L. Frank Drake schrieb 1961 auf, wovon die Zahl der Zivilisationen abhängt, die wir hören könnten. Die ersten Faktoren kennen wir heute. Die letzten nicht.'],
      elems: ['H', 'He', 'Fe', 'Si'],
    },
  ),
  B(
    'tauceti',
    'Tau Ceti',
    'stern',
    14,
    'epseri',
    'sonne',
    '#ffe2a0',
    '11,9 Lichtjahre · RA 01h 44m 04s · Dek −15° 56′ 15″',
    [
      ['Stern', '0,78 Sonnenmassen, der Sonne ähnlich'],
      ['Alter', 'älter als die Sonne'],
    ],
    ['Tau Ceti ist der nächste einzelne Stern, der der Sonne ähnelt.', 'Um ihn kreist rund zehnmal mehr Staub und Geröll als um die Sonne. Planeten dort müssten mit vielen Einschlägen rechnen.', 'Mehrere Planeten wurden gemeldet, keiner ist bisher sicher bestätigt.'],
    {
      found: 'seit jeher bekannt',
      elems: ['H', 'He'],
    },
  ),
  M(
    'wega',
    'Wega',
    'stern',
    15,
    'epseri',
    'blaustern',
    '#dfeaff',
    '25 Lichtjahre · RA 18h 36m 56s · Dek +38° 47′ 01″',
    [
      ['Stern', '2,1 Sonnenmassen, 40-fache Leuchtkraft'],
      ['Alter', 'rund 450 Millionen Jahre'],
    ],
    ['Wega war um 12 000 v. Chr. der Polarstern und wird es um das Jahr 13 700 wieder sein.', 'Sie war 1850 der erste Stern nach der Sonne, der fotografiert wurde.', 'Lange war sie der Nullpunkt der Helligkeitsskala: Wega hat die Grösse 0.'],
    {
      found: 'seit jeher bekannt',
      law: ['Präzession', 'Die Erdachse taumelt wie ein Kreisel, eine Runde in 25 800 Jahren. Darum wechselt der Polarstern.'],
      elems: ['H', 'He'],
    },
  ),
  B(
    'plejaden',
    'Plejaden',
    'haufen',
    15,
    'wega',
    'blaustern',
    '#9fc4ff',
    '444 Lichtjahre · RA 03h 47m · Dek +24° 07′',
    [
      ['Art', 'offener Sternhaufen (M45)'],
      ['Sterne', 'über 1 000'],
      ['Alter', 'rund 100 Millionen Jahre'],
    ],
    ['Mit blossem Auge sieht man sechs bis sieben Sterne, im Teleskop über tausend.', 'Die Himmelsscheibe von Nebra zeigt die Plejaden schon vor 3 600 Jahren.', 'Sterne entstehen in Gruppen aus derselben Wolke. Die Plejaden driften seither langsam auseinander. Auch die Sonne hatte einst Geschwister.'],
    {
      found: 'seit jeher bekannt',
      elems: ['H', 'He'],
    },
  ),
  M(
    'trappist1',
    'TRAPPIST-1',
    'exo',
    16,
    'wega',
    'rotzwerg',
    '#c8402c',
    '40,7 Lichtjahre · RA 23h 06m 30s · Dek −05° 02′ 29″',
    [
      ['Stern', 'ultrakühler Roter Zwerg, 9 % der Sonnenmasse'],
      ['Planeten', '7, alle etwa so gross wie die Erde'],
      ['Jahre', '1,5 bis 18,8 Tage'],
    ],
    ['Sieben Planeten von Erdgrösse um einen Stern: Das ganze System passte bequem in die Bahn des Merkur.', 'Drei davon (e, f, g) liegen in der Zone, in der Wasser flüssig sein könnte.', 'Von einem der Planeten aus sähe man die Nachbarn als Scheiben am Himmel, teils grösser als unser Mond.'],
    {
      found: 'Michaël Gillon und Team, 2016 und 2017, mit dem belgischen TRAPPIST-Teleskop in Chile',
      law: ['Transitmethode', 'Zieht ein Planet vor seinem Stern vorbei, wird der Stern für kurze Zeit ein wenig dunkler. Aus der Tiefe der Delle folgt die Grösse des Planeten, aus dem Abstand der Dellen sein Jahr.'],
      elems: ['H', 'He'],
    },
  ),
  B(
    'kepler186f',
    'Kepler-186f',
    'exo',
    16,
    'trappist1',
    'rotzwerg',
    '#b8563e',
    'rund 580 Lichtjahre · RA 19h 54m 37s · Dek +43° 57′ 18″',
    [
      ['Radius', '1,17 Erdradien'],
      ['Jahr', '130 Tage'],
      ['Stern', 'Roter Zwerg, halb so gross wie die Sonne'],
    ],
    ['Kepler-186f war der erste Planet von Erdgrösse, der in der bewohnbaren Zone eines anderen Sterns gefunden wurde.', 'Zur Mittagszeit ist es dort so hell wie auf der Erde eine Stunde vor Sonnenuntergang.'],
    {
      found: 'Elisa Quintana und Team, 2014, Weltraumteleskop Kepler',
    },
  ),
  M(
    'peg51',
    '51 Pegasi b',
    'exo',
    17,
    'trappist1',
    'sonne',
    '#ffd98a',
    '50,6 Lichtjahre · RA 22h 57m 28s · Dek +20° 46′ 08″',
    [
      ['Planet', 'halbe Jupitermasse, Jahr 4,23 Tage'],
      ['Temperatur', 'rund 1 000 °C'],
      ['Stern', 'Helvetios, der Sonne ähnlich'],
    ],
    ['Der erste Planet, der bei einem sonnenähnlichen Stern gefunden wurde.', 'Ein Gasriese, der seinem Stern näher ist als Merkur der Sonne: So etwas hatte kein Modell vorgesehen.', 'Der Stern heisst seit 2015 Helvetios, nach den Helvetiern. Der Planet heisst Dimidium, lateinisch für „die Hälfte“.'],
    {
      found: 'Michel Mayor und Didier Queloz, Observatorium Genf, 6. Oktober 1995. Nobelpreis für Physik 2019',
      law: ['Doppler-Effekt', 'Kommt eine Quelle auf uns zu, werden ihre Wellen gestaucht, entfernt sie sich, gedehnt. Bei 51 Pegasi schwankt das Sternlicht mit 56 m/s im Takt von 4,23 Tagen.'],
      elems: ['H', 'He', 'O'],
    },
  ),
  B(
    'kepler452b',
    'Kepler-452b',
    'exo',
    17,
    'peg51',
    'sonne',
    '#e8c88a',
    'rund 1 800 Lichtjahre · RA 19h 44m 01s · Dek +44° 16′ 39″',
    [
      ['Radius', '1,6 Erdradien'],
      ['Jahr', '385 Tage'],
      ['Stern', 'wie die Sonne, 6 Milliarden Jahre alt'],
    ],
    ['Ein Jahr dauert dort 385 Tage, der Stern gleicht der Sonne: Die NASA nannte den Planeten einen älteren Cousin der Erde.', 'Sein Stern ist 1,5 Milliarden Jahre älter als die Sonne. Der Planet zeigt vielleicht, was der Erde bevorsteht.'],
    {
      found: 'Jon Jenkins und Team, 2015, Weltraumteleskop Kepler',
    },
  ),
  M(
    'orion',
    'Orionnebel',
    'nebel',
    18,
    'peg51',
    'nebel',
    '#e07ac8',
    '1 344 Lichtjahre · RA 05h 35m 17s · Dek −05° 23′ 28″',
    [
      ['Art', 'Emissionsnebel (M42)'],
      ['Durchmesser', '24 Lichtjahre'],
      ['Masse', 'rund 2 000 Sonnen'],
    ],
    ['Der Orionnebel ist die nächste grosse Sternfabrik. Hier entstehen gerade tausende Sterne.', 'Mit blossem Auge ist er als verwaschener Fleck im Schwert des Orion zu sehen.', 'Das Hubble-Teleskop fand um viele junge Sterne Scheiben aus Staub: Planetensysteme im Entstehen.'],
    {
      found: 'Nicolas-Claude Fabri de Peiresc, 1610',
      law: ['Jeans-Kriterium', 'Eine Gaswolke stürzt zu einem Stern zusammen, sobald ihre Schwerkraft den inneren Druck übertrifft. Je kälter und dichter, desto eher.'],
      elems: ['H', 'He', 'O', 'N', 'S', 'C'],
    },
  ),
  B(
    'beteigeuze',
    'Beteigeuze',
    'stern',
    18,
    'orion',
    'rotzwerg',
    '#ff6a3c',
    'rund 550 Lichtjahre · RA 05h 55m 10s · Dek +07° 24′ 25″',
    [
      ['Art', 'Roter Überriese'],
      ['Radius', 'rund 760 Sonnenradien'],
      ['Alter', '8 bis 10 Millionen Jahre'],
    ],
    ['Stünde Beteigeuze an der Stelle der Sonne, reichte ihre Oberfläche weit über die Bahn des Mars hinaus.', 'Ende 2019 wurde sie plötzlich viel dunkler. Der Stern hatte eine Staubwolke ausgestossen, die ihn verdeckte.', 'In den nächsten 100 000 Jahren explodiert sie als Supernova, wochenlang hell wie der Halbmond.'],
    {
      found: 'seit jeher bekannt',
      law: ['Kernfusion', 'Sterne verschmelzen leichte Atomkerne zu schwereren: Wasserstoff zu Helium, später zu Kohlenstoff und Sauerstoff, bis zum Eisen. Danach liefert Fusion keine Energie mehr.'],
      elems: ['H', 'He', 'C', 'O', 'Ne', 'Mg', 'Si', 'Fe'],
    },
  ),
  B(
    'krebs',
    'Krebsnebel',
    'nebel',
    18,
    'orion',
    'nebel',
    '#7ad0e0',
    '6 500 Lichtjahre · RA 05h 34m 32s · Dek +22° 00′ 52″',
    [
      ['Art', 'Rest einer Supernova (M1)'],
      ['Durchmesser', '11 Lichtjahre, wächst mit 1 500 km/s'],
      ['Pulsar', '30 Umdrehungen je Sekunde'],
    ],
    ['Die Explosion war im Jahr 1054 gut drei Wochen lang am hellen Tag zu sehen.', 'Im Zentrum dreht sich ein Neutronenstern von 20 km Durchmesser 30-mal je Sekunde.', 'Das Gold und das Uran der Erde stammen aus solchen Sternexplosionen und aus Zusammenstössen von Neutronensternen.'],
    {
      found: 'Supernova beobachtet am 4. Juli 1054 in China. Nebel: John Bevis, 1731',
      law: ['Drehimpulserhaltung', 'Zieht eine Eiskunstläuferin die Arme an, dreht sie sich schneller. Schrumpft ein Sternkern von der Grösse der Erde auf 20 km, wird aus einer gemächlichen Drehung eine in Millisekunden.'],
      elems: ['H', 'He', 'O', 'S', 'Fe', 'Ni'],
    },
  ),
  M(
    'sgra',
    'Sagittarius A*',
    'loch',
    19,
    'orion',
    'horizont',
    '#ff9a3c',
    'rund 26 700 Lichtjahre · RA 17h 45m 40s · Dek −29° 00′ 28″',
    [
      ['Masse', '4,3 Millionen Sonnen'],
      ['Ereignishorizont', 'rund 25 Millionen km Durchmesser'],
      ['Ort', 'Zentrum der Milchstrasse'],
    ],
    ['Im Zentrum der Milchstrasse sitzt ein Schwarzes Loch mit der Masse von 4,3 Millionen Sonnen.', 'Der Stern S2 umrundet es in 16 Jahren und erreicht dabei 2,5 % der Lichtgeschwindigkeit.', 'Das Licht, das wir heute von dort sehen, ist losgeflogen, als auf der Erde die letzte Eiszeit auf ihrem Höhepunkt war.'],
    {
      found: 'Radioquelle: Bruce Balick und Robert Brown, 1974. Nobelpreis 2020 für Reinhard Genzel und Andrea Ghez. Erstes Bild: Event Horizon Telescope, 12. Mai 2022',
      law: ['Schwarzschild-Radius', 'r = 2·G·M/c². Wird eine Masse kleiner als dieser Radius gepresst, entkommt ihr nichts mehr, auch kein Licht. Für die Erde wären das 9 Millimeter.'],
      elems: ['H', 'He'],
    },
  ),
];

export const BODY = Object.fromEntries([HOME, ...BODIES].map((b) => [b.id, b])) as Record<string, Body>;
/** höchste Stufe im Katalog */
export const TIER_MAX = Math.max(...BODIES.map((b) => b.tier));
/** letzter Ort im Sonnensystem auf der Hauptroute: dahinter liegen die Sterne */
export const EDGE = 'voyager1';

/** Raum-Index (ab 0), an dem die Etappe zu diesem Ziel beginnt und endet */
export const stageStart = (b: Body): number => b.tier * 5;
export const stageEnd = (b: Body): number => b.tier * 5 + 4;

/** Ziele, die von den entdeckten Orten aus erreichbar sind (die Erde gilt immer als entdeckt) */
export const reachable = (found: readonly string[]): Body[] => BODIES.filter((b) => b.from === HOME.id || found.includes(b.from));
/** nächstes unentdecktes Ziel der Hauptroute */
export const nextMain = (found: readonly string[]): Body | undefined => BODIES.find((b) => b.main && !found.includes(b.id));
/** Abstecher, die von einem Ort ausgehen */
export const sideOf = (id: string): Body[] => BODIES.filter((b) => !b.main && b.from === id);

/** Belohnung für eine erste Entdeckung: Credits wachsen mit der Stufe, Hauptziele geben ein Fragment mehr */
export const DISCOVER = { cr: 300, crTier: 250, frag: 1, fragMain: 1 };
export const discoverCr = (b: Body): number => DISCOVER.cr + DISCOVER.crTier * b.tier;
export const discoverFrags = (b: Body): number => DISCOVER.frag + (b.main ? DISCOVER.fragMain : 0);

/** Alle im Katalog nachgewiesenen Elemente, für die Elemententafel im Logbuch */
export const ELEMS: Record<string, string> = {
  H: 'Wasserstoff',
  He: 'Helium',
  C: 'Kohlenstoff',
  N: 'Stickstoff',
  O: 'Sauerstoff',
  Ne: 'Neon',
  Na: 'Natrium',
  Mg: 'Magnesium',
  Al: 'Aluminium',
  Si: 'Silizium',
  P: 'Phosphor',
  S: 'Schwefel',
  Cl: 'Chlor',
  Ca: 'Kalzium',
  Ti: 'Titan',
  Fe: 'Eisen',
  Ni: 'Nickel',
  Cu: 'Kupfer',
  Au: 'Gold',
  U: 'Uran',
  Pu: 'Plutonium',
};
/** Elemente, die an den entdeckten Orten nachgewiesen sind */
export function elemsFound(found: readonly string[]): string[] {
  const s = new Set<string>(HOME.elems);
  for (const id of found) for (const e of BODY[id]?.elems ?? []) s.add(e);
  return Object.keys(ELEMS).filter((e) => s.has(e));
}

/** Übersetzung eines Eintrags (src/lang/en-cosmos.ts): nur die Texte, Zahlen und Verknüpfungen bleiben */
export type BodyText = Partial<Pick<Body, 'name' | 'dist' | 'data' | 'found' | 'visit' | 'facts' | 'law' | 'sites'>>;

/** Periodensystem: Symbole nach Ordnungszahl (Index + 1) */
export const PSE = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
/** Platz in der Tafel: [Zeile, Spalte] ab 1. Lanthanoide und Actinoide stehen in Zeile 8 und 9. */
export function psePos(z: number): [number, number] {
  if (z === 1) return [1, 1];
  if (z === 2) return [1, 18];
  if (z <= 10) return [2, z <= 4 ? z - 2 : z + 8];
  if (z <= 18) return [3, z <= 12 ? z - 10 : z];
  if (z <= 36) return [4, z - 18];
  if (z <= 54) return [5, z - 36];
  if (z <= 56) return [6, z - 54];
  if (z <= 71) return [8, z - 54];
  if (z <= 86) return [6, z - 68];
  if (z <= 88) return [7, z - 86];
  if (z <= 103) return [9, z - 86];
  return [7, z - 100];
}

/** Sprungadresse: 6 Zeichen aus 16, fest je Ort. So wählt das Tor sein Ziel an. */
export function address(id: string): number[] {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  const out: number[] = [];
  for (let k = 0; k < 6; k++) {
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995);
    let g = (h >>> 8) & 15;
    while (out.includes(g)) g = (g + 1) & 15;
    out.push(g);
  }
  return out;
}
