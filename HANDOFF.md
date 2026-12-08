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

Am Anfang wählt man einen Mech. Die anderen schaltet man mit Credits frei. Die Voxel-Modelle (normal und verwandelt) stehen in `src/heroes.ts`.

| Mech | Fortbewegung | Stärken | Schwächen | Verwandlung |
|---|---|---|---|---|
| **Android** | läuft wie ein Mensch | wendig, schnelle Ausweichschritte | wenig Panzerung | Klingenform: Lichtklingen am Rücken, Blitze springen auf Gegner |
| **Radpanzer** | rollt auf Rädern, Schwung, driftet | schnell geradeaus, viel Panzerung, rammt | träge Kurven | Belagerung: Werfer fahren aus, Granatenhagel |
| **Schwebe-Mech** | gleitet wie auf einer Magnetbahn | schwebt über kleine Abgründe, präzise | schwächerer Schild | Schwarmträger: Ring aus Drohnenbuchten |
| **Falke** | fliegt mit Trägheit | sehr schnell, Düsenstoss als Ausweichen | wenig Panzerung | Überschall: Schwingen klappen aus, Nadelsalven |
| **Weber** | krabbelt auf 6 Beinen | säurefest, springt beim Ausweichen über Abgründe | mittleres Tempo | Brutmutter: Brutsack, laufend Spinnlinge |
| **Brecher** | stampft, mit Lenkung | 210 Leben, 15 % weniger Schaden, Ausweichen ist ein Stampfer | langsam | Bollwerk: Panzerplatten, Glutofen, jeder Schritt bebt |

Dazu kommt ein Mech nur für den Admin, siehe Abschnitt 12. Weitere Ideen stehen in `docs/ROADMAP.md`.

## 4. Waffen: 9 Slots, Reichweite von kurz bis weit

- **Leiste:** horizontal oben links, in einer Linie **1 2 3 4 5 6 7 8 9**. Am Handy tippen, am PC die Tasten 1–9.
- **Gemeinsam:** Slot 1–4, 6 und 8 haben alle Mechs.
- **Pro Mech einzigartig:** Slot 5, 7 und 9.
- **Start:** Slot 1–3 sind frei und haben **unendlich Munition**. Ab Slot 4 im Hangar mit Credits freischalten, Munition kaufen.
- **Stufen 1–10** pro Waffe. Jede Stufe gibt **+15 % Schaden**. Am Anfang billig, jede Stufe kostet etwa 1,55-mal so viel wie die vorige.
- **Drei Formen pro Waffe:**
  - **Basis:** Stufe 1–4.
  - **Erweitert:** ab Stufe 5, neues Verhalten.
  - **Augmentiert:** auf Stufe 10. Man wählt eines von **2 Augmenten**. Jedes kostet 6 **Fragmente** (Beute). Hat man beide, wechselt man kostenlos.

**Gemeinsame Waffen**

| Slot | Waffe | Basis | Erweitert (ab 5) | Augment A | Augment B |
|---|---|---|---|---|---|
| 1 | Kettensäge | Nahkampf, Dauerschaden | Doppelblatt: breiter, bremst | Funkensturm: springt auf 2 Gegner | Häcksler: zieht heran, repariert dich |
| 2 | Streuflinte | 6 Kugeln im Fächer | 9 Kugeln, Gegner taumeln | Querschläger: prallen ab, durchschlagen | Brandschrot: setzt in Brand |
| 3 | Plasma-Laser | grüner Bolzen | Doppelschuss, durchschlägt 1 | Säurekern: Treffer lassen Säure | Überladung: jeder 4. Schuss grosse Kugel |
| 4 | Laser-Gatling | Dauerfeuer, wird heiss | Doppellauf, weniger Hitze | Hitzestau: heisser = mehr Schaden | Kühlschleife: überhitzt nie, durchschlägt |
| 6 | Raketenwerfer | zielsuchend | Salve 3 | Schwarmsalve: 7 kleine | Bunkerbrecher: eine schwere, riesige Explosion |
| 8 | Schienenkanone | Linie, durchschlägt alles | lädt schneller, bricht Schilde | Doppelschiene | Glutspur: brennende Spur |

**Eigene Waffen je Mech (Slot 5 / 7 / 9)**

| Mech | Slot 5 | Slot 7 | Slot 9 |
|---|---|---|---|
| Android | Tesla-Bogen (Blitz springt) | Klingensturm (Klingen kreisen) | Orbitalschlag (Laser aus dem All) |
| Radpanzer | Granatwerfer | Schockwelle | Säure-Plasmabombe (durch Wände) |
| Schwebe-Mech | Magnetminen | EMP-Puls | Drohnenschwarm |
| Falke | Nadelwerfer (Nadeln zünden nach 0,8 s) | Windhose (saugt an) | Bombenteppich (Linie bis zum Ziel) |
| Weber | Fangnetz (fesselt) | Brutkapseln (Spinnlinge platzen) | Giftstachel (durchschlägt, vergiftet) |
| Brecher | Rammhammer (wirft zurück) | Kettenanker (reisst heran) | Glutkugel (rollt durch alles) |
| Quecksilber | Silberstab (Hieb im Halbkreis) | Silberbolzen (Chrombolzen durchschlagen) | Zugkette (hakt ein, reisst heran) |

Auch diese haben Basis, Erweitert und je 2 Augmente (siehe `src/arsenal.ts`).

## 4b. Kampf-Systeme

Alle Werte stehen als Konstanten in `src/arsenal.ts` (`COMBO_SLOW`, `FIRE_PACE`, `KILL_*`, `OVER`, `ULT`) und `src/foes.ts` (`FOE_HP`, `FOE_DMG`).

- **Kombinator:** Antippen koppelt eine Waffe an oder ab, alle gekoppelten feuern zugleich. Start 2, über die Werkstatt bis 6. Jede weitere Waffe macht alle langsamer: Abklingzeit +25 % je weitere Waffe. Die Feuerkraft zusammen ist bei 2 Waffen 1,6-fach, bei 6 Waffen 2,7-fach einer einzelnen. So bleibt der volle Kombinator stark, aber nicht übermächtig.
- **Grundtempo:** alle Waffen feuern mit 88 % des Datenblatt-Tempos (`FIRE_PACE`).
- **Kill-Kombo:** Abschüsse innerhalb von 2,5 s zählen weiter. Je 10 Abschüsse +3 % Schaden, höchstens +15 %.
- **Verwandlung** (Slot 10, Taste R oder eigener Knopf): 5 s doppeltes Feuertempo, +50 % Schaden, 40 % weniger erlittener Schaden, +20 % Tempo und ein eigenes Modell. Abklingzeit 34 bis 37 s je Mech.
- **Overdrive** (Boost aus der Beute): 6 s +100 % Schaden und +40 % Feuertempo.
- **Gegner** haben 30 % mehr Leben und machen 20 % mehr Schaden als vor dem Kombinator.
- **Pause:** Knopf oben rechts, Escape oder P. Das Spiel hält auch an, wenn die App in den Hintergrund geht. „Runde beenden“ führt zurück in den Hangar, die Beute bleibt.

## 5. Schild

- Mit der **Leertaste**, am Handy mit einem eigenen Knopf.
- Blockt **3 Sekunden** lang allen Schaden, danach Abklingzeit.
- Dauer und Abklingzeit lassen sich mit Skillpunkten verbessern.

## 6. Gegner und Abwechslung

- **Typen:** Android-Soldat, Schild-Android, schwerer Android, Jagddrohne, Plasmadrohne, Spinnen-Bot, Raketenpanzer, Selbstzerstörer, Geschützturm, Scharfschütze (Laservisier), Werkstattdrohne (repariert andere).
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
- **Raum-Lagen** (etwa jeder zweite Raum ab Raum 3):
  - Stromausfall
  - Elite-Trupp
  - Schwarm
  - Lager (viele Kisten)
  - Überladung
  - Nachschub (zweite Welle)
- **Bosse** alle 5 Räume, im Wechsel:
  - Koloss: Laser und Schlag
  - Spinnenkönigin: Säure, Brut, Ansturm
  - Belagerer: Raketensalven, Kanone, Selbstzerstörer
  - Ab Raum 15 tragen Bosse eine Elite-Eigenschaft.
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

- Die Kistenstufe hängt von Raumtiefe, Glück (Werkstatt) und Raum-Lage ab. Alle Tabellen stehen in `src/loot.ts`.
- Credits fallen als Chips und rollen aus. Der Magnet zieht sie an. Nach dem Säubern werden alle Wertsachen eingesaugt.
- Die Minimap zeigt Kisten in der Farbe ihrer Stufe, Tresore blinken.

## 8. Wirtschaft (im Hangar)

| Währung | Quelle | Wofür |
|---|---|---|
| **Credits** | Gegner, Kisten, Bosse, Aufträge | Mechs, Waffen 4–9, Waffenstufen, Munition, Werkstatt, Pfütze |
| **EXP / Skillpunkte** | Gegner, Bosse, Kisten | Pilot-Skills: Panzerung, Antrieb, Schild, Waffenkern |
| **Fragmente** | Elite, Bosse, Tresore, Aufträge | Augmente auf Stufe 10 |

## 9. Bedienung

- **Handy:** links ziehen = fahren, Feuerknopf halten = feuern (zielt selbst), halten und ziehen = zielen, Schild-Knopf, Ausweich-Knopf. Leiste oben: Waffe 1–9. Minimap antippen = gross.
- **Tastatur:** WASD, Maus zielt und feuert, 1–9 Waffen koppeln, Q/E oder Mausrad wechseln, Leertaste Schild, Shift ausweichen, R Verwandlung, Escape oder P Pause.
- **Gamepad** (Standard-Belegung): linker Stick fahren, rechter Stick zielen, RT/LT feuern, A ausweichen, B/X Schild, LB/RB und Steuerkreuz links/rechts wechseln die Waffe. Im Hangar geht das Gamepad noch nicht (Pflicht für das Steam Deck, siehe `docs/RELEASE.md`).

## 10. Räume und Wegfindung

- Räume sind 30–40 × 26–34 Zellen gross. Gegner, Kisten und Deko wachsen mit der Fläche.
- Wegfeld zum Helden und Flussfeld zur Schleuse (`src/terrain.ts`). Gegner gehen in 8 Richtungen und schauen bis zu 5 Schritte voraus, ob sie gerade laufen können. Fernkämpfer ohne Sichtlinie suchen sich einen Weg.
- Zum Ausgang führen: Pfeile am Boden, ein Randpfeil „AUSGANG“ mit Distanz, der Pfad auf der Minimap, die Anzeige der restlichen Gegner und Randpfeile zu den letzten 3.

## 11. Wiederspielwert

| System | Datei | Kurz |
|---|---|---|
| **Lauf-Module** | `src/mods.ts` | Nach jedem gesäuberten Raum kommt sofort ein zufälliges Modul, ohne Pause und ohne Wahl. Nur für diesen Lauf. 16 Module in 3 Seltenheiten, nach Bossen seltenere. |
| **Werkstatt** | `src/workshop.ts` | Dauerhafte Verbesserungen für Credits. Kampf-Systeme: Kombinator, Wandlungskern, Dynamo, Zwillingskammer, Schulterwerfer, Zielprozessor, Nanoreparatur, Schildnova. Beute und Lauf: Magnetspule, Kreditscanner, Glücksmodul, Munitionsfabrik, Bergung, Startmodul, Reserve-Kern. |
| **Themenwelten und Relikte** | `src/themes.ts` | 9 Welten (Fabrik, Reaktor, Schrottplatz, Labor, Serverhalle, Neonviertel, Orbitalstation, Brutnest, Kernschacht), jede mit eigenem Licht, Abgrund-Leuchten und einem Relikt. Relikte fallen von Bossen und wirken dauerhaft, mit Stufen. |
| **Übertaktung** | `src/workshop.ts` | Freiwillig härter, Stufe 0–10: je Stufe +15 % Leben, +10 % Schaden, +12 % Beute, +3 % Elite. Ein Boss-Sieg auf der höchsten Stufe schaltet die nächste frei. |
| **Tageslauf** | `src/game.ts` | Startwert aus dem Datum, für alle gleich, Bestwert je Tag |
| **Aufträge** | `src/quests.ts` | 14 Langzeit-Ziele mit Credits, Fragmenten oder Lackierungen. Später Steam-Achievements. |
| **Lackierungen** | `src/paints.ts` | Farbschemata für alle Mechs, reine Optik |

## 12. Flüssigmetall-Mech „Quecksilber“ (nur Admin)

- Ein Unikat, nicht kaufbar. Freischalten: 7-mal auf das Logo tippen und den Code eingeben, oder die Seite mit `#admin=CODE` öffnen. Im Code steht nur der SHA-256-Hash (`ADMIN_HASH` in `src/meta.ts`).
- **Spezial statt Schild:** wird zur Pfütze. Unverwundbar, 22 Schaden/s im Radius, verlangsamt, heilt 15 % des Schadens. Dauer 3 s, mit Stufen bis 9 s. Am Ende schiessen Eisendornen hoch: 70 Schaden (+40 % je Stufe), Betäubung.
- Pfütze aufrüsten im Hangar unter „Mechs“: Dauer, Radius, Dornen.
- **Nahkampf-Monster in Silber und Chrom.** Alle eigenen Schüsse ziehen ins Silber, beim Laufen tropft Chrom, Treffer sprühen Silberfunken.
- **Waffen** (Slot 5, 7, 9):
  - Silberstab: weiter Hieb im Halbkreis, stösst zurück. Erweitert: grösserer Bogen, jeder dritte Hieb rundum. Augmente: Wirbelstab (3 Wirbel rundum), Doppelstab (Stoss nach vorn, durchschlägt alles).
  - Silberbolzen: 3 Chrombolzen, durchschlagen 2 Gegner. Erweitert: durchschlagen 4, nageln kurz fest. Augmente: Bolzensturm (6 im Fächer), Splitterbolzen (3 Splitter beim Treffer).
  - Zugkette: hakt das Ziel ein und reisst es heran. Erweitert: bis zu 3 Ziele. Augmente: Kettensturm (6 Ketten rundum), Kettenschlag (Herangerissene schlagen mit einer Druckwelle auf).
- Alte Spielstände: Klingenarm, Quecksilberspeere und Metallflut werden beim Laden zu Silberstab, Silberbolzen und Zugkette (Stufen, Munition und Augmente bleiben).
- Schwäche: Ohne Konten kann jeder mit Zugriff auf den Spielstand das Admin-Feld selbst setzen. Für den Release: siehe `docs/OFFENE-FRAGEN.md` F7.

## 13. Bezahlen (vorbereitet, nicht aktiv)

Siehe `docs/MONETARISIERUNG.md`. Kurz: Produktkatalog in `src/store.ts`, Plattform-Schicht in `src/platform.ts`, Besitz nie im Spielstand, nichts Kaufbares macht stärker.

## 14. Design-Sprache „Industrie-Cockpit“

- Eine Akzentfarbe (Cyan). Datenfarben sind fest: Credits gelb, Fragmente violett, Gefahr rot. Seltene Module tragen Cyan, epische Gold.
- Abgeschrägte Ecken (clip-path), Orbitron in Grossbuchstaben für Titel, Monospace für alle Zahlen.
- SVG-Icons aus `src/icons.ts`, keine Emojis. Leben als Segmentleiste.
- Nur `transform` und `opacity` animieren, `100dvh`, `prefers-reduced-motion` beachten.

## 15. Nächste Schritte

1. Entscheidungen aus `docs/OFFENE-FRAGEN.md`.
2. Gamepad-Navigation im Hangar, UI-Skalierung für 1280×800.
3. Electron-Hülle mit Steamworks (App-ID 480 zum Testen).
4. Nächster Mech aus `docs/ROADMAP.md`.
