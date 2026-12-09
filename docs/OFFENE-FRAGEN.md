# Offene Fragen

Nach dem Grilling-Muster von Matt Pocock: Hier stehen nur Entscheidungen, die du treffen musst. Fakten sucht der Agent selbst. Jede Frage hat eine Empfehlung, und ein „ja“ nimmt sie an. Fragen, die von einer anderen Frage abhängen, kommen erst in der nächsten Runde.

Antworte zum Beispiel so: „1 ja, 2 ja, 3 nein: 4,99 $ …“

## Runde 1

**F1 Name.** „A1X“ ist ein Arbeitstitel. Vor der Steam-Seite braucht es einen Namen, der frei ist (Marke, Domain, Steam-Suche).
Empfehlung: Ich mache 10 Vorschläge mit Markenprüfung, du wählst bis Ende Dezember.

**F2 Preis.** 5,99 $ mit 15 % Launch-Rabatt (nicht 4,99 $).
Empfehlung: ja.

**F3 Termin.** Das Next Fest im Juni 2027 ist das Ziel, der Release im Juli oder August 2027.
Empfehlung: ja.

**F4 Desktop-Technik.** Electron mit `steamworks-ffi-node`, nicht Tauri.
Empfehlung: ja. Grund: Das Steam-Overlay und die Leistung auf dem Steam Deck gehen mit Tauri nicht zuverlässig.

**F5 Bildformat.** Auf PC und Steam Deck wird Querformat das Hauptlayout. Auf dem Handy bleiben beide Formate.
Empfehlung: ja.

**F6 Handy-Modell.** Gratis bis Raum 15, dann ein Einmalkauf, ohne Werbung.
Empfehlung: ja. Die Alternative wäre Premium für 2,99 bis 4,99 $ ohne Demo.

**F7 Admin-Mech im Release.** Entfallen am 9.12.2026: Silver wurde in der Generalrevision ausgebaut. Der Geheimcode schaltet nur die Admin-Werkzeuge frei. Offen bleibt: Die Admin-Werkzeuge im Release-Build ausbauen, weil ohne Server jeder mit Zugriff auf den Spielstand das Admin-Feld selbst setzen kann.

**F8 Werkstatt erstattbar.** Alle Werkstatt-Stufen lassen sich jederzeit zu 100 % zurückgeben, wie die PowerUps in Vampire Survivors.
Empfehlung: ja.

**F9 Musik.** Eigene Musik oder Auftragsmusik mit vollen Rechten. Ein Soundtrack ist Teil des Unterstützer-Pakets.
Empfehlung: ja, Auftragsmusik. Die Alternative sind lizenzfreie Pakete, aber dann lässt sich kein Soundtrack verkaufen.

**F10 Verkäufer.** Wer verkauft: du als Privatperson oder eine Firma? Das betrifft Steuern, das Impressum und die Google-Play-Regeln für Privatkonten (12 Tester, 14 Tage).
Empfehlung: Das klärst du mit einer Steuerberatung, bevor du das Steamworks-Konto anlegst.

**F11 Nächster Mech.** Welcher Mech aus `ROADMAP.md` kommt als Erster ins Grundspiel?
Empfehlung: Phasenrahmen. Er spielt sich am deutlichsten anders als die drei bisherigen Mechs.

## Runde 1b: XBlaster

Hintergrund in `VORBILD-XBLASTER.md`.

**F12 Konter-System.** Jeder Mech bekommt eine Waffe, die eine Gegnerklasse besonders trifft (+50 % Schaden), wie die Bonuswaffe in XBlaster. Beispiele: Tesla-Bogen gegen Drohnen, Granatwerfer gegen Panzerung, EMP-Puls gegen Schilde.
Empfehlung: ja, als Nächstes bauen. Grund: Es ist klein und macht die Wahl des Mechs je nach Raum-Lage wichtiger.

**F13 Beutewaffe.** Tresore und Bosse geben manchmal eine schwere Waffe für den laufenden Raum, mit begrenzter Munition.
Empfehlung: ja.

**F14 Raum-Aufträge.** Etwa jeder vierte Raum hat ein Ziel statt „alle Gegner zerstören“: Generator sprengen, Kern bergen oder 60 s überleben.
Empfehlung: ja, aber erst nach F12 und F13.

**F15 Arena gegen Spieler.** PvP wie in XBlaster kommt erst nach Koop, mit Konten und mit angeglichener Ausrüstung in der Arena.
Empfehlung: ja. Grund: PvP braucht Server und Moderation, und mit ungleicher Ausrüstung gewinnt, wer am meisten gefarmt hat.

## Runde 1c: Waffen und Ziele

**F16 Waffen-Richtung.** Alte Waffen werden später kaum genutzt. Drei Wege:
(a) wie Vampire Survivors: im Lauf sammelst du Waffen und Stufen, die Hangar-Waffen sind nur der Start;
(b) Hangar bleibt, dazu Entwicklungen: zwei Waffen auf voller Stufe ergeben zusammen eine neue;
(c) Mischung: Hangar-Waffen als feste Ausrüstung, im Lauf kommen Lauf-Waffen und Entwicklungen dazu.
Empfehlung: (c). Die gekauften Waffen bleiben wertvoll, und jeder Lauf baut sich anders.
Entschieden: (c) Mischung (Dezember 2026). Dazu gewählt: Härtegrade, Ereignisse im Lauf, Mech-Meisterschaft und vier neue Mechs (Bohrer, Bastion, Kryo, Prisma). Nicht gewählt: Wochen-Herausforderung.

**F17 Erfolge.** Etwa 50 Erfolge schalten Mechs, Waffen, Welten, Bosse und Lackierungen frei, die Sammlung in Prozent ist das grosse Ziel, in Raum 50 wartet ein End-Boss, danach geht es endlos weiter.
Entschieden: ja (Dezember 2026). Umgesetzt: 58 Erfolge, Sammlung, Leitkern in Raum 50. Neue Mechs und Waffen als Freischaltung folgen nach F16.

## Runde 1d: Begleiter und Bosse

**F18 Begleiter im Einsatz.** Sechs Helfer-Bots (Sammler, Köder, Störbot, Taktgeber, Greifhaken, Frostbot), je mit kleiner Daueraktion und starker Fähigkeit auf Knopfdruck. Einer mit eigenem Knopf, später ein zweiter Platz, dessen Begleiter von selbst auslöst.
Entschieden: ja (Dezember 2026).

**F19 Skillpunkte.** Begleiter und Pilot-Skills teilen sich die Skillpunkte. Dafür gibt jeder Boss und jeder Zwischenboss beim ersten Sieg je Raum-Nummer 1 Skillpunkt extra.
Entschieden: ja (Dezember 2026).

**F20 Boss-Takt.** In Raum 3 jedes Abschnitts wartet ein Wächter (Zwischenboss mit Lebensbalken, eigenem Angriff, guter Beute). Die grossen Bosse bleiben alle 5 Räume.
Entschieden: ja (Dezember 2026).

**F21 Neue Bosse.** Zwei neue grosse Bosse, dann 6 im Wechsel.
Entschieden: ja (Dezember 2026).

## Runde 1e: Wiederspielwert, Währung, Sprache

Ohne Rückfrage entschieden (jeweils die Empfehlung). Jede Antwort lässt sich ändern.

**F22 Rivalen.** Die anderen Mechs als Gegner mit vollem Arsenal, 1 gegen 1. Wo kommen sie?
(a) im Wechsel mit den Wächtern; (b) zusätzlich in jedem Abschnitt; (c) nur als eigener Modus.
Empfehlung: (a). Der Takt bleibt gleich, und jeder zweite Zwischenboss ist ein Duell.
Entschieden: (a) (Dezember 2026). Wächter in Raum 3, 13, 23, Duelle in Raum 8, 18, 28. Rivale ist zuerst ein Mech, den du noch nicht hast.

**F23 Währung für Mechs.** Wer viele Credits hat, kauft alles. Was kostet ein Mech?
(a) weiter Credits, nur teurer; (b) Baupläne, nur aus Siegen; (c) Freischaltung nur über Erfolge.
Empfehlung: (b). Mechs fühlen sich verdient an, und Credits bleiben für Waffen und Werkstatt.
Entschieden: (b) (Dezember 2026).

**F24 Skillpunkte ohne Ziel.** Was passiert mit Punkten, wenn alles voll ist?
(a) höhere Grenzen bei den Skills; (b) Kalibrierung ohne Ende mit abnehmendem Ertrag; (c) in Credits tauschen.
Empfehlung: (b). Jeder Punkt bringt etwas, aber nichts wird übermächtig.
Entschieden: (b) (Dezember 2026).

**F25 Regeln vor dem Lauf.** Etwas, das jeden Lauf anders macht, wie Karten mit Vorteil und Haken.
Empfehlung: Chips, ein Platz, mit Bauplänen gebaut, weitere Plätze später.
Entschieden: ja (Dezember 2026). Zuerst „Kerne“ genannt, jetzt „Chips“, weil „Kern“ schon die Beute aus Tresoren ist.

**F26 Englisch.** Wann und wie?
Empfehlung: Grundlage jetzt, damit neue Texte gleich übersetzbar sind. Die volle Übersetzung als Release-Schritt.
Entschieden: ja (Dezember 2026). `node scripts/i18n.mjs` zeigt den Stand.

**F27 Mehr Chip-Plätze.** Ein zweiter und dritter Platz, freigeschaltet über Erfolge oder Baupläne?
Empfehlung: zweiter Platz über den Erfolg „Leitkern besiegt“, dritter über 10 gewonnene Duelle.
Offen.

**F28 Mehrspieler.** Koop, 1 gegen 1, 2 gegen 2, Clan-Kriege brauchen Konten und einen Server (siehe `ROADMAP.md`, Phase 4).
Empfehlung: erst nach dem Steam-Launch, mit Koop zu zweit als erstem Schritt.
Offen.

## Runde 1f: Endspiel, Verteidigung, Motivation, Silver

**F29 Zu stark nach langem Spiel.** Mit vollem Ausbau ist alles leicht.
(a) Werte abschwächen; (b) Endspiel statt Nerf: ab vollem Ausbau ein Horden-Modus mit Highscore und Kombo-Stapel, eigene Freischaltungen nur dort.
Empfehlung: (b). Nichts wird schwächer, wer stark ist, bekommt ein Ziel.
Entschieden: (b) (Dezember 2026).

**F30 Verteidigung.** Das Spiel hat viel Angriff und wenig Abwehr.
Empfehlung: Parade. Schild kurz vor dem Treffer schickt die Kugel zurück, kurze Zeitlupe.
Entschieden: Parade (Dezember 2026). Umgesetzt.

**F31 Umkehr.** Selbst der Boss sein und die Mechs jagen.
Empfehlung: eigener Modus jetzt, grosse Arena, Mechs mit vollem Arsenal kommen in Wellen.
Entschieden: eigener Modus (Dezember 2026).

**F32 Motivation durch Beute.** Etwas Spannendes, ohne Echtgeld.
Empfehlung: Jackpot-Kiste. Boss-Kisten drehen wie Walzen und geben 1, 3 oder 5 Belohnungen, nur Spielwährung.
Entschieden: Jackpot-Kiste (Dezember 2026).

**F33 Silver.** Ein Zauberer mit acht Zauberkugeln als Easter Egg. Entfallen am 9.12.2026: Silver wurde in der Generalrevision ausgebaut.

**F34 Verbesserungen abschaltbar.** Für Spieler, die es schwer wollen: gekaufte Werkstatt-Stufen und Kalibrierung je Lauf abschalten (siehe `VORBILD-VS.md`).
Empfehlung: ja, als Schalter im Einsatz-Reiter, mit kleinem Bonus auf Credits.
Offen.

**F35 Silver-Effekte als Hommage.** Entfallen am 9.12.2026: Silver wurde in der Generalrevision ausgebaut.

**F36 Heilungs-Zeichen.** Zeichen der Heilungskugel von Silver. Entfallen am 9.12.2026: Silver wurde in der Generalrevision ausgebaut.

## Runde 1g: Nach der Generalrevision

Seit dem 9.12.2026 ist A1X ein Raumflug zu echten Zielen (siehe `log.md`). Der alte Überbau stammt aus dem Mech-Shooter. Was davon bleibt, entscheidest du.

**F37 Name.** Ergänzt F1. Der Arbeitstitel seit der Revision ist „Milkyway Untold“. Im Code, im Titel und im Manifest steht weiter A1X.
Empfehlung: Ich prüfe „Milkyway Untold“ und fünf Alternativen auf Marke, Domain und Steam-Suche, du wählst. Erst danach benenne ich um.

**F38 Tageslauf.** Er fliegt ohne Reiseziel, ohne Ankunft und ohne Raststätte, also ohne das, worum es jetzt geht.
Empfehlung: raus. Der Erfolg „Tagesform“ bekommt ein Ziel aus der Reise (10 Reiseziele erreicht), sein Lack bleibt erreichbar.

**F39 Schwerer stellen vor dem Lauf.** Drei Systeme tun dasselbe: Härtegrade, Übertaktung und Chips.
Empfehlung: Härtegrade bleiben. Die Übertaktung wird ein Härtegrad. Chips fallen weg, bezahlte Baupläne kommen zurück.

**F40 Zwei Leitern je Schiff.** Schiffsstufe (1 bis 10, kostet Credits, zeigt Panzerteile) und Meisterschaft (1 bis 20, wächst durch Spielen).
Empfehlung: beide bleiben. Sie zahlen aus verschiedenen Quellen, und ein Zusammenlegen müsste Credits erstatten. Im Hangar stehen sie auf einer Karte untereinander.

**F41 Rivalen-Duelle.** In Sektor 8, 18, 28 wartet ein anderes Schiff zum Duell.
Empfehlung: bleiben. Der Rivale kämpft schon mit dem Bordgeschütz und den Systemen seines Schiffs (`src/rivals.ts`).

**F42 Schiffsnamen.** Schwinge, Kanonenboot, Träger, Falke, Weber, Brecher, Bohrer, Bastion, Kryo, Prisma.
Empfehlung: ja. Andere Namen sind ein Eintrag in `src/arsenal.ts`, der Spielstand hängt nicht daran.

## Runde 2 (hängt von Runde 1 ab)

- Nach F1: Logo, Capsule-Grafiken, Steam-Seitentext.
- Nach F4: Electron-Prototyp mit App-ID 480 (Spacewar).
- Nach F7: Umsetzung des Build-Schalters (`VITE_EDITION=steam`).
- Nach F11: Waffen und Spezial des neuen Mechs im Detail.
