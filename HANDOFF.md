# Handoff: Space Explorer X

Mobiler Weltraum-Shooter ohne Ende: Du fliegst ein Schiff durch offene Sektoren voller Sonden zu echten Zielen im All. Man spielt, um zu entdecken, zu farmen und stärker zu werden. Technik und Pixel-Look stammen aus DBX.

Die Wurzeln liegen bei XBlaster (Bigpoint, 2006 bis 2014): ein Fahrzeug wählen, Beute aufschiessen, aufrüsten. Übernommen sind Mechaniken, nicht Namen, Grafik oder Texte (`docs/VORBILD-XBLASTER.md`). Seit der Generalrevision im Dezember 2026 ist das Spiel ein Raumflug und heisst Space Explorer X (Arbeitstitel war A1X, das Kürzel bleibt im Code): Schiffe statt Mechs, Sektoren statt Räume, ein Bordgeschütz und drei Systeme statt einer Waffenleiste, Asteroiden statt Kisten, ein Wurmloch statt einer Schleuse. Im Code heissen die Dinge weiter `mech`, `room`, `crate`, `gate` (siehe `GLOSSARY.md`).

## 1. Technik: von DBX übernehmen

Gleiche Basis wie DBX (Repo BanioX/DBX, Zweig `claude/ascii-neustart`):
- Vite, TypeScript strict, Canvas 2D, Smartphone zuerst, PWA
- Sprite Stacking aus Voxel-Rezepten (`mk()`, `rot()`, 16 Richtungen)
- Pixel-Look mit k = 2, Licht pro Pixel

Diese Dateien als Startpunkt kopieren und anpassen:

| DBX-Datei | Zweck | Anpassung |
|---|---|---|
| `render2.ts` | Pixel-Renderer, Licht, Effekte | Effekte für Plasma, Raketen und Säure dazu |
| `terrain.ts` | Höhenkarte, Wegfeld | übernehmen |
| `gen.ts` | Raum-Generator mit Erreichbarkeitsprüfung | offene Sektoren, Wächter alle 5 Sektoren, Wurmloch als Ausgang, Asteroiden |
| `themes.ts` | Farben, Licht, Partikel | Farbwelten der Reiseziele |
| `input.ts` | Joystick, MOBA-Knöpfe | Feuerknopf, Schild, Ausweichen, Verwandlung, Begleiter |
| `models.ts` | Voxel-Modelle | alles neu: Sonden, Bosse, Asteroiden; die Schiffe stehen in `heroes.ts` |
| `game.ts` | Spielschleife, KI, Treffer | Waffen, Drops und Wirtschaft neu |

Regeln:
- Vor jedem Commit `npx tsc --noEmit && npm run build` ausführen; nur committen, wenn beides fehlerfrei durchläuft.
- Keine fremden Assets, Namen oder Figuren aus Spielen oder Filmen. Der Stil darf an Weltraum- und Science-Fiction-Filme erinnern, kopiert wird nichts.
- Datengetrieben: Waffen, Gegner, Schiffe und Sektoren stehen als Daten in eigenen Dateien.
- Mobil 60 FPS.

## 2. Spielablauf (Reise und Farm-Schleife)

1. **Hangar:** Schiff wählen, auf der Sternenkarte das nächste Reiseziel ansehen, aufbrechen.
2. **Etappe:** Fünf Sektoren bis zum Ziel. Jeder Sektor hat eine Quote an Sonden (40 im ersten, 52 in Sektor 11, 90 in Sektor 31). Sie springen in Wellen herein. Ist die Quote zerstört, reisst das Wurmloch oben in der Mitte auf. Nebenbei Asteroiden aufschiessen. Der Zielkörper wächst im Hintergrund mit jedem Sektor. Nach jedem Sektor kommt sofort ein Modul, nur für diesen Lauf.
3. **Wächter der Etappe:** Im fünften Sektor wartet ein Boss. Sein Sieg hebt die höchste Waffenstufe um 2.
4. **Ankunft:** Der Ort steht jetzt im Logbuch, mit Datenblatt, Fakten und einem Grundsatz aus Physik oder Mathematik. Dann die Wahl: weiterreisen (Module, Sterne und Leben bleiben) oder rasten (Hangar, volle Reparatur, die Module enden).
5. **Zerstört:** Das Schiff steht wieder an der letzten Raststätte. Credits, Fragmente und EXP bleiben, verloren geht nichts.
6. **Hangar:** Credits, Baupläne und Skillpunkte ausgeben, dann die nächste Etappe.

Reiseziele, Route und Abstecher stehen in `src/cosmos.ts`, die Karte und die Ankunft in `src/nav.ts`, der Ablauf im Lauf in `src/game.ts` (`startRun(…, dest)`, `travel()`, Phase `arrived`).

## 3. Die Schiffe

Am Anfang wählt man ein Schiff, geschenkt. Die anderen baut man mit Bauplänen (aus Siegen). Falke, Weber, Brecher, Bohrer, Bastion, Kryo, Prisma brauchen vorher einen Erfolg. Jedes Schiff fliegt anders (Tempo, Drehen, Trägheit, Ausweichen), bringt sein eigenes Bordgeschütz ab Werft mit, hat drei eigene Systeme und eine Verwandlung. Die Voxel-Modelle (normal und verwandelt) stehen in `src/heroes.ts`, Panzerteile kommen mit der Schiffsstufe dazu.

| Schiff | Flugart | Rolle | Bordgeschütz ab Werft | Systeme | Verwandlung |
|---|---|---|---|---|---|
| **Schwinge** | wendig | leichter Jäger, dreht sofort, kurze Schubstösse zum Ausweichen | Impulslaser | Lichtbogen, Hartlicht-Klingen, Satellitenschlag | Klingenform: Lichtklingen fahren aus, Lichtbögen springen von selbst auf Sonden |
| **Kanonenboot** | träge | schwer gepanzert, dreht träge, rammt beim Schubstoss | Massetreiber | Sprengkapsel, Druckwelle, Ätzbombe | Belagerung: fährt Werfer aus, Sprengkapseln hageln auf alles in Reichweite |
| **Träger** | gleitet | Drohnenträger, gleitet lange nach | Ionenrepetierer | Magnetminen, EMP-Puls, Drohnenschwarm | Schwarmträger: Ring aus Drohnenbuchten, laufend neue Jagddrohnen |
| **Falke** | rast | Abfangjäger, sehr schnell, wenig Panzerung, Nachbrenner als Ausweichen | Spulenkanone | Nadelwerfer, Schwerkraftsenke, Sprengkette | Jagdflug: Schwingen klappen aus, Nadelsalven auf alles in der Nähe |
| **Weber** | huscht | Netzleger, säurefest, schneller Satz als Ausweichen | Plasmawerfer | Fangnetz, Brutkapseln, Ätzstachel | Brutmutter: Brutsack am Rumpf, laufend neue Schwärmer |
| **Brecher** | wuchtig | Rammschiff, sehr schwer, nimmt 15 % weniger Schaden, Ausweichen ist ein Rammstoss | Schrapnellwerfer | Rammsporn, Fangharpune, Glutkugel | Bollwerk: Panzerplatten und Glutofen, laufend Druckwellen um das Schiff |
| **Bohrer** | taucht | Bergbauschiff, taucht beim Ausweichen in den Subraum, dort unverwundbar, bricht mit einer Schockwelle wieder aus | Plasmaschneider | Bohrkopf, Kristalldorn, Subraum-Mine | Kristallsturm: Kristalldornen brechen laufend bei Sonden in der Nähe aus |
| **Bastion** | treibt | fliegende Festung, langsam, setzt Wachsatelliten aus. Treibt sie kurz still, verankert sie sich: +30 % Schaden, 30 % weniger Schaden genommen | Torpedowerfer | Wachsatellit, Belagerungsgeschütz, Schildwand | Festung: Geschütze feuern von selbst auf die nächsten Sonden, Wachsatelliten schiessen doppelt so schnell |
| **Kryo** | driftet | Kometenschiff, kühlt mit jedem Treffer. Gefrorene nehmen mehr Schaden und zerspringen. Ausweichen hinterlässt eine Eisspur | Partikelkanone | Frostlanze, Eissplitter, Kältefeld | Eiszeit: Kältewellen kühlen alles in der Nähe, Eissplitter fliegen rundum |
| **Prisma** | springt | Lichtsegler, Lichtsprung statt Ausweichen, Spiegeldrohnen lenken Strahlen um | Rotationslaser | Lichtstrahl, Spiegelscheibe, Brennglas | Lichtkrone: Strahlen schiessen von selbst auf die nächsten 3 Sonden, Spiegel lenken mit |

Weitere Ideen stehen in `docs/ROADMAP.md`.

## 4. Waffen: ein Bordgeschütz und drei Systeme

- **Bordgeschütz:** die eine Waffe auf dem Feuerknopf. Elf gibt es, für alle Schiffe. Jedes Schiff bringt eins ab Werft mit; im Hangar tauschst du es je Schiff gegen ein anderes, das du hast (`MechDef.main`, `save.mains`, `mainOf()`).
- **Systeme:** die drei eigenen Waffen des Schiffs. Sie feuern von selbst, sobald eine Sonde in Reichweite ist, laden 2-mal so lang und machen 75 % des Schadens (`SYS`). Das erste System kommt mit dem Schiff, das zweite und dritte kosten Credits (6 500 und 9 000) und brauchen Pilot 10 und 14.
- **Keine Munition, keine Waffenleiste.** Nichts wird gewechselt, nichts nachgekauft.
- **Vier Familien** mit fester Farbe und eigenem Bild: Licht (weit, genau, durchschlägt), Plasma (Fläche, Schaden über Zeit), Masse (Wucht, stösst weg, Explosion), Feld (Kette, Kontrolle, Sog).
- **Stufen 1–10** pro Waffe. Jede Stufe gibt +15 % Schaden, die Reichweite wächst von 75 % auf 100 %. Die höchste erlaubte Stufe steigt mit jedem Sieg über einen Wächter der Etappe um 2.
- **Drei Formen pro Waffe:** Basis (Stufe 1–4), Erweitert (ab Stufe 5, neues Verhalten), Augmentiert (Stufe 10: eines von 2 Augmenten für je 6 Fragmente, hat man beide, wechselt man kostenlos).
- **Kaufen:** Ein Bordgeschütz kostet Credits und braucht eine Pilotstufe und Boss-Siege (`UNLOCK`). Mit dem passenden Schiff kommt es ohne Kauf.

**Bordgeschütze**

| Waffe | Familie | Basis | Erweitert (ab 5) | Augment A | Augment B | Preis | braucht | ab Werft auf |
|---|---|---|---|---|---|---|---|---|
| Impulslaser | Licht | kurzer Lichtimpuls, mittlere Reichweite | Doppelimpuls: zwei Impulse kurz nacheinander | Dreifachimpuls: 3 Impulse nacheinander | Hartlicht: Impulse durchschlagen 2 Sonden und lassen sie trudeln | frei | von Anfang an | Schwinge |
| Massetreiber | Masse | schweres Projektil, kurze Reichweite, stösst zurück | Splitterkern: 3 Projektile im engen Fächer, Sonden trudeln | Wuchtkern: ein schweres Projektil, wirft weit zurück | Thermitkern: Projektile überhitzen | 400 | Pilot 1 | Kanonenboot |
| Ionenrepetierer | Feld | Dauerfeuer aus Ionenbolzen, kurze Reichweite, streut | Fokusspule: streut weniger, durchschlägt 1 Sonde | Heisse Ionen: jeder 4. Schuss überhitzt | Schwere Ionen: +40 % Schaden, Treffer bremsen | 1 000 | Pilot 2 | Träger |
| Spulenkanone | Masse | weit, schnelle Einzelschüsse | durchschlägt 1 Sonde, feuert schneller | Splittermantel: Treffer zerspringen in 3 Splitter | Wolframkern: durchschlägt 3 Sonden, +20 % Schaden | 1 500 | Pilot 3 | Falke |
| Partikelkanone | Feld | sehr weit, langsam, schwerer Einzelschuss | durchschlägt 3 Sonden, lädt schneller | Resonanz: 25 % Chance auf dreifachen Schaden | Zerfallskern: Explosion am ersten Ziel | 3 000 | Pilot 6, 1 Boss-Siege | Kryo |
| Plasmaschneider | Plasma | kurze Plasmaklinge vor dem Bug, Dauerschaden | Doppelklinge: breiter, bremst Sonden | Funkenflug: Funken springen auf 2 Sonden über | Sogklinge: zieht Sonden heran, jeder Treffer repariert dich | 3 500 | Pilot 7, 1 Boss-Siege | Bohrer |
| Rotationslaser | Licht | Dauerfeuer, wird heiss | Doppellauf, weniger Hitze | Hitzestau: je heisser, desto mehr Schaden | Kühlschleife: überhitzt nie, Strahlen durchschlagen | 5 000 | Pilot 8, 1 Boss-Siege | Prisma |
| Schrapnellwerfer | Masse | kurz, Fächer aus 6 Splittern | 9 Splitter, Sonden trudeln | Querschläger: Splitter prallen ab und durchschlagen | Glutsplitter: Splitter überhitzen | 5 000 | Pilot 11, 2 Boss-Siege | Brecher |
| Plasmawerfer | Plasma | grüner Plasmabolzen, mittlere Reichweite | Doppelschuss, durchschlägt 1 Sonde | Ätzplasma: Treffer hinterlassen eine Ätzwolke | Überladung: jeder 4. Schuss: grosse Plasmakugel | 6 000 | Pilot 12, 2 Boss-Siege | Weber |
| Torpedowerfer | Masse | weit, zielsuchend | Salve aus 3 Torpedos | Schwarmsalve: 7 kleine Torpedos | Schwertorpedo: ein schwerer Torpedo, riesige Explosion | 9 000 | Pilot 16, 3 Boss-Siege | Bastion |
| Schienenkanone | Masse | sehr weit, durchschlägt alles | lädt schneller, bricht Schilde | Doppelschiene: zwei parallele Strahlen | Glutspur: reisst eine glühende Spur auf | 12 000 | Pilot 20, 4 Boss-Siege | – |

**Systeme je Schiff**

| Schiff | System 1 | System 2 | System 3 |
|---|---|---|---|
| Schwinge | Lichtbogen (Feld): Bogen springt auf 2 Sonden | Hartlicht-Klingen (Licht): Klingen kreisen 3 s um dich | Satellitenschlag (Licht): ein Begleitsatellit feuert auf die Markierung am Ziel |
| Kanonenboot | Sprengkapsel (Masse): Kapsel fliegt zum Ziel und explodiert | Druckwelle (Feld): Ring um dich, stösst weg | Ätzbombe (Plasma): fliegt durch alles, hinterlässt eine Ätzwolke |
| Träger | Magnetminen (Masse): Mine, explodiert bei Nähe | EMP-Puls (Feld): lähmt alle in der Nähe, löscht Geschosse | Drohnenschwarm (Masse): 4 Kampfdrohnen suchen ihr Ziel |
| Falke | Nadelwerfer (Masse): 5 Nadeln im Fächer, stecken fest und zünden nach 0,8 s | Schwerkraftsenke (Feld): Senke am Ziel zieht Sonden 2 s an | Sprengkette (Masse): 5 Ladungen zünden in einer Linie bis zum Ziel |
| Weber | Fangnetz (Feld): Netz am Ziel, fesselt Sonden 1,5 s | Brutkapseln (Plasma): 3 Kapseln, aus jeder schlüpft ein Schwärmer, sucht sein Ziel und platzt | Ätzstachel (Plasma): langer Stachel durchschlägt alle, zersetzt |
| Brecher | Rammsporn (Masse): schwerer Stoss nach vorn, wirft zurück, lähmt kurz | Fangharpune (Masse): Harpune trifft und reisst die Sonde zu dir | Glutkugel (Plasma): grosse Glutkugel fliegt langsam durch alles, zieht eine Glutspur, Explosion am Ende |
| Bohrer | Bohrkopf (Masse): Bohrer vorn, Dauerschaden, bremst | Kristalldorn (Feld): Kristalldornen wachsen in einer Reihe bis zum Ziel, schleudern und lähmen | Subraum-Mine (Feld): taucht durch den Subraum zur nächsten Sonde und bricht dort aus |
| Bastion | Wachsatellit (Licht): setzt einen Satelliten aus, der 12 s lang feuert (2 gleichzeitig) | Belagerungsgeschütz (Masse): schwere Granate, grosse Explosion am Ziel | Schildwand (Feld): Energiewand vor dir hält 6 s lang Sonden und ihre Schüsse auf |
| Kryo | Frostlanze (Feld): Eisspeer durchschlägt 2 Sonden und kühlt stark | Eissplitter (Masse): Fächer aus 7 Eissplittern, kurz, jeder kühlt | Kältefeld (Feld): Feld am Ziel kühlt und bremst alles darin 4 s lang |
| Prisma | Lichtstrahl (Licht): gerader Lichtstrahl bis zur ersten Sonde, Spiegel lenken ihn auf weitere um | Spiegelscheibe (Licht): Spiegeldrohne kreist 10 s um dich und lenkt deine Strahlen um (2 gleichzeitig) | Brennglas (Licht): gebündelter Strahl, wird auf demselben Ziel immer heisser (bis dreifach) |

Alle Werte, Formen und Augmente: `src/arsenal.ts` und das Wiki (`wiki/waffen.md`).

## 4b. Kampf-Systeme

Alle Werte stehen als Konstanten in `src/arsenal.ts` (`PLAYER`, `SYS`, `FIRE_PACE`, `KILL_*`, `OVER`, `ULT`, `MECH_LVL`, `STAR`) und `src/foes.ts` (`FOE_HP`, `FOE_DMG`).

- **Klein anfangen:** Dein Schiff macht 50 % des Datenblatt-Schadens und hat 50 % Leben (`PLAYER`). Stärker wird es über Waffenstufen, Schiffsstufen, Pilot-Skills und Werkstatt.
- **Schiffsstufen 1–10:** je Stufe +8 % Leben und +1,5 % Tempo. Auf Stufe 4 und 8 kommen Panzerteile ans Modell.
- **Grundtempo:** alle Waffen feuern mit 88 % des Datenblatt-Tempos (`FIRE_PACE`).
- **Kill-Kombo:** Abschüsse kurz hintereinander zählen weiter und geben etwas Schaden dazu.
- **Sterne:** Im Lauf sammelt jede der vier Waffen Sterne (bis 5), aus Abschüssen oder Waffenkernen. Systeme sammeln langsamer.
- **Durchbruch:** Bordgeschütz oder erstes System mit 5 Sternen wird beim Räumen zu einer neuen Waffe, nur für diesen Lauf (`EVOS`, 21 Stück, z. B. Impulssturm, Donnerkern, Ionensturm, Fernfokus). Entdeckte zählen zur Sammlung.
- **Waffenfund:** Ein anderes Bordgeschütz treibt im Feld und ersetzt das eigene für diesen Lauf.
- **Verwandlung** (Taste R oder eigener Knopf): 5 s lang feuern Bordgeschütz und Systeme 2-mal so schnell, dazu mehr Schaden, weniger erlittener Schaden, mehr Tempo, ein eigenes Modell und eine eigene Dauerattacke je Schiff.
- **Overdrive** (Boost aus der Beute): 6 s mehr Schaden und schnelleres Feuer.
- **Pause:** Knopf oben rechts, Escape oder P. Das Spiel hält auch an, wenn die App in den Hintergrund geht. „Runde beenden“ führt zurück in den Hangar, die Beute bleibt.

## 5. Schild

- Mit der **Leertaste**, am Handy mit einem eigenen Knopf.
- Blockt **3 Sekunden** lang allen Schaden, danach Abklingzeit.
- Dauer und Abklingzeit lassen sich mit Skillpunkten verbessern.

## 6. Gegner und Abwechslung

- **Alle Gegner fliegen.** Es sind Sonden, Drohnen, Satelliten und Fregatten eines Maschinenschwarms: Jägersonde, Schildsonde, Rammsonde, Sturzdrohne, Plasmadrohne, Zangensonde, Raketenfregatte, Suchmine, Sperrsatellit, Lanzensonde, Störsonde, Wartungsdrohne, Trägersonde, Splitterling, Schirmdrohne, Kreuzer, Kristallherz, Schmelzwerk, Muttersonde, Leerengreifer, Belagerer. Daten in `src/foes.ts`, Modelle in `src/models.ts`.
- **Schwarm** (`src/swarm.ts`): Quote je Sektor, Wellen mit einem Aufblitzen 0,55 s vor dem Sprung, höchstens 10 bis 30 Sonden zugleich (für 60 FPS gemessen). Eine Sonde im Schwarm ist einzeln schwach (im ersten Sektor halbes Leben, ein Drittel Schaden) und gibt weniger Credits und EXP, dafür kommen viele. Elite ist je Sonde seltener, höchstens 3 zugleich, und so zäh wie früher. Im Sektor eines Wächters zählt nur er, dazu kommt etwas Geleit. Dauert ein Sektor länger als 80 s, kommt nur noch Kleinzeug.
- **Störungen** (`DEBUFF` in `foes.ts`), jede mit Vorwarnung, Ausweichen oder Schild verhindert sie: Betäubung, Gestört (Waffen laden halb so schnell), Fangnetz (bremst), Giftwolke.
- **Klügere Gegner** (`SMART`): Fernkämpfer weichen zur Seite, wenn du auf sie zielst; Nahkämpfer kommen von der Seite; Schützen halten vor.
- **Spielleiter** (`DIRECTOR`): Der Druck steigt nach Sektoren fast ohne Schaden und je Sektor über dem Rekord, er sinkt nach knappen Sektoren. Mehr Druck heisst mehr Elite, häufigere Angriffe, genaueres Vorhalten und Rudel. Die Stufe steht neben dem Sektornamen.
- **Plasma** in vier Farben mit eigener Wirkung: Violett sucht das Ziel, Grün ätzt über Zeit, Rot fliegt schnell und gerade, Blau bremst.
- **Elite:** Je tiefer, desto öfter. Sie leuchten, tragen ihren Namen und geben mehr Beute und Fragmente. Eigenschaften: Gepanzert, Überladen, Barriere, Explosiv, Teilend, Selbstheilend, Getarnt, Saugend, Giftig.
- **Sektor-Lagen:** Sonderregeln einzelner Sektoren, z. B. Stromausfall, Elite-Trupp, Schwarm, Lager, Überladung, Nachschub.
- **Wächter der Etappe** (`BOSSES` in `src/gen.ts`), im fünften Sektor, in fester Folge: Schmelzwerk, Muttersonde, Belagerer, Leerengreifer, Kreuzer, Kristallherz. Jeder ist ein Konstrukt des Schwarms, das zu seinen Angriffen passt. Spätere tragen eine Elite-Eigenschaft. Sektor 50 ist der Leitkern (End-Boss, vier Phasen).
- **Wächter** in Sektor 3, 13, 23 … (`MINIS`): Rammbock, Artillerieplattform, Relaisknoten. Zwischenboss mit Lebensbalken, wacht auf, wenn du nah kommst.
- **Rivale** in Sektor 8, 18, 28 …: ein anderes Schiff 1 gegen 1, mit Bordgeschütz, Systemen, Schild, Ausweichen und Verwandlung (`src/rivals.ts`). Gibt Baupläne.
- **Skillpunkt je Sieg:** Jeder Boss und jeder Wächter gibt beim ersten Sieg je Sektor-Nummer 1 Skillpunkt (`bossSp` in `src/meta.ts`).
- **Jeder Lauf ist neu:** Die Sektoren entstehen bei jedem Start aus einem neuen Startwert.

## 7. Beute

| Quelle | Inhalt |
|---|---|
| Sonden | Credits als Chips, EXP; selten Reparatur-Kit oder Boost (Overdrive, Turbo, Nanoschild) |
| Elite | mehr Credits, öfter ein Fragment. Spätestens nach einigen Elite ohne Fragment kommt sicher eins (Pity). |
| **Erzasteroid** | wenig Credits, 1 Wurf auf die Beutetabelle |
| **Reicher Asteroid** | mehr Credits, 2 Würfe |
| **Geode** (selten) | viele Credits, 3 Würfe, immer Fragmente und ein Kern (sofort ein Modul) |
| **Gasbrocken** | explodiert beim Zerstören und trifft alle, auch dich |
| Wächter der Etappe | viel Credits und EXP, mehrere Fragmente, Kern, Reparatur |
| Wächter | Credits und EXP, Fragment, Reparatur, Waffenfund, Waffenkern, Modul mit Boss-Chancen |

- Asteroiden mit Beute haben Erzadern und leuchten nach ihrem wichtigsten Inhalt: grün Reparatur, rot Boost, violett Fragmente. Graue Felsen sind nur Deckung.
- Welche Stufe ein Asteroid hat, hängt von Tiefe, Glück (Werkstatt) und Sektor-Lage ab. Alle Tabellen stehen in `src/loot.ts`.
- Credits treiben als Chips, der Magnet zieht sie an. Nach dem Räumen werden alle Wertsachen eingesaugt.
- Die Minimap zeigt Asteroiden in der Farbe ihrer Stufe, Geoden blinken.

## 8. Wirtschaft (im Hangar)

| Währung | Quelle | Wofür |
|---|---|---|
| **Credits** | Sonden, Asteroiden, Bosse, Erfolge | Bordgeschütze, Systeme 2 und 3, Waffenstufen, Schiffsstufen, Werkstatt |
| **Baupläne** | nur Siege: Boss (erstes Mal), Duell, Leitkern | Schiffe (3 bis 5), Chips (2 bis 4) |
| **EXP / Skillpunkte** | Sonden, Asteroiden, erster Sieg je Boss und Wächter | Pilot-Skills, Begleiter, danach ohne Ende die Kalibrierung |
| **Fragmente** | Elite, Bosse, Geoden, Erfolge | Augmente auf Stufe 10 |

## 9. Bedienung

- **Handy:** links ziehen = fliegen, Feuerknopf halten = feuern (zielt selbst), halten und ziehen = zielen, Schild-Knopf, Ausweich-Knopf, Verwandlung, Begleiter-Knopf (Ring in der Farbe des Begleiters). Über den Knöpfen zeigen drei Ringe, wie weit die Systeme geladen sind. Minimap antippen = gross.
- **Tastatur:** WASD, Maus zielt und feuert (oder J und Enter), Leertaste Schild, Shift oder K ausweichen, R oder L Verwandlung, F oder C Begleiter, Escape oder P Pause.
- **Gamepad** (Standard-Belegung): linker Stick fliegen, rechter Stick zielen, RT/LT feuern, A ausweichen, B Schild, X Begleiter. Im Hangar geht das Gamepad noch nicht (Pflicht für das Steam Deck, siehe `docs/RELEASE.md`).
- **Geheimcode** (Einstellungen oder `#admin=CODE`): schaltet die Admin-Werkzeuge frei. Im Code steht nur der SHA-256-Hash (`ADMIN_HASH` in `src/meta.ts`), der Code selbst steht nirgends im Repo.

## 10. Sektoren und Wegfindung

- Ein Sektor ist ein offenes Feld ohne Boden, Wände und Abgründe (`src/gen.ts`, `src/rooms.ts`). Der Start liegt unten, das Wurmloch oben in der Mitte. Deckung geben graue Felsen, Wracks und Bojen.
- Der Hintergrund (`src/backdrop.ts`) zeigt Sterne, Nebel in der Farbwelt des Ziels und das Reiseziel selbst, das mit jedem Sektor der Etappe wächst.
- Schiffe fliegen mit Schub und Trägheit und ziehen Triebwerksspuren. Es gibt keinen Laufzyklus und keine Bodenschatten.
- Wegfeld zum Schiff und Flussfeld zum Wurmloch (`src/terrain.ts`). Fernkämpfer ohne Sichtlinie suchen sich einen Weg.
- Zum Wurmloch führen: blaue Pfeile im Feld, ein Randpfeil mit Distanz, der Pfad auf der Minimap und die Anzeige der restlichen Sonden.
- Sonden-Wegweiser: Ist länger keine Sonde auf dem Bild, zeigen rote Pfeile den Weg zur nächsten, dazu ein Randpfeil mit Distanz (`hunt()` in `game.ts`, `HUNT`).

## 11. Wiederspielwert

| System | Datei | Kurz |
|---|---|---|
| **Lauf-Module** | `src/mods.ts` | Nach jedem geräumten Sektor kommt sofort ein zufälliges Modul, ohne Pause und ohne Wahl. Nur für diesen Lauf. 21 Module in 3 Seltenheiten, nach Bossen seltenere. Kühlmantel, Sprungfeder und Reflexpanzer kommen erst mit einem Erfolg in den Vorrat. |
| **Werkstatt** | `src/workshop.ts` | Dauerhafte Verbesserungen für Credits. Kampf-Systeme: Wandlungskern, Dynamo, Zwillingskammer, Schulterwerfer, Zielprozessor, Nanoreparatur, Schildnova. Beute und Lauf: Magnetspule, Kreditscanner, Glücksmodul, Bergung, Startmodul, Reserve-Kern. |
| **Farbwelten und Relikte** | `src/themes.ts` | Jedes Reiseziel hat seine eigene Farbwelt mit eigenem Licht. Relikte fallen von den Wächtern der Etappen und wirken dauerhaft, mit Stufen (`rel` sagt, welches Relikt dort fällt). |
| **Übertaktung** | `src/workshop.ts` | Freiwillig härter, Stufe 0–10: je Stufe +15 % Leben, +10 % Schaden, +12 % Beute, +3 % Elite. Ein Boss-Sieg auf der höchsten Stufe schaltet die nächste frei. |
| **Tageslauf** | `src/game.ts` | Startwert aus dem Datum, für alle gleich, Bestwert je Tag |
| **Erfolge** | `src/feats.ts` | 71 Ziele in 5 Gruppen (Kampf, Tiefe und Können, Bosse, Schiffe, Sammeln). Sie schalten frei: sieben Schiffe (zum Bauen), drei Lauf-Module, die Härtegrade, 8 Lackierungen, 16 Titel; dazu Credits und Fragmente. Freischaltungen wirken, sobald der Erfolg erreicht ist; Belohnungen gibt es beim Abholen. Später Steam-Achievements. |
| **Sammlung** | `src/meta.ts` (`collection`) | Das grosse Ziel: Durchschnitt aus Erfolgen, Schiffen, Waffen, Augmenten, Lackierungen, Durchbrüchen und Relikt-Stufen, in Prozent. |
| **Sterne und Waffenfunde** | `src/arsenal.ts` (`STAR`), `src/game.ts` | Im Lauf sammeln Bordgeschütz und Systeme Sterne (bis 5). Ein Waffenfund ersetzt das Bordgeschütz für diesen Lauf. |
| **Durchbrüche** | `src/arsenal.ts` (`EVOS`) | Bordgeschütz oder erstes System mit 5 Sternen wird beim Räumen zu einer neuen Waffe, nur für diesen Lauf. Entdeckte zählen zur Sammlung. |
| **Härtegrade** | `src/heat.ts` | 8 Erschwernisse vor dem Lauf, je Härte-Punkt +6 % Credits und EXP. Frei über Erfolge, nicht im Tageslauf. |
| **Ereignisse** | `src/events.ts` | Kraftschrein, Fluch-Altar, Händler-Drohne, Zeitschloss: im Sektor, durch kurzes Hineinfliegen, ohne Pause. |
| **Meisterschaft je Schiff** | `src/mastery.ts` | Stufe 1 bis 20 je Schiff: Meisterlack, Titel, Stern auf den eigenen Systemen, schnellere Verwandlung, Credits und Fragmente. |
| **Begleiter** | `src/companions.ts` | 6 Helfer-Bots (Sammler, Köder, Störbot, Taktgeber, Greifhaken, Frostbot), je Daueraktion und Fähigkeit, Stufen 1 bis 5 für Skillpunkte. Platz 1 mit Knopf, Platz 2 ab Pilot 12 löst von selbst aus. |
| **Wächter** | `src/gen.ts` (`MINIS`), `src/game.ts` (`miniAttack`) | Zwischenboss in Sektor 3, 13, 23 …, gibt beim ersten Sieg einen Skillpunkt. |
| **Rivalen-Duelle** | `src/rivals.ts`, `src/game.ts` (`rivalAI`) | In Sektor 8, 18, 28 … ein anderes Schiff 1 gegen 1, mit Bordgeschütz, Systemen, Schild, Ausweichen und Verwandlung. Zuerst Schiffe, die du noch nicht hast. Gibt Baupläne. |
| **Baupläne** | `src/meta.ts` (`bpWin`) | Zweite Währung nur aus Siegen, für Schiffe und Chips. So füllt Reichtum an Credits nicht alles auf. |
| **Kalibrierung** | `src/arsenal.ts` (`CAL`) | Skillpunkte ohne Ende, sobald alle Pilot-Skills voll sind, mit abnehmendem Ertrag. |
| **Chips** | `src/chips.ts` | Eine Regel für den ganzen Lauf, Vorteil mit Haken (Glaskanone, Kurzschluss, Gier, Schwarm, Jagdfieber, Sternenschmiede). Mit Bauplänen gebaut, ein Platz. |
| **Leitkern** | `src/game.ts` (`corePhase`) | End-Boss in Sektor 50 (danach alle 50 Sektoren): vier Phasen mit Angriffen aller Bosse, Störimpuls bei jedem Wechsel. Danach geht der Einsatz endlos weiter. |
| **Lackierungen** | `src/paints.ts` | Farbschemata für alle Schiffe, reine Optik |

## 12. Bezahlen (vorbereitet, nicht aktiv)

Siehe `docs/MONETARISIERUNG.md`. Kurz: Produktkatalog in `src/store.ts`, Plattform-Schicht in `src/platform.ts`, Besitz nie im Spielstand, nichts Kaufbares macht stärker.

## 13. Design-Sprache „Cockpit“

- Eine Akzentfarbe (Cyan). Datenfarben sind fest: Credits gelb, Fragmente violett, Gefahr rot. Seltene Module tragen Cyan, epische Gold.
- Abgeschrägte Ecken (clip-path), Orbitron in Grossbuchstaben für Titel, Monospace für alle Zahlen.
- SVG-Icons aus `src/icons.ts`, keine Emojis. Leben als Segmentleiste.
- Nur `transform` und `opacity` animieren, `100dvh`, `prefers-reduced-motion` beachten.

## 13b. Sprache und Updates

- Deutsch und Englisch in den Einstellungen (`src/i18n.ts`). Englisch ist zum Release vollständig, bis dahin startet das Spiel auf Deutsch.
- Wie neue Versionen entstehen und den Spielstand erhalten: `docs/UPDATES.md`.

## 13c. Start, Titel, Demo, Trailer

- **Intro** (`src/brand/`): das lebende Zeichen von ONESTRAND in voller Länge, gut 16 s (Band, Beschleuniger, Name, Strich, STUDIO). Beim ersten Start ohne Überspringen, danach antippbar. Lädt das Spiel selbst neu, steht nur kurz das stille Zeichen.
- **Titel** (`src/title.ts`): „Space Explorer“ über einem grossen X, darunter „Reise zu echten Orten im All“, Weiter oder Neues Spiel, Einstellungen, Über. Tastatur und Gamepad. Die Seite „Über das Spiel“ ist ein Entwurf; ein Abschnitt über den Entwickler kommt erst mit eigenen Worten.
- **Demo** (`npm run build:demo`, `src/demo.ts`): die Schwinge voll ausgebaut, bis Sektor 10, eigener Spielstand, eigener Cloudflare-Worker `a1x-demo`.
- **Trailer** (`scripts/trailer/`, Ergebnis in `media/trailer/`): 45 s in 16:9 und 9:16, Szenen aus dem echten Spiel, Musik im Code erzeugt. Das fertige Video zeigt noch das alte Spiel mit Mechs in Hallen; ein neuer Trailer vom Raumflug steht aus.

## 14. Nächste Schritte

1. Entscheidungen aus `docs/OFFENE-FRAGEN.md`.
2. Gamepad-Navigation im Hangar, UI-Skalierung für 1280×800.
3. Electron-Hülle mit Steamworks (App-ID 480 zum Testen).
4. Endgültiger Name des Spiels (Arbeitstitel der Neuausrichtung: „Milkyway Untold“), dann Titel, Manifest und Seitentexte.
5. Neuer Trailer vom Raumflug.
6. Nächstes Schiff aus `docs/ROADMAP.md`.
