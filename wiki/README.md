<!-- Erzeugt von scripts/wiki.ts aus den Spieldaten. Nicht von Hand ändern, sondern: npm run wiki -->

# A1X Wiki

[Start](README.md) · [Sternenkarte](karte.md) · [Mechs](mechs.md) · [Waffen](waffen.md) · [Werkstatt](werkstatt.md) · [Module](module.md) · [Pilot](pilot.md) · [Gegner](gegner.md) · [Beute](beute.md) · [Welten](welten.md) · [Läufe](laeufe.md) · [Erfolge](erfolge.md) · [Kampfregeln](kampf.md) · [English](en/README.md)

![Spielszene](img/spiel.png)

A1X ist ein Mech-Shooter ohne Ende. Du räumst Raum um Raum, sammelst Credits und Fragmente und rüstest im Hangar auf. Dieses Wiki zeigt, wie alles funktioniert, mit den echten Werten aus dem Spiel.

Dieses Wiki gibt es auch auf Englisch: [A1X Wiki in English](en/README.md)

## Nach Bereich

| Bereich | Inhalt |
|---|---|
| [Sternenkarte](karte.md) | das Ziel des Spiels: alle Reiseziele mit echten Daten, Etappen, Abstecher |
| [Mechs](mechs.md) | alle Mechs, Werte, Mech-Stufen, Verwandlung |
| [Waffen](waffen.md) | Bordgeschütze, Systeme, Durchbrüche, Formen, Freischaltung, Ranglisten |
| [Werkstatt](werkstatt.md) | dauerhafte Upgrades und Übertaktung |
| [Module](module.md) | Lauf-Module nach Seltenheit |
| [Pilot](pilot.md) | Pilot-Stufen, Skills, Begleiter, Freischalt-Reihenfolge |
| [Gegner](gegner.md) | Gegner, Elite, Bosse, Wächter, Rivalen-Duelle, Raum-Lagen, Härte mit der Tiefe |
| [Beute](beute.md) | Kisten, Beutetabellen, Fundstücke |
| [Welten](welten.md) | Themenwelten und Relikte |
| [Läufe](laeufe.md) | Sterne, Durchbrüche, Härtegrade, Chips, Ereignisse, Mech-Meisterschaft |
| [Erfolge](erfolge.md) | Erfolge, Freischaltungen, Sammlung und Lackierungen |
| [Kampfregeln](kampf.md) | Formeln für Schaden, Feuertempo, Reichweite, Leben |

## So läuft ein Einsatz

1. Im Hangar wählst du Mech und Bordgeschütz. Den ersten Mech bekommst du geschenkt, mit seinem ersten System. Das Bordgeschütz Impulslaser hast du von Anfang an.
2. Im Raum zerstörst du alle Gegner. Dann öffnet sich die Schleuse zum nächsten Raum.
3. Nach jedem gesäuberten Raum bekommst du sofort ein [Modul](module.md), nur für diesen Einsatz.
4. Jeder 5. Raum ist ein [Boss](gegner.md#bosse). Ein Boss-Sieg hebt die höchste Waffenstufe um 2 und lässt ein [Relikt](welten.md) fallen.
5. Wird dein Mech zerstört, geht es zurück in den Hangar. Credits, Fragmente und EXP bleiben, die Module sind weg.
6. Im Hangar rüstest du Waffen, Mechs und die [Werkstatt](werkstatt.md) auf und startest den nächsten Einsatz.

## Währungen

| Währung | Woher | Wofür |
|---|---|---|
| Credits | Gegner, Kisten, Bosse, Erfolge | Waffen, Waffenstufen, Mechs, Mech-Stufen, Werkstatt |
| Fragmente | Elite-Gegner, Kisten, Tresore, Erfolge | Augmente: 6 Fragmente je Augment auf Stufe 10 |
| EXP und Skillpunkte | jeder Abschuss gibt EXP, Kisten manchmal einen Skillpunkt, Bosse und Wächter beim ersten Sieg | Pilot-Stufen, [Pilot-Skills](pilot.md#skills), [Begleiter](pilot.md#begleiter), danach ohne Ende die [Kalibrierung](pilot.md#kalibrierung) |
| Baupläne | nur Siege: 1 je Boss beim ersten Mal, 1 je [Duell](gegner.md#rivalen-duelle) (beim ersten Mal 2), 3 für den Leitkern | [Mechs](mechs.md) und [Chips](laeufe.md#chips) |

Nichts davon kann man mit echtem Geld kaufen. Käufe sind nur für Optik und neue Inhalte vorgesehen (`docs/MONETARISIERUNG.md`).

## Wie dieses Wiki entsteht

Die Seiten erzeugt `scripts/wiki.ts` direkt aus den Daten in `src/`. Nach einer Änderung an Waffen, Mechs, Upgrades oder Gegnern: `npm run wiki`. Die CI prüft, dass das Wiki zum Code passt. Die Bilder der Mechs und die Spielszene macht `npm run wiki:img` (braucht `npm run build` und `npx vite preview --port 4173`).
