# Handoff: A1X (Arbeitstitel)

Mobiler Mech-Shooter im Stil von DBX, mit Mechs, Androiden und Cyborgs statt Rittern. Es gibt kein Ende: Man spielt, um zu farmen und stärker zu werden.

Die Mechanik ist an alte Browser-Mech-Shooter wie XBlaster (Bigpoint) angelehnt: Man wählt einen Mech, kauft Munition und Ausrüstung und rüstet auf. Namen, Grafik und Texte werden nicht übernommen.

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
- Keine fremden Assets, Namen oder Figuren aus Spielen oder Filmen. Der Stil darf an Terminator erinnern, kopiert wird nichts.
- Datengetrieben: Waffen, Gegner, Mechs und Räume stehen als Daten in eigenen Dateien.
- Mobil 60 FPS.

## 2. Spielablauf (Farm-Schleife)

1. **Hangar:** Mech wählen, Waffen in Slots legen, Startpunkt wählen.
2. **Räume:** Gegner besiegen, Kisten aufschiessen, dann zum Ausgang. Es geht endlos weiter, jeder Raum wird härter.
3. **Boss:** In jedem 5. Raum, mit viel mehr EXP und Credits.
4. **Tod:** Man kommt zurück in den Hangar und **verliert nichts**. Alles Gesammelte bleibt.
5. **Hangar:** Credits und Skillpunkte ausgeben, dann den nächsten Lauf starten.

**Startpunkt (Vorschlag):** Raum 1 oder der Anfang jedes Abschnitts, dessen Boss schon besiegt ist (Raum 6, 11, 16 …). So kann man dort farmen, wo es sich lohnt.

## 3. Die 3 Mechs

Am Anfang wählt man einen Mech. Die beiden anderen schaltet man mit Credits frei.

| Mech | Fortbewegung | Stärken | Schwächen |
|---|---|---|---|
| **Radpanzer** | rollt auf Rädern, Schwung, driftet | schnell geradeaus, viel Panzerung | träge Kurven |
| **Android** | läuft wie ein Mensch | wendig, schnelle Ausweichschritte | wenig Panzerung |
| **Schwebe-Mech** | gleitet wie auf einer Magnetbahn | schwebt über kleine Abgründe, präzise | schwächerer Schild |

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

Auch diese haben Basis, Erweitert und je 2 Augmente (siehe `src/arsenal.ts`).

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
| Gegner | Credits, EXP; selten Reparatur-Kit, Boost (Overdrive, Turbo, Nanoschild) oder Munition |
| Elite | dreifache Credits, oft ein **Fragment** |
| **Kisten** (aufschiessen) | Credits, manchmal Skillpunkt, Fragment, Munition oder Reparatur |
| Boss | viel Credits und EXP, mehrere Fragmente, Reparatur und Munition |

## 8. Wirtschaft (im Hangar)

| Währung | Quelle | Wofür |
|---|---|---|
| **Credits** | Gegner, Kisten, Bosse | Mechs, Waffen 4–9 freischalten, Waffenstufen, Munition, Ausrüstung |
| **EXP / Skillpunkte** | Gegner, Bosse, Kisten | Skills: Panzerung, Antrieb, Schild, Waffenkern |
| **Fragmente** | Elite, Bosse, Kisten | Augmente auf Stufe 10 |

## 9. Bedienung (wie in DBX, MOBA-artig)

- **Links:** Joystick, darüber die Leiste mit den 9 Slots.
- **Rechts:** grosser Feuerknopf. Tippen zielt automatisch, Ziehen zielt frei.
- **Weitere Knöpfe:** Schild und Ausweichen.
- **Tastatur:** WASD laufen, 1–9 Waffen, Leertaste Schild, Maus zielen und schiessen.

## 10. Erster Schritt (kleinster spielbarer Stand)

- 1 Mech (Android), 1 erzeugter Raum
- Waffen 1–3, Schild
- 2 Gegnerarten mit Plasma
- Kisten mit Credits, Ausgang
- Tod führt zurück in einen einfachen Hangar mit Credit-Anzeige

Danach erweitern: Boss, Waffenstufen, weitere Mechs.
