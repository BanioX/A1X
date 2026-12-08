<!-- Erzeugt von scripts/wiki.ts aus den Spieldaten. Nicht von Hand ändern, sondern: npm run wiki -->

# Läufe

[Start](README.md) · [Mechs](mechs.md) · [Waffen](waffen.md) · [Werkstatt](werkstatt.md) · [Module](module.md) · [Pilot](pilot.md) · [Gegner](gegner.md) · [Beute](beute.md) · [Welten](welten.md) · **Läufe** · [Erfolge](erfolge.md) · [Kampfregeln](kampf.md)

Was jeden Einsatz anders macht: Sterne und Verschmelzungen im Lauf, Härtegrade und Kerne davor, Ereignisse unterwegs und die Meisterschaft je Mech.

## Sterne

Jede Waffe sammelt im Lauf Sterne, bis 5. Abschüsse mit ihr bringen sie hoch (6, 14, 26, 42, 62 Abschüsse), ein Waffenkern gibt sofort einen. Je Stern +8 % Schaden und +4 % Feuertempo. Sterne gelten nur in diesem Lauf.

## Waffenfunde

Gegner und Kisten lassen manchmal eine Waffe für diesen Lauf fallen. Waffe für diesen Lauf: drüberlaufen tauscht sie gegen die Waffe ihrer Klasse, die alte bleibt liegen.

## Verschmelzungen

Hat eine Waffe 5 Sterne und ihre Zutat mindestens 2, verschmilzt sie beim Räumen des Raums zu einer neuen Waffe. Sie gilt nur in diesem Lauf, braucht keine Munition und wächst mit der Stufe der ersten Waffe. Jede entdeckte Verschmelzung zählt zur Sammlung.

|  | Verschmelzung | Aus | Zutat | Wirkung | Schaden | Nachladen | Reichweite |
|---|---|---|---|---|---:|---:|---:|
| <img src="img/w-pistol.svg" width="16" height="16" alt=""> | **Kugelhagel** | [Pistole](waffen.md#pistole) | [Gewehr](waffen.md#gewehr) | 4 Kugeln in schneller Folge, suchen ihr Ziel und durchschlagen 1 Gegner | 6,0 | 0,42 s | 16 Felder |
| <img src="img/w-slug.svg" width="16" height="16" alt=""> | **Donnerbüchse** | [Leichte Flinte](waffen.md#leichte-flinte) | [Leichtes MG](waffen.md#leichtes-mg) | schweres Geschoss, explodiert am Ziel und streut Splitter, wirft weit zurück | 24,0 | 0,75 s | 11 Felder |
| <img src="img/w-lmg.svg" width="16" height="16" alt=""> | **Sturmkanone** | [Leichtes MG](waffen.md#leichtes-mg) | [Pistole](waffen.md#pistole) | Dauerfeuer ohne Streuung, durchschlägt 2 Gegner, jeder 8. Schuss ist eine Rakete | 4,5 | 0,11 s | 16 Felder |
| <img src="img/w-rifle.svg" width="16" height="16" alt=""> | **Adlerauge** | [Gewehr](waffen.md#gewehr) | [Scharfschützengewehr](waffen.md#scharfschützengewehr) | schnelle Schüsse durchschlagen 3 Gegner, jeder 5. trifft dreifach | 8,5 | 0,25 s | 22 Felder |
| <img src="img/w-sniper.svg" width="16" height="16" alt=""> | **Sternenlanze** | [Scharfschützengewehr](waffen.md#scharfschützengewehr) | [Leichte Flinte](waffen.md#leichte-flinte) | Strahl durch den ganzen Raum, durchschlägt alles, hinterlässt eine Brandspur | 60,0 | 1,3 s | 30 Felder |
| <img src="img/w-saw.svg" width="16" height="16" alt=""> | **Reisswolf** | [Kettensäge](waffen.md#kettensäge) | [Gewehr](waffen.md#gewehr) | breite Doppelsäge, dazu kreisen 2 Sägeblätter um dich | 4,0 | 0,1 s | 3,8 Felder |
| <img src="img/w-shotgun.svg" width="16" height="16" alt=""> | **Drachenatem** | [Streuflinte](waffen.md#streuflinte) | [Pistole](waffen.md#pistole) | Fächer aus 10 Brandkugeln, lässt Feuer am Boden | 4,0 | 0,6 s | 8,8 Felder |
| <img src="img/w-plasma.svg" width="16" height="16" alt=""> | **Plasmasonne** | [Plasma-Laser](waffen.md#plasma-laser) | [Scharfschützengewehr](waffen.md#scharfschützengewehr) | langsame Plasmakugel blitzt laufend auf 2 Gegner und explodiert am Ende | 14,0 | 1,1 s | 16 Felder |
| <img src="img/w-gatling.svg" width="16" height="16" alt=""> | **Glutwalze** | [Laser-Gatling](waffen.md#laser-gatling) | [Leichtes MG](waffen.md#leichtes-mg) | Doppellauf ohne Überhitzen, Strahlen durchschlagen 2 und setzen in Brand | 3,5 | 0,07 s | 16 Felder |
| <img src="img/w-rocket.svg" width="16" height="16" alt=""> | **Schwarmwerfer** | [Raketenwerfer](waffen.md#raketenwerfer) | [Leichte Flinte](waffen.md#leichte-flinte) | Salve aus 6 Raketen, die ihr Ziel suchen | 8,0 | 1 s | 21 Felder |
| <img src="img/w-rail.svg" width="16" height="16" alt=""> | **Spaltstrahl** | [Schienenkanone](waffen.md#schienenkanone) | [Leichtes MG](waffen.md#leichtes-mg) | Schienenstrahl fächert in 3 Strahlen auf, alle durchschlagen alles | 35,0 | 1,1 s | 26 Felder |
| <img src="img/w-tesla.svg" width="16" height="16" alt=""> | **Sturmfront** | [Tesla-Bogen](waffen.md#tesla-bogen) | [Leichtes MG](waffen.md#leichtes-mg) | Blitz springt auf 8 Gegner und lässt an den ersten 3 ein Tesla-Feld | 7,5 | 0,5 s | 13 Felder |
| <img src="img/w-grenade.svg" width="16" height="16" alt=""> | **Splitterhagel** | [Granatwerfer](waffen.md#granatwerfer) | [Leichte Flinte](waffen.md#leichte-flinte) | Granate mit Brandfläche, zerplatzt in 6 Nachexplosionen | 17,0 | 0,75 s | 16 Felder |
| <img src="img/w-mines.svg" width="16" height="16" alt=""> | **Minenteppich** | [Magnetminen](waffen.md#magnetminen) | [Pistole](waffen.md#pistole) | wirft 5 Minen im Ring um das Ziel, sie ziehen Gegner an | 17,0 | 1,1 s | 11 Felder |
| <img src="img/w-needle.svg" width="16" height="16" alt=""> | **Nadelorkan** | [Nadelwerfer](waffen.md#nadelwerfer) | [Gewehr](waffen.md#gewehr) | 12 Nadeln rundum, stecken fest und zünden | 5,0 | 0,75 s | 14 Felder |
| <img src="img/w-net.svg" width="16" height="16" alt=""> | **Todesnetz** | [Fangnetz](waffen.md#fangnetz) | [Scharfschützengewehr](waffen.md#scharfschützengewehr) | grosses Stromnetz fesselt 2,5 s, Gefesselte nehmen doppelten Schaden | 8,0 | 1 s | 16 Felder |
| <img src="img/w-hammer.svg" width="16" height="16" alt=""> | **Erdbrecher** | [Rammhammer](waffen.md#rammhammer) | [Leichte Flinte](waffen.md#leichte-flinte) | Schlag reisst eine Erdspalte weit nach vorn auf, alles darin wird betäubt | 20,0 | 0,85 s | 4,3 Felder |
| <img src="img/w-staff.svg" width="16" height="16" alt=""> | **Silbersturm** | [Silberstab](waffen.md#silberstab) | [Gewehr](waffen.md#gewehr) | Hieb rundum, dazu 6 Silberbolzen in alle Richtungen | 14,0 | 0,6 s | 5 Felder |
| <img src="img/w-drill.svg" width="16" height="16" alt=""> | **Gesteinsfräse** | [Bohrkopf](waffen.md#bohrkopf) | [Leichtes MG](waffen.md#leichtes-mg) | breiter Doppelbohrer, schleudert laufend Gesteinsbrocken nach vorn | 4,5 | 0,1 s | 4,3 Felder |
| <img src="img/w-turret.svg" width="16" height="16" alt=""> | **Geschützstellung** | [Wachturm](waffen.md#wachturm) | [Gewehr](waffen.md#gewehr) | schwerer Doppelturm feuert 16 s lang durchschlagende Salven | 7,0 | 2,2 s | 18 Felder |
| <img src="img/w-frost.svg" width="16" height="16" alt=""> | **Eiskern** | [Frostlanze](waffen.md#frostlanze) | [Scharfschützengewehr](waffen.md#scharfschützengewehr) | Eisstrahl durch den ganzen Raum, friert alles sofort ein | 30,0 | 1,2 s | 28 Felder |
| <img src="img/w-beam.svg" width="16" height="16" alt=""> | **Spektralstrahl** | [Lichtstrahl](waffen.md#lichtstrahl) | [Pistole](waffen.md#pistole) | Strahl fächert am ersten Ziel in 3 Strahlen auf, Spiegel lenken alle um | 9,0 | 0,45 s | 21 Felder |

## Härtegrade

Vor dem Lauf wählbar, sobald der passende Erfolg erreicht ist. Jeder Härte-Punkt gibt +6 % Credits und EXP. Höchstens 20 Punkte. Im Tageslauf gelten sie nicht.

| Härtegrad | Wirkung je Stufe | Stufen | Punkte je Stufe | Freischalten |
|---|---|---:|---:|---|
| **Zähe Gegner** | +25 % Leben aller Gegner | 3 | 1 | Erfolg [Erster Boss](erfolge.md) |
| **Harte Treffer** | +20 % Schaden aller Gegner | 3 | 1 | Erfolg [Tiefe 10](erfolge.md) |
| **Schnelle Gegner** | +10 % Tempo und Angriffstempo | 2 | 1 | Erfolg [Bosskenner](erfolge.md) |
| **Elite-Pflicht** | +10 % Chance auf Elite | 3 | 1 | Erfolg [Elitejäger](erfolge.md) |
| **Knappe Reparatur** | −40 % Reparatur aus Fundstücken und nach Bossen | 2 | 1 | Erfolg [Tiefe 25](erfolge.md) |
| **Frühe Störungen** | Stampfer, Netze, Gift und Boss-Betäubung ab Raum 1 | 1 | 2 | Erfolg [Härtetest](erfolge.md) |
| **Hoher Druck** | Druck startet bei 1 und fällt nie unter 0,5 | 1 | 2 | Erfolg [Gestählt](erfolge.md) |
| **Ohne Deckung** | kein Schild (Quecksilber: keine Pfütze) | 1 | 3 | Erfolg [Ohne Deckung](erfolge.md) |

## Kerne

Ein Kern ist ein Regel-Chip für den ganzen Lauf: ein Vorteil mit einem Haken. Du baust Kerne mit [Bauplänen](README.md#währungen) und setzt einen davon vor dem Lauf im Einsatz-Reiter ein. Wechseln kostet nichts. Im Tageslauf gelten sie nicht.

| Kern | Vorteil | Haken | Baupläne |
|---|---|---|---:|
| **Glaskanone** | 35 % mehr Schaden | 35 % weniger Leben | 2 |
| **Überladung** | Verwandlung lädt 40 % schneller | Schild und Pfütze laden 40 % langsamer | 2 |
| **Gier** | 60 % mehr Credits | Gegner haben 20 % mehr Leben | 3 |
| **Schwarm** | Begleiter laden 40 % schneller | 10 % weniger Schaden | 3 |
| **Jagdfieber** | 60 % mehr Elite-Gegner, also mehr Fragmente und Funde | Gegner treffen 15 % härter | 3 |
| **Sternenschmiede** | doppelt so viele Waffenfunde | Kisten geben 40 % weniger Credits | 4 |

## Ereignisse

Ab Raum 3 hat jeder normale Raum mit 35 % Chance ein Ereignis. Kurz in den Ring stellen (0,8 s) löst es aus, es gibt keine Pause.

| Ereignis | Wirkung | Anteil |
|---|---|---:|
| **Kraftschrein** | kurz hineinstellen: ein Segen für diesen Lauf | 35 % |
| **Fluch-Altar** | ruft eine Elite-Truppe, dafür nach dem Raum ein epischer Fund | 25 % |
| **Händler-Drohne** | auf ein Feld stellen und kaufen, mit Credits | 25 % |
| **Zeitschloss** | zusätzliche Kisten, die sich nach kurzer Zeit selbst zerstören | 15 % |

### Segen des Kraftschreins

| Segen | Wirkung |
|---|---|
| **Waffensegen** | +1 Stern für alle ausgerüsteten Waffen |
| **Modulsegen** | ein Modul sofort |
| **Kampfsegen** | volle Reparatur und Overdrive |
| **Fundsegen** | zwei Waffenfunde |

### Waren der Händler-Drohne

Preise steigen je Raum um 6 %.

| Ware | Grundpreis |
|---|---:|
| **Waffenkern** | 350 Cr |
| **Reparatur** | 250 Cr |
| **Modul-Kern** | 700 Cr |
| **Waffenfund** | 500 Cr |
| **Fragment** | 900 Cr |

## Mech-Meisterschaft

Jeder Mech sammelt eigene Meister-Erfahrung, Stufe 1 bis 20: 1 je Abschuss, 4 je Elite, 8 je geräumtem Raum, 60 je Boss. Gutgeschrieben wird nach jedem geräumten Raum und am Ende des Laufs.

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
| 10 | 4 036 | Titel „(Mech)-Meister“, 3 Fragmente |
| 11 | 4 777 | 1 650 Cr |
| 12 | 5 564 | 1 Fragment |
| 13 | 6 395 | 1 950 Cr |
| 14 | 7 269 | 1 Fragment |
| 15 | 8 184 | Eigene Waffen (Slot 7 bis 9) starten jeden Lauf mit 1 Stern, 4 Fragmente |
| 16 | 9 140 | 1 Fragment |
| 17 | 10 134 | 2 550 Cr |
| 18 | 11 166 | 1 Fragment |
| 19 | 12 235 | 2 850 Cr |
| 20 | 13 341 | Verwandlung lädt 15 % schneller, 8 Fragmente |
