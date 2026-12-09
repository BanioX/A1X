<!-- Erzeugt von scripts/wiki.ts aus den Spieldaten. Nicht von Hand ändern, sondern: npm run wiki -->

# Läufe

[Start](README.md) · [Sternenkarte](karte.md) · [Schiffe](mechs.md) · [Waffen](waffen.md) · [Werkstatt](werkstatt.md) · [Module](module.md) · [Pilot](pilot.md) · [Gegner](gegner.md) · [Beute](beute.md) · [Welten](welten.md) · **Läufe** · [Erfolge](erfolge.md) · [Kampfregeln](kampf.md) · [English](en/runs.md)

Was jeden Einsatz anders macht: Sterne und Durchbrüche im Lauf, Härtegrade und Chips davor, Ereignisse unterwegs und die Meisterschaft je Schiff.

## Sterne

Bordgeschütz und Systeme sammeln im Lauf Sterne, bis 5. Abschüsse bringen sie hoch (6, 14, 26, 42, 62 Abschüsse, einer mit einem System zählt 0,6), ein Waffenkern gibt der Waffe mit den wenigsten Sternen sofort einen. Je Stern +8 % Schaden und +4 % Feuertempo. Sterne gelten nur in diesem Lauf.

## Waffenfunde

Gegner und Asteroiden lassen manchmal eine Waffe für diesen Lauf fallen. Bordgeschütz für diesen Lauf: drüberfliegen ersetzt dein Geschütz, das alte bleibt kurz liegen, das gleiche gibt +1 Stern.

## Durchbrüche

Hat das Bordgeschütz oder das erste System 5 Sterne, wird es beim nächsten geräumten Sektor zu seiner Durchbruch-Waffe. Sie gilt nur in diesem Lauf und wächst mit der Stufe der Ausgangswaffe. Jeder entdeckte Durchbruch zählt zur Sammlung. Die Liste steht bei den [Waffen](waffen.md#durchbrüche).

## Härtegrade

Vor dem Lauf wählbar, sobald der passende Erfolg erreicht ist. Jeder Härte-Punkt gibt +6 % Credits und EXP. Höchstens 20 Punkte. Im Tageslauf gelten sie nicht.

| Härtegrad | Wirkung je Stufe | Stufen | Punkte je Stufe | Freischalten |
|---|---|---:|---:|---|
| **Zähe Gegner** | +25 % Leben aller Gegner | 3 | 1 | Erfolg [Erster Boss](erfolge.md) |
| **Harte Treffer** | +20 % Schaden aller Gegner | 3 | 1 | Erfolg [Tiefe 10](erfolge.md) |
| **Schnelle Gegner** | +10 % Tempo und Angriffstempo | 2 | 1 | Erfolg [Bosskenner](erfolge.md) |
| **Elite-Pflicht** | +10 % Chance auf Elite | 3 | 1 | Erfolg [Elitejäger](erfolge.md) |
| **Knappe Reparatur** | −40 % Reparatur aus Fundstücken und nach Bossen | 2 | 1 | Erfolg [Tiefe 25](erfolge.md) |
| **Frühe Störungen** | Schockringe, Netze, Gift und Boss-Betäubung ab Sektor 1 | 1 | 2 | Erfolg [Härtetest](erfolge.md) |
| **Hoher Druck** | Druck startet bei 1 und fällt nie unter 0,5 | 1 | 2 | Erfolg [Gestählt](erfolge.md) |
| **Ohne Deckung** | kein Schild | 1 | 3 | Erfolg [Ohne Deckung](erfolge.md) |

## Chips

Ein Chip ist eine Regel für den ganzen Lauf: ein Vorteil mit einem Haken. Du baust Chips mit [Bauplänen](README.md#währungen) und setzt einen davon vor dem Lauf im Einsatz-Reiter ein. Wechseln kostet nichts. Im Tageslauf gelten sie nicht.

| Chip | Vorteil | Haken | Baupläne |
|---|---|---|---:|
| **Glaskanone** | 35 % mehr Schaden | 35 % weniger Leben | 2 |
| **Kurzschluss** | Verwandlung lädt 40 % schneller | Schild lädt 40 % langsamer | 2 |
| **Gier** | 60 % mehr Credits | Gegner haben 20 % mehr Leben | 3 |
| **Schwarm** | Begleiter laden 40 % schneller | 10 % weniger Schaden | 3 |
| **Jagdfieber** | 60 % mehr Elite-Gegner, also mehr Fragmente und Funde | Gegner treffen 15 % härter | 3 |
| **Sternenschmiede** | doppelt so viele Waffenfunde | Asteroiden geben 40 % weniger Credits | 4 |

## Ereignisse

Ab Sektor 3 hat jeder normale Sektor mit 35 % Chance ein Ereignis. Kurz in den Ring stellen (0,8 s) löst es aus, es gibt keine Pause.

| Ereignis | Wirkung | Anteil |
|---|---|---:|
| **Kraftschrein** | kurz im Ring bleiben: ein Segen für diesen Lauf | 35 % |
| **Fluch-Altar** | ruft eine Elite-Truppe, dafür nach dem Sektor ein epischer Fund | 25 % |
| **Händler-Drohne** | über ein Feld fliegen und kaufen, mit Credits | 25 % |
| **Zeitschloss** | reiche Asteroiden und Geoden, die nach kurzer Zeit zerfallen | 15 % |

### Segen des Kraftschreins

| Segen | Wirkung |
|---|---|
| **Waffensegen** | +1 Stern für Bordgeschütz und Systeme |
| **Modulsegen** | ein Modul sofort |
| **Kampfsegen** | volle Reparatur und Overdrive |
| **Fundsegen** | zwei Waffenfunde |

### Waren der Händler-Drohne

Preise steigen je Sektor um 6 %.

| Ware | Grundpreis |
|---|---:|
| **Waffenkern** | 350 Cr |
| **Reparatur** | 250 Cr |
| **Modul-Kern** | 700 Cr |
| **Waffenfund** | 500 Cr |
| **Fragment** | 900 Cr |

## Schiffs-Meisterschaft

Jedes Schiff sammelt eigene Meister-Erfahrung, Stufe 1 bis 20: 1 je Abschuss, 4 je Elite, 8 je geräumtem Sektor, 60 je Boss. Gutgeschrieben wird nach jedem geräumten Sektor und am Ende des Laufs.

| Stufe | Erfahrung gesamt | Belohnung |
|---:|---:|---|
| 2 | 120 | 1 Fragment |
| 3 | 364 | 450 Cr |
| 4 | 696 | 1 Fragment |
| 5 | 1 103 | Meisterlack, 1 000 Cr |
| 6 | 1 576 | 1 Fragment |
| 7 | 2 110 | 1 050 Cr |
| 8 | 2 700 | 1 Fragment |
| 9 | 3 343 | 1 350 Cr |
| 10 | 4 036 | Titel „(Schiff)-Meister“, 3 Fragmente |
| 11 | 4 777 | 1 650 Cr |
| 12 | 5 564 | 1 Fragment |
| 13 | 6 395 | 1 950 Cr |
| 14 | 7 269 | 1 Fragment |
| 15 | 8 184 | Die drei Systeme starten jeden Lauf mit 1 Stern, 4 Fragmente |
| 16 | 9 140 | 1 Fragment |
| 17 | 10 134 | 2 550 Cr |
| 18 | 11 166 | 1 Fragment |
| 19 | 12 235 | 2 850 Cr |
| 20 | 13 341 | Verwandlung lädt 15 % schneller, 8 Fragmente |
