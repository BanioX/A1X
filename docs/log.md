# Log

Nur anhängen. Format: `## [Datum] Art | Titel`, Art ist `entscheidung`, `balance`, `recherche` oder `release`.

## [2026-12-07] recherche | Skills, Repos, Pipelines, Release, Monetarisierung

Zwei Berichte in `quellen/`. Ergebnis: Electron für Steam, Capacitor fürs Handy, 5,99 $, Next Fest Juni 2027, Vampire Survivors als Vorbild für faire Käufe.

## [2026-12-07] entscheidung | Grössere Räume, Wegfindung zum Ausgang

Räume 30–40 × 26–34 Zellen statt 22–30 × 18–24. Gegner und Kisten wachsen mit der Fläche (Faktor bis 1,6). Gegen das Suchen: Flussfeld zur Schleuse, Pfeile am Boden, Randpfeil „AUSGANG“ mit Distanz, Pfad auf der Minimap, Anzeige der restlichen Gegner und Randpfeile zu den letzten 3. Gegner gehen in 8 Richtungen, schneiden Ecken ab, und Fernkämpfer ohne Sichtlinie suchen einen Weg.

## [2026-12-07] balance | Beute

- Kiste 15–40 Credits und 1 Wurf, Verstärkte Kiste 45–95 und 2 Würfe, Tresor 140–260 und 3 Würfe plus 2 Fragmente und ein Kern.
- Stufe der Kiste hängt von Raumtiefe, Glück und Raum-Lage ab.
- Elite: 35 % Fragment (in der Raum-Lage Elite-Trupp 50 %), spätestens nach 5 Elite-Kills ohne Fragment kommt eins (Pity).
- Credits fallen als Chips, ein Magnet zieht sie an, nach dem Säubern werden sie eingesaugt.

## [2026-12-07] entscheidung | Lauf-Module, Werkstatt, Übertaktung, Tageslauf, Aufträge

16 Module (3 Seltenheiten), 8 Werkstatt-Stufen, Übertaktung bis 10 (+15 % Leben, +10 % Schaden, +12 % Beute, +3 % Elite je Stufe), Tageslauf mit festem Startwert, 14 Aufträge mit Credits, Fragmenten oder Lackierungen.

## [2026-12-07] entscheidung | Flüssigmetall-Mech „Quecksilber“

Nur für den Admin. Spezial statt Schild: Pfütze 3 s (Stufe bis 9 s), Radius 22–34, 22 Schaden/s, verlangsamt, heilt 15 %. Am Ende Eisendornen (70 Schaden, je Stufe +40 %, Betäubung). Waffen Klingenarm, Quecksilberspeere, Metallflut. Freischalten über einen Code (SHA-256 im Code, nicht der Klartext).

## [2026-12-07] entscheidung | Design-Sprache „Industrie-Cockpit“

Eine Akzentfarbe (Cyan), feste Datenfarben (Credits gelb, Fragmente violett, Gefahr rot), abgeschrägte Ecken, Orbitron für Titel, Monospace für Zahlen, SVG-Icons statt Emojis.

## [2026-12-07] recherche | XBlaster als grösstes Vorbild

XBlaster (Bigpoint, 2006 bis 2014): 3 Mech-Klassen mit Spezial- und Konterwaffe, Kisten in der Arena, Hangar mit Waffen und Aufrüstung, PvP in Echtzeit. A1X hat die Hangar- und Kisten-Schleife schon. Es fehlen Konter-System, Beutewaffen, Raum-Aufträge und später die Arena. Details in `VORBILD-XBLASTER.md`, Entscheidungen in `OFFENE-FRAGEN.md` F12 bis F15.

## [2026-12-08] balance | Ruhigeres Grundtempo, kurze starke Überladungen

Rückmeldung: zu schnell, Gegner zu leicht, in jedem Lauf übermächtig, aber kurze Überladungen sind das Beste. Entschieden (Variante „Deutlich“):
- Kombinator: statt Schadensbonus jetzt Abklingzeit +25 % je weitere Waffe. Feuerkraft zusammen: 2 Waffen 1,6-fach, 6 Waffen 2,7-fach einer einzelnen.
- Grundtempo aller Waffen −12 % (`FIRE_PACE` 0,88).
- Kill-Kombo höchstens +15 % (3 % je 10 Abschüsse).
- Gegner +30 % Leben, +20 % Schaden (`FOE_HP`, `FOE_DMG`).
- Verwandlung 5 s mit doppeltem Feuertempo und +50 % Schaden, Abklingzeit 34 bis 37 s.
- Overdrive 6 s mit +100 % Schaden und +40 % Feuertempo.

## [2026-12-08] entscheidung | Quecksilber wird Nahkampf-Monster in Silber

Klingenarm, Quecksilberspeere und Metallflut werden zu Silberstab, Silberbolzen und Zugkette. Alle eigenen Schüsse silbern, Chrom-Funken beim Laufen und bei Treffern. Pfütze und Eisendornen bleiben. Alte Spielstände werden umgeschrieben.

## [2026-12-08] entscheidung | Pause und Runde beenden, keine Modul-Wahl

Pause-Knopf oben rechts (dazu Escape, P und automatisch im Hintergrund). „Runde beenden“ führt in den Hangar, Beute bleibt. Module kommen sofort ohne Wahl.
