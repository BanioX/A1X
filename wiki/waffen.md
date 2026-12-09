<!-- Erzeugt von scripts/wiki.ts aus den Spieldaten. Nicht von Hand ändern, sondern: npm run wiki -->

# Waffen

[Start](README.md) · [Sternenkarte](karte.md) · [Mechs](mechs.md) · **Waffen** · [Werkstatt](werkstatt.md) · [Module](module.md) · [Pilot](pilot.md) · [Gegner](gegner.md) · [Beute](beute.md) · [Welten](welten.md) · [Läufe](laeufe.md) · [Erfolge](erfolge.md) · [Kampfregeln](kampf.md) · [English](en/weapons.md)

41 Waffen: 11 Bordgeschütze für alle Schiffe und je 3 Systeme pro Schiff. Dazu 21 Durchbrüche im Lauf.

## So funktionieren Waffen

- **Ein Bordgeschütz.** Auf dem Feuerknopf liegt eine Waffe, sie zielt selbst. Du wählst sie im Hangar aus 11 Waffen für alle Schiffe.
- **Drei Systeme.** Die drei eigenen Waffen deines Schiffs feuern von selbst, sobald eine Sonde in Reichweite ist. Ihre Nachladezeit ist ×2 so lang, ihr Schaden ×0,75. Das erste System gehört zum Schiff, siehe [Mechs](mechs.md).
- **Stufen 1 bis 10.** Jede Stufe gibt +15 % Schaden. Die Reichweite wächst von 75 % auf 100 %.
- **Drei Formen.** Basis bis Stufe 4, Erweitert ab Stufe 5, auf Stufe 10 eines von 2 Augmenten (6 Fragmente, ein gekauftes Augment kannst du jederzeit wieder einsetzen).
- **Seltenheit.** Jede Waffe hat eine Grundseltenheit, die erweiterte Form hebt sie um eine Stufe, ein Augment um zwei (siehe [unten](#seltenheit)).
- **Stufen-Grenze.** Ohne Boss-Sieg geht es bis Stufe 4, jeder Boss-Sieg hebt die Grenze um 2 (siehe [Pilot](pilot.md#stufen-grenze)).
- **Vier Familien.** Jede Waffe gehört zu Licht, Plasma, Masse oder Feld (siehe [unten](#familien)).
- **Keine Munition.** Keine Waffe braucht Munition, und im Lauf wechselst du keine Waffen.

Alle Schadenswerte sind mit dem Spieler-Faktor ×0,5 gerechnet, ohne Skills und Module. „Grundwert/s“ ist Schaden je Treffer mal Schüsse je Sekunde. Fächer, Salven, Flächen, Brand und Gift kommen noch dazu, die Formen beschreiben sie.

Systeme stehen mit ihren Werten als System in den Tabellen: Nachladezeit ×2, Schaden ×0,75.

## Familien

An der Farbe der Schüsse erkennst du die Familie einer Waffe.

| Familie | Farbe | Stärke | Bordgeschütze | Systeme |
|---|---|---|---|---:|
| **Licht** | `#c8f5ff` | weit, genau, durchschlägt | [Impulslaser](waffen.md#impulslaser), [Rotationslaser](waffen.md#rotationslaser) | 6 |
| **Plasma** | `#8cff6e` | Fläche, Schaden über Zeit | [Plasmaschneider](waffen.md#plasmaschneider), [Plasmawerfer](waffen.md#plasmawerfer) | 4 |
| **Masse** | `#ffc464` | Wucht, stösst weg, Explosion | [Massetreiber](waffen.md#massetreiber), [Spulenkanone](waffen.md#spulenkanone), [Schrapnellwerfer](waffen.md#schrapnellwerfer), [Torpedowerfer](waffen.md#torpedowerfer), [Schienenkanone](waffen.md#schienenkanone) | 10 |
| **Feld** | `#be82ff` | Kette, Kontrolle, Sog | [Ionenrepetierer](waffen.md#ionenrepetierer), [Partikelkanone](waffen.md#partikelkanone) | 10 |

## Seltenheit

Die Farbe zeigt, wie weit eine Waffe ist: im Hangar am Rahmen der Karte. Die Grundseltenheit hängt an der Freischalt-Stufe, bei Systemen am Platz (1: Verbessert, 2: Selten, 3: Episch). Standard, Selten und Episch haben dieselben Farben wie bei den [Modulen](module.md).

|  | Seltenheit | Farbe | Grundseltenheit von | so viele Waffen erweitert | so viele mit Augment |
|---|---|---|---|---:|---:|
| <img src="img/rar-0.svg" height="16" alt="Standard"> | **Standard** | `#c8d6e6` | [Impulslaser](waffen.md#impulslaser), [Massetreiber](waffen.md#massetreiber) | – | – |
| <img src="img/rar-1.svg" height="16" alt="Verbessert"> | **Verbessert** | `#5fe07a` | [Ionenrepetierer](waffen.md#ionenrepetierer), [Spulenkanone](waffen.md#spulenkanone), [Lichtbogen](waffen.md#lichtbogen), [Sprengkapsel](waffen.md#sprengkapsel), [Magnetminen](waffen.md#magnetminen), [Nadelwerfer](waffen.md#nadelwerfer), [Fangnetz](waffen.md#fangnetz), [Rammsporn](waffen.md#rammsporn), [Bohrkopf](waffen.md#bohrkopf), [Wachsatellit](waffen.md#wachsatellit), [Frostlanze](waffen.md#frostlanze), [Lichtstrahl](waffen.md#lichtstrahl) | 2 | – |
| <img src="img/rar-2.svg" height="16" alt="Selten"> | **Selten** | `#6ebeff` | [Partikelkanone](waffen.md#partikelkanone), [Plasmaschneider](waffen.md#plasmaschneider), [Rotationslaser](waffen.md#rotationslaser), [Hartlicht-Klingen](waffen.md#hartlicht-klingen), [Druckwelle](waffen.md#druckwelle), [EMP-Puls](waffen.md#emp-puls), [Schwerkraftsenke](waffen.md#schwerkraftsenke), [Brutkapseln](waffen.md#brutkapseln), [Fangharpune](waffen.md#fangharpune), [Kristalldorn](waffen.md#kristalldorn), [Belagerungsgeschütz](waffen.md#belagerungsgeschütz), [Eissplitter](waffen.md#eissplitter), [Spiegelscheibe](waffen.md#spiegelscheibe) | 12 | 2 |
| <img src="img/rar-3.svg" height="16" alt="Episch"> | **Episch** | `#c88cff` | [Schrapnellwerfer](waffen.md#schrapnellwerfer), [Plasmawerfer](waffen.md#plasmawerfer), [Torpedowerfer](waffen.md#torpedowerfer), [Schienenkanone](waffen.md#schienenkanone), [Satellitenschlag](waffen.md#satellitenschlag), [Ätzbombe](waffen.md#ätzbombe), [Drohnenschwarm](waffen.md#drohnenschwarm), [Sprengkette](waffen.md#sprengkette), [Ätzstachel](waffen.md#ätzstachel), [Glutkugel](waffen.md#glutkugel), [Subraum-Mine](waffen.md#subraum-mine), [Schildwand](waffen.md#schildwand), [Kältefeld](waffen.md#kältefeld), [Brennglas](waffen.md#brennglas) | 13 | 12 |
| <img src="img/rar-4.svg" height="16" alt="Legendär"> | **Legendär** | `#ff9a3a` | – | 14 | 13 |
| <img src="img/rar-5.svg" height="16" alt="Mythisch"> | **Mythisch** | `#ff5fb4` | – | – | 14 |

## Bordgeschütze

Eins davon liegt auf dem Feuerknopf. Du wählst es im Hangar, ein Waffenfund im Lauf ersetzt es bis zum Ende des Laufs.

|  | Waffe | Familie | Seltenheit | Schaden je Treffer (1 → 10) | Schüsse/s | Grundwert/s (10) | Reichweite (1 → 10) | Durchbruch | Preis |
|---|---|---|---|---:|---:|---:|---:|---|---:|
| <img src="img/w-pistol.svg" width="20" height="20" alt=""> | [Impulslaser](waffen.md#impulslaser) | Licht | <img src="img/rar-0.svg" height="16" alt="Standard"> | 8 → 19 | 2,0 | 37 | 83 → 110 | Impulssturm | frei |
| <img src="img/w-slug.svg" width="20" height="20" alt=""> | [Massetreiber](waffen.md#massetreiber) | Masse | <img src="img/rar-0.svg" height="16" alt="Standard"> | 17 → 40 | 1,2 | 47 | 53 → 70 | Donnerkern | 400 Cr |
| <img src="img/w-lmg.svg" width="20" height="20" alt=""> | [Ionenrepetierer](waffen.md#ionenrepetierer) | Feld | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 3,5 → 8,2 | 5,9 | 48 | 64 → 85 | Ionensturm | 1 000 Cr |
| <img src="img/w-rifle.svg" width="20" height="20" alt=""> | [Spulenkanone](waffen.md#spulenkanone) | Masse | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 6 → 14 | 2,9 | 41 | 113 → 150 | Fernfokus | 1 500 Cr |
| <img src="img/w-sniper.svg" width="20" height="20" alt=""> | [Partikelkanone](waffen.md#partikelkanone) | Feld | <img src="img/rar-2.svg" height="16" alt="Selten"> | 40 → 94 | 0,6 | 55 | 158 → 210 | Sternenlanze | 3 000 Cr |
| <img src="img/w-saw.svg" width="20" height="20" alt=""> | [Plasmaschneider](waffen.md#plasmaschneider) | Plasma | <img src="img/rar-2.svg" height="16" alt="Selten"> | 3 → 7 | 8,8 | 62 | 18 → 24 | Reisswolf | 3 500 Cr |
| <img src="img/w-gatling.svg" width="20" height="20" alt=""> | [Rotationslaser](waffen.md#rotationslaser) | Licht | <img src="img/rar-2.svg" height="16" alt="Selten"> | 2,5 → 5,9 | 11,0 | 65 | 90 → 120 | Glutstrom | 5 000 Cr |
| <img src="img/w-shotgun.svg" width="20" height="20" alt=""> | [Schrapnellwerfer](waffen.md#schrapnellwerfer) | Masse | <img src="img/rar-3.svg" height="16" alt="Episch"> | 3,5 → 8,2 | 1,5 | 12 | 45 → 60 | Sonnenwind | 5 000 Cr |
| <img src="img/w-plasma.svg" width="20" height="20" alt=""> | [Plasmawerfer](waffen.md#plasmawerfer) | Plasma | <img src="img/rar-3.svg" height="16" alt="Episch"> | 6,5 → 15 | 2,8 | 42 | 86 → 115 | Plasmasonne | 6 000 Cr |
| <img src="img/w-rocket.svg" width="20" height="20" alt=""> | [Torpedowerfer](waffen.md#torpedowerfer) | Masse | <img src="img/rar-3.svg" height="16" alt="Episch"> | 12 → 28 | 0,8 | 23 | 120 → 160 | Torpedoschwarm | 9 000 Cr |
| <img src="img/w-rail.svg" width="20" height="20" alt=""> | [Schienenkanone](waffen.md#schienenkanone) | Masse | <img src="img/rar-3.svg" height="16" alt="Episch"> | 28 → 65 | 0,7 | 44 | 150 → 200 | Spaltstrahl | 12 000 Cr |

## Systeme

Jedes Schiff hat drei eigene Systeme. Sie feuern von selbst auf die nächste Sonde in Reichweite. System 1 kommt mit dem Schiff, System 2 und 3 schaltest du frei (siehe [Pilot](pilot.md)).

| Schiff | System 1 | System 2 | System 3 |
|---|---|---|---|
| [Android](mechs.md#android) | <img src="img/w-tesla.svg" width="16" height="16" alt=""> [Lichtbogen](waffen.md#lichtbogen) | <img src="img/w-blades.svg" width="16" height="16" alt=""> [Hartlicht-Klingen](waffen.md#hartlicht-klingen) | <img src="img/w-orbital.svg" width="16" height="16" alt=""> [Satellitenschlag](waffen.md#satellitenschlag) |
| [Radpanzer](mechs.md#radpanzer) | <img src="img/w-grenade.svg" width="16" height="16" alt=""> [Sprengkapsel](waffen.md#sprengkapsel) | <img src="img/w-shock.svg" width="16" height="16" alt=""> [Druckwelle](waffen.md#druckwelle) | <img src="img/w-acid.svg" width="16" height="16" alt=""> [Ätzbombe](waffen.md#ätzbombe) |
| [Schwebe-Mech](mechs.md#schwebe-mech) | <img src="img/w-mines.svg" width="16" height="16" alt=""> [Magnetminen](waffen.md#magnetminen) | <img src="img/w-emp.svg" width="16" height="16" alt=""> [EMP-Puls](waffen.md#emp-puls) | <img src="img/w-swarm.svg" width="16" height="16" alt=""> [Drohnenschwarm](waffen.md#drohnenschwarm) |
| [Falke](mechs.md#falke) | <img src="img/w-needle.svg" width="16" height="16" alt=""> [Nadelwerfer](waffen.md#nadelwerfer) | <img src="img/w-gust.svg" width="16" height="16" alt=""> [Schwerkraftsenke](waffen.md#schwerkraftsenke) | <img src="img/w-carpet.svg" width="16" height="16" alt=""> [Sprengkette](waffen.md#sprengkette) |
| [Weber](mechs.md#weber) | <img src="img/w-net.svg" width="16" height="16" alt=""> [Fangnetz](waffen.md#fangnetz) | <img src="img/w-brood.svg" width="16" height="16" alt=""> [Brutkapseln](waffen.md#brutkapseln) | <img src="img/w-venom.svg" width="16" height="16" alt=""> [Ätzstachel](waffen.md#ätzstachel) |
| [Brecher](mechs.md#brecher) | <img src="img/w-hammer.svg" width="16" height="16" alt=""> [Rammsporn](waffen.md#rammsporn) | <img src="img/w-anchor.svg" width="16" height="16" alt=""> [Fangharpune](waffen.md#fangharpune) | <img src="img/w-meteor.svg" width="16" height="16" alt=""> [Glutkugel](waffen.md#glutkugel) |
| [Bohrer](mechs.md#bohrer) | <img src="img/w-drill.svg" width="16" height="16" alt=""> [Bohrkopf](waffen.md#bohrkopf) | <img src="img/w-spike.svg" width="16" height="16" alt=""> [Kristalldorn](waffen.md#kristalldorn) | <img src="img/w-tmine.svg" width="16" height="16" alt=""> [Subraum-Mine](waffen.md#subraum-mine) |
| [Bastion](mechs.md#bastion) | <img src="img/w-turret.svg" width="16" height="16" alt=""> [Wachsatellit](waffen.md#wachsatellit) | <img src="img/w-mortar.svg" width="16" height="16" alt=""> [Belagerungsgeschütz](waffen.md#belagerungsgeschütz) | <img src="img/w-wall.svg" width="16" height="16" alt=""> [Schildwand](waffen.md#schildwand) |
| [Kryo](mechs.md#kryo) | <img src="img/w-frost.svg" width="16" height="16" alt=""> [Frostlanze](waffen.md#frostlanze) | <img src="img/w-shard.svg" width="16" height="16" alt=""> [Eissplitter](waffen.md#eissplitter) | <img src="img/w-cold.svg" width="16" height="16" alt=""> [Kältefeld](waffen.md#kältefeld) |
| [Prisma](mechs.md#prisma) | <img src="img/w-beam.svg" width="16" height="16" alt=""> [Lichtstrahl](waffen.md#lichtstrahl) | <img src="img/w-mirror.svg" width="16" height="16" alt=""> [Spiegelscheibe](waffen.md#spiegelscheibe) | <img src="img/w-lens.svg" width="16" height="16" alt=""> [Brennglas](waffen.md#brennglas) |

## Durchbrüche

21 Durchbrüche: einer für jedes Bordgeschütz und einer für das erste System jedes Schiffs. Wie sie entstehen, steht bei den [Läufen](laeufe.md#durchbrüche).

|  | Durchbruch | Aus | Familie | Wirkung | Schaden | Nachladen | Reichweite |
|---|---|---|---|---|---:|---:|---:|
| <img src="img/w-pistol.svg" width="16" height="16" alt=""> | **Impulssturm** | [Impulslaser](waffen.md#impulslaser) | Licht | 4 Impulse in schneller Folge, suchen ihr Ziel und durchschlagen 1 Sonde | 6,0 | 0,42 s | 16 Felder |
| <img src="img/w-slug.svg" width="16" height="16" alt=""> | **Donnerkern** | [Massetreiber](waffen.md#massetreiber) | Masse | schweres Projektil, explodiert am Ziel und streut Splitter, wirft weit zurück | 24,0 | 0,75 s | 11 Felder |
| <img src="img/w-lmg.svg" width="16" height="16" alt=""> | **Ionensturm** | [Ionenrepetierer](waffen.md#ionenrepetierer) | Feld | Dauerfeuer ohne Streuung, durchschlägt 2 Sonden, jeder 8. Schuss ist ein Torpedo | 4,5 | 0,11 s | 16 Felder |
| <img src="img/w-rifle.svg" width="16" height="16" alt=""> | **Fernfokus** | [Spulenkanone](waffen.md#spulenkanone) | Masse | schnelle Schüsse durchschlagen 3 Sonden, jeder 5. trifft dreifach | 8,5 | 0,25 s | 22 Felder |
| <img src="img/w-sniper.svg" width="16" height="16" alt=""> | **Sternenlanze** | [Partikelkanone](waffen.md#partikelkanone) | Feld | Strahl durch den ganzen Sektor, durchschlägt alles, hinterlässt eine Glutspur | 60,0 | 1,3 s | 30 Felder |
| <img src="img/w-saw.svg" width="16" height="16" alt=""> | **Reisswolf** | [Plasmaschneider](waffen.md#plasmaschneider) | Plasma | breite Doppelklinge, dazu kreisen 2 Klingen um dich | 4,0 | 0,1 s | 3,8 Felder |
| <img src="img/w-shotgun.svg" width="16" height="16" alt=""> | **Sonnenwind** | [Schrapnellwerfer](waffen.md#schrapnellwerfer) | Masse | Fächer aus 10 Glutsplittern, lässt eine Glutwolke zurück | 4,0 | 0,6 s | 8,8 Felder |
| <img src="img/w-plasma.svg" width="16" height="16" alt=""> | **Plasmasonne** | [Plasmawerfer](waffen.md#plasmawerfer) | Plasma | langsame Plasmakugel blitzt laufend auf 2 Sonden und explodiert am Ende | 14,0 | 1,1 s | 16 Felder |
| <img src="img/w-gatling.svg" width="16" height="16" alt=""> | **Glutstrom** | [Rotationslaser](waffen.md#rotationslaser) | Licht | Doppellauf ohne Überhitzen, Strahlen durchschlagen 2 Sonden und überhitzen sie | 3,5 | 0,07 s | 16 Felder |
| <img src="img/w-rocket.svg" width="16" height="16" alt=""> | **Torpedoschwarm** | [Torpedowerfer](waffen.md#torpedowerfer) | Masse | Salve aus 6 Torpedos, die ihr Ziel suchen | 8,0 | 1 s | 21 Felder |
| <img src="img/w-rail.svg" width="16" height="16" alt=""> | **Spaltstrahl** | [Schienenkanone](waffen.md#schienenkanone) | Masse | Schienenstrahl fächert in 3 Strahlen auf, alle durchschlagen alles | 35,0 | 1,1 s | 26 Felder |
| <img src="img/w-tesla.svg" width="16" height="16" alt=""> | **Bogenfront** | [Lichtbogen](waffen.md#lichtbogen) | Feld | Bogen springt auf 8 Sonden und lässt an den ersten 3 ein Bogenfeld | 5,6 | 1 s | 13 Felder |
| <img src="img/w-grenade.svg" width="16" height="16" alt=""> | **Splitterhagel** | [Sprengkapsel](waffen.md#sprengkapsel) | Masse | Kapsel mit Glutwolke, zerplatzt in 6 Nachexplosionen | 12,8 | 1,5 s | 16 Felder |
| <img src="img/w-mines.svg" width="16" height="16" alt=""> | **Minengürtel** | [Magnetminen](waffen.md#magnetminen) | Masse | setzt 5 Minen im Ring um das Ziel, sie ziehen Sonden an | 12,8 | 2,2 s | 11 Felder |
| <img src="img/w-needle.svg" width="16" height="16" alt=""> | **Nadelnova** | [Nadelwerfer](waffen.md#nadelwerfer) | Masse | 12 Nadeln rundum, stecken fest und zünden | 3,8 | 1,5 s | 14 Felder |
| <img src="img/w-net.svg" width="16" height="16" alt=""> | **Todesnetz** | [Fangnetz](waffen.md#fangnetz) | Feld | grosses Stromnetz fesselt 2,5 s, Gefesselte nehmen doppelten Schaden | 6,0 | 2 s | 16 Felder |
| <img src="img/w-hammer.svg" width="16" height="16" alt=""> | **Raumbrecher** | [Rammsporn](waffen.md#rammsporn) | Masse | Stoss reisst einen Raumriss weit nach vorn auf, alles darin wird betäubt | 15,0 | 1,7 s | 4,3 Felder |
| <img src="img/w-drill.svg" width="16" height="16" alt=""> | **Gesteinsfräse** | [Bohrkopf](waffen.md#bohrkopf) | Masse | breiter Doppelbohrer, schleudert laufend Gesteinsbrocken nach vorn | 3,4 | 0,2 s | 4,3 Felder |
| <img src="img/w-turret.svg" width="16" height="16" alt=""> | **Geschützplattform** | [Wachsatellit](waffen.md#wachsatellit) | Licht | schwere Doppelplattform feuert 16 s lang durchschlagende Salven | 5,3 | 4,4 s | 18 Felder |
| <img src="img/w-frost.svg" width="16" height="16" alt=""> | **Eiskern** | [Frostlanze](waffen.md#frostlanze) | Feld | Eisstrahl durch den ganzen Sektor, friert alles sofort ein | 22,5 | 2,4 s | 28 Felder |
| <img src="img/w-beam.svg" width="16" height="16" alt=""> | **Spektralstrahl** | [Lichtstrahl](waffen.md#lichtstrahl) | Licht | Strahl fächert am ersten Ziel in 3 Strahlen auf, Spiegel lenken alle um | 6,8 | 0,9 s | 21 Felder |

## Alle Waffen

|  | Waffe | Familie | Seltenheit | Gruppe | Schaden je Treffer (1 → 10) | Schüsse/s | Grundwert/s (10) | Reichweite (1 → 10) | Preis |
|---|---|---|---|---|---:|---:|---:|---:|---:|
| <img src="img/w-pistol.svg" width="20" height="20" alt=""> | [Impulslaser](waffen.md#impulslaser) | Licht | <img src="img/rar-0.svg" height="16" alt="Standard"> | Bordgeschütz | 8 → 19 | 2,0 | 37 | 83 → 110 | frei |
| <img src="img/w-slug.svg" width="20" height="20" alt=""> | [Massetreiber](waffen.md#massetreiber) | Masse | <img src="img/rar-0.svg" height="16" alt="Standard"> | Bordgeschütz | 17 → 40 | 1,2 | 47 | 53 → 70 | 400 Cr |
| <img src="img/w-lmg.svg" width="20" height="20" alt=""> | [Ionenrepetierer](waffen.md#ionenrepetierer) | Feld | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | Bordgeschütz | 3,5 → 8,2 | 5,9 | 48 | 64 → 85 | 1 000 Cr |
| <img src="img/w-rifle.svg" width="20" height="20" alt=""> | [Spulenkanone](waffen.md#spulenkanone) | Masse | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | Bordgeschütz | 6 → 14 | 2,9 | 41 | 113 → 150 | 1 500 Cr |
| <img src="img/w-sniper.svg" width="20" height="20" alt=""> | [Partikelkanone](waffen.md#partikelkanone) | Feld | <img src="img/rar-2.svg" height="16" alt="Selten"> | Bordgeschütz | 40 → 94 | 0,6 | 55 | 158 → 210 | 3 000 Cr |
| <img src="img/w-saw.svg" width="20" height="20" alt=""> | [Plasmaschneider](waffen.md#plasmaschneider) | Plasma | <img src="img/rar-2.svg" height="16" alt="Selten"> | Bordgeschütz | 3 → 7 | 8,8 | 62 | 18 → 24 | 3 500 Cr |
| <img src="img/w-gatling.svg" width="20" height="20" alt=""> | [Rotationslaser](waffen.md#rotationslaser) | Licht | <img src="img/rar-2.svg" height="16" alt="Selten"> | Bordgeschütz | 2,5 → 5,9 | 11,0 | 65 | 90 → 120 | 5 000 Cr |
| <img src="img/w-shotgun.svg" width="20" height="20" alt=""> | [Schrapnellwerfer](waffen.md#schrapnellwerfer) | Masse | <img src="img/rar-3.svg" height="16" alt="Episch"> | Bordgeschütz | 3,5 → 8,2 | 1,5 | 12 | 45 → 60 | 5 000 Cr |
| <img src="img/w-plasma.svg" width="20" height="20" alt=""> | [Plasmawerfer](waffen.md#plasmawerfer) | Plasma | <img src="img/rar-3.svg" height="16" alt="Episch"> | Bordgeschütz | 6,5 → 15 | 2,8 | 42 | 86 → 115 | 6 000 Cr |
| <img src="img/w-rocket.svg" width="20" height="20" alt=""> | [Torpedowerfer](waffen.md#torpedowerfer) | Masse | <img src="img/rar-3.svg" height="16" alt="Episch"> | Bordgeschütz | 12 → 28 | 0,8 | 23 | 120 → 160 | 9 000 Cr |
| <img src="img/w-rail.svg" width="20" height="20" alt=""> | [Schienenkanone](waffen.md#schienenkanone) | Masse | <img src="img/rar-3.svg" height="16" alt="Episch"> | Bordgeschütz | 28 → 65 | 0,7 | 44 | 150 → 200 | 12 000 Cr |
| <img src="img/w-tesla.svg" width="20" height="20" alt=""> | [Lichtbogen](waffen.md#lichtbogen) | Feld | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | Android, System 1 | 5,6 → 13 | 0,8 | 11 | 64 → 85 | frei |
| <img src="img/w-blades.svg" width="20" height="20" alt=""> | [Hartlicht-Klingen](waffen.md#hartlicht-klingen) | Licht | <img src="img/rar-2.svg" height="16" alt="Selten"> | Android, System 2 | 3,4 → 7,9 | 0,1 | 1,2 | 24 → 32 | 6 500 Cr |
| <img src="img/w-orbital.svg" width="20" height="20" alt=""> | [Satellitenschlag](waffen.md#satellitenschlag) | Licht | <img src="img/rar-3.svg" height="16" alt="Episch"> | Android, System 3 | 19 → 44 | 0,2 | 7,8 | 113 → 150 | 9 000 Cr |
| <img src="img/w-grenade.svg" width="20" height="20" alt=""> | [Sprengkapsel](waffen.md#sprengkapsel) | Masse | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | Radpanzer, System 1 | 11 → 25 | 0,5 | 14 | 86 → 115 | frei |
| <img src="img/w-shock.svg" width="20" height="20" alt=""> | [Druckwelle](waffen.md#druckwelle) | Feld | <img src="img/rar-2.svg" height="16" alt="Selten"> | Radpanzer, System 2 | 9,8 → 23 | 0,3 | 6,3 | 36 → 48 | 6 500 Cr |
| <img src="img/w-acid.svg" width="20" height="20" alt=""> | [Ätzbombe](waffen.md#ätzbombe) | Plasma | <img src="img/rar-3.svg" height="16" alt="Episch"> | Radpanzer, System 3 | 7,5 → 18 | 0,2 | 3,5 | 105 → 140 | 9 000 Cr |
| <img src="img/w-mines.svg" width="20" height="20" alt=""> | [Magnetminen](waffen.md#magnetminen) | Masse | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | Schwebe-Mech, System 1 | 12 → 28 | 0,5 | 14 | 45 → 60 | frei |
| <img src="img/w-emp.svg" width="20" height="20" alt=""> | [EMP-Puls](waffen.md#emp-puls) | Feld | <img src="img/rar-2.svg" height="16" alt="Selten"> | Schwebe-Mech, System 2 | 3,8 → 8,8 | 0,1 | 1 | 47 → 62 | 6 500 Cr |
| <img src="img/w-swarm.svg" width="20" height="20" alt=""> | [Drohnenschwarm](waffen.md#drohnenschwarm) | Masse | <img src="img/rar-3.svg" height="16" alt="Episch"> | Schwebe-Mech, System 3 | 6 → 14 | 0,2 | 2,5 | 113 → 150 | 9 000 Cr |
| <img src="img/w-needle.svg" width="20" height="20" alt=""> | [Nadelwerfer](waffen.md#nadelwerfer) | Masse | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | Falke, System 1 | 3,4 → 7,9 | 0,6 | 5 | 83 → 110 | frei |
| <img src="img/w-gust.svg" width="20" height="20" alt=""> | [Schwerkraftsenke](waffen.md#schwerkraftsenke) | Feld | <img src="img/rar-2.svg" height="16" alt="Selten"> | Falke, System 2 | 5,3 → 12 | 0,2 | 2,5 | 90 → 120 | 6 500 Cr |
| <img src="img/w-carpet.svg" width="20" height="20" alt=""> | [Sprengkette](waffen.md#sprengkette) | Masse | <img src="img/rar-3.svg" height="16" alt="Episch"> | Falke, System 3 | 11 → 26 | 0,2 | 4,8 | 113 → 150 | 9 000 Cr |
| <img src="img/w-net.svg" width="20" height="20" alt=""> | [Fangnetz](waffen.md#fangnetz) | Feld | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | Weber, System 1 | 3,8 → 8,8 | 0,4 | 3,5 | 75 → 100 | frei |
| <img src="img/w-brood.svg" width="20" height="20" alt=""> | [Brutkapseln](waffen.md#brutkapseln) | Plasma | <img src="img/rar-2.svg" height="16" alt="Selten"> | Weber, System 2 | 8,3 → 19 | 0,2 | 3,6 | 90 → 120 | 6 500 Cr |
| <img src="img/w-venom.svg" width="20" height="20" alt=""> | [Ätzstachel](waffen.md#ätzstachel) | Plasma | <img src="img/rar-3.svg" height="16" alt="Episch"> | Weber, System 3 | 13 → 30 | 0,3 | 8,2 | 128 → 170 | 9 000 Cr |
| <img src="img/w-hammer.svg" width="20" height="20" alt=""> | [Rammsporn](waffen.md#rammsporn) | Masse | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | Brecher, System 1 | 11 → 26 | 0,5 | 14 | 23 → 30 | frei |
| <img src="img/w-anchor.svg" width="20" height="20" alt=""> | [Fangharpune](waffen.md#fangharpune) | Masse | <img src="img/rar-2.svg" height="16" alt="Selten"> | Brecher, System 2 | 9,8 → 23 | 0,2 | 5,6 | 83 → 110 | 6 500 Cr |
| <img src="img/w-meteor.svg" width="20" height="20" alt=""> | [Glutkugel](waffen.md#glutkugel) | Plasma | <img src="img/rar-3.svg" height="16" alt="Episch"> | Brecher, System 3 | 15 → 35 | 0,2 | 5,5 | 113 → 150 | 9 000 Cr |
| <img src="img/w-drill.svg" width="20" height="20" alt=""> | [Bohrkopf](waffen.md#bohrkopf) | Masse | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | Bohrer, System 1 | 2,3 → 5,3 | 3,7 | 19 | 21 → 28 | frei |
| <img src="img/w-spike.svg" width="20" height="20" alt=""> | [Kristalldorn](waffen.md#kristalldorn) | Feld | <img src="img/rar-2.svg" height="16" alt="Selten"> | Bohrer, System 2 | 8,3 → 19 | 0,4 | 7,8 | 83 → 110 | 6 500 Cr |
| <img src="img/w-tmine.svg" width="20" height="20" alt=""> | [Subraum-Mine](waffen.md#subraum-mine) | Feld | <img src="img/rar-3.svg" height="16" alt="Episch"> | Bohrer, System 3 | 13 → 30 | 0,3 | 8,2 | 105 → 140 | 9 000 Cr |
| <img src="img/w-turret.svg" width="20" height="20" alt=""> | [Wachsatellit](waffen.md#wachsatellit) | Licht | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | Bastion, System 1 | 3,4 → 7,9 | 0,2 | 1,7 | 83 → 110 | frei |
| <img src="img/w-mortar.svg" width="20" height="20" alt=""> | [Belagerungsgeschütz](waffen.md#belagerungsgeschütz) | Masse | <img src="img/rar-2.svg" height="16" alt="Selten"> | Bastion, System 2 | 14 → 32 | 0,2 | 7,8 | 128 → 170 | 6 500 Cr |
| <img src="img/w-wall.svg" width="20" height="20" alt=""> | [Schildwand](waffen.md#schildwand) | Feld | <img src="img/rar-3.svg" height="16" alt="Episch"> | Bastion, System 3 | 3,8 → 8,8 | 0,1 | 1,2 | 30 → 40 | 9 000 Cr |
| <img src="img/w-frost.svg" width="20" height="20" alt=""> | [Frostlanze](waffen.md#frostlanze) | Feld | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | Kryo, System 1 | 7,5 → 18 | 0,5 | 8,6 | 113 → 150 | frei |
| <img src="img/w-shard.svg" width="20" height="20" alt=""> | [Eissplitter](waffen.md#eissplitter) | Masse | <img src="img/rar-2.svg" height="16" alt="Selten"> | Kryo, System 2 | 2,6 → 6,2 | 0,5 | 3,4 | 53 → 70 | 6 500 Cr |
| <img src="img/w-cold.svg" width="20" height="20" alt=""> | [Kältefeld](waffen.md#kältefeld) | Feld | <img src="img/rar-3.svg" height="16" alt="Episch"> | Kryo, System 3 | 3 → 7 | 0,2 | 1,2 | 98 → 130 | 9 000 Cr |
| <img src="img/w-beam.svg" width="20" height="20" alt=""> | [Lichtstrahl](waffen.md#lichtstrahl) | Licht | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | Prisma, System 1 | 5,6 → 13 | 0,8 | 11 | 120 → 160 | frei |
| <img src="img/w-mirror.svg" width="20" height="20" alt=""> | [Spiegelscheibe](waffen.md#spiegelscheibe) | Licht | <img src="img/rar-2.svg" height="16" alt="Selten"> | Prisma, System 2 | 5,3 → 12 | 0,2 | 2,5 | 45 → 60 | 6 500 Cr |
| <img src="img/w-lens.svg" width="20" height="20" alt=""> | [Brennglas](waffen.md#brennglas) | Licht | <img src="img/rar-3.svg" height="16" alt="Episch"> | Prisma, System 3 | 1,5 → 3,5 | 4,4 | 16 | 90 → 120 | 9 000 Cr |

## Ranglisten

Dieselben Waffen, anders sortiert. Werte auf Stufe 10.

### Nach Schaden je Treffer

| # |  | Waffe | Gruppe | Schaden je Treffer |
|---:|---|---|---|---:|
| 1 | <img src="img/w-sniper.svg" width="16" height="16" alt=""> | [Partikelkanone](waffen.md#partikelkanone) | Bordgeschütz | 94 |
| 2 | <img src="img/w-rail.svg" width="16" height="16" alt=""> | [Schienenkanone](waffen.md#schienenkanone) | Bordgeschütz | 65 |
| 3 | <img src="img/w-orbital.svg" width="16" height="16" alt=""> | [Satellitenschlag](waffen.md#satellitenschlag) | Android, System 3 | 44 |
| 4 | <img src="img/w-slug.svg" width="16" height="16" alt=""> | [Massetreiber](waffen.md#massetreiber) | Bordgeschütz | 40 |
| 5 | <img src="img/w-meteor.svg" width="16" height="16" alt=""> | [Glutkugel](waffen.md#glutkugel) | Brecher, System 3 | 35 |
| 6 | <img src="img/w-mortar.svg" width="16" height="16" alt=""> | [Belagerungsgeschütz](waffen.md#belagerungsgeschütz) | Bastion, System 2 | 32 |
| 7 | <img src="img/w-venom.svg" width="16" height="16" alt=""> | [Ätzstachel](waffen.md#ätzstachel) | Weber, System 3 | 30 |
| 8 | <img src="img/w-tmine.svg" width="16" height="16" alt=""> | [Subraum-Mine](waffen.md#subraum-mine) | Bohrer, System 3 | 30 |
| 9 | <img src="img/w-rocket.svg" width="16" height="16" alt=""> | [Torpedowerfer](waffen.md#torpedowerfer) | Bordgeschütz | 28 |
| 10 | <img src="img/w-mines.svg" width="16" height="16" alt=""> | [Magnetminen](waffen.md#magnetminen) | Schwebe-Mech, System 1 | 28 |
| 11 | <img src="img/w-carpet.svg" width="16" height="16" alt=""> | [Sprengkette](waffen.md#sprengkette) | Falke, System 3 | 26 |
| 12 | <img src="img/w-hammer.svg" width="16" height="16" alt=""> | [Rammsporn](waffen.md#rammsporn) | Brecher, System 1 | 26 |
| 13 | <img src="img/w-grenade.svg" width="16" height="16" alt=""> | [Sprengkapsel](waffen.md#sprengkapsel) | Radpanzer, System 1 | 25 |
| 14 | <img src="img/w-shock.svg" width="16" height="16" alt=""> | [Druckwelle](waffen.md#druckwelle) | Radpanzer, System 2 | 23 |
| 15 | <img src="img/w-anchor.svg" width="16" height="16" alt=""> | [Fangharpune](waffen.md#fangharpune) | Brecher, System 2 | 23 |
| 16 | <img src="img/w-brood.svg" width="16" height="16" alt=""> | [Brutkapseln](waffen.md#brutkapseln) | Weber, System 2 | 19 |
| 17 | <img src="img/w-spike.svg" width="16" height="16" alt=""> | [Kristalldorn](waffen.md#kristalldorn) | Bohrer, System 2 | 19 |
| 18 | <img src="img/w-pistol.svg" width="16" height="16" alt=""> | [Impulslaser](waffen.md#impulslaser) | Bordgeschütz | 19 |
| 19 | <img src="img/w-acid.svg" width="16" height="16" alt=""> | [Ätzbombe](waffen.md#ätzbombe) | Radpanzer, System 3 | 18 |
| 20 | <img src="img/w-frost.svg" width="16" height="16" alt=""> | [Frostlanze](waffen.md#frostlanze) | Kryo, System 1 | 18 |
| 21 | <img src="img/w-plasma.svg" width="16" height="16" alt=""> | [Plasmawerfer](waffen.md#plasmawerfer) | Bordgeschütz | 15 |
| 22 | <img src="img/w-rifle.svg" width="16" height="16" alt=""> | [Spulenkanone](waffen.md#spulenkanone) | Bordgeschütz | 14 |
| 23 | <img src="img/w-swarm.svg" width="16" height="16" alt=""> | [Drohnenschwarm](waffen.md#drohnenschwarm) | Schwebe-Mech, System 3 | 14 |
| 24 | <img src="img/w-tesla.svg" width="16" height="16" alt=""> | [Lichtbogen](waffen.md#lichtbogen) | Android, System 1 | 13 |
| 25 | <img src="img/w-beam.svg" width="16" height="16" alt=""> | [Lichtstrahl](waffen.md#lichtstrahl) | Prisma, System 1 | 13 |
| 26 | <img src="img/w-gust.svg" width="16" height="16" alt=""> | [Schwerkraftsenke](waffen.md#schwerkraftsenke) | Falke, System 2 | 12 |
| 27 | <img src="img/w-mirror.svg" width="16" height="16" alt=""> | [Spiegelscheibe](waffen.md#spiegelscheibe) | Prisma, System 2 | 12 |
| 28 | <img src="img/w-emp.svg" width="16" height="16" alt=""> | [EMP-Puls](waffen.md#emp-puls) | Schwebe-Mech, System 2 | 8,8 |
| 29 | <img src="img/w-net.svg" width="16" height="16" alt=""> | [Fangnetz](waffen.md#fangnetz) | Weber, System 1 | 8,8 |
| 30 | <img src="img/w-wall.svg" width="16" height="16" alt=""> | [Schildwand](waffen.md#schildwand) | Bastion, System 3 | 8,8 |
| 31 | <img src="img/w-lmg.svg" width="16" height="16" alt=""> | [Ionenrepetierer](waffen.md#ionenrepetierer) | Bordgeschütz | 8,2 |
| 32 | <img src="img/w-shotgun.svg" width="16" height="16" alt=""> | [Schrapnellwerfer](waffen.md#schrapnellwerfer) | Bordgeschütz | 8,2 |
| 33 | <img src="img/w-blades.svg" width="16" height="16" alt=""> | [Hartlicht-Klingen](waffen.md#hartlicht-klingen) | Android, System 2 | 7,9 |
| 34 | <img src="img/w-needle.svg" width="16" height="16" alt=""> | [Nadelwerfer](waffen.md#nadelwerfer) | Falke, System 1 | 7,9 |
| 35 | <img src="img/w-turret.svg" width="16" height="16" alt=""> | [Wachsatellit](waffen.md#wachsatellit) | Bastion, System 1 | 7,9 |
| 36 | <img src="img/w-saw.svg" width="16" height="16" alt=""> | [Plasmaschneider](waffen.md#plasmaschneider) | Bordgeschütz | 7 |
| 37 | <img src="img/w-cold.svg" width="16" height="16" alt=""> | [Kältefeld](waffen.md#kältefeld) | Kryo, System 3 | 7 |
| 38 | <img src="img/w-shard.svg" width="16" height="16" alt=""> | [Eissplitter](waffen.md#eissplitter) | Kryo, System 2 | 6,2 |
| 39 | <img src="img/w-gatling.svg" width="16" height="16" alt=""> | [Rotationslaser](waffen.md#rotationslaser) | Bordgeschütz | 5,9 |
| 40 | <img src="img/w-drill.svg" width="16" height="16" alt=""> | [Bohrkopf](waffen.md#bohrkopf) | Bohrer, System 1 | 5,3 |
| 41 | <img src="img/w-lens.svg" width="16" height="16" alt=""> | [Brennglas](waffen.md#brennglas) | Prisma, System 3 | 3,5 |

### Nach Grundwert pro Sekunde

| # |  | Waffe | Gruppe | Grundwert pro Sekunde |
|---:|---|---|---|---:|
| 1 | <img src="img/w-gatling.svg" width="16" height="16" alt=""> | [Rotationslaser](waffen.md#rotationslaser) | Bordgeschütz | 65 |
| 2 | <img src="img/w-saw.svg" width="16" height="16" alt=""> | [Plasmaschneider](waffen.md#plasmaschneider) | Bordgeschütz | 62 |
| 3 | <img src="img/w-sniper.svg" width="16" height="16" alt=""> | [Partikelkanone](waffen.md#partikelkanone) | Bordgeschütz | 55 |
| 4 | <img src="img/w-lmg.svg" width="16" height="16" alt=""> | [Ionenrepetierer](waffen.md#ionenrepetierer) | Bordgeschütz | 48 |
| 5 | <img src="img/w-slug.svg" width="16" height="16" alt=""> | [Massetreiber](waffen.md#massetreiber) | Bordgeschütz | 47 |
| 6 | <img src="img/w-rail.svg" width="16" height="16" alt=""> | [Schienenkanone](waffen.md#schienenkanone) | Bordgeschütz | 44 |
| 7 | <img src="img/w-plasma.svg" width="16" height="16" alt=""> | [Plasmawerfer](waffen.md#plasmawerfer) | Bordgeschütz | 42 |
| 8 | <img src="img/w-rifle.svg" width="16" height="16" alt=""> | [Spulenkanone](waffen.md#spulenkanone) | Bordgeschütz | 41 |
| 9 | <img src="img/w-pistol.svg" width="16" height="16" alt=""> | [Impulslaser](waffen.md#impulslaser) | Bordgeschütz | 37 |
| 10 | <img src="img/w-rocket.svg" width="16" height="16" alt=""> | [Torpedowerfer](waffen.md#torpedowerfer) | Bordgeschütz | 23 |
| 11 | <img src="img/w-drill.svg" width="16" height="16" alt=""> | [Bohrkopf](waffen.md#bohrkopf) | Bohrer, System 1 | 19 |
| 12 | <img src="img/w-lens.svg" width="16" height="16" alt=""> | [Brennglas](waffen.md#brennglas) | Prisma, System 3 | 16 |
| 13 | <img src="img/w-mines.svg" width="16" height="16" alt=""> | [Magnetminen](waffen.md#magnetminen) | Schwebe-Mech, System 1 | 14 |
| 14 | <img src="img/w-hammer.svg" width="16" height="16" alt=""> | [Rammsporn](waffen.md#rammsporn) | Brecher, System 1 | 14 |
| 15 | <img src="img/w-grenade.svg" width="16" height="16" alt=""> | [Sprengkapsel](waffen.md#sprengkapsel) | Radpanzer, System 1 | 14 |
| 16 | <img src="img/w-shotgun.svg" width="16" height="16" alt=""> | [Schrapnellwerfer](waffen.md#schrapnellwerfer) | Bordgeschütz | 12 |
| 17 | <img src="img/w-tesla.svg" width="16" height="16" alt=""> | [Lichtbogen](waffen.md#lichtbogen) | Android, System 1 | 11 |
| 18 | <img src="img/w-beam.svg" width="16" height="16" alt=""> | [Lichtstrahl](waffen.md#lichtstrahl) | Prisma, System 1 | 11 |
| 19 | <img src="img/w-frost.svg" width="16" height="16" alt=""> | [Frostlanze](waffen.md#frostlanze) | Kryo, System 1 | 8,6 |
| 20 | <img src="img/w-venom.svg" width="16" height="16" alt=""> | [Ätzstachel](waffen.md#ätzstachel) | Weber, System 3 | 8,2 |
| 21 | <img src="img/w-tmine.svg" width="16" height="16" alt=""> | [Subraum-Mine](waffen.md#subraum-mine) | Bohrer, System 3 | 8,2 |
| 22 | <img src="img/w-mortar.svg" width="16" height="16" alt=""> | [Belagerungsgeschütz](waffen.md#belagerungsgeschütz) | Bastion, System 2 | 7,8 |
| 23 | <img src="img/w-orbital.svg" width="16" height="16" alt=""> | [Satellitenschlag](waffen.md#satellitenschlag) | Android, System 3 | 7,8 |
| 24 | <img src="img/w-spike.svg" width="16" height="16" alt=""> | [Kristalldorn](waffen.md#kristalldorn) | Bohrer, System 2 | 7,8 |
| 25 | <img src="img/w-shock.svg" width="16" height="16" alt=""> | [Druckwelle](waffen.md#druckwelle) | Radpanzer, System 2 | 6,3 |
| 26 | <img src="img/w-anchor.svg" width="16" height="16" alt=""> | [Fangharpune](waffen.md#fangharpune) | Brecher, System 2 | 5,6 |
| 27 | <img src="img/w-meteor.svg" width="16" height="16" alt=""> | [Glutkugel](waffen.md#glutkugel) | Brecher, System 3 | 5,5 |
| 28 | <img src="img/w-needle.svg" width="16" height="16" alt=""> | [Nadelwerfer](waffen.md#nadelwerfer) | Falke, System 1 | 5 |
| 29 | <img src="img/w-carpet.svg" width="16" height="16" alt=""> | [Sprengkette](waffen.md#sprengkette) | Falke, System 3 | 4,8 |
| 30 | <img src="img/w-brood.svg" width="16" height="16" alt=""> | [Brutkapseln](waffen.md#brutkapseln) | Weber, System 2 | 3,6 |
| 31 | <img src="img/w-acid.svg" width="16" height="16" alt=""> | [Ätzbombe](waffen.md#ätzbombe) | Radpanzer, System 3 | 3,5 |
| 32 | <img src="img/w-net.svg" width="16" height="16" alt=""> | [Fangnetz](waffen.md#fangnetz) | Weber, System 1 | 3,5 |
| 33 | <img src="img/w-shard.svg" width="16" height="16" alt=""> | [Eissplitter](waffen.md#eissplitter) | Kryo, System 2 | 3,4 |
| 34 | <img src="img/w-swarm.svg" width="16" height="16" alt=""> | [Drohnenschwarm](waffen.md#drohnenschwarm) | Schwebe-Mech, System 3 | 2,5 |
| 35 | <img src="img/w-gust.svg" width="16" height="16" alt=""> | [Schwerkraftsenke](waffen.md#schwerkraftsenke) | Falke, System 2 | 2,5 |
| 36 | <img src="img/w-mirror.svg" width="16" height="16" alt=""> | [Spiegelscheibe](waffen.md#spiegelscheibe) | Prisma, System 2 | 2,5 |
| 37 | <img src="img/w-turret.svg" width="16" height="16" alt=""> | [Wachsatellit](waffen.md#wachsatellit) | Bastion, System 1 | 1,7 |
| 38 | <img src="img/w-wall.svg" width="16" height="16" alt=""> | [Schildwand](waffen.md#schildwand) | Bastion, System 3 | 1,2 |
| 39 | <img src="img/w-cold.svg" width="16" height="16" alt=""> | [Kältefeld](waffen.md#kältefeld) | Kryo, System 3 | 1,2 |
| 40 | <img src="img/w-blades.svg" width="16" height="16" alt=""> | [Hartlicht-Klingen](waffen.md#hartlicht-klingen) | Android, System 2 | 1,2 |
| 41 | <img src="img/w-emp.svg" width="16" height="16" alt=""> | [EMP-Puls](waffen.md#emp-puls) | Schwebe-Mech, System 2 | 1 |

### Nach Reichweite

| # |  | Waffe | Gruppe | Reichweite |
|---:|---|---|---|---:|
| 1 | <img src="img/w-sniper.svg" width="16" height="16" alt=""> | [Partikelkanone](waffen.md#partikelkanone) | Bordgeschütz | 210 (26 Felder) |
| 2 | <img src="img/w-rail.svg" width="16" height="16" alt=""> | [Schienenkanone](waffen.md#schienenkanone) | Bordgeschütz | 200 (25 Felder) |
| 3 | <img src="img/w-venom.svg" width="16" height="16" alt=""> | [Ätzstachel](waffen.md#ätzstachel) | Weber, System 3 | 170 (21 Felder) |
| 4 | <img src="img/w-mortar.svg" width="16" height="16" alt=""> | [Belagerungsgeschütz](waffen.md#belagerungsgeschütz) | Bastion, System 2 | 170 (21 Felder) |
| 5 | <img src="img/w-rocket.svg" width="16" height="16" alt=""> | [Torpedowerfer](waffen.md#torpedowerfer) | Bordgeschütz | 160 (20 Felder) |
| 6 | <img src="img/w-beam.svg" width="16" height="16" alt=""> | [Lichtstrahl](waffen.md#lichtstrahl) | Prisma, System 1 | 160 (20 Felder) |
| 7 | <img src="img/w-rifle.svg" width="16" height="16" alt=""> | [Spulenkanone](waffen.md#spulenkanone) | Bordgeschütz | 150 (19 Felder) |
| 8 | <img src="img/w-orbital.svg" width="16" height="16" alt=""> | [Satellitenschlag](waffen.md#satellitenschlag) | Android, System 3 | 150 (19 Felder) |
| 9 | <img src="img/w-swarm.svg" width="16" height="16" alt=""> | [Drohnenschwarm](waffen.md#drohnenschwarm) | Schwebe-Mech, System 3 | 150 (19 Felder) |
| 10 | <img src="img/w-carpet.svg" width="16" height="16" alt=""> | [Sprengkette](waffen.md#sprengkette) | Falke, System 3 | 150 (19 Felder) |
| 11 | <img src="img/w-meteor.svg" width="16" height="16" alt=""> | [Glutkugel](waffen.md#glutkugel) | Brecher, System 3 | 150 (19 Felder) |
| 12 | <img src="img/w-frost.svg" width="16" height="16" alt=""> | [Frostlanze](waffen.md#frostlanze) | Kryo, System 1 | 150 (19 Felder) |
| 13 | <img src="img/w-acid.svg" width="16" height="16" alt=""> | [Ätzbombe](waffen.md#ätzbombe) | Radpanzer, System 3 | 140 (18 Felder) |
| 14 | <img src="img/w-tmine.svg" width="16" height="16" alt=""> | [Subraum-Mine](waffen.md#subraum-mine) | Bohrer, System 3 | 140 (18 Felder) |
| 15 | <img src="img/w-cold.svg" width="16" height="16" alt=""> | [Kältefeld](waffen.md#kältefeld) | Kryo, System 3 | 130 (16 Felder) |
| 16 | <img src="img/w-gatling.svg" width="16" height="16" alt=""> | [Rotationslaser](waffen.md#rotationslaser) | Bordgeschütz | 120 (15 Felder) |
| 17 | <img src="img/w-gust.svg" width="16" height="16" alt=""> | [Schwerkraftsenke](waffen.md#schwerkraftsenke) | Falke, System 2 | 120 (15 Felder) |
| 18 | <img src="img/w-brood.svg" width="16" height="16" alt=""> | [Brutkapseln](waffen.md#brutkapseln) | Weber, System 2 | 120 (15 Felder) |
| 19 | <img src="img/w-lens.svg" width="16" height="16" alt=""> | [Brennglas](waffen.md#brennglas) | Prisma, System 3 | 120 (15 Felder) |
| 20 | <img src="img/w-plasma.svg" width="16" height="16" alt=""> | [Plasmawerfer](waffen.md#plasmawerfer) | Bordgeschütz | 115 (14 Felder) |
| 21 | <img src="img/w-grenade.svg" width="16" height="16" alt=""> | [Sprengkapsel](waffen.md#sprengkapsel) | Radpanzer, System 1 | 115 (14 Felder) |
| 22 | <img src="img/w-pistol.svg" width="16" height="16" alt=""> | [Impulslaser](waffen.md#impulslaser) | Bordgeschütz | 110 (14 Felder) |
| 23 | <img src="img/w-needle.svg" width="16" height="16" alt=""> | [Nadelwerfer](waffen.md#nadelwerfer) | Falke, System 1 | 110 (14 Felder) |
| 24 | <img src="img/w-anchor.svg" width="16" height="16" alt=""> | [Fangharpune](waffen.md#fangharpune) | Brecher, System 2 | 110 (14 Felder) |
| 25 | <img src="img/w-spike.svg" width="16" height="16" alt=""> | [Kristalldorn](waffen.md#kristalldorn) | Bohrer, System 2 | 110 (14 Felder) |
| 26 | <img src="img/w-turret.svg" width="16" height="16" alt=""> | [Wachsatellit](waffen.md#wachsatellit) | Bastion, System 1 | 110 (14 Felder) |
| 27 | <img src="img/w-net.svg" width="16" height="16" alt=""> | [Fangnetz](waffen.md#fangnetz) | Weber, System 1 | 100 (13 Felder) |
| 28 | <img src="img/w-lmg.svg" width="16" height="16" alt=""> | [Ionenrepetierer](waffen.md#ionenrepetierer) | Bordgeschütz | 85 (11 Felder) |
| 29 | <img src="img/w-tesla.svg" width="16" height="16" alt=""> | [Lichtbogen](waffen.md#lichtbogen) | Android, System 1 | 85 (11 Felder) |
| 30 | <img src="img/w-slug.svg" width="16" height="16" alt=""> | [Massetreiber](waffen.md#massetreiber) | Bordgeschütz | 70 (8,8 Felder) |
| 31 | <img src="img/w-shard.svg" width="16" height="16" alt=""> | [Eissplitter](waffen.md#eissplitter) | Kryo, System 2 | 70 (8,8 Felder) |
| 32 | <img src="img/w-emp.svg" width="16" height="16" alt=""> | [EMP-Puls](waffen.md#emp-puls) | Schwebe-Mech, System 2 | 62 (7,8 Felder) |
| 33 | <img src="img/w-shotgun.svg" width="16" height="16" alt=""> | [Schrapnellwerfer](waffen.md#schrapnellwerfer) | Bordgeschütz | 60 (7,5 Felder) |
| 34 | <img src="img/w-mines.svg" width="16" height="16" alt=""> | [Magnetminen](waffen.md#magnetminen) | Schwebe-Mech, System 1 | 60 (7,5 Felder) |
| 35 | <img src="img/w-mirror.svg" width="16" height="16" alt=""> | [Spiegelscheibe](waffen.md#spiegelscheibe) | Prisma, System 2 | 60 (7,5 Felder) |
| 36 | <img src="img/w-shock.svg" width="16" height="16" alt=""> | [Druckwelle](waffen.md#druckwelle) | Radpanzer, System 2 | 48 (6 Felder) |
| 37 | <img src="img/w-wall.svg" width="16" height="16" alt=""> | [Schildwand](waffen.md#schildwand) | Bastion, System 3 | 40 (5 Felder) |
| 38 | <img src="img/w-blades.svg" width="16" height="16" alt=""> | [Hartlicht-Klingen](waffen.md#hartlicht-klingen) | Android, System 2 | 32 (4 Felder) |
| 39 | <img src="img/w-hammer.svg" width="16" height="16" alt=""> | [Rammsporn](waffen.md#rammsporn) | Brecher, System 1 | 30 (3,8 Felder) |
| 40 | <img src="img/w-drill.svg" width="16" height="16" alt=""> | [Bohrkopf](waffen.md#bohrkopf) | Bohrer, System 1 | 28 (3,5 Felder) |
| 41 | <img src="img/w-saw.svg" width="16" height="16" alt=""> | [Plasmaschneider](waffen.md#plasmaschneider) | Bordgeschütz | 24 (3 Felder) |

### Nach Preis

| # |  | Waffe | Gruppe | Preis |
|---:|---|---|---|---:|
| 1 | <img src="img/w-pistol.svg" width="16" height="16" alt=""> | [Impulslaser](waffen.md#impulslaser) | Bordgeschütz | frei |
| 2 | <img src="img/w-tesla.svg" width="16" height="16" alt=""> | [Lichtbogen](waffen.md#lichtbogen) | Android, System 1 | frei |
| 3 | <img src="img/w-grenade.svg" width="16" height="16" alt=""> | [Sprengkapsel](waffen.md#sprengkapsel) | Radpanzer, System 1 | frei |
| 4 | <img src="img/w-mines.svg" width="16" height="16" alt=""> | [Magnetminen](waffen.md#magnetminen) | Schwebe-Mech, System 1 | frei |
| 5 | <img src="img/w-needle.svg" width="16" height="16" alt=""> | [Nadelwerfer](waffen.md#nadelwerfer) | Falke, System 1 | frei |
| 6 | <img src="img/w-net.svg" width="16" height="16" alt=""> | [Fangnetz](waffen.md#fangnetz) | Weber, System 1 | frei |
| 7 | <img src="img/w-hammer.svg" width="16" height="16" alt=""> | [Rammsporn](waffen.md#rammsporn) | Brecher, System 1 | frei |
| 8 | <img src="img/w-drill.svg" width="16" height="16" alt=""> | [Bohrkopf](waffen.md#bohrkopf) | Bohrer, System 1 | frei |
| 9 | <img src="img/w-turret.svg" width="16" height="16" alt=""> | [Wachsatellit](waffen.md#wachsatellit) | Bastion, System 1 | frei |
| 10 | <img src="img/w-frost.svg" width="16" height="16" alt=""> | [Frostlanze](waffen.md#frostlanze) | Kryo, System 1 | frei |
| 11 | <img src="img/w-beam.svg" width="16" height="16" alt=""> | [Lichtstrahl](waffen.md#lichtstrahl) | Prisma, System 1 | frei |
| 12 | <img src="img/w-slug.svg" width="16" height="16" alt=""> | [Massetreiber](waffen.md#massetreiber) | Bordgeschütz | 400 Cr |
| 13 | <img src="img/w-lmg.svg" width="16" height="16" alt=""> | [Ionenrepetierer](waffen.md#ionenrepetierer) | Bordgeschütz | 1 000 Cr |
| 14 | <img src="img/w-rifle.svg" width="16" height="16" alt=""> | [Spulenkanone](waffen.md#spulenkanone) | Bordgeschütz | 1 500 Cr |
| 15 | <img src="img/w-sniper.svg" width="16" height="16" alt=""> | [Partikelkanone](waffen.md#partikelkanone) | Bordgeschütz | 3 000 Cr |
| 16 | <img src="img/w-saw.svg" width="16" height="16" alt=""> | [Plasmaschneider](waffen.md#plasmaschneider) | Bordgeschütz | 3 500 Cr |
| 17 | <img src="img/w-gatling.svg" width="16" height="16" alt=""> | [Rotationslaser](waffen.md#rotationslaser) | Bordgeschütz | 5 000 Cr |
| 18 | <img src="img/w-shotgun.svg" width="16" height="16" alt=""> | [Schrapnellwerfer](waffen.md#schrapnellwerfer) | Bordgeschütz | 5 000 Cr |
| 19 | <img src="img/w-plasma.svg" width="16" height="16" alt=""> | [Plasmawerfer](waffen.md#plasmawerfer) | Bordgeschütz | 6 000 Cr |
| 20 | <img src="img/w-blades.svg" width="16" height="16" alt=""> | [Hartlicht-Klingen](waffen.md#hartlicht-klingen) | Android, System 2 | 6 500 Cr |
| 21 | <img src="img/w-shock.svg" width="16" height="16" alt=""> | [Druckwelle](waffen.md#druckwelle) | Radpanzer, System 2 | 6 500 Cr |
| 22 | <img src="img/w-emp.svg" width="16" height="16" alt=""> | [EMP-Puls](waffen.md#emp-puls) | Schwebe-Mech, System 2 | 6 500 Cr |
| 23 | <img src="img/w-gust.svg" width="16" height="16" alt=""> | [Schwerkraftsenke](waffen.md#schwerkraftsenke) | Falke, System 2 | 6 500 Cr |
| 24 | <img src="img/w-brood.svg" width="16" height="16" alt=""> | [Brutkapseln](waffen.md#brutkapseln) | Weber, System 2 | 6 500 Cr |
| 25 | <img src="img/w-anchor.svg" width="16" height="16" alt=""> | [Fangharpune](waffen.md#fangharpune) | Brecher, System 2 | 6 500 Cr |
| 26 | <img src="img/w-spike.svg" width="16" height="16" alt=""> | [Kristalldorn](waffen.md#kristalldorn) | Bohrer, System 2 | 6 500 Cr |
| 27 | <img src="img/w-mortar.svg" width="16" height="16" alt=""> | [Belagerungsgeschütz](waffen.md#belagerungsgeschütz) | Bastion, System 2 | 6 500 Cr |
| 28 | <img src="img/w-shard.svg" width="16" height="16" alt=""> | [Eissplitter](waffen.md#eissplitter) | Kryo, System 2 | 6 500 Cr |
| 29 | <img src="img/w-mirror.svg" width="16" height="16" alt=""> | [Spiegelscheibe](waffen.md#spiegelscheibe) | Prisma, System 2 | 6 500 Cr |
| 30 | <img src="img/w-rocket.svg" width="16" height="16" alt=""> | [Torpedowerfer](waffen.md#torpedowerfer) | Bordgeschütz | 9 000 Cr |
| 31 | <img src="img/w-orbital.svg" width="16" height="16" alt=""> | [Satellitenschlag](waffen.md#satellitenschlag) | Android, System 3 | 9 000 Cr |
| 32 | <img src="img/w-acid.svg" width="16" height="16" alt=""> | [Ätzbombe](waffen.md#ätzbombe) | Radpanzer, System 3 | 9 000 Cr |
| 33 | <img src="img/w-swarm.svg" width="16" height="16" alt=""> | [Drohnenschwarm](waffen.md#drohnenschwarm) | Schwebe-Mech, System 3 | 9 000 Cr |
| 34 | <img src="img/w-carpet.svg" width="16" height="16" alt=""> | [Sprengkette](waffen.md#sprengkette) | Falke, System 3 | 9 000 Cr |
| 35 | <img src="img/w-venom.svg" width="16" height="16" alt=""> | [Ätzstachel](waffen.md#ätzstachel) | Weber, System 3 | 9 000 Cr |
| 36 | <img src="img/w-meteor.svg" width="16" height="16" alt=""> | [Glutkugel](waffen.md#glutkugel) | Brecher, System 3 | 9 000 Cr |
| 37 | <img src="img/w-tmine.svg" width="16" height="16" alt=""> | [Subraum-Mine](waffen.md#subraum-mine) | Bohrer, System 3 | 9 000 Cr |
| 38 | <img src="img/w-wall.svg" width="16" height="16" alt=""> | [Schildwand](waffen.md#schildwand) | Bastion, System 3 | 9 000 Cr |
| 39 | <img src="img/w-cold.svg" width="16" height="16" alt=""> | [Kältefeld](waffen.md#kältefeld) | Kryo, System 3 | 9 000 Cr |
| 40 | <img src="img/w-lens.svg" width="16" height="16" alt=""> | [Brennglas](waffen.md#brennglas) | Prisma, System 3 | 9 000 Cr |
| 41 | <img src="img/w-rail.svg" width="16" height="16" alt=""> | [Schienenkanone](waffen.md#schienenkanone) | Bordgeschütz | 12 000 Cr |

## Im Detail

### Impulslaser

<img src="img/w-pistol.svg" width="40" height="40" alt=""> **Bordgeschütz** · Licht · <img src="img/rar-0.svg" height="16" alt="Standard">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 8 | 13 | 19 |
| Reichweite | 83 (10 Felder) | 95 | 110 (14 Felder) |
| Schüsse je Sekunde | 2,0 |  |  |
| Grundwert/s | 16 | 25 | 37 |

- **Basis** <img src="img/rar-0.svg" height="16" alt="Standard"> kurzer Lichtimpuls, mittlere Reichweite
- **Erweitert** (ab Stufe 5) <img src="img/rar-1.svg" height="16" alt="Verbessert"> Doppelimpuls: zwei Impulse kurz nacheinander
- **Augment 1, Dreifachimpuls** <img src="img/rar-2.svg" height="16" alt="Selten"> 3 Impulse nacheinander
- **Augment 2, Hartlicht** <img src="img/rar-2.svg" height="16" alt="Selten"> Impulse durchschlagen 2 Sonden und lassen sie trudeln
- **Durchbruch:** Impulssturm, 4 Impulse in schneller Folge, suchen ihr Ziel und durchschlagen 1 Sonde
- **Freischalten:** von Anfang an
- **Stufen 2 bis 10:** 40 · 64 · 102 · 164 · 262 · 419 · 671 · 1 074 · 1 718 Credits, zusammen 4 514 Cr

### Massetreiber

<img src="img/w-slug.svg" width="40" height="40" alt=""> **Bordgeschütz** · Masse · <img src="img/rar-0.svg" height="16" alt="Standard">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 17 | 27 | 40 |
| Reichweite | 53 (6,6 Felder) | 60 | 70 (8,8 Felder) |
| Schüsse je Sekunde | 1,2 |  |  |
| Grundwert/s | 20 | 32 | 47 |

- **Basis** <img src="img/rar-0.svg" height="16" alt="Standard"> schweres Projektil, kurze Reichweite, stösst zurück
- **Erweitert** (ab Stufe 5) <img src="img/rar-1.svg" height="16" alt="Verbessert"> Splitterkern: 3 Projektile im engen Fächer, Sonden trudeln
- **Augment 1, Wuchtkern** <img src="img/rar-2.svg" height="16" alt="Selten"> ein schweres Projektil, wirft weit zurück
- **Augment 2, Thermitkern** <img src="img/rar-2.svg" height="16" alt="Selten"> Projektile überhitzen
- **Durchbruch:** Donnerkern, schweres Projektil, explodiert am Ziel und streut Splitter, wirft weit zurück
- **Freischalten:** 400 Cr
- **Stufen 2 bis 10:** 52 · 83 · 133 · 213 · 341 · 545 · 872 · 1 396 · 2 233 Credits, zusammen 5 868 Cr

### Ionenrepetierer

<img src="img/w-lmg.svg" width="40" height="40" alt=""> **Bordgeschütz** · Feld · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 3,5 | 5,6 | 8,2 |
| Reichweite | 64 (8 Felder) | 73 | 85 (11 Felder) |
| Schüsse je Sekunde | 5,9 |  |  |
| Grundwert/s | 21 | 33 | 48 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> Dauerfeuer aus Ionenbolzen, kurze Reichweite, streut
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> Fokusspule: streut weniger, durchschlägt 1 Sonde
- **Augment 1, Heisse Ionen** <img src="img/rar-3.svg" height="16" alt="Episch"> jeder 4. Schuss überhitzt
- **Augment 2, Schwere Ionen** <img src="img/rar-3.svg" height="16" alt="Episch"> +40 % Schaden, Treffer bremsen
- **Durchbruch:** Ionensturm, Dauerfeuer ohne Streuung, durchschlägt 2 Sonden, jeder 8. Schuss ist ein Torpedo
- **Freischalten:** Impulslaser Stufe 3, Pilot 2, 1 000 Cr
- **Stufen 2 bis 10:** 70 · 112 · 179 · 287 · 459 · 734 · 1 174 · 1 879 · 3 006 Credits, zusammen 7 900 Cr

### Spulenkanone

<img src="img/w-rifle.svg" width="40" height="40" alt=""> **Bordgeschütz** · Masse · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 6 | 9,6 | 14 |
| Reichweite | 113 (14 Felder) | 129 | 150 (19 Felder) |
| Schüsse je Sekunde | 2,9 |  |  |
| Grundwert/s | 18 | 28 | 41 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> weit, schnelle Einzelschüsse
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> durchschlägt 1 Sonde, feuert schneller
- **Augment 1, Splittermantel** <img src="img/rar-3.svg" height="16" alt="Episch"> Treffer zerspringen in 3 Splitter
- **Augment 2, Wolframkern** <img src="img/rar-3.svg" height="16" alt="Episch"> durchschlägt 3 Sonden, +20 % Schaden
- **Durchbruch:** Fernfokus, schnelle Schüsse durchschlagen 3 Sonden, jeder 5. trifft dreifach
- **Freischalten:** Impulslaser Stufe 4, Pilot 3, 1 500 Cr
- **Stufen 2 bis 10:** 85 · 136 · 218 · 348 · 557 · 891 · 1 426 · 2 282 · 3 651 Credits, zusammen 9 594 Cr

### Partikelkanone

<img src="img/w-sniper.svg" width="40" height="40" alt=""> **Bordgeschütz** · Feld · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 40 | 64 | 94 |
| Reichweite | 158 (20 Felder) | 181 | 210 (26 Felder) |
| Schüsse je Sekunde | 0,6 |  |  |
| Grundwert/s | 23 | 38 | 55 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> sehr weit, langsam, schwerer Einzelschuss
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> durchschlägt 3 Sonden, lädt schneller
- **Augment 1, Resonanz** <img src="img/rar-4.svg" height="16" alt="Legendär"> 25 % Chance auf dreifachen Schaden
- **Augment 2, Zerfallskern** <img src="img/rar-4.svg" height="16" alt="Legendär"> Explosion am ersten Ziel
- **Durchbruch:** Sternenlanze, Strahl durch den ganzen Sektor, durchschlägt alles, hinterlässt eine Glutspur
- **Freischalten:** Spulenkanone Stufe 4, Pilot 6, 1 Boss-Sieg, 3 000 Cr
- **Stufen 2 bis 10:** 130 · 208 · 333 · 532 · 852 · 1 363 · 2 181 · 3 490 · 5 583 Credits, zusammen 14 672 Cr

### Plasmaschneider

<img src="img/w-saw.svg" width="40" height="40" alt=""> **Bordgeschütz** · Plasma · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 3 | 4,8 | 7 |
| Reichweite | 18 (2,3 Felder) | 21 | 24 (3 Felder) |
| Schüsse je Sekunde | 8,8 |  |  |
| Grundwert/s | 26 | 42 | 62 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> kurze Plasmaklinge vor dem Bug, Dauerschaden
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> Doppelklinge: breiter, bremst Sonden
- **Augment 1, Funkenflug** <img src="img/rar-4.svg" height="16" alt="Legendär"> Funken springen auf 2 Sonden über
- **Augment 2, Sogklinge** <img src="img/rar-4.svg" height="16" alt="Legendär"> zieht Sonden heran, jeder Treffer repariert dich
- **Durchbruch:** Reisswolf, breite Doppelklinge, dazu kreisen 2 Klingen um dich
- **Freischalten:** Massetreiber Stufe 5, Pilot 7, 1 Boss-Sieg, 3 500 Cr
- **Stufen 2 bis 10:** 145 · 232 · 371 · 594 · 950 · 1 520 · 2 433 · 3 892 · 6 228 Credits, zusammen 16 365 Cr

### Rotationslaser

<img src="img/w-gatling.svg" width="40" height="40" alt=""> **Bordgeschütz** · Licht · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 2,5 | 4 | 5,9 |
| Reichweite | 90 (11 Felder) | 103 | 120 (15 Felder) |
| Schüsse je Sekunde | 11,0 |  |  |
| Grundwert/s | 28 | 44 | 65 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Dauerfeuer, wird heiss
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> Doppellauf, weniger Hitze
- **Augment 1, Hitzestau** <img src="img/rar-4.svg" height="16" alt="Legendär"> je heisser, desto mehr Schaden
- **Augment 2, Kühlschleife** <img src="img/rar-4.svg" height="16" alt="Legendär"> überhitzt nie, Strahlen durchschlagen
- **Durchbruch:** Glutstrom, Doppellauf ohne Überhitzen, Strahlen durchschlagen 2 Sonden und überhitzen sie
- **Freischalten:** Ionenrepetierer Stufe 5, Pilot 8, 1 Boss-Sieg, 5 000 Cr
- **Stufen 2 bis 10:** 190 · 304 · 486 · 778 · 1 245 · 1 992 · 3 188 · 5 100 · 8 160 Credits, zusammen 21 443 Cr

### Schrapnellwerfer

<img src="img/w-shotgun.svg" width="40" height="40" alt=""> **Bordgeschütz** · Masse · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 3,5 | 5,6 | 8,2 |
| Reichweite | 45 (5,6 Felder) | 52 | 60 (7,5 Felder) |
| Schüsse je Sekunde | 1,5 |  |  |
| Grundwert/s | 5,1 | 8,2 | 12 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> kurz, Fächer aus 6 Splittern
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> 9 Splitter, Sonden trudeln
- **Augment 1, Querschläger** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Splitter prallen ab und durchschlagen
- **Augment 2, Glutsplitter** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Splitter überhitzen
- **Durchbruch:** Sonnenwind, Fächer aus 10 Glutsplittern, lässt eine Glutwolke zurück
- **Freischalten:** Massetreiber Stufe 7, Pilot 11, 2 Boss-Siege, 5 000 Cr
- **Stufen 2 bis 10:** 190 · 304 · 486 · 778 · 1 245 · 1 992 · 3 188 · 5 100 · 8 160 Credits, zusammen 21 443 Cr

### Plasmawerfer

<img src="img/w-plasma.svg" width="40" height="40" alt=""> **Bordgeschütz** · Plasma · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 6,5 | 10 | 15 |
| Reichweite | 86 (11 Felder) | 99 | 115 (14 Felder) |
| Schüsse je Sekunde | 2,8 |  |  |
| Grundwert/s | 18 | 29 | 42 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> grüner Plasmabolzen, mittlere Reichweite
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> Doppelschuss, durchschlägt 1 Sonde
- **Augment 1, Ätzplasma** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Treffer hinterlassen eine Ätzwolke
- **Augment 2, Überladung** <img src="img/rar-5.svg" height="16" alt="Mythisch"> jeder 4. Schuss: grosse Plasmakugel
- **Durchbruch:** Plasmasonne, langsame Plasmakugel blitzt laufend auf 2 Sonden und explodiert am Ende
- **Freischalten:** Impulslaser Stufe 7, Pilot 12, 2 Boss-Siege, 6 000 Cr
- **Stufen 2 bis 10:** 220 · 352 · 563 · 901 · 1 442 · 2 307 · 3 691 · 5 906 · 9 449 Credits, zusammen 24 831 Cr

### Torpedowerfer

<img src="img/w-rocket.svg" width="40" height="40" alt=""> **Bordgeschütz** · Masse · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 12 | 19 | 28 |
| Reichweite | 120 (15 Felder) | 138 | 160 (20 Felder) |
| Schüsse je Sekunde | 0,8 |  |  |
| Grundwert/s | 9,6 | 15 | 23 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> weit, zielsuchend
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> Salve aus 3 Torpedos
- **Augment 1, Schwarmsalve** <img src="img/rar-5.svg" height="16" alt="Mythisch"> 7 kleine Torpedos
- **Augment 2, Schwertorpedo** <img src="img/rar-5.svg" height="16" alt="Mythisch"> ein schwerer Torpedo, riesige Explosion
- **Durchbruch:** Torpedoschwarm, Salve aus 6 Torpedos, die ihr Ziel suchen
- **Freischalten:** Rotationslaser Stufe 5, Pilot 16, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Schienenkanone

<img src="img/w-rail.svg" width="40" height="40" alt=""> **Bordgeschütz** · Masse · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 28 | 44 | 65 |
| Reichweite | 150 (19 Felder) | 172 | 200 (25 Felder) |
| Schüsse je Sekunde | 0,7 |  |  |
| Grundwert/s | 19 | 30 | 44 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> sehr weit, durchschlägt alles
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> lädt schneller, bricht Schilde
- **Augment 1, Doppelschiene** <img src="img/rar-5.svg" height="16" alt="Mythisch"> zwei parallele Strahlen
- **Augment 2, Glutspur** <img src="img/rar-5.svg" height="16" alt="Mythisch"> reisst eine glühende Spur auf
- **Durchbruch:** Spaltstrahl, Schienenstrahl fächert in 3 Strahlen auf, alle durchschlagen alles
- **Freischalten:** Partikelkanone Stufe 7, Pilot 20, 4 Boss-Siege, 12 000 Cr
- **Stufen 2 bis 10:** 400 · 640 · 1 024 · 1 638 · 2 621 · 4 194 · 6 711 · 10 737 · 17 180 Credits, zusammen 45 145 Cr

### Lichtbogen

<img src="img/w-tesla.svg" width="40" height="40" alt=""> **Android, System 1** · Feld · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 5,6 | 9 | 13 |
| Reichweite | 64 (8 Felder) | 73 | 85 (11 Felder) |
| Schüsse je Sekunde | 0,8 |  |  |
| Grundwert/s | 4,5 | 7,2 | 11 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> Bogen springt auf 2 Sonden
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> 4 Sprünge, lähmt kurz
- **Augment 1, Kettenblitz** <img src="img/rar-3.svg" height="16" alt="Episch"> 8 Sprünge
- **Augment 2, Bogenfeld** <img src="img/rar-3.svg" height="16" alt="Episch"> Feld am Ziel, blitzt 3 s
- **Durchbruch:** Bogenfront, Bogen springt auf 8 Sonden und lässt an den ersten 3 ein Bogenfeld
- **Freischalten:** kommt mit Android
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Hartlicht-Klingen

<img src="img/w-blades.svg" width="40" height="40" alt=""> **Android, System 2** · Licht · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 3,4 | 5,4 | 7,9 |
| Reichweite | 24 (3 Felder) | 28 | 32 (4 Felder) |
| Schüsse je Sekunde | 0,1 |  |  |
| Grundwert/s | 0,5 | 0,8 | 1,2 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Klingen kreisen 3 s um dich
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> grösserer Kreis, 5 s
- **Augment 1, Schnitter** <img src="img/rar-4.svg" height="16" alt="Legendär"> Klingen zerschneiden Geschosse
- **Augment 2, Wurfklingen** <img src="img/rar-4.svg" height="16" alt="Legendär"> am Ende fliegen die Klingen los
- **Freischalten:** Android besitzen, Lichtbogen Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Satellitenschlag

<img src="img/w-orbital.svg" width="40" height="40" alt=""> **Android, System 3** · Licht · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 19 | 30 | 44 |
| Reichweite | 113 (14 Felder) | 129 | 150 (19 Felder) |
| Schüsse je Sekunde | 0,2 |  |  |
| Grundwert/s | 3,3 | 5,3 | 7,8 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> ein Begleitsatellit feuert auf die Markierung am Ziel
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> 2 Einschläge
- **Augment 1, Leitstrahl** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Strahl folgt dem Ziel 2 s
- **Augment 2, Sperrfeuer** <img src="img/rar-5.svg" height="16" alt="Mythisch"> 6 kleine Einschläge
- **Freischalten:** Android besitzen, Hartlicht-Klingen Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Sprengkapsel

<img src="img/w-grenade.svg" width="40" height="40" alt=""> **Radpanzer, System 1** · Masse · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 11 | 17 | 25 |
| Reichweite | 86 (11 Felder) | 99 | 115 (14 Felder) |
| Schüsse je Sekunde | 0,5 |  |  |
| Grundwert/s | 5,8 | 9,2 | 14 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> Kapsel fliegt zum Ziel und explodiert
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> Splitter: 3 kleine Nachexplosionen
- **Augment 1, Glutladung** <img src="img/rar-3.svg" height="16" alt="Episch"> hinterlässt eine Glutwolke
- **Augment 2, Magnetkern** <img src="img/rar-3.svg" height="16" alt="Episch"> zieht Sonden vor der Explosion zusammen
- **Durchbruch:** Splitterhagel, Kapsel mit Glutwolke, zerplatzt in 6 Nachexplosionen
- **Freischalten:** kommt mit Radpanzer
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Druckwelle

<img src="img/w-shock.svg" width="40" height="40" alt=""> **Radpanzer, System 2** · Feld · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 9,8 | 16 | 23 |
| Reichweite | 36 (4,5 Felder) | 41 | 48 (6 Felder) |
| Schüsse je Sekunde | 0,3 |  |  |
| Grundwert/s | 2,7 | 4,3 | 6,3 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Ring um dich, stösst weg
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> grösserer Ring, lähmt
- **Augment 1, Echo** <img src="img/rar-4.svg" height="16" alt="Legendär"> zwei weitere Wellen
- **Augment 2, Reflektor** <img src="img/rar-4.svg" height="16" alt="Legendär"> Ring wirft Geschosse auf die Sonden zurück
- **Freischalten:** Radpanzer besitzen, Sprengkapsel Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Ätzbombe

<img src="img/w-acid.svg" width="40" height="40" alt=""> **Radpanzer, System 3** · Plasma · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 7,5 | 12 | 18 |
| Reichweite | 105 (13 Felder) | 121 | 140 (18 Felder) |
| Schüsse je Sekunde | 0,2 |  |  |
| Grundwert/s | 1,5 | 2,4 | 3,5 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> fliegt durch alles, hinterlässt eine Ätzwolke
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> grössere Wolke, hält länger
- **Augment 1, Kettenreaktion** <img src="img/rar-5.svg" height="16" alt="Mythisch"> wer in der Wolke zerfällt, explodiert
- **Augment 2, Streuladung** <img src="img/rar-5.svg" height="16" alt="Mythisch"> teilt sich in 4 Bomben
- **Freischalten:** Radpanzer besitzen, Druckwelle Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Magnetminen

<img src="img/w-mines.svg" width="40" height="40" alt=""> **Schwebe-Mech, System 1** · Masse · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 12 | 19 | 28 |
| Reichweite | 45 (5,6 Felder) | 52 | 60 (7,5 Felder) |
| Schüsse je Sekunde | 0,5 |  |  |
| Grundwert/s | 5,9 | 9,4 | 14 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> Mine, explodiert bei Nähe
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> 2 Minen, ziehen Sonden an
- **Augment 1, Streumine** <img src="img/rar-3.svg" height="16" alt="Episch"> Explosion streut 3 kleine Minen
- **Augment 2, Haftmine** <img src="img/rar-3.svg" height="16" alt="Episch"> wird ausgestossen und haftet an der Sonde
- **Durchbruch:** Minengürtel, setzt 5 Minen im Ring um das Ziel, sie ziehen Sonden an
- **Freischalten:** kommt mit Schwebe-Mech
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### EMP-Puls

<img src="img/w-emp.svg" width="40" height="40" alt=""> **Schwebe-Mech, System 2** · Feld · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 3,8 | 6 | 8,8 |
| Reichweite | 47 (5,8 Felder) | 53 | 62 (7,8 Felder) |
| Schüsse je Sekunde | 0,1 |  |  |
| Grundwert/s | 0,4 | 0,7 | 1 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> lähmt alle in der Nähe, löscht Geschosse
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> grösserer Puls, lähmt länger
- **Augment 1, Überspannung** <img src="img/rar-4.svg" height="16" alt="Legendär"> Gelähmte nehmen +50 % Schaden
- **Augment 2, Kaskade** <img src="img/rar-4.svg" height="16" alt="Legendär"> zweiter Puls nach 1 s
- **Freischalten:** Schwebe-Mech besitzen, Magnetminen Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Drohnenschwarm

<img src="img/w-swarm.svg" width="40" height="40" alt=""> **Schwebe-Mech, System 3** · Masse · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 6 | 9,6 | 14 |
| Reichweite | 113 (14 Felder) | 129 | 150 (19 Felder) |
| Schüsse je Sekunde | 0,2 |  |  |
| Grundwert/s | 1,1 | 1,7 | 2,5 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> 4 Kampfdrohnen suchen ihr Ziel
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> 6 Drohnen
- **Augment 1, Jäger** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Drohnen jagen 6 s lang weiter
- **Augment 2, Kamikaze** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Drohnen explodieren beim Treffer
- **Freischalten:** Schwebe-Mech besitzen, EMP-Puls Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Nadelwerfer

<img src="img/w-needle.svg" width="40" height="40" alt=""> **Falke, System 1** · Masse · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 3,4 | 5,4 | 7,9 |
| Reichweite | 83 (10 Felder) | 95 | 110 (14 Felder) |
| Schüsse je Sekunde | 0,6 |  |  |
| Grundwert/s | 2,1 | 3,4 | 5 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> 5 Nadeln im Fächer, stecken fest und zünden nach 0,8 s
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> 7 Nadeln, grössere Zündung
- **Augment 1, Doppelsalve** <img src="img/rar-3.svg" height="16" alt="Episch"> zweite Salve gleich hinterher
- **Augment 2, Splitterkern** <img src="img/rar-3.svg" height="16" alt="Episch"> jede Zündung streut 3 Nadeln
- **Durchbruch:** Nadelnova, 12 Nadeln rundum, stecken fest und zünden
- **Freischalten:** kommt mit Falke
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Schwerkraftsenke

<img src="img/w-gust.svg" width="40" height="40" alt=""> **Falke, System 2** · Feld · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 5,3 | 8,4 | 12 |
| Reichweite | 90 (11 Felder) | 103 | 120 (15 Felder) |
| Schüsse je Sekunde | 0,2 |  |  |
| Grundwert/s | 1 | 1,7 | 2,5 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Senke am Ziel zieht Sonden 2 s an
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> 3 s, stärkerer Sog
- **Augment 1, Doppelsenke** <img src="img/rar-4.svg" height="16" alt="Legendär"> zwei Senken
- **Augment 2, Blitzsenke** <img src="img/rar-4.svg" height="16" alt="Legendär"> die Senke blitzt um sich
- **Freischalten:** Falke besitzen, Nadelwerfer Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Sprengkette

<img src="img/w-carpet.svg" width="40" height="40" alt=""> **Falke, System 3** · Masse · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 11 | 18 | 26 |
| Reichweite | 113 (14 Felder) | 129 | 150 (19 Felder) |
| Schüsse je Sekunde | 0,2 |  |  |
| Grundwert/s | 2,1 | 3,3 | 4,8 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> 5 Ladungen zünden in einer Linie bis zum Ziel
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> 8 Ladungen, breiter
- **Augment 1, Glutkette** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Ladungen lassen Glutwolken zurück
- **Augment 2, Streuladungen** <img src="img/rar-5.svg" height="16" alt="Mythisch"> jede Ladung zerfällt in 3
- **Freischalten:** Falke besitzen, Schwerkraftsenke Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Fangnetz

<img src="img/w-net.svg" width="40" height="40" alt=""> **Weber, System 1** · Feld · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 3,8 | 6 | 8,8 |
| Reichweite | 75 (9,4 Felder) | 86 | 100 (13 Felder) |
| Schüsse je Sekunde | 0,4 |  |  |
| Grundwert/s | 1,5 | 2,4 | 3,5 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> Netz am Ziel, fesselt Sonden 1,5 s
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> grösseres Netz, Gefesselte nehmen +50 % Schaden
- **Augment 1, Klebenetz** <img src="img/rar-3.svg" height="16" alt="Episch"> Netz bleibt 4 s stehen und bremst
- **Augment 2, Stromnetz** <img src="img/rar-3.svg" height="16" alt="Episch"> Netz steht unter Strom
- **Durchbruch:** Todesnetz, grosses Stromnetz fesselt 2,5 s, Gefesselte nehmen doppelten Schaden
- **Freischalten:** kommt mit Weber
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Brutkapseln

<img src="img/w-brood.svg" width="40" height="40" alt=""> **Weber, System 2** · Plasma · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 8,3 | 13 | 19 |
| Reichweite | 90 (11 Felder) | 103 | 120 (15 Felder) |
| Schüsse je Sekunde | 0,2 |  |  |
| Grundwert/s | 1,5 | 2,4 | 3,6 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> 3 Kapseln, aus jeder schlüpft ein Schwärmer, sucht sein Ziel und platzt
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> 5 Kapseln
- **Augment 1, Ätzbrut** <img src="img/rar-4.svg" height="16" alt="Legendär"> Schwärmer hinterlassen eine Ätzwolke
- **Augment 2, Mutterkapsel** <img src="img/rar-4.svg" height="16" alt="Legendär"> ein grosser Schwärmer, der 6 s lang beisst
- **Freischalten:** Weber besitzen, Fangnetz Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Ätzstachel

<img src="img/w-venom.svg" width="40" height="40" alt=""> **Weber, System 3** · Plasma · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 13 | 20 | 30 |
| Reichweite | 128 (16 Felder) | 146 | 170 (21 Felder) |
| Schüsse je Sekunde | 0,3 |  |  |
| Grundwert/s | 3,5 | 5,6 | 8,2 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> langer Stachel durchschlägt alle, zersetzt
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> 3 Stacheln im Fächer
- **Augment 1, Störgift** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Getroffene erstarren 1 s
- **Augment 2, Befall** <img src="img/rar-5.svg" height="16" alt="Mythisch"> springt auf 2 Sonden in der Nähe über
- **Freischalten:** Weber besitzen, Brutkapseln Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Rammsporn

<img src="img/w-hammer.svg" width="40" height="40" alt=""> **Brecher, System 1** · Masse · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 11 | 18 | 26 |
| Reichweite | 23 (2,8 Felder) | 26 | 30 (3,8 Felder) |
| Schüsse je Sekunde | 0,5 |  |  |
| Grundwert/s | 5,8 | 9,3 | 14 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> schwerer Stoss nach vorn, wirft zurück, lähmt kurz
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> breiter, Druckwelle bis weit nach vorn
- **Augment 1, Raumriss** <img src="img/rar-3.svg" height="16" alt="Episch"> reisst vor dir einen Riss auf
- **Augment 2, Doppelstoss** <img src="img/rar-3.svg" height="16" alt="Episch"> zweiter Stoss gleich hinterher
- **Durchbruch:** Raumbrecher, Stoss reisst einen Raumriss weit nach vorn auf, alles darin wird betäubt
- **Freischalten:** kommt mit Brecher
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Fangharpune

<img src="img/w-anchor.svg" width="40" height="40" alt=""> **Brecher, System 2** · Masse · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 9,8 | 16 | 23 |
| Reichweite | 83 (10 Felder) | 95 | 110 (14 Felder) |
| Schüsse je Sekunde | 0,2 |  |  |
| Grundwert/s | 2,4 | 3,8 | 5,6 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Harpune trifft und reisst die Sonde zu dir
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> reisst auch Sonden um das Ziel mit
- **Augment 1, Schleuderkette** <img src="img/rar-4.svg" height="16" alt="Legendär"> Harpune kreist 1 s um dich
- **Augment 2, Widerhaken** <img src="img/rar-4.svg" height="16" alt="Legendär"> Gezogene verlieren 3 s lang Hülle
- **Freischalten:** Brecher besitzen, Rammsporn Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Glutkugel

<img src="img/w-meteor.svg" width="40" height="40" alt=""> **Brecher, System 3** · Plasma · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 15 | 24 | 35 |
| Reichweite | 113 (14 Felder) | 129 | 150 (19 Felder) |
| Schüsse je Sekunde | 0,2 |  |  |
| Grundwert/s | 2,4 | 3,8 | 5,5 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> grosse Glutkugel fliegt langsam durch alles, zieht eine Glutspur, Explosion am Ende
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> grösser, längere Glutspur
- **Augment 1, Kernschmelze** <img src="img/rar-5.svg" height="16" alt="Mythisch"> riesige Explosion am Ende
- **Augment 2, Dreifach** <img src="img/rar-5.svg" height="16" alt="Mythisch"> drei kleinere Kugeln im Fächer
- **Freischalten:** Brecher besitzen, Fangharpune Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Bohrkopf

<img src="img/w-drill.svg" width="40" height="40" alt=""> **Bohrer, System 1** · Masse · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 2,3 | 3,6 | 5,3 |
| Reichweite | 21 (2,6 Felder) | 24 | 28 (3,5 Felder) |
| Schüsse je Sekunde | 3,7 |  |  |
| Grundwert/s | 8,3 | 13 | 19 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> Bohrer vorn, Dauerschaden, bremst
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> länger und breiter, bricht Panzer (Getroffene nehmen kurz mehr Schaden)
- **Augment 1, Spiralbohrer** <img src="img/rar-3.svg" height="16" alt="Episch"> jeder 5. Stoss schleudert einen Bohrkopf durch alles
- **Augment 2, Glutbohrer** <img src="img/rar-3.svg" height="16" alt="Episch"> überhitzt
- **Durchbruch:** Gesteinsfräse, breiter Doppelbohrer, schleudert laufend Gesteinsbrocken nach vorn
- **Freischalten:** kommt mit Bohrer
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Kristalldorn

<img src="img/w-spike.svg" width="40" height="40" alt=""> **Bohrer, System 2** · Feld · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 8,3 | 13 | 19 |
| Reichweite | 83 (10 Felder) | 95 | 110 (14 Felder) |
| Schüsse je Sekunde | 0,4 |  |  |
| Grundwert/s | 3,3 | 5,3 | 7,8 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Kristalldornen wachsen in einer Reihe bis zum Ziel, schleudern und lähmen
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> zwei Reihen im Fächer
- **Augment 1, Dornenkranz** <img src="img/rar-4.svg" height="16" alt="Legendär"> Dornen brechen in zwei Ringen um dich aus
- **Augment 2, Kristallgrab** <img src="img/rar-4.svg" height="16" alt="Legendär"> am Ende ein grosser Kristall, der 3 s festhält
- **Freischalten:** Bohrer besitzen, Bohrkopf Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Subraum-Mine

<img src="img/w-tmine.svg" width="40" height="40" alt=""> **Bohrer, System 3** · Feld · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 13 | 20 | 30 |
| Reichweite | 105 (13 Felder) | 121 | 140 (18 Felder) |
| Schüsse je Sekunde | 0,3 |  |  |
| Grundwert/s | 3,5 | 5,6 | 8,2 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> taucht durch den Subraum zur nächsten Sonde und bricht dort aus
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> zwei Minen, grössere Explosion
- **Augment 1, Minenkette** <img src="img/rar-5.svg" height="16" alt="Mythisch"> bricht dreimal hintereinander aus
- **Augment 2, Sog** <img src="img/rar-5.svg" height="16" alt="Mythisch"> zieht Sonden zusammen, bevor sie ausbricht
- **Freischalten:** Bohrer besitzen, Kristalldorn Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Wachsatellit

<img src="img/w-turret.svg" width="40" height="40" alt=""> **Bastion, System 1** · Licht · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 3,4 | 5,4 | 7,9 |
| Reichweite | 83 (10 Felder) | 95 | 110 (14 Felder) |
| Schüsse je Sekunde | 0,2 |  |  |
| Grundwert/s | 0,7 | 1,2 | 1,7 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> setzt einen Satelliten aus, der 12 s lang feuert (2 gleichzeitig)
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> 3 Satelliten, feuern schneller
- **Augment 1, Flaksatellit** <img src="img/rar-3.svg" height="16" alt="Episch"> Satelliten feuern Sprenggeschosse
- **Augment 2, Lenksatellit** <img src="img/rar-3.svg" height="16" alt="Episch"> Satelliten feuern zielsuchende Torpedos
- **Durchbruch:** Geschützplattform, schwere Doppelplattform feuert 16 s lang durchschlagende Salven
- **Freischalten:** kommt mit Bastion
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Belagerungsgeschütz

<img src="img/w-mortar.svg" width="40" height="40" alt=""> **Bastion, System 2** · Masse · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 14 | 22 | 32 |
| Reichweite | 128 (16 Felder) | 146 | 170 (21 Felder) |
| Schüsse je Sekunde | 0,2 |  |  |
| Grundwert/s | 3,3 | 5,3 | 7,8 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> schwere Granate, grosse Explosion am Ziel
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> 3 Granaten verteilt
- **Augment 1, Glutgranaten** <img src="img/rar-4.svg" height="16" alt="Legendär"> Einschläge hinterlassen Glutwolken
- **Augment 2, Sperrfeuer** <img src="img/rar-4.svg" height="16" alt="Legendär"> 8 kleine Granaten über die Fläche
- **Freischalten:** Bastion besitzen, Wachsatellit Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Schildwand

<img src="img/w-wall.svg" width="40" height="40" alt=""> **Bastion, System 3** · Feld · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 3,8 | 6 | 8,8 |
| Reichweite | 30 (3,8 Felder) | 34 | 40 (5 Felder) |
| Schüsse je Sekunde | 0,1 |  |  |
| Grundwert/s | 0,5 | 0,8 | 1,2 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> Energiewand vor dir hält 6 s lang Sonden und ihre Schüsse auf
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> breiter, hält 9 s
- **Augment 1, Stachelwand** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Sonden an der Wand nehmen Schaden
- **Augment 2, Spiegelwand** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Schüsse prallen zu den Sonden zurück
- **Freischalten:** Bastion besitzen, Belagerungsgeschütz Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Frostlanze

<img src="img/w-frost.svg" width="40" height="40" alt=""> **Kryo, System 1** · Feld · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 7,5 | 12 | 18 |
| Reichweite | 113 (14 Felder) | 129 | 150 (19 Felder) |
| Schüsse je Sekunde | 0,5 |  |  |
| Grundwert/s | 3,7 | 5,9 | 8,6 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> Eisspeer durchschlägt 2 Sonden und kühlt stark
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> durchschlägt alle, fliegt schneller
- **Augment 1, Eisdorn** <img src="img/rar-3.svg" height="16" alt="Episch"> Gefrorene nehmen dreifachen Schaden
- **Augment 2, Eisspur** <img src="img/rar-3.svg" height="16" alt="Episch"> Speer hinterlässt eine Eisspur
- **Durchbruch:** Eiskern, Eisstrahl durch den ganzen Sektor, friert alles sofort ein
- **Freischalten:** kommt mit Kryo
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Eissplitter

<img src="img/w-shard.svg" width="40" height="40" alt=""> **Kryo, System 2** · Masse · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 2,6 | 4,2 | 6,2 |
| Reichweite | 53 (6,6 Felder) | 60 | 70 (8,8 Felder) |
| Schüsse je Sekunde | 0,5 |  |  |
| Grundwert/s | 1,4 | 2,3 | 3,4 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Fächer aus 7 Eissplittern, kurz, jeder kühlt
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> 11 Splitter, prallen einmal ab
- **Augment 1, Hagelsturm** <img src="img/rar-4.svg" height="16" alt="Legendär"> zwei Fächer kurz nacheinander
- **Augment 2, Frostbiss** <img src="img/rar-4.svg" height="16" alt="Legendär"> Splitter kühlen doppelt
- **Freischalten:** Kryo besitzen, Frostlanze Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Kältefeld

<img src="img/w-cold.svg" width="40" height="40" alt=""> **Kryo, System 3** · Feld · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 3 | 4,8 | 7 |
| Reichweite | 98 (12 Felder) | 112 | 130 (16 Felder) |
| Schüsse je Sekunde | 0,2 |  |  |
| Grundwert/s | 0,5 | 0,8 | 1,2 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> Feld am Ziel kühlt und bremst alles darin 4 s lang
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> grösser, hält 6 s
- **Augment 1, Kometenschweif** <img src="img/rar-5.svg" height="16" alt="Mythisch"> das Feld wandert mit dir
- **Augment 2, Dauerfrost** <img src="img/rar-5.svg" height="16" alt="Mythisch"> am Ende friert alles im Feld ein
- **Freischalten:** Kryo besitzen, Eissplitter Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Lichtstrahl

<img src="img/w-beam.svg" width="40" height="40" alt=""> **Prisma, System 1** · Licht · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 5,6 | 9 | 13 |
| Reichweite | 120 (15 Felder) | 138 | 160 (20 Felder) |
| Schüsse je Sekunde | 0,8 |  |  |
| Grundwert/s | 4,5 | 7,2 | 11 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> gerader Lichtstrahl bis zur ersten Sonde, Spiegel lenken ihn auf weitere um
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> durchschlägt alle, Spiegel lenken stärker um
- **Augment 1, Doppelstrahl** <img src="img/rar-3.svg" height="16" alt="Episch"> zwei parallele Strahlen
- **Augment 2, Blendstrahl** <img src="img/rar-3.svg" height="16" alt="Episch"> Getroffene sind 1 s geblendet
- **Durchbruch:** Spektralstrahl, Strahl fächert am ersten Ziel in 3 Strahlen auf, Spiegel lenken alle um
- **Freischalten:** kommt mit Prisma
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Spiegelscheibe

<img src="img/w-mirror.svg" width="40" height="40" alt=""> **Prisma, System 2** · Licht · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 5,3 | 8,4 | 12 |
| Reichweite | 45 (5,6 Felder) | 52 | 60 (7,5 Felder) |
| Schüsse je Sekunde | 0,2 |  |  |
| Grundwert/s | 1 | 1,7 | 2,5 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Spiegeldrohne kreist 10 s um dich und lenkt deine Strahlen um (2 gleichzeitig)
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> 3 Drohnen, sie schneiden Sonden beim Kreisen
- **Augment 1, Prismenfächer** <img src="img/rar-4.svg" height="16" alt="Legendär"> jede Drohne lenkt auf 2 Sonden um
- **Augment 2, Spiegelbruch** <img src="img/rar-4.svg" height="16" alt="Legendär"> Drohne zerspringt am Ende in Lichtsplitter
- **Freischalten:** Prisma besitzen, Lichtstrahl Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Brennglas

<img src="img/w-lens.svg" width="40" height="40" alt=""> **Prisma, System 3** · Licht · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 1,5 | 2,4 | 3,5 |
| Reichweite | 90 (11 Felder) | 103 | 120 (15 Felder) |
| Schüsse je Sekunde | 4,4 |  |  |
| Grundwert/s | 6,6 | 11 | 16 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> gebündelter Strahl, wird auf demselben Ziel immer heisser (bis dreifach)
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> heizt schneller auf, überhitzt
- **Augment 1, Brennfleck** <img src="img/rar-5.svg" height="16" alt="Mythisch"> am Ziel bleibt ein Brennfleck
- **Augment 2, Linsenkette** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Strahl springt auf eine zweite Sonde
- **Freischalten:** Prisma besitzen, Spiegelscheibe Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr
