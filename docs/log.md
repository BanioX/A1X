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

## [2026-12-08] balance | Eine Waffe zugleich, halbe Werte für den Spieler

Rückmeldung: immer noch deutlich zu stark. Entschieden:
- Kombinator gestrichen. Es feuert nur die gewählte Waffe. Alte Kombinator-Stufen kommen als Credits zurück.
- Spieler-Schaden und Mech-Leben je −50 % (`PLAYER`).
- Verwandlung: die zuvor gewählte Waffe feuert mit.
- Zweitarm in der Werkstatt (40 000 Credits, ab 3 Boss-Siegen): die vorige Waffe feuert dauerhaft mit, beide 30 % langsamer.
- Reichweite jeder Waffe beginnt bei 75 % und wächst mit ihrer Stufe auf 100 % (Stufe 10).

## [2026-12-08] entscheidung | Waffenklassen mit Varianten

Slot 1 bis 6 sind Klassen: Pistole, Flinte, Maschinengewehr, Gewehr, Scharfschütze, Schwere Waffe. Neu sind Pistole (Upgrade Doppelschuss), Leichte Flinte, Leichtes MG, Gewehr und Scharfschützengewehr. Die alten Waffen sind späte Varianten ihrer Klasse (Kettensäge und Schrotflinte bei der Flinte, Plasma bei der Pistole, Schienenkanone beim Scharfschützen, Gatling und Raketen bei den schweren Waffen). Slot 7 bis 9 bleiben die eigenen Waffen des Mechs. Superwaffen je Klasse folgen in der nächsten Runde.

## [2026-12-08] balance | Preise etwa 4-fach

- Klassen-Startwaffen 0 bis 3000, Varianten 3500 bis 12 000, eigene Waffen 4000 / 6500 / 9000.
- Mechs 12 000 bis 20 000.
- Erste Waffenstufen bleiben billig (Pistole Stufe 2 für 40 Credits).
- Ein Lauf bis Raum 10 bringt etwa 3000 Credits.

## [2026-12-08] entscheidung | Schlanke Mechs, Mech-Stufen mit Panzerteilen

Alle Mechs etwa 15 % kleiner und schmaler. Mech-Stufe 1 bis 10 je Mech: +8 % Leben und +1,5 % Tempo je Stufe, Panzerplatten ab Stufe 4, volle Panzerung ab Stufe 8.

## [2026-12-08] entscheidung | Antigravity nur für neue Upgrades

Antigravity darf neue Werkstatt-Stufen und Lauf-Module bauen, alles Visuelle ist tabu (Grafik, Modelle, Farben, Icons, Hangar, HUD, Effekte). Regeln in `AGENTS.md`. Gearbeitet wird auf `antigravity/*`-Branches mit Pull Request; `scripts/scope.mjs` und die CI brechen ab, sobald eine Tabu-Datei geändert ist.

## [2026-12-08] entscheidung | Wiki aus den Spieldaten

`wiki/` auf GitHub: Mechs (mit Bildern je Mech-Stufe und Verwandlung), Waffen (nach Klasse, nach Mech, Ranglisten, alle Werte je Stufe), Werkstatt, Module, Pilot, Gegner, Beute, Welten, Aufträge, Kampfregeln. `scripts/wiki.ts` erzeugt alles aus `src/`; die CI bricht ab, wenn das Wiki nicht zum Code passt. Dafür stehen weitere Werte jetzt als Daten statt in der Spielschleife: Härte mit der Tiefe, Elite-Chance, Sonderfaktoren (`SCALE`), Fundstücke (`PICKUP`), Kisten-Chancen, Modul-Gewichte, Schild, Pilot-Kurve, Boss-Hinweise.

## [2026-12-08] entscheidung | Mehr Abwechslung, Gegner-Wegweiser, Kaufbar-Punkte

- Räume fühlten sich gleich an: immer ein Rechteck, Start unten Mitte, Welten in fester Reihenfolge. Jetzt 8 Grundrisse (Halle, Säulenhalle, Doppelhalle, Schlucht, Schacht, Korridor, Front, Winkel), Start unten Mitte, links oder rechts, und je Lauf eine neu gemischte Reihenfolge der Welten. Der Spielstand bleibt unberührt.
- Gegner-Wegweiser statt Randpfeilen zu den letzten 3: erst nach 4 s ohne Gegner auf dem Bild, dann rote Bodenpfeile und ein Randpfeil „GEGNER“ zum nächsten nach Wegstrecke.
- Gelbe Punkte an den Hangar-Tabs nur, wenn dort wirklich etwas geht: bezahlbar, freigeschaltet, nicht voll. Der Pilot-Punkt kam vorher bei freien Skillpunkten, auch wenn alle Skills voll waren. Kaufbare Knöpfe sind gelb, ihre Karte bekommt eine gelbe Eckmarke.

## [2026-12-08] entscheidung | Seltenheit für Waffen und Formen

Sechs Stufen mit fester Farbe: Standard, Verbessert, Selten, Episch, Legendär, Mythisch (Standard, Selten, Episch wie bei den Modulen). Jede Waffe hat eine Grundseltenheit nach ihrer Freischalt-Stufe, die erweiterte Form hebt sie um 1, ein Augment um 2. So wird aus der Pistole mit Augment eine seltene Waffe, aus der Schienenkanone eine mythische. Angezeigt am Rahmen der Waffenkarte, an jeder Form, bei den Varianten, in der Waffenleiste und im Wiki. Nur Anzeige, keine Werte geändert. Nebenbei: Augment-Knöpfe in noch nicht aktiven Formen waren gedimmt und wirkten nicht kaufbar.

## [2026-12-08] entscheidung | Einstellungen, Minimap-Fenster, Geheimcode

- Einstellungen hinter dem Knopf oben rechts: Anzeige, Geheimcode, Spielstand, Test, Steuerung. Das 7-fache Antippen des Logos ist weg.
- Neuer Geheimcode für das Unikat. Im Repo steht nur der Hash. Der alte Code geht nicht mehr, wer das Unikat schon hat, behält es.
- Minimap: bei langen Karten nur ein Ausschnitt um den Mech, der mitläuft. Gegner immer rot (Elite mit farbigem Rand), Kisten mit goldenem Rand. Im Spiel haben Gegner einen roten Bodenring, Kisten einen goldenen.

## [2026-12-08] entscheidung | Störungen, klügere Gegner, Spielleiter

Rückmeldung: in hohen Räumen ein Massaker, man stirbt kaum und braucht den Schild kaum. Gewählt: „Druck mit der Zeit“ und die Störungen Betäubung, Gestört, Netz und Gift (nicht: Schild brechen, Heilung blocken).

- Störungen haben immer eine Vorwarnung, Ausweichen oder Schild verhindern sie: Stampfer (0,7 s Betäubung), Störsender (2,5 s halbes Nachladetempo), Netz (bremst), Giftwolke (Säure). Nach einer Betäubung 2 s Schutz vor der nächsten.
- Neuer Gegner Störsender ab Raum 10, neue Elite-Eigenschaft Giftig.
- Fernkämpfer weichen aus, Nahkämpfer flankieren, Schützen halten vor.
- Spielleiter: +0,2 Druck nach einem Raum mit weniger als 20 % Lebensverlust, −0,35 bei mehr als 55 % oder Leben unter 30 %, +0,06 je Raum über dem Rekord (höchstens 0,5), höchstens 1,5. Druck bringt Elite-Chance (+12 % je 1), Angriffstempo (+30 % je 1), Vorhalten und Rudel.
- Ziel: Läufe enden etwa 3 bis 8 Räume über dem Rekord. Nach dem Ausprobieren nachjustieren.
- Offen: die Richtung der Waffen (siehe F16).

## [2026-12-08] entscheidung | Erfolge, Sammlung, End-Boss

Rückmeldung: Es fehlt ein grosses Ziel, und alles gibt nur Credits. Gewählt: „Erfolge schalten frei“.

- Aus 14 Aufträgen werden 58 Erfolge in 5 Gruppen. Die alten IDs bleiben, Abgeholtes bleibt abgeholt, der Spielstand bekommt nur neue Felder (bester Raum je Mech, Titel, neue Zähler).
- Freischaltungen wirken, sobald der Erfolg erreicht ist: Falke (3 Bosse), Weber (50 Elite), Brecher (3 Mechs) werden kaufbar. Wer sie hat, behält sie. Neue Welten Kühlwerk (Raum 40) und Giesserei (Boss ohne Schild) mit Relikten Kühlrippe und Gussform. Neue Lauf-Module Kühlmantel, Sprungfeder, Reflexpanzer.
- Dazu 8 neue Lackierungen und 16 Titel (neben der Pilot-Stufe, wählbar).
- Sammlung in Prozent als grosses Ziel: Durchschnitt aus Erfolgen, Mechs, Waffen, Augmenten, Lackierungen, Relikten.
- End-Boss Leitkern in Raum 50 (danach alle 50 Räume), vier Phasen mit den Angriffen aller vier Bosse, Störimpuls bei jedem Wechsel. Danach endlos.
- Neue Mechs und neue Waffen als Freischaltung kommen, sobald F16 (Waffen-Richtung) entschieden ist.

## [2026-12-08] entscheidung | Mehr Wiederspielwert: Lauf-Waffen, Härtegrade, Ereignisse, Meisterschaft, vier Mechs

Rückmeldung: „Mehr Mechs, mehr von allem, mehr Wiederspielwert.“ Gewählt: F16 Mischung, dazu Härtegrade, Ereignisse im Lauf, Mech-Meisterschaft und die Mechs Bohrer, Bastion, Kryo, Prisma. Nicht gewählt: Wochen-Herausforderung.

- **Lauf-Waffen (F16 Mischung):** Die gekauften Waffen bleiben die feste Ausrüstung. Im Lauf sammelt jede Waffe Sterne (bis 5, je Stern +8 % Schaden, +4 % Feuertempo), Waffenfunde geben eine Waffe nur für diesen Lauf. 22 Verschmelzungen: Waffe mit 5 Sternen und Zutat mit 2 Sternen wird beim Räumen zu einer neuen Waffe. Zutaten sind Klassen-Basiswaffen, so bleiben die alten Waffen wichtig.
- **Härtegrade:** 8 Erschwernisse vor dem Lauf (zähe, harte, schnelle Gegner, Elite-Pflicht, knappe Reparatur, frühe Störungen, hoher Druck, ohne Deckung), höchstens 18 Punkte, je Punkt +6 % Credits und EXP. Sie schalten sich über Erfolge frei, im Tageslauf gelten sie nicht.
- **Ereignisse:** Ab Raum 3 hat ein Raum mit 35 % Chance ein Ereignis, ausgelöst durch kurzes Hineinstellen, ohne Pause: Kraftschrein (Segen), Fluch-Altar (Elite-Truppe gegen epischen Fund), Händler-Drohne (kaufen mit Credits), Zeitschloss (Kisten, die sich selbst zerstören).
- **Mech-Meisterschaft:** Stufe 1 bis 20 je Mech. Stufe 5 Meisterlack, 10 Titel, 15 ein Stern auf den eigenen Waffen zu Beginn, 20 Verwandlung lädt 15 % schneller, dazwischen Credits und Fragmente. Neues Feld `mxp` im Spielstand, alte Stände starten bei 0.
- **Vier Mechs** mit je 3 eigenen Waffen, 2 Augmenten und einer Verschmelzung, freigeschaltet über Erfolge: Bohrer (Raum 30, gräbt sich beim Ausweichen ein), Bastion (5 Bosse, Stellung beim Stillstehen, Wachtürme und Schutzwall), Kryo (100 Elite, Kälte friert ein, Eingefrorene zerspringen), Prisma (5 Mechs, Lichtsprung, Spiegeldrohnen lenken Strahlen um).
- **Mehr von allem:** Gegner Splitterträger (ab Raum 6, zerfällt in 3 Splitterlinge) und Schirmdrohne (ab Raum 14, gibt anderen eine Barriere von 30 % ihres Lebens, bei Bossen 10 %). Lauf-Module Kältespule (6 % je Stufe, Treffer kühlen) und Gnadenstoss (+20 % je Stufe gegen Gegner unter 30 % Leben). Welt Kristallgrube mit Relikt Fokuskristall (+3 % Reichweite je Stufe), frei über den Erfolg Meisterhand.
- 13 neue Erfolge (jetzt 71), die Sammlung zählt Verschmelzungen als siebten Bereich.
- Nebenbei: Die Barriere lädt sich nur noch bei der Elite-Eigenschaft Barriere selbst auf, nicht nach einer Schirmdrohne.
- Nachjustieren nach dem Ausprobieren: Stärke der neuen Mechs, Kältespule, Preise der Händler-Drohne.

## [2026-12-08] entscheidung | Begleiter, Wächter, zwei neue Bosse

Rückmeldung: „Begleiter als kleine Helferlein, mit Skillpunkten bezahlt und aufgewertet. Bosse kommen zu selten.“ Alle vier Empfehlungen angenommen (F18 bis F21).

- **Begleiter:** sechs Helfer-Bots mit kleiner Daueraktion und starker Fähigkeit auf Knopfdruck: Sammler, Köder, Störbot, Taktgeber, Greifhaken, Frostbot. Ein Platz mit eigenem Knopf, später ein zweiter Platz, dessen Begleiter von selbst auslöst.
- **Skillpunkte:** ein Topf für Pilot-Skills und Begleiter. Jeder Boss und jeder Wächter gibt beim ersten Sieg je Raum-Nummer 1 Skillpunkt extra. Wer schon Bosse besiegt hat, bekommt diese Punkte einmalig gutgeschrieben.
- **Wächter:** Zwischenboss in Raum 3 jedes Abschnitts, mit Lebensbalken, eigenem Angriff und guter Beute. Die grossen Bosse bleiben alle 5 Räume, Relikte und Freischaltungen bleiben gleich.
- **Zwei neue grosse Bosse**, dann sechs im Wechsel.

## [2026-12-08] umsetzung | Begleiter, Wächter, Kreuzer und Kristallherz

- **Begleiter** (`src/companions.ts`): Sammler (holt Wertsachen, Sammelsturm öffnet Kisten), Köder (lenkt Schüsse ab, Trugbild zieht Gegner auf sich und explodiert), Störbot (Stromschlag, Störfeld löscht Geschosse und bricht Angriffe ab), Taktgeber (+Schaden, Taktsprung mit mehr Feuertempo), Greifhaken (Ausweichen lädt schneller, Hakenzug zieht dich über Abgründe, Kanten und Mauern), Frostbot (Eispfeile, Kälteschock friert ein). Kauf 2 Skillpunkte, Stufen 2 bis 5 für 1, 2, 2, 3. Zweiter Platz ab Pilot 12 für 4 Skillpunkte. Begleiter-Knopf über der Verwandlung, Taste F oder C, Gamepad X.
- **Skillpunkte aus Siegen:** neue Felder `spRoom` und `spWard` im Spielstand. Beim ersten Laden zählt jeder bisherige Boss-Sieg einmal als Skillpunkt.
- **Wächter:** Rammbock, Haubitze, Schaltknoten der Reihe nach in Raum 3, 8, 13 und so weiter. Er wacht auf, wenn du nah kommst oder ihn triffst; dann erscheint der Lebensbalken und die Karte klappt ein.
- **Kreuzer** (Boss in Raum 25) und **Kristallherz** (Raum 30). Die vier bisherigen Bosse bleiben an ihren Plätzen, danach wechseln sich alle sechs ab.
- Nachjustieren nach dem Ausprobieren: Stärke der Fähigkeiten und Abklingzeiten, Leben der Wächter, Regeneration des Kristall-Schilds.

## [2026-12-08] entscheidung | Rivalen, Baupläne, Kalibrierung, Chips, Englisch (F22 bis F26)

Rückmeldung: „Wiederspielbarkeit wie in den grossen Rogue-lites, ein Kauf soll sich lohnen. Viele Skillpunkte, aber nichts mehr zum Ausgeben. Wer reich ist, hat alles voll. Die anderen Mechs als Gegner mit vollem Arsenal, 1 gegen 1. Englisch zum Release. Studio-Zeichen beim Start.“ Ohne Rückfragen entschieden (jeweils die Empfehlung), alles lässt sich ändern.

- **F22 Rivalen:** Duelle wechseln sich mit den Wächtern ab: Wächter in Raum 3, 13, 23, Duelle in Raum 8, 18, 28. Rivale ist zuerst ein Mech, den du noch nicht hast.
- **F23 Währung für Mechs:** Baupläne, nur aus Siegen (Boss, Duell, Leitkern). Credits allein reichen nicht mehr für alles.
- **F24 Skillpunkte:** Kalibrierung, endlos kleine Boni mit abnehmendem Ertrag, sobald alle Pilot-Skills voll sind.
- **F25 Regeln vor dem Lauf:** Chips (zuerst „Kerne“ genannt, umbenannt, weil „Kern“ schon die Beute aus Tresoren ist). Ein Platz, mit Bauplänen gebaut.
- **F26 Englisch:** Grundlage jetzt (`t()`, Wörterbuch, Sprachwahl), die volle Übersetzung ist ein Release-Schritt.
- Mehrspieler-Ideen (Koop, 1 gegen 1, 2 gegen 2, wechselnde Räume und Gegner, Clan-Kriege, Server) stehen als Ideen in `ROADMAP.md`, Phase 4.

## [2026-12-08] umsetzung | Rivalen-Duelle, Baupläne, Kalibrierung, Chips, Sprachwahl, Studio-Zeichen

- **Studio-Zeichen:** Beim Start erscheint „ONESTRAND | STUDIO“ mit dem Möbius-Zeichen, antippen überspringt.
- **Waffenfunde (Hotfix):** Funde liessen sich nicht aufnehmen, die alte Waffe ging beim Tausch verloren, Funde rollten in Wände. Behoben. Beim ersten Fund erklärt ein Satz, was er bringt, unter dem Namen steht „+1 Stern“, „leihen, nur dieser Lauf“ oder „statt …“.
- **Rivalen** (`src/rivals.ts`): Arena mit vier Säulen und Schächten an den Seiten. Der Rivale trägt Rivalen-Lack (rot), seine 3 eigenen Waffen und eine Klassenwaffe je Tiefe, weicht Schüssen aus, schildet ab 75 % Leben, verwandelt sich bei 50 %. Leben 400 Grundwert × (0,7 + 0,3 × Mech-Leben / 120). Getestet: Raum 8 gegen den Radpanzer etwa 50 s.
- **Baupläne:** 1 je Boss beim ersten Mal, 1 je Duell (beim ersten Mal 2), 3 für den Leitkern. Mechs kosten 3 bis 5 Baupläne statt Credits. Beim ersten Laden zählt jeder bisher besiegte Boss einmal nach.
- **Kalibrierung:** Feinzielung (Schaden), Panzerguss (Leben), Beutescanner (Credits), Kühlzyklus (Abklingzeit). Wert = Grenze × (1 − (1 − k)^n): erster Punkt +1 % (Credits +2 %, Abklingzeit −0,5 %), Grenzen 40 %, 40 %, 100 %, 20 %.
- **Chips** (`src/chips.ts`): Glaskanone, Kurzschluss, Gier, Schwarm, Jagdfieber, Sternenschmiede, je 2 bis 4 Baupläne. Nicht im Tageslauf.
- **Sprache** (`src/i18n.ts`, `src/lang/en.ts`, `scripts/i18n.mjs`): Deutsch und Englisch in den Einstellungen, Wahl je Gerät. Übersetzt: Reiter, Knöpfe, Pause, Namen von Mechs, Waffen, Gegnern, Modulen, Welten, Chips, Kalibrierung. Die Erklärtexte folgen zum Release, bis dahin startet das Spiel immer auf Deutsch.
- **Update-Ablauf** in `docs/UPDATES.md`.
- Nachjustieren nach dem Ausprobieren: Leben und Angriffstempo der Rivalen, Preise der Mechs und Chips, Grenzen der Kalibrierung.

## [2026-12-08] entscheidung | Endspiel, Parade, Umkehr-Modus, Jackpot-Kiste, Silver (F29 bis F33)

Rückmeldung: „Nach langem Spiel deutlich zu op. Grössere Welten, wo man selber Boss sein kann. Mehr von allem. Rollen wie Carry und Supporter für späteres Mehrspieler. Schacht-Mechanik nicht verstanden. Admin muss Pilot-Stufen geben können. Film-Roboter mit Spezialfähigkeiten, nur Fähigkeiten kopieren. Keine Abwehr, zu viel Angriff. Spannende Beute ohne Echtgeld. Benannte Superschurken.“ Danach: „Der Quecksilber-Bot soll Silver heissen, mit den acht Zauberkugeln von Silver, drei Wirkweisen, Mana statt Munition, Ringmenü, Spam-Modus am Ende.“

- **F29:** Endspiel statt Nerf. Horden-Modus ab vollem Ausbau.
- **F30:** Parade als Verteidigung.
- **F31:** Umkehr-Modus als eigener Modus.
- **F32:** Jackpot-Kiste, nur Spielwährung.
- **F33:** Silver als ausdrücklicher Wunsch des Nutzers. Nur das Wort und die Mechanik, alles andere eigen.
- Superschurken: feste Riege mit Namen, die nach jeder Niederlage stärker zurückkommt. Keine Gegner, die sich an Siege über dich erinnern und befördert werden (geschützte Mechanik eines anderen Herstellers).

## [2026-12-08] umsetzung | Rammstoss, Admin-Werkzeuge, Parade, Silver

- **Rammstoss:** Ausweichen in einen Gegner (kein Boss) stösst ihn weg und lässt ihn 0,6 s taumeln. Am Schacht fällt er hinein, wirft 60 % seiner Credits beim Helden ab und zählt für `stats.falls`. Werte in `SHOVE`. Hinweis im Raum erklärt es.
- **Admin-Werkzeuge:** Karte in den Einstellungen: Pilot +1 und +10, Skillpunkte, Pilot-Skills voll, Baupläne, Mech-Stufe, Meisterschaft, Waffenstufen, Boss-Fortschritt, Silver-Kugeln.
- **Parade:** Schild höchstens 0,3 s vor dem Treffer: Geschoss fliegt mit 2,5-fachem Schaden zum nächsten Gegner zurück, Nahkämpfer taumeln. Erste Parade je Schild: 0,4 s Zeitlupe, halbe Ladezeit. Werte in `PARRY`, Zähler `stats.parries`.
- **Silver** (`src/orbs.ts`): Der Flüssigmetall-Mech heisst Silver (ID bleibt `liquid`, Spielstände bleiben gültig). Acht Kugeln mit je drei Wirkweisen, Mana statt Munition (Munitionsfunde geben Mana), Ringmenü statt Waffenleiste (Zeit läuft fast nicht, solange es offen ist). Feuer, Eis, Blitz von Anfang an, Erde, Säure, Zeit, Geist über Bosse, Wächter und Rivalen, dann Stufen, Licht zuletzt. Mit allen acht wird die Verwandlung zum Sphärensturm: alle Kugeln kreisen, Zaubern kostet nichts, schneller Takt, die Kugeln wirken auch von selbst. Neues Feld `orbs` im Spielstand.
- Nachjustieren nach dem Ausprobieren: Manakosten und Schaden der Zauber, Dauer der Selbst-Zauber, Tempo im Sturm.

## [2026-12-08] umsetzung | Silver: Heilung statt Geist

Korrektur vom Nutzer: Silvers acht Kugeln sind Feuer, Eis, Heilung, Blitz, Erde, Säure, Zeit, Licht. Die Kugel „Geist“ heisst jetzt Heilung (ID `heal`, Spielstände mit `spirit` ziehen um). Reihenfolge im Ringmenü wie in seiner Liste. Am Anfang: Feuer, Eis, Heilung. Funde: Blitz, Erde, Säure, Zeit, danach Stufen, Licht zuletzt. Wer Blitz schon hat, behält ihn.

## [2026-12-08] umsetzung | Silver beginnt mit einer Kugel

Wunsch vom Nutzer: „Nur 1 Kugel zu Beginn.“ Silver startet mit Feuer. Bosse, Wächter und Rivalen bringen der Reihe nach Eis, Heilung, Blitz, Erde, Säure, Zeit, danach Stufen, Licht zuletzt. Spielstände, die nur die geschenkten Startkugeln haben (Stand v19 und v20), beginnen neu mit Feuer. Wer schon eine Kugel gefunden oder eine Stufe gewonnen hat, behält alles. Neues Feld `orbV` im Spielstand.


## [2026-12-08] wunsch | Silver-Effekte als Hommage

Wunsch vom Nutzer: „Ich muss dir noch später detaillierter Silver-Effekte erklären. Will eine Art Hommage / Tribute mit gleichen Effekten.“ Festgehalten als F35. Die Wirkung der Zauber darf dem Vorbild gleichen, Namen der Zauber, Bilder und Töne bleiben eigen. Umsetzung, sobald die Beschreibung da ist.

## [2026-12-08] umsetzung | Silver: eigene Effekte, Reaktionen, Opus

Wunsch vom Nutzer: „Hommage genug, mach du die Effekte. Gib dir Mühe und nenne den Spezialzustand Opus.“ F35 damit entschieden.

- **Stufen mit Wendung:** Jede Wirkweise bekommt auf Stufe 2 und 3 etwas Neues statt nur höherer Zahlen. Beispiele: Feuerball zerplatzt in drei kleine, Eispanzer endet als Frostnova, Ladung entlädt beim Ausweichen einen Blitzring, Felsbrocken rollt durch drei Gegner, Säurehülle frisst feindliche Schüsse, Zeitfalle mit Zeitschuld, Zeitlupe dreht Schüsse um, Heilwelle hinterlässt eine Heilquelle. Licht: Lanze löst Barrieren, Strahlenkranz blendet, Lichtflut löscht feindliche Schüsse.
- **Reaktionen:** Zwei verschiedene Kugeln auf demselben Gegner lösen eine von zwölf Reaktionen aus. Die erste Kugel markiert das Ziel 4 s (Punkt in ihrer Farbe). Neue Zähler `stats.reacts` und zwei Erfolge (Alchemist, Elementlehre).
- **Opus** (vorher Sphärensturm): Bodenkreis mit zwei Ringen, Dreieck, Viereck und acht Kugelpunkten. Zauber, Reaktionen und Abschüsse füllen das Werk in drei Stufen (Nigredo, Albedo, Rubedo, Begriffe der historischen Alchemie). Voll: Grosses Werk, acht Kugeln treffen rundum, wer daran stirbt oder danach schwach ist, wird zu Silber und gibt doppelte Credits, Bosse verlieren 5 %. Zähler `stats.transmute`, Erfolg Grosses Werk.
- Bildrate im Opus mit vielen Reaktionen: 59 statt 60 FPS (Schriftzüge der Reaktionen höchstens alle 0,3 s, Bodenkreis ohne Schatten-Glow).
- Nachjustieren nach dem Ausprobieren: Werk-Füllung (`OPUS.cast`, `react`, `kill`), Schaden der Reaktionen (`RV`), Schwelle für Silber (`OPUS.gold`).

## [2026-12-08] umsetzung | Silver: Wirkstufe wählbar

Wunsch vom Nutzer: „Bei den Zaubern kann man Level hin und her wechseln, wegen Mana-Scaling.“ Jede gefundene Stufe einer Kugel ist jetzt wählbar, tiefere Stufen kosten weniger Mana (Feuerball auf Gegner: 10, 13, 15 Mana).

- Wahl im Ringmenü (Zeile „Wirkstufe“ mit 1, 2, 3; nicht gefundene Stufen gedämpft), mit dem Stufen-Knopf unter dem Ring-Knopf (tippen: 1, 2, 3, wieder 1) oder am Rechner mit X. Der Ring-Knopf zeigt jetzt Wirkweise und Kosten.
- Neues Feld `orbSel` im Spielstand, je Kugel. Fehlt die Wahl, gilt die höchste Stufe, so wirkt eine neu gefundene Stufe sofort. Alte Spielstände laden ohne Änderung.
- Damit Stufe 1 nicht wie Stufe 3 wirkt: Selbst-Zauber merken sich ihre Stufe (`magic.lv`), Flächen (`zone.lv`), Markierungen (`foe.markL`) und Zeitschuld (`foe.debtK`) auch. Reaktionen wachsen mit den Stufen beider Treffer statt mit den gefundenen.
- Im Opus wirkt immer die volle Stufe, Zaubern kostet dort nichts.

## [2026-12-08] umsetzung | Silver: Farben und Zeichen der Kugeln

Wunsch vom Nutzer, mit einem Farbblatt der acht Kugeln: „Farbe der Magiekugeln in Silver. Wäre cool, wenn du die Zeichen setzt.“

- **Farben** nach dem Blatt: Feuer orange, Eis silberweiss (vorher hellblau), Heilung rot (vorher rosa), Blitz blau (vorher violett), Erde braun, Säure grün, Zeit kupfer (vorher gelb), Licht weiss. Partikel, Flächen, Reaktionen und Geschosse folgen der neuen Farbe.
- **Zeichen** (`src/orbart.ts`): Flamme, Eiswürfel, Kreuz mit Funken, Blitz, Felsbrocken mit zwei Steinen, Säuretropfen mit Blasen, Sanduhr, Strahlenstern. Selbst gezeichnet als SVG mit dunklem Umriss. Die Bilder aus dem Blatt sind nicht übernommen: das Blatt zeigt neben den Mastern auch die Original-Sprites des Vorbilds, und fremde Assets sind tabu. Das Kreuz steht nie rot auf Weiss, damit es nicht wie das geschützte Rotkreuz-Zeichen aussieht.
- **Wo:** Ringmenü, Ring- und Feuerknopf, Reaktionslisten, Silver-Karte im Hangar (CSS über `<i data-o>`), im Spiel als vorgerenderte Sprites: die kreisende Kugel um Silver, die Markierung über getroffenen Gegnern und die acht Punkte im Opus-Bodenkreis. Solange ein Bild noch lädt, zeichnet das Spiel die alte Glanzkugel.
- **Korrektur aus v23:** Der Stufen-Knopf blieb sichtbar, auch wenn er versteckt sein sollte (bei anderen Mechs als leeres Kästchen), weil `display: grid` das `hidden` überstimmte. Jetzt in der Liste der versteckbaren Knöpfe; die Boost-Anzeige rückt unter den Stufen-Knopf, statt darunter zu liegen.

## [2026-12-08] umsetzung | Silver wird Mensch: keine Waffen, Zauberbuch, Bannkreis

Wunsch vom Nutzer: „Silver hat keine anderen Waffen, nur die 8 Kugeln. Er hat keine Munition, keine anderen Waffen, und designe ihn so menschlich wie möglich.“ Dazu: „Stufen-Knopf unten, wo die anderen Waffensymbole sind. Er ist kein Mech, kein Pfützen-Zeug.“ und „Selfcast-Knöpfe dort in der Nähe, wo Schild und der andere Move sind, sinnvoll designen.“ Zum Vorbild-Cover: „Silver hat kein Chromgesicht, ist nur ein Anzeigebild.“

- **Spiellogik:** Silberstab, Silberbolzen, Zugkette, Pfütze und Eisendornen sind weg (`MECHS.liquid.caster`). Alte Spielstände bekommen die Credits dafür zurück (`orbV` 3). Waffenfunde, Waffenkerne und Waffensegen werden bei Silver zu Manakristallen, Manakern und Kugelsegen.
- **Modell:** drei Entwürfe, gewählt nach Lesbarkeit am Handy: alter Zauberer mit langem Silberhaar und Bart, dunkelviolettes Gewand mit Umhang, Borte und Goldgürtel, menschliches Gesicht, kein Stab. Vom Cover nur der allgemeine Typ, keine Einzelheiten (keine Hörner, kein grüner Kragen, kein Stab mit Kristall, keine Krallen).
- **Anzeige:** zwei Entwürfe verglichen (Fächer um den Feuerknopf, Zauberbuch beim Schild). Gewählt das Zauberbuch, weil es Selbst-Zauber, Schild und Ausweichen zu einer Abwehr-Gruppe macht und jede Kugel einen festen Platz hat. Übernommen aus dem anderen Entwurf: Tasten 1 bis 8, gemerkter Druck während der Wartezeit. Die Wirkstufe sitzt neben dem Ring-Knopf, wo die anderen Mechs die Waffenleiste haben.
- **Bannkreis:** Schild als warmer Runenkreis am Boden, warmes Kantenlicht statt Lackfarbe.
- **Kleinigkeiten:** Reinigung und Heilen mit Reinigung gehen auch betäubt. Opus-Kreis zeigt nur gefundene Kugeln. Meisterschaft 15 gibt bei Silver einen Manakern zum Laufstart (sein Stern-Gegenstück). Erde-Zeichen mit Lavakrone, nichts mehr abgeschnitten.

## [2026-12-08] entscheidung | Titelmenü und Demo

- **Name:** A1X bleibt der Name und steht für „Artificial 1ntelligence X“.
- **Titelmenü vor dem Hangar:** grosses A1X, die Zeile mit dem Namen, ONESTRAND Studio. Knöpfe: Weiter (mit Fortschritt) oder Neues Spiel (ohne), Einstellungen, Über. Kein Knopf löscht den Spielstand. „Danke fürs Spielen.“ steht nur auf der Seite „Über“ und am Ende der Demo. Im Hangar führt das Haus-Symbol zurück zum Titel.
- **Demo:** Android voll ausgebaut (alle Waffen auf der höchsten Stufe, Werkstatt, Skills, Kalibrierung, Pilot 30, zwei Begleiter), bis Raum 10. Danach die Schluss-Seite „Demo geschafft“ mit Nochmal und Zur Startseite. Kein Silver, kein Geheimcode, Kaufen aus, andere Mechs sichtbar mit „Im vollen Spiel“.
- **Demo-Spielstand:** eigener Schlüssel `a1x-demo-v1`, bei jedem Aufruf frisch. Grund: Die Demo soll für alle gleich beginnen, und Fortschritt gibt es dort ohnehin keinen zu behalten. Der Spielstand des vollen Spiels bleibt unberührt.
- **Hosting:** eigener Cloudflare-Worker `a1x-demo` für den Demo-Link, getrennt vom vollen Spiel.

## [2026-12-08] umsetzung | Titelmenü und Demo-Build

- `src/title.ts`: Titel, Seite „Über A1X“ (Texte als Entwurf, im Code mit `ENTWURF` markiert), Schluss-Seite der Demo. Bedienung mit Tippen, Pfeiltasten und Enter/Leertaste, Gamepad mit Stick oder Steuerkreuz und A (B zurück). Der Hintergrund (treibende Pixel, 30 Bilder je Sekunde) läuft nur, solange der Titel sichtbar ist; das Spiel dahinter läuft wie hinter dem Hangar mit 15 Bildern.
- Einstellungen vom Titel aus: der Hangar zeigt nur die Einstellungen, „Zurück“ führt zum Titel. Neuladen aus dem Hangar (Sprache, neue Version) landet wieder im Hangar.
- `npm run build:demo` baut mit `VITE_DEMO=1` nach `dist-demo/`. Der Build setzt Seitentitel und Manifest auf „A1X Demo“ und den Cache-Namen des Service Workers auf `a1x-demo-vN`. Der Service Worker räumt nur noch eigene Caches auf, so stören sich Spiel und Demo nicht.
- Im normalen Build bleibt vom Demo-Code nichts übrig (geprüft: kein Demo-Schlüssel, keine Demo-Texte im Bundle). Englische Texte nur für die Demo stehen deshalb getrennt in `EN_DEMO`.
- `scripts/playtest.mjs` und `scripts/wiki-img.mjs` klicken zuerst den Titel weg.

## [2026-12-09] umsetzung | Titelmenü und Demo: Funde aus dem Review

- **Über A1X:** Nur noch, was belegt ist: der Name (Artificial 1ntelligence X) und wie das Spiel entstand. Der Abschnitt „Über mich“, das Motto und der „frühere Prototyp“ sind raus, bis der Entwickler eigene Worte dafür schreibt.
- **Start-Zeichen wegtippen:** Derselbe Tipp (oder ein schneller zweiter) landete auf „Weiter“ darunter und übersprang den Titel. Jetzt lösen die Knöpfe erst 0,5 s nach dem Zeichen aus, und solange der Titel einblendet, gehen Tipps nicht durch. Der Hangar nimmt 0,3 s nach dem Öffnen keine Klicks an, damit ein Doppeltipp keinen Tab wechselt.
- **Einstellungen vom Titel aus:** Gamepad und Tastatur bedienen sie wie den Titel: Steuerkreuz oder Pfeile wählen, A oder Enter löst aus, B, Escape und Rücktaste führen zurück. Mit Tasten geöffnet liegt die Wahl auf „Zurück“, der gewählte Knopf leuchtet cyan.
- **Demo ohne Silver:** Die drei Silver-Erfolge (Alchemist, Elementlehre, Grosses Werk) sind in `src/feats.ts` als `admin` markiert. Die Demo zeigt sie nicht und zählt sie nicht in der Sammlung.

## [2026-12-09] umsetzung | Intro mit dem lebenden Zeichen von ONESTRAND

Wunsch vom Nutzer: „ONESTRAND mit der Teilchenbeschleuniger-Grafik, darunter Strich, Studio.“ und „Das Intro ist ein Muss! Das ganze.“

- **Ablauf (16,4 s):** Auf Schwarz liegen die zwei Stränge übereinander und schliessen sich zum Möbius-Band, wie oben auf onestrand.ch. Dann läuft der Beschleuniger von Anfang an: zwei Lichter, sieben Runden, ein Knall bei 13,1 s, aus dem Knall fliegt der Name. Darunter wächst der Strich, darunter erscheint STUDIO (gleiche Schrift, 0,7 so gross, Blau #5aa2ff). Alles steht 1,2 s, dann blendet der Startschirm aus.
- **Zeichen:** `strand-core.js`, `strand-gl.js` und `collider.js` sind unverändert aus dem Repo von ONESTRAND übernommen (`src/brand/`). Neu ist nur der Ablauf in `intro.ts`. Damit unten Platz für Name und STUDIO bleibt, rückt das Band beim Schliessen etwas nach oben.
- **Überspringen:** Beim allerersten Start läuft das Intro ganz, Tippen und Tasten bewirken nichts. Ist es einmal ganz gelaufen (Merker `a1x-intro-seen`, nicht im Spielstand), überspringt Antippen oder eine Taste. Lädt das Spiel selbst neu (Sprachwahl, neue Version), steht nur kurz das stille Zeichen.
- **Sonderfälle:** Bei „Bewegung reduzieren“ steht ein Standbild. Ohne WebGL stehen Name, Strich und STUDIO als Text.
- **Technik:** Eigenes Paket per dynamischem Import, das Spiel startet nach dem ersten Bild des Intros. Solange der Startschirm steht, ist alles darunter träge (kein Durchklicken, keine Tasten). Danach laufen keine Schleife und kein WebGL-Kontext mehr. `public/onestrand.svg` ist weg.

## [2026-12-09] umsetzung | Trailer

- **Format:** 45 s, 16:9 (1920x1080) und 9:16 (1080x1920), H.264 mit AAC, in `media/trailer/`.
- **Werkzeuge:** `scripts/trailer/shoot.mjs` nimmt Szenen aus dem echten Spiel Bild für Bild auf (gefälschte Uhr, fester Seed, 30 Bilder je Sekunde). `music.mjs` erzeugt die Musik ganz im Code (120 BPM, a-Moll, keine Samples). `cards.mjs` zeichnet Titel- und Schlusstafel und die Untertitel, `cut.mjs` schneidet alles zusammen. Die Schnitte liegen auf den Takten der Musik.
- **Aufbau:** Intro mit dem Knall auf dem ersten Schlag, Titel A1X, dann Android, Waffen im Hangar, weitere Mechs, Begleiter, Boss, Duell gegen einen Rivalen, Wächter, Silver und Opus als Höhepunkt, Schlusstafel „Demo jetzt spielen“.
- **Untertitel:** „Ein Mech. Endlose Räume.“, „Waffen finden, ausbauen, verschmelzen.“, „Zehn Mechs, jeder mit eigenen Waffen.“, „Begleiter an deiner Seite.“, „Bosse, Wächter und Rivalen.“, „Und ein Geschenk: Silver, der Zauberer.“
- **Entscheidungen:** Silver kommt mit Namen als Geschenk vor, so wie er im Spiel jetzt für alle zu haben ist. Die Schlusstafel nennt keine Adresse, damit derselbe Trailer überall passt. Boss und Wächter haben ihre normalen Werte; der Boss fällt nach gut drei Sekunden, genau am Ende seines Schnitts. Im Opus-Raum rücken Gegner nach. Spielhinweise sind in der Aufnahme ausgeblendet, der Trailer hat eigene Untertitel.
- **Uhr der Aufnahme:** Die gefälschte Uhr von Playwright lief zuerst nebenher in echter Zeit weiter, dadurch lief das Spiel im Video etwa fünfmal zu schnell. Jetzt wird sie angehalten (`clock.pauseAt`) und nur Bild für Bild weitergestellt, das Spiel läuft im Video in echtem Tempo. Der Blitz im Beschleuniger beginnt bei 12,87 s der Intro-Aufnahme, der Schnitt setzt bei 9,75 s ein, damit er auf den Schlag bei 3,2 s fällt.

## [2026-12-09] entscheidung | Silver als Geschenk an alle

- **Wunsch:** Silver ist nicht mehr nur für Admins, sondern ein kostenloses Geschenk an alle Spieler, auch so beschriftet. Freischalten soll man ihn trotzdem.
- **Entscheidung:** Von Anfang an liegt im Hangar unter Mechs ein verpacktes Geschenk mit dem Hinweis „Besiege den ersten Boss (Raum 5)“. Fällt der erste Boss, meldet das Spiel „Ein Geschenk wartet im Hangar“, im Hangar steht dann unter Einsatz und Mechs die Karte „Ein Geschenk für dich“ mit „Auspacken“. Danach trägt Silver das Label GESCHENK (vorher UNIKAT).
- **Warum nach dem ersten Boss:** Gleich am Anfang würde Silver die Mechs mit Waffen verdrängen, bevor man das Spiel kennt, und das Gefühl eines Geschenks fehlt. Der erste Boss ist früh genug, dass jeder ihn bekommt, und macht das Auspacken zu einem Moment. Die verpackte Karte zeigt von Anfang an, dass er wartet.
- **Regeln:** Silver ist nicht kaufbar und kostet nichts. Er zählt nicht als Mech (Sammlung, Mech-Erfolge) und tritt nicht als Rivale an. Alte Spielstände mit einem Boss bekommen das Geschenk sofort angeboten. Nicht in der Demo. Der Geheimcode schaltet nur noch die Admin-Werkzeuge frei.
- **Code:** `gift` statt `admin` in `MechDef`, `giftReady()`, `giftOpen()`, `GIFT_BOSSES` in `src/meta.ts`, Karte `giftCard()` in `src/main.ts`, Meldung im Lauf in `src/game.ts`, Icon `gift`.

## [2026-12-09] umsetzung | Wiki auch auf Englisch

- **Wunsch:** Das Wiki auch auf Englisch.
- **Aufbau:** `npm run wiki` erzeugt aus denselben Spieldaten Deutsch (`wiki/`) und Englisch (`wiki/en/`, eigene Dateinamen: weapons, workshop, modules, enemies, loot, worlds, runs, feats, combat). Jede Seite verlinkt oben auf die andere Sprache. Bilder liegen nur einmal in `wiki/img/`, die Seltenheits-Schilder gibt es auf Englisch als `rar-*-en.svg`.
- **Technik:** Alle Texte in `scripts/wiki.ts` laufen über `tx()` mit Platzhaltern wie `t()` im Spiel. Englisch kommt aus drei Quellen: Wiki-Sätze aus `scripts/wiki-en.ts`, Begriffe der Anzeige aus `src/lang/en.ts`, Beschreibungen aus den Spieldaten aus `src/lang/en-data.ts`. Die letzte Datei liest nur das Wiki, damit das Spiel nicht grösser wird (gleiche Bundle-Grösse wie vorher). Zahlen auf Englisch mit Punkt und „15%“, auf Deutsch wie bisher. Fehlt Englisch, listet `npm run wiki` die Texte und endet trotzdem mit 0 (damit neue Module von Antigravity die CI nicht rot machen), `npm run wiki -- --strict` endet mit Fehler (Release).
- **Übersetzt:** 402 Wiki-Sätze und 782 Texte aus den Spieldaten, eigene englische Namen im gleichen Geist (zum Beispiel Bollwerk = Iron Wall, Eiszeit = Deep Freeze, Spielleiter = Game Master). Zwei Prüfungen (Sprache, Technik) und eine Korrektur danach. 1289 Links und alle Anker geprüft, nach den Regeln von GitHub.
- **Namen geändert, weil sie an fremde Spiele erinnern:** Nadelwerfer hiess auf Englisch „Needler“, jetzt „Needle Launcher“; Donnerbüchse „Thunder Gun“, jetzt „Blunderbuss“; Strahlenkranz „Halo“, jetzt „Radiance“; Frostnova „frost nova“, jetzt „frost burst“. Gilt auch im Spiel auf Englisch.
- **Nebenbei behoben:** Auf der deutschen Gegner-Seite standen einige Zahlen mit Punkt („0.7 s“, Druck „1.5“), jetzt mit Komma.

## [2026-12-09] entscheidung | Generalrevision: Raumflug statt Mech-Shooter

- **Wunsch:** Aus dem Mech-Shooter in Hallen wird ein Spiel im All: fliegen statt laufen, Schiffe statt Mechs, Waffen aus der Science-Fiction statt Pistole und Scharfschützengewehr, Asteroiden statt Kisten, ein Wurmloch statt eines Tors, fliegende Gegner und Bosse, die dazu passen. Das Ziel der Reise sind echte Orte.
- **Identität:** Horden. Ein Schiff gegen Schwärme von Sonden.
- **Waffen:** Ein Bordgeschütz auf dem Feuerknopf, drei Systeme, die von selbst feuern. Keine Munition, kein Wechsel im Lauf, keine Leiste mit neun Plätzen. Vier Familien: Licht, Plasma, Masse, Feld. Elf Bordgeschütze, je Schiff drei eigene Systeme.
- **Schiffe:** Zehn Schiffe mit eigener Flugart (Schub und Trägheit) und eigenem Bordgeschütz ab Werft. Im Hangar lässt sich das Geschütz je Schiff tauschen. Namen: Schwinge, Kanonenboot, Träger, Falke, Weber, Brecher, Bohrer, Bastion, Kryo, Prisma.
- **Sektoren:** Offene Felder im All ohne Boden und Wände. Treibgut gibt Deckung: Felsbrocken, Wracks, Kristalle. Fünf Feld-Arten (`FIELDS` in `src/gen.ts`).
- **Reise:** 5 Sektoren sind eine Etappe, am Ende wartet der Wächter der Etappe. Danach die Ankunft: Weiterreisen oder Rasten. Wird das Schiff zerstört, steht es an der letzten Raststätte. Die Ziele kommen aus dem Sternenkatalog (`src/cosmos.ts`) mit echten Daten, Fakten und einem Grundsatz je Ort.
- **Gegner:** Alle fliegen: Sonden, Drohnen, Satelliten, Fregatten. Die sechs Wächter der Etappen sind Konstrukte des Schwarms: Schmelzwerk, Muttersonde, Belagerer, Leerengreifer, Kreuzer, Kristallherz. Der Leitkern in Sektor 50 bleibt.
- **Beute:** Erzasteroid, Reicher Asteroid, Geode. Gasbrocken zünden beim Beschuss.
- **Welten:** Die alten Hallen-Welten gibt es nicht mehr. Jedes Reiseziel hat eine Farbwelt, die Relikte hängen am Reiseziel. Drei Erfolge, die eine Welt versprachen, geben dafür Fragmente.
- **Entfallen:** Silver (Zauberkugeln, Mana, Ringmenü, Geschenk), Munition, Waffenklassen und Plätze, Zweitarm, Grundrisse der Hallen, Böden und Abgründe, die Kette „Waffe X auf Stufe Y“ vor dem Kauf eines Bordgeschützes.
- **Spielstand:** Version 4 baut Silver aus, Version 5 legt ein Bordgeschütz fest, Version 6 merkt es je Schiff (`mains`, `mainOf()`). Wer ein Schiff schon besitzt, bekommt dessen Geschütz ab Werft dazu.
- **Begriffe:** In Anzeige, Wiki und Doku Schiff, Sektor, Etappe, Asteroid, Geode, Wurmloch, Sonde. Im Code bleiben `mech`, `room`, `crate`, `vault`, `gate`, `foe`.
- **Offen:** Der Name (Arbeitstitel „Milkyway Untold“, A1X bleibt bis zur Entscheidung im Code). Der Trailer in `media/` zeigt noch das alte Spiel. Was vom alten Überbau bleibt (Tageslauf, Chips, Übertaktung, zwei Leitern je Schiff, Rivalen), steht als F37 bis F42 in `OFFENE-FRAGEN.md`.

## [2026-12-09] umsetzung | Schwarm mit Quote

- **Ziel:** Volle Bildschirme und ein schneller Anfang, ohne Sofort-Tod. Vorher standen wenige Sonden in Verbänden im Feld, und man suchte die letzten.
- **Quote:** Jeder Sektor schickt eine feste Zahl Sonden (40 im ersten Sektor, 52 in Sektor 11, 90 in Sektor 31, 120 ab Sektor 61). 7 bis 12 sind beim Einflug da, der Rest springt in Wellen herein. Ein Aufblitzen zeigt 0,55 s vorher, wo. Ist die Quote zerstört, reisst das Wurmloch auf. Der Rest steht oben links.
- **Grenze:** Zugleich leben 10 bis 30 Sonden. Gemessen mit vierfach gedrosseltem Prozessor: Bis 30 kostet es keine Bilder, bei 42 fehlt ein Fünftel.
- **Härte:** Eine Sonde im Schwarm ist einzeln schwach (Leben ×0,5 und Schaden ×0,34 im ersten Sektor) und gibt weniger Credits und EXP. Für Verwandlung, Kill-Kombo und Reparatur zählt sie 30 % eines Abschusses, für Sterne 20 %. Elite und Wächter zählen voll.
- **Wächter:** In ihrem Sektor zählt nur der Wächter, dazu kommt etwas Geleit.
- **Gemessen:** Sektor 1, 12 und 30 mit drei Schiffen: 60, 55 und 53 Bilder pro Sekunde, keine Fehler.
- **Offen:** Die Wächter wurden mit dem neuen Schwarm nicht zu Ende gespielt, und Asteroiden zerbrechen noch nicht in Stücke. Der Auftrag brach am Nutzungslimit ab.
- **Code:** `src/swarm.ts` (alle Werte als Daten), `src/game.ts` (Wellen, Sprung, `quotaLeft()`), `src/gen.ts` (Sonden beim Einflug).

## [2026-12-09] entscheidung | Name: Space Explorer X

- **Entschieden:** Das Spiel heisst „Space Explorer X“. A1X war der Arbeitstitel.
- **Umgesetzt:** Titel („Space Explorer“ über einem grossen X, darunter „Reise zu echten Orten im All“), Logo im Hangar, Seitentitel, Manifest, Über-Seite, Wiki, Doku. Neues App-Icon aus dem Spiel selbst: die Schwinge über einem X (`scripts/icon.mjs`). Das alte zeigte einen Mech-Kopf mit „A1X“.
- **Kurzform:** „Explorer X“ unter dem App-Icon. Die Anfangsbuchstaben werden nie als Abkürzung benutzt.
- **Bleibt:** Im Code das Kürzel `a1x`: Spielstand (`a1x-save-v1`), `window.a1x`, Cache des Service Workers, Kennung exportierter Spielstände, Produkt-IDs, Name des Repos. So bricht kein Spielstand und kein Skript.
- **Offen:** Prüfung auf Marke, Domain und Steam-Suche vor der Steam-Seite (F1). Der Trailer in `media/` zeigt noch den alten Namen und das alte Spiel.
