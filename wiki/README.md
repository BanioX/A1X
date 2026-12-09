<!-- Erzeugt von scripts/wiki.ts aus den Spieldaten. Nicht von Hand ändern, sondern: npm run wiki -->

# Space Explorer X Wiki

[Start](README.md) · [Sternenkarte](karte.md) · [Schiffe](mechs.md) · [Waffen](waffen.md) · [Werkstatt](werkstatt.md) · [Module](module.md) · [Pilot](pilot.md) · [Gegner](gegner.md) · [Beute](beute.md) · [Welten](welten.md) · [Läufe](laeufe.md) · [Erfolge](erfolge.md) · [Kampfregeln](kampf.md) · [English](en/README.md)

![Spielszene](img/spiel.png)

Space Explorer X ist ein Weltraum-Shooter ohne Ende. Du fliegst Sektor um Sektor zu echten Zielen im All, sammelst Credits und Fragmente und rüstest im Hangar auf. Dieses Wiki zeigt, wie alles funktioniert, mit den echten Werten aus dem Spiel.

Dieses Wiki gibt es auch auf Englisch: [Space Explorer X Wiki in English](en/README.md)

## Nach Bereich

| Bereich | Inhalt |
|---|---|
| [Sternenkarte](karte.md) | das Ziel des Spiels: alle Reiseziele mit echten Daten, Etappen, Abstecher |
| [Schiffe](mechs.md) | alle Schiffe, Werte, Schiffsstufen, Verwandlung |
| [Waffen](waffen.md) | Bordgeschütze, Systeme, Durchbrüche, Formen, Freischaltung, Ranglisten |
| [Werkstatt](werkstatt.md) | dauerhafte Upgrades und Übertaktung |
| [Module](module.md) | Lauf-Module nach Seltenheit |
| [Pilot](pilot.md) | Pilot-Stufen, Skills, Begleiter, Freischalt-Reihenfolge |
| [Gegner](gegner.md) | Gegner, Elite, Bosse, Wächter, Rivalen-Duelle, Sektor-Lagen, Härte mit der Tiefe |
| [Beute](beute.md) | Asteroiden, Beutetabellen, Fundstücke |
| [Welten](welten.md) | Farbwelten der Reiseziele, Relikte, Felder |
| [Läufe](laeufe.md) | Sterne, Durchbrüche, Härtegrade, Chips, Ereignisse, Schiffs-Meisterschaft |
| [Erfolge](erfolge.md) | Erfolge, Freischaltungen, Sammlung und Lackierungen |
| [Kampfregeln](kampf.md) | Formeln für Schaden, Feuertempo, Reichweite, Leben |

## So läuft ein Einsatz

1. Im Hangar wählst du dein Schiff. Das erste bekommst du geschenkt. Jedes Schiff bringt sein Bordgeschütz und sein erstes System mit.
2. Jeder Sektor schickt eine feste Zahl Sonden, die [Quote](gegner.md#schwarm). Ist sie zerstört, reisst das Wurmloch zum nächsten Sektor auf.
3. Nach jedem gesäuberten Sektor bekommst du sofort ein [Modul](module.md), nur für diesen Einsatz.
4. Jeder 5. Sektor ist ein [Boss](gegner.md#bosse). Ein Boss-Sieg hebt die höchste Waffenstufe um 2 und lässt ein [Relikt](welten.md) fallen.
5. Wird dein Schiff zerstört, geht es zurück in den Hangar. Credits, Fragmente und EXP bleiben, die Module sind weg.
6. Im Hangar rüstest du Waffen, Schiffe und die [Werkstatt](werkstatt.md) auf und startest den nächsten Einsatz.

## Währungen

| Währung | Woher | Wofür |
|---|---|---|
| Credits | Gegner, Asteroiden, Bosse, Erfolge | Waffen, Waffenstufen, Schiffe, Schiffsstufen, Werkstatt |
| Fragmente | Elite-Gegner, Asteroiden, Geoden, Erfolge | Augmente: 6 Fragmente je Augment auf Stufe 10 |
| EXP und Skillpunkte | jeder Abschuss gibt EXP, Asteroiden manchmal einen Skillpunkt, Bosse und Wächter beim ersten Sieg | Pilot-Stufen, [Pilot-Skills](pilot.md#skills), [Begleiter](pilot.md#begleiter), danach ohne Ende die [Kalibrierung](pilot.md#kalibrierung) |
| Baupläne | nur Siege: 1 je Boss beim ersten Mal, 1 je [Duell](gegner.md#rivalen-duelle) (beim ersten Mal 2), 3 für den Leitkern | [Schiffe](mechs.md) und [Chips](laeufe.md#chips) |

Nichts davon kann man mit echtem Geld kaufen. Käufe sind nur für Optik und neue Inhalte vorgesehen (`docs/MONETARISIERUNG.md`).

## Wie dieses Wiki entsteht

Die Seiten erzeugt `scripts/wiki.ts` direkt aus den Daten in `src/`. Nach einer Änderung an Waffen, Schiffen, Upgrades oder Gegnern: `npm run wiki`. Die CI prüft, dass das Wiki zum Code passt. Die Bilder der Schiffe und die Spielszene macht `npm run wiki:img` (braucht `npm run build` und `npx vite preview --port 4173`).
