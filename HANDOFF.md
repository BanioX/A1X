# Handoff: A1X (Arbeitstitel)

Mobiler Mech-Shooter im Stil von DBX, mit Mechs, Androiden und Cyborgs statt Rittern. Es gibt kein Ende: Man spielt, um zu farmen und stärker zu werden.

Die grösste Inspiration ist XBlaster (Bigpoint, 2006 bis 2014): Man wählt einen Mech, schiesst Kisten auf, kauft Munition und Ausrüstung und rüstet auf. Übernommen werden Mechaniken, nicht Namen, Grafik oder Texte. Was übernommen ist und was fehlt: `docs/VORBILD-XBLASTER.md`.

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
| `gen.ts` | Raum-Generator mit Erreichbarkeitsprüfung | Boss alle 5 Räume, Ausgang statt Tor, Kisten |
| `themes.ts` | Farben, Licht, Partikel | neue Themen: Fabrik, Reaktor, Schrottplatz, Labor, Serverhalle |
| `input.ts` | Joystick, MOBA-Knöpfe | Leiste mit 9 Slots, Schild-Knopf |
| `models.ts` | Voxel-Modelle | alles neu: Mechs, Drohnen, Geschütze, Kisten |
| `game.ts` | Spielschleife, KI, Treffer | Waffen, Drops und Wirtschaft neu |

Regeln:
- Vor jedem Commit `npx tsc --noEmit && npm run build` ausführen; nur committen, wenn beides fehlerfrei durchläuft.
- Keine fremden Assets, Namen oder Figuren aus Spielen oder Filmen. Der Stil darf an Mecha- und Cyborg-Filme erinnern, kopiert wird nichts.
- Datengetrieben: Waffen, Gegner, Mechs und Räume stehen als Daten in eigenen Dateien.
- Mobil 60 FPS.

## 2. Spielablauf (Farm-Schleife)

1. **Hangar:** Mech wählen, Waffen in Slots legen, Startpunkt wählen.
2. **Räume:** Gegner besiegen, Kisten aufschiessen, dann zum Ausgang. Es geht endlos weiter, jeder Raum wird härter.
3. **Boss:** In jedem 5. Raum, mit viel mehr EXP und Credits.
4. **Tod:** Man kommt zurück in den Hangar und **verliert nichts**. Alles Gesammelte bleibt.
5. **Hangar:** Credits und Skillpunkte ausgeben, dann den nächsten Lauf starten.

**Startpunkt (Vorschlag):** Raum 1 oder der Anfang jedes Abschnitts, dessen Boss schon besiegt ist (Raum 6, 11, 16 …). So kann man dort farmen, wo es sich lohnt.

## 3. Die Mechs

Am Anfang wählt man einen Mech. Die anderen baut man mit Bauplänen (aus Siegen); einige brauchen vorher einen Erfolg. Die Voxel-Modelle (normal und verwandelt) stehen in `src/heroes.ts`. Beim Bauen werden sie schlank und klein neu abgetastet (seitlich 72 %, `SLIM` in `src/models.ts`), Panzerteile kommen mit der Mech-Stufe dazu.

| Mech | Fortbewegung | Stärken | Schwächen | Verwandlung |
|---|---|---|---|---|
| **Android** | läuft wie ein Mensch | wendig, schnelle Ausweichschritte | wenig Panzerung | Klingenform: Lichtklingen am Rücken, Blitze springen auf Gegner |
| **Radpanzer** | rollt auf Rädern, Schwung, driftet | schnell geradeaus, viel Panzerung, rammt | träge Kurven | Belagerung: Werfer fahren aus, Granatenhagel |
| **Schwebe-Mech** | gleitet wie auf einer Magnetbahn | schwebt über kleine Abgründe, präzise | schwächerer Schild | Schwarmträger: Ring aus Drohnenbuchten |
| **Falke** | fliegt mit Trägheit | sehr schnell, Düsenstoss als Ausweichen | wenig Panzerung | Überschall: Schwingen klappen aus, Nadelsalven |
| **Weber** | krabbelt auf 6 Beinen | säurefest, springt beim Ausweichen über Abgründe | mittleres Tempo | Brutmutter: Brutsack, laufend Spinnlinge |
| **Brecher** | stampft, mit Lenkung | 210 Leben, 15 % weniger Schaden, Ausweichen ist ein Stampfer | langsam | Bollwerk: Panzerplatten, Glutofen, jeder Schritt bebt |
| **Bohrer** | gräbt | gräbt sich beim Ausweichen ein, am Ende ein Beben mit Felsstacheln; Bohrkopf, Erdstachel, Tunnelmine | kurze Reichweite | Beben: Felsstacheln brechen laufend unter Gegnern aus |
| **Bastion** | stapft | 190 Leben; steht er kurz still, geht er in Stellung (+30 % Schaden, −30 % erlittener Schaden); Wachturm, Mörser, Schutzwall | langsam | Festung: Stützen fahren aus, Mörser feuern von selbst, Türme doppelt so schnell |
| **Kryo** | schlittert | Kälte friert Gegner ein, Eingefrorene nehmen mehr Schaden und zerspringen; Frostlanze, Eissplitter, Kältefeld | wenig Leben, rutscht | Eiszeit: Kältewellen und Eissplitter rundum |
| **Prisma** | gleitet | Lichtsprung statt Ausweichen, Spiegeldrohnen lenken Strahlen um; Lichtstrahl, Spiegelscheibe, Brennglas | wenig Leben | Lichtkrone: Strahlen auf die nächsten 3 Gegner, Spiegel lenken mit |

Falke, Weber, Brecher, Bohrer, Bastion, Kryo und Prisma werden über Erfolge kaufbar. Dazu kommt ein Mech nur für den Admin, siehe Abschnitt 12. Weitere Ideen stehen in `docs/ROADMAP.md`.

## 4. Waffen: 6 Klassen und 3 eigene Waffen

- **Leiste:** horizontal oben links, in einer Linie **1 2 3 4 5 6 7 8 9**. Am Handy tippen, am PC die Tasten 1–9.
- **Es feuert immer nur eine Waffe.** Antippen wählt sie. Zwei zugleich gibt es nur in der Verwandlung (die zuvor gewählte feuert mit) oder mit dem späten Werkstatt-Upgrade Zweitarm.
- **Slot 1–6 sind Waffenklassen** für alle Mechs. Je Klasse rüstet man im Hangar eine Waffe aus: die Basiswaffe oder eine spätere, teure Variante.
- **Slot 7–9** sind die eigenen Waffen des Mechs.
- **Start:** nur die Pistole. Alles andere kostet Credits und braucht Vorgänger-Stufen, Pilotstufe und Boss-Siege (`UNLOCK`, `UNIQ_UNLOCK` in `src/arsenal.ts`).
- **Stufen 1–10** pro Waffe. Jede Stufe gibt **+15 % Schaden**, die Reichweite wächst von 75 % (Stufe 1) auf 100 % (Stufe 10). Die ersten Stufen sind billig, jede weitere kostet 1,6-mal so viel.
- **Drei Formen pro Waffe:**
  - **Basis:** Stufe 1–4.
  - **Erweitert:** ab Stufe 5, neues Verhalten.
  - **Augmentiert:** auf Stufe 10. Man wählt eines von **2 Augmenten**. Jedes kostet 6 **Fragmente** (Beute). Hat man beide, wechselt man kostenlos.
- **Seltenheit** (`RARE` in `src/arsenal.ts`): Standard (grau), Verbessert (grün), Selten (blau), Episch (violett), Legendär (orange), Mythisch (pink). Grundseltenheit nach Freischalt-Stufe: Pistole und Leichte Flinte Standard, Leichtes MG und Gewehr Verbessert, Sniper, Gatling und Kettensäge Selten, Streuflinte, Plasma, Raketen und Schiene Episch; eigene Mech-Waffen nach Slot 7/8/9 Verbessert, Selten, Episch. Erweitert hebt um 1, Augment um 2. Die Farbe steht am Rahmen der Waffenkarte, an jeder Form, in der Waffenleiste und im Wiki. Nur Anzeige, keine Werte.

**Waffenklassen (Slot 1–6)**

| Slot | Klasse | Basiswaffe | Erweitert (ab 5) | Augment A | Augment B | Varianten (spät) |
|---|---|---|---|---|---|---|
| 1 | Pistole | Pistole: Einzelschuss, mittlere Reichweite | Doppelschuss kurz nacheinander | Salvenpistole: 3 Kugeln | Panzerbrecher: durchschlägt 2, Taumeln | Plasma-Laser |
| 2 | Flinte | Leichte Flinte: Einzelschuss, kurz, mehr Wucht | Schrotkern: 3 Kugeln eng | Wuchtgeschoss: wirft weit zurück | Brandladung | Kettensäge, Streuflinte |
| 3 | Maschinengewehr | Leichtes MG: Dauerfeuer, kurz, streut | streut weniger, durchschlägt 1 | Leuchtspur: jeder 4. brennt | Schwerer Lauf: +40 %, bremst | – |
| 4 | Gewehr | Gewehr: weit, schnelle Einzelschüsse | durchschlägt 1, schneller | Splittermantel: 3 Splitter | Durchschlag: durchschlägt 3 | – |
| 5 | Scharfschütze | Scharfschützengewehr: sehr weit, schwerer Einzelschuss | durchschlägt 3, lädt schneller | Kopfschuss: 25 % dreifach | Sprenggeschoss | Schienenkanone |
| 6 | Schwere Waffe | Laser-Gatling: Dauerfeuer, wird heiss | Doppellauf | Hitzestau | Kühlschleife | Raketenwerfer |

**Preise (Credits)**

| Was | Preis |
|---|---|
| Leichte Flinte, Leichtes MG, Gewehr | 400, 1 000, 1 500 |
| Scharfschützengewehr, Laser-Gatling | 3 000, 5 000 |
| Eigene Waffen Slot 7, 8, 9 | 4 000, 6 500, 9 000 |
| Varianten: Kettensäge, Streuflinte, Plasma-Laser, Raketenwerfer, Schienenkanone | 3 500, 5 000, 6 000, 9 000, 12 000 |
| Mechs (der erste ist geschenkt) | 12 000 bis 20 000 |
| Mech-Stufe 2 bis 10 | 400, dann jede 1,6-mal so viel |
| Zweitarm (ab 3 Boss-Siegen) | 40 000 |

Ein Lauf bis Raum 10 bringt etwa 3 000 Credits (Stand vor dieser Änderung gemessen).

**Eigene Waffen je Mech (Slot 7 / 8 / 9)**

| Mech | Slot 7 | Slot 8 | Slot 9 |
|---|---|---|---|
| Android | Tesla-Bogen (Blitz springt) | Klingensturm (Klingen kreisen) | Orbitalschlag (Laser aus dem All) |
| Radpanzer | Granatwerfer | Schockwelle | Säure-Plasmabombe (durch Wände) |
| Schwebe-Mech | Magnetminen | EMP-Puls | Drohnenschwarm |
| Falke | Nadelwerfer (Nadeln zünden nach 0,8 s) | Windhose (saugt an) | Bombenteppich (Linie bis zum Ziel) |
| Weber | Fangnetz (fesselt) | Brutkapseln (Spinnlinge platzen) | Giftstachel (durchschlägt, vergiftet) |
| Brecher | Rammhammer (wirft zurück) | Kettenanker (reisst heran) | Glutkugel (rollt durch alles) |
| Silver | keine Waffen, nur die acht Zauberkugeln (siehe 12) | | |

Auch diese haben Basis, Erweitert und je 2 Augmente (siehe `src/arsenal.ts`).

## 4b. Kampf-Systeme

Alle Werte stehen als Konstanten in `src/arsenal.ts` (`PLAYER`, `TWIN`, `FIRE_PACE`, `KILL_*`, `OVER`, `ULT`, `MECH_LVL`) und `src/foes.ts` (`FOE_HP`, `FOE_DMG`).

- **Klein anfangen:** Dein Mech macht 50 % des Datenblatt-Schadens und hat 50 % Leben (`PLAYER`). Stärker wird er über Waffenstufen, Mech-Stufen, Pilot-Skills und Werkstatt.
- **Eine Waffe zugleich.** Der Kombinator ist weg (alte Stufen wurden als Credits erstattet).
- **Zweitarm** (Werkstatt, ab 3 Boss-Siegen, 40 000 Credits): die zuvor gewählte Waffe feuert dauerhaft mit, beide 30 % langsamer (`TWIN`).
- **Mech-Stufen 1–10:** je Stufe +8 % Leben und +1,5 % Tempo. Auf Stufe 4 kommen seitliche Panzerteile ans Modell, auf Stufe 8 die volle Panzerung mit Rückenplatten.
- **Grundtempo:** alle Waffen feuern mit 88 % des Datenblatt-Tempos (`FIRE_PACE`).
- **Kill-Kombo:** Abschüsse innerhalb von 2,5 s zählen weiter. Je 10 Abschüsse +3 % Schaden, höchstens +15 %.
- **Verwandlung** (Slot 10, Taste R oder eigener Knopf): 5 s doppeltes Feuertempo, +50 % Schaden, 40 % weniger erlittener Schaden, +20 % Tempo und ein eigenes Modell. Die zuvor gewählte Waffe feuert mit. Abklingzeit 34 bis 37 s je Mech.
- **Overdrive** (Boost aus der Beute): 6 s +100 % Schaden und +40 % Feuertempo.
- **Gegner** haben 30 % mehr Leben und machen 20 % mehr Schaden als im ersten Entwurf (`FOE_HP`, `FOE_DMG`).
- **Pause:** Knopf oben rechts, Escape oder P. Das Spiel hält auch an, wenn die App in den Hintergrund geht. „Runde beenden“ führt zurück in den Hangar, die Beute bleibt.

## 5. Schild

- Mit der **Leertaste**, am Handy mit einem eigenen Knopf.
- Blockt **3 Sekunden** lang allen Schaden, danach Abklingzeit.
- Dauer und Abklingzeit lassen sich mit Skillpunkten verbessern.

## 6. Gegner und Abwechslung

- **Typen:** Android-Soldat, Schild-Android, schwerer Android, Jagddrohne, Plasmadrohne, Spinnen-Bot, Raketenpanzer, Selbstzerstörer, Geschützturm, Scharfschütze (Laservisier), Werkstattdrohne (repariert andere), Störsender (ab Raum 10), Splitterträger (ab Raum 6, zerfällt in 3 Splitterlinge), Schirmdrohne (ab Raum 14, gibt anderen eine Barriere).
- **Störungen** (`DEBUFF` in `foes.ts`), jede mit Vorwarnung, Ausweichen oder Schild verhindert sie, Betäuben oder Zerstören des Gegners bricht sie ab:
  - Betäubung: Stampfer des schweren Androiden (ab Raum 7, jeder 2. Angriff, 0,7 s), erster Einschlag der Koloss-Salve ab Raum 15.
  - Gestört: Störimpuls des Störsenders, Waffen laden 2,5 s halb so schnell.
  - Netz: Spinnen-Bots spucken ab Raum 9 Netze, die bremsen.
  - Gift: Selbstzerstörer ab Raum 13 und Elite „Giftig“ hinterlassen Giftwolken.
- **Klügere Gegner** (`SMART`): Fernkämpfer springen zur Seite, wenn du auf sie zielst; Nahkämpfer kommen von der Seite; Schützen halten vor.
- **Spielleiter** (`DIRECTOR`): Druck steigt nach Räumen fast ohne Schaden und je Raum über dem Rekord, sinkt nach knappen Räumen. Mehr Druck heisst mehr Elite, häufigere Angriffe, genaueres Vorhalten und Rudel (4 bis 9 schnelle Gegner) nach 9 s ohne Treffer. Die Stufe steht neben dem Raumnamen.
- **Plasma** in vier Farben, jede Farbe hat eine eigene Wirkung:

| Farbe | Wirkung |
|---|---|
| Violett | zielsuchend |
| Grün | Säure, Schaden über Zeit |
| Rot | schnell und gerade |
| Blau | verlangsamt |

- **Raketen und Raketensalven** mit roten Warnkreisen am Boden.
- **Elite-Gegner:** Je tiefer, desto öfter. Sie leuchten, tragen ihren Namen und geben mehr Beute und Fragmente. Eigenschaften:
  - Gepanzert
  - Überladen
  - Barriere
  - Explosiv
  - Teilend
  - Selbstheilend
  - Getarnt
  - Saugend
  - Giftig
- **Raum-Lagen** (etwa jeder zweite Raum ab Raum 3):
  - Stromausfall
  - Elite-Trupp
  - Schwarm
  - Lager (viele Kisten)
  - Überladung
  - Nachschub (zweite Welle)
- **Bosse** alle 5 Räume, im Wechsel (`BOSSES` in `src/gen.ts`):
  - Koloss: Laser und Schlag
  - Spinnenkönigin: Säure, Brut, Ansturm
  - Belagerer: Raketensalven, Kanone, Selbstzerstörer
  - Abgrund-Titan: Kettenblitz, Kernstrahl, Klauenschlag, danach liegt der Kern offen
  - Kreuzer: schwebt, Bombenteppich, Laserfächer, Drohnen; jeder vierte Angriff eine Landung mit offenen Triebwerken (doppelter Schaden)
  - Kristallherz: Kristallsäulen schirmen es ab und wachsen bei 66 und 33 % Leben nach; Splitterspirale, Kristallstacheln, Strahl
  - Ab Raum 15 tragen Bosse eine Elite-Eigenschaft. Raum 50 ist der Leitkern (End-Boss).
- **Wächter** in Raum 3 jedes Abschnitts (`MINIS` in `src/gen.ts`, `mini` in `src/foes.ts`): Zwischenboss mit Lebensbalken, wacht auf, wenn du nah kommst. Rammbock (Ansturm, Stampfer), Haubitze (Salven, Raketenring, Rückstoss), Schaltknoten (Drohnen, Abschirmen, suchende Kugeln). Im Raum weniger andere Gegner und keine Raum-Lage.
- **Skillpunkt je Sieg:** Jeder Boss und jeder Wächter gibt beim ersten Sieg je Raum-Nummer 1 Skillpunkt (`bossSp` in `src/meta.ts`). Frühere Boss-Siege wurden beim Update einmal angerechnet.
- **Jeder Lauf ist neu:** Die Räume entstehen bei jedem Start aus einem neuen Startwert. Auch die Reihenfolge der Themen wechselt.

## 7. Beute

| Quelle | Inhalt |
|---|---|
| Gegner | Credits als Chips, EXP; selten Reparatur-Kit, Boost (Overdrive, Turbo, Nanoschild) oder Munition |
| Elite | dreifache Credits, 35 % Fragment (Raum-Lage Elite-Trupp 50 %). Spätestens nach 5 Elite-Kills ohne Fragment kommt eins. |
| **Kiste** | 15–40 Credits, 1 Wurf auf die Beutetabelle |
| **Verstärkte Kiste** (blau) | 45–95 Credits, 2 Würfe |
| **Tresor** (gold, selten) | 140–260 Credits, 3 Würfe, immer 2 Fragmente und ein Kern (sofort ein Modul) |
| Boss | viel Credits und EXP, mehrere Fragmente, Kern, Reparatur und Munition |
| Wächter | Credits und EXP, Fragment, Reparatur, Waffenfund, Waffenkern, Modul mit Boss-Chancen |

- Die Kistenstufe hängt von Raumtiefe, Glück (Werkstatt) und Raum-Lage ab. Alle Tabellen stehen in `src/loot.ts`.
- Credits fallen als Chips und rollen aus. Der Magnet zieht sie an. Nach dem Säubern werden alle Wertsachen eingesaugt.
- Die Minimap zeigt Kisten in der Farbe ihrer Stufe, Tresore blinken.

## 8. Wirtschaft (im Hangar)

| Währung | Quelle | Wofür |
|---|---|---|
| **Credits** | Gegner, Kisten, Bosse, Erfolge | Waffen 4–9, Waffenstufen, Munition, Mech-Stufen, Werkstatt |
| **Baupläne** | nur Siege: Boss (erstes Mal), Duell, Leitkern | Mechs (3 bis 5), Chips (2 bis 4) |
| **EXP / Skillpunkte** | Gegner, Kisten, erster Sieg je Boss und Wächter | Pilot-Skills, Begleiter, danach ohne Ende die Kalibrierung |
| **Fragmente** | Elite, Bosse, Tresore, Erfolge | Augmente auf Stufe 10 |

## 9. Bedienung

- **Handy:** links ziehen = fahren, Feuerknopf halten = feuern (zielt selbst), halten und ziehen = zielen, Schild-Knopf, Ausweich-Knopf, Begleiter-Knopf (über der Verwandlung, Ring in der Farbe des Begleiters). Leiste oben: Waffe 1–9. Minimap antippen = gross.
- **Tastatur:** WASD, Maus zielt und feuert, 1–9 Waffe wählen, Q/E oder Mausrad wechseln, Leertaste Schild, Shift ausweichen, R Verwandlung, F oder C Begleiter, Escape oder P Pause.
- **Gamepad** (Standard-Belegung): linker Stick fahren, rechter Stick zielen, RT/LT feuern, A ausweichen, B Schild, X Begleiter, LB/RB und Steuerkreuz links/rechts wechseln die Waffe. Im Hangar geht das Gamepad noch nicht (Pflicht für das Steam Deck, siehe `docs/RELEASE.md`).

## 10. Räume und Wegfindung

- Jeder normale Raum hat einen Grundriss (`PLANS` in `src/gen.ts`): Halle, Säulenhalle, Doppelhalle, Schlucht, Schacht, Korridor, Front, Winkel, zwischen 22 × 50 und 54 × 20 Zellen. Raum 1 ist immer eine Halle. Der Start liegt unten, mal Mitte, mal links, mal rechts. Gegner, Kisten und Deko wachsen mit der Fläche.
- Jeder Lauf mischt die Reihenfolge der Welten neu (`worldOrder(seed)`), der Tageslauf ist für alle gleich.
- Wegfeld zum Helden und Flussfeld zur Schleuse (`src/terrain.ts`). Gegner gehen in 8 Richtungen und schauen bis zu 5 Schritte voraus, ob sie gerade laufen können. Fernkämpfer ohne Sichtlinie suchen sich einen Weg.
- Zum Ausgang führen: Pfeile am Boden, ein Randpfeil „AUSGANG“ mit Distanz, der Pfad auf der Minimap und die Anzeige der restlichen Gegner.
- Gegner-Wegweiser: Ist 4 s lang kein Gegner auf dem Bild, zeigen rote Pfeile am Boden den Weg zum nächsten (nach Wegstrecke), dazu ein Randpfeil „GEGNER“ mit Distanz. Sobald einer auf dem Bild ist, verschwinden sie (`hunt()` in `game.ts`, `HUNT`).

## 11. Wiederspielwert

| System | Datei | Kurz |
|---|---|---|
| **Lauf-Module** | `src/mods.ts` | Nach jedem gesäuberten Raum kommt sofort ein zufälliges Modul, ohne Pause und ohne Wahl. Nur für diesen Lauf. 21 Module in 3 Seltenheiten, nach Bossen seltenere. Kühlmantel, Sprungfeder und Reflexpanzer kommen erst mit einem Erfolg in den Vorrat. |
| **Werkstatt** | `src/workshop.ts` | Dauerhafte Verbesserungen für Credits. Kampf-Systeme: Zweitarm (spät), Wandlungskern, Dynamo, Zwillingskammer, Schulterwerfer, Zielprozessor, Nanoreparatur, Schildnova. Beute und Lauf: Magnetspule, Kreditscanner, Glücksmodul, Munitionsfabrik, Bergung, Startmodul, Reserve-Kern. |
| **Themenwelten und Relikte** | `src/themes.ts` | 12 Welten (Fabrik, Reaktor, Schrottplatz, Labor, Serverhalle, Neonviertel, Orbitalstation, Brutnest, Kernschacht, dazu Kühlwerk, Giesserei und Kristallgrube aus Erfolgen), jede mit eigenem Licht, Abgrund-Leuchten und einem Relikt. Relikte fallen von Bossen und wirken dauerhaft, mit Stufen. |
| **Übertaktung** | `src/workshop.ts` | Freiwillig härter, Stufe 0–10: je Stufe +15 % Leben, +10 % Schaden, +12 % Beute, +3 % Elite. Ein Boss-Sieg auf der höchsten Stufe schaltet die nächste frei. |
| **Tageslauf** | `src/game.ts` | Startwert aus dem Datum, für alle gleich, Bestwert je Tag |
| **Erfolge** | `src/feats.ts` | 71 Ziele in 5 Gruppen (Kampf, Tiefe und Können, Bosse, Mechs, Sammeln). Sie schalten frei: sieben Mechs (zum Bauen), die Welten Kühlwerk, Giesserei und Kristallgrube, drei Lauf-Module, die Härtegrade, 8 Lackierungen, 16 Titel; dazu Credits und Fragmente. Freischaltungen wirken, sobald der Erfolg erreicht ist; Belohnungen gibt es beim Abholen. Später Steam-Achievements. |
| **Sammlung** | `src/meta.ts` (`collection`) | Das grosse Ziel: Durchschnitt aus Erfolgen, Mechs, Waffen, Augmenten, Lackierungen, Verschmelzungen und Relikt-Stufen, in Prozent. |
| **Sterne und Waffenfunde** | `src/arsenal.ts` (`STAR`), `src/game.ts` | Im Lauf sammelt jede Waffe Sterne (bis 5, aus Abschüssen oder Waffenkernen). Waffenfunde geben eine Waffe nur für diesen Lauf. |
| **Verschmelzungen** | `src/arsenal.ts` (`EVOS`) | 22 Rezepte: Waffe mit 5 Sternen und Zutat mit 2 Sternen wird beim Räumen zu einer neuen Waffe, nur für diesen Lauf. Entdeckte zählen zur Sammlung. |
| **Härtegrade** | `src/heat.ts` | 8 Erschwernisse vor dem Lauf, je Härte-Punkt +6 % Credits und EXP. Frei über Erfolge, nicht im Tageslauf. |
| **Ereignisse** | `src/events.ts` | Kraftschrein, Fluch-Altar, Händler-Drohne, Zeitschloss: im Raum, durch kurzes Hineinstellen, ohne Pause. |
| **Mech-Meisterschaft** | `src/mastery.ts` | Stufe 1 bis 20 je Mech: Meisterlack, Titel, Stern auf den eigenen Waffen, schnellere Verwandlung, Credits und Fragmente. |
| **Begleiter** | `src/companions.ts` | 6 Helfer-Bots (Sammler, Köder, Störbot, Taktgeber, Greifhaken, Frostbot), je Daueraktion und Fähigkeit, Stufen 1 bis 5 für Skillpunkte. Platz 1 mit Knopf, Platz 2 ab Pilot 12 löst von selbst aus. |
| **Wächter** | `src/gen.ts` (`MINIS`), `src/game.ts` (`miniAttack`) | Zwischenboss in Raum 3, 13, 23 …, gibt beim ersten Sieg einen Skillpunkt. |
| **Rivalen-Duelle** | `src/rivals.ts`, `src/game.ts` (`rivalAI`) | In Raum 8, 18, 28 … ein anderer Mech 1 gegen 1, mit eigenen Waffen, Klassenwaffe, Schild, Ausweichen und Verwandlung. Zuerst Mechs, die du noch nicht hast. Gibt Baupläne. |
| **Baupläne** | `src/meta.ts` (`bpWin`) | Zweite Währung nur aus Siegen, für Mechs und Chips. So füllt Reichtum an Credits nicht alles auf. |
| **Kalibrierung** | `src/arsenal.ts` (`CAL`) | Skillpunkte ohne Ende, sobald alle Pilot-Skills voll sind, mit abnehmendem Ertrag. |
| **Chips** | `src/chips.ts` | Eine Regel für den ganzen Lauf, Vorteil mit Haken (Glaskanone, Kurzschluss, Gier, Schwarm, Jagdfieber, Sternenschmiede). Mit Bauplänen gebaut, ein Platz. |
| **Leitkern** | `src/game.ts` (`corePhase`) | End-Boss in Raum 50 (danach alle 50 Räume): vier Phasen mit Angriffen aller Bosse, Störimpuls bei jedem Wechsel. Danach geht der Einsatz endlos weiter. |
| **Lackierungen** | `src/paints.ts` | Farbschemata für alle Mechs, reine Optik |

## 12. Silver, der Zauberer (Geschenk an alle)

Hiess früher „Quecksilber“ und war ein Flüssigmetall-Mech. Seit Dezember 2026 ist Silver ein Mensch: ein alter Zauberer mit langem silberweissem Haar und Bart, dunkelviolettem Gewand, Schulterumhang und Goldgürtel, ohne Stab. Kein Mech, kein Flüssigmetall, kein Chrom. Der Name ist ein Easter Egg für das Lieblingsspiel des Entwicklers (siehe `docs/OFFENE-FRAGEN.md` F33), nur das Wort und die Mechanik der Zauberkugeln sind übernommen. Vom Vorbild-Cover nur der allgemeine Typ, nichts Bestimmtes daraus. Modell: `silver()` in `src/heroes.ts`, eigene Materialien (Haut, Haar, Bart, Gewand, Borte, Gürtel, Rune) in `src/models.ts`. Im Opus hebt er die Hände, die Rune am Saum leuchtet.

- **Keine Waffen, keine Munition:** Silver kämpft nur mit den acht Kugeln und Mana (`MECHS.liquid.caster`). Alte Spielstände bekommen die Credits für Silberstab, Silberbolzen, Zugkette und Pfütze zurück (`migrate()`, `orbV` 3). Waffenfunde, Waffenkerne und Waffensegen werden bei ihm zu Mana: Manakristalle, Manakern (+10 Höchstmana in diesem Lauf, höchstens +60), Kugelsegen (`wareName`, `blessOf`).
- **Zauberkugeln** (`src/orbs.ts`): Feuer, Eis, Heilung, Blitz, Erde, Säure, Zeit (je 3 Stufen) und Licht (1 Stufe). Jede wirkt auf einen Gegner, auf dich selbst oder auf die Fläche rundum. Mana lädt nach und steigt je Abschuss, Munitionsfunde geben Mana.
- **Ringmenü:** runder Knopf oben links (Rechner: V oder rechte Maustaste). Aussen die acht Kugeln, darunter Gegner und Fläche für den Feuerknopf, Selbst als Infokarte. Solange es offen ist, läuft die Zeit fast nicht.
- **Zauberbuch** (`src/selfbar.ts`): Die Selbst-Zauber liegen auf eigenen Knöpfen in einer Tafel über Schild und Ausweichen (quer links daneben), einer je gefundene Kugel, zwei Reihen zu vier. Jeder Knopf zeigt Kosten, Restzeit als Bogen und wird grau bei zu wenig Mana. Eine Platte hinter Schild und Ausweichen macht daraus eine Abwehr-Gruppe. Am Rechner 1 bis 8. Ein Druck während der Wartezeit wird kurz gemerkt. Reinigung und Heilen mit Reinigung gehen auch betäubt.
- **Wirkstufe:** sitzt neben dem Ring-Knopf, wo die anderen Mechs ihre Waffen haben: 1, 2, 3 mit den Manakosten je Stufe, nicht gefundene Stufen mit Schloss. Auch im Ringmenü (Zeile „Wirkstufe“) und am Rechner mit X. Jede gefundene Stufe bleibt wählbar, weil die Manakosten mit der Stufe steigen (+25 % je Stufe). Gespeichert je Kugel in `save.orbSel` (fehlt = höchste Stufe). Selbst-Zauber merken sich die Stufe, auf der sie gewirkt wurden (`magic.lv`), Flächen und Markierungen auch; Reaktionen wachsen mit den Stufen beider Treffer. Im Opus wirkt immer die volle Stufe.
- **Bannkreis** statt Schild: gleiche Werte wie der Schild, aber als warmer Runenkreis am Boden; nur die Kante der Figur leuchtet warm, das Gesicht bleibt lesbar. Die Leuchtkante von oben ist bei Silver immer warm statt in der Lackfarbe.
- **Kugeln finden:** Feuer am Anfang. Bosse, Wächter und Rivalen bringen der Reihe nach Eis, Heilung, Blitz, Erde, Säure, Zeit, danach Stufen. Licht zuletzt.
- **Stufen:** Stufe 2 und 3 bringen je Wirkweise eine neue Wendung, zum Beispiel zerplatzt der Feuerball auf Stufe 3 in drei kleine, die Zeitlupe dreht feindliche Schüsse um, die Zeitfalle hat eine Zeitschuld. Texte in `ORBS[...].up`, Werte in `SPELL`.
- **Zeichen und Farben** (`src/orbart.ts`): Jede Kugel hat ein eigenes Zeichen, Farben nach dem Farbblatt des Nutzers: Feuer (Flamme, orange), Eis (Eiswürfel, silberweiss), Heilung (Kreuz mit Funken, rot), Blitz (blau), Erde (Felsbrocken mit Lavakrone, braun), Säure (Tropfen, grün), Zeit (Sanduhr, kupfer mit rotem Sand), Licht (Strahlenstern, weiss). Die Zeichen sind selbst gezeichnet, nichts aus dem Vorbild übernommen. Offen: Heilungs-Zeichen (F36).
- **Reaktionen** (`REACTS`, `RV`): Ein Zauber markiert sein Ziel 4 s mit seiner Kugel (Punkt über dem Gegner). Trifft eine andere Kugel dasselbe Ziel, entsteht eine Reaktion: Dampfstoss, Entzündung, Magma, Plasma, Zersplittern, Leiter, Magnetsog, Permafrost, Erosion. Zeit (Echo), Heilung (Lebensfunke) und Licht (Läuterung) reagieren mit jeder Kugel. Zählt in `stats.reacts`.
- **Opus** (`OPUS`): Mit allen acht Kugeln wird die Verwandlung dazu. Die gefundenen Kugeln kreisen, ein Kreis liegt am Boden, Zaubern kostet nichts, alle 0,12 s ein Zauber, die Kugeln wechseln sich ab und wirken auch von selbst. Jeder Zauber, jede Reaktion und jeder Abschuss füllt das Werk (Leiste statt Mana) in drei Stufen: Nigredo, Albedo, Rubedo. Voll wird es zum Grossen Werk: jede gefundene Kugel trifft rundum, wer daran stirbt oder danach unter 35 % Leben hat, wird zu Silber (doppelte Credits, `stats.transmute`), Bosse verlieren 5 %. Mit allen acht Kugeln wirkt es voll. Der Name ist ein Wunsch des Nutzers, lateinisch für „Werk“.
- **Meisterschaft 15:** jeder Lauf startet mit einem Manakern (statt eines Sterns auf eigenen Waffen). Meisterlack in Gewand-Violett und Gold.
- **Geschenk an alle** (`MECHS.liquid.gift`): kostenlos, nicht kaufbar, nicht mit Bauplänen. Im Hangar unter Mechs liegt von Anfang an ein verpacktes Geschenk („Besiege den ersten Boss (Raum 5), dann packst du ihn hier aus“). Fällt der erste Boss, sagt das Spiel „Ein Geschenk wartet im Hangar“, im Hangar erscheint unter Einsatz und Mechs die Karte „Ein Geschenk für dich“ mit „Auspacken“ (gelber Punkt). Danach trägt Silver das Label GESCHENK. Logik: `giftReady()`, `giftOpen()`, `GIFT_BOSSES` in `src/meta.ts`. Alte Spielstände mit einem Boss bekommen das Geschenk sofort angeboten. Nicht in der Demo.
- Silver zählt nicht als Mech: nicht in der Sammlung, nicht für Mech-Erfolge, tritt nicht als Rivale an. Seine eigenen Erfolge (`silver: true` in `src/feats.ts`) fehlen in der Demo.
- Der Geheimcode (Einstellungen oder `#admin=CODE`) schaltet nur noch die Admin-Werkzeuge frei und packt das Geschenk sofort aus. Im Code steht nur der SHA-256-Hash (`ADMIN_HASH` in `src/meta.ts`), der Code selbst steht nirgends im Repo.

## 13. Bezahlen (vorbereitet, nicht aktiv)

Siehe `docs/MONETARISIERUNG.md`. Kurz: Produktkatalog in `src/store.ts`, Plattform-Schicht in `src/platform.ts`, Besitz nie im Spielstand, nichts Kaufbares macht stärker.

## 14. Design-Sprache „Industrie-Cockpit“

- Eine Akzentfarbe (Cyan). Datenfarben sind fest: Credits gelb, Fragmente violett, Gefahr rot. Seltene Module tragen Cyan, epische Gold.
- Abgeschrägte Ecken (clip-path), Orbitron in Grossbuchstaben für Titel, Monospace für alle Zahlen.
- SVG-Icons aus `src/icons.ts`, keine Emojis. Leben als Segmentleiste.
- Nur `transform` und `opacity` animieren, `100dvh`, `prefers-reduced-motion` beachten.

## 14b. Sprache und Updates

- Deutsch und Englisch in den Einstellungen (`src/i18n.ts`). Englisch ist zum Release vollständig, bis dahin startet das Spiel auf Deutsch.
- Wie neue Versionen entstehen und den Spielstand erhalten: `docs/UPDATES.md`.

## 14c. Start, Titel, Demo, Trailer

- **Intro** (`src/brand/`): das lebende Zeichen von ONESTRAND in voller Länge, gut 16 s (Band, Beschleuniger, Name, Strich, STUDIO). Beim ersten Start ohne Überspringen, danach antippbar. Lädt das Spiel selbst neu, steht nur kurz das stille Zeichen.
- **Titel** (`src/title.ts`): A1X, „Artificial 1ntelligence X“, Weiter oder Neues Spiel, Einstellungen, Über. Tastatur und Gamepad. Die Seite „Über A1X“ ist ein Entwurf; ein Abschnitt über den Entwickler kommt erst mit eigenen Worten.
- **Demo** (`npm run build:demo`, `src/demo.ts`): Android voll ausgebaut, bis Raum 10, eigener Spielstand, eigener Cloudflare-Worker `a1x-demo`.
- **Trailer** (`scripts/trailer/`, Ergebnis in `media/trailer/`): 45 s in 16:9 und 9:16, Szenen aus dem echten Spiel, Musik im Code erzeugt.

## 15. Nächste Schritte

1. Entscheidungen aus `docs/OFFENE-FRAGEN.md`.
2. Gamepad-Navigation im Hangar, UI-Skalierung für 1280×800.
3. Electron-Hülle mit Steamworks (App-ID 480 zum Testen).
4. Nächster Mech aus `docs/ROADMAP.md`.
