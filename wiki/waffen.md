<!-- Erzeugt von scripts/wiki.ts aus den Spieldaten. Nicht von Hand ändern, sondern: npm run wiki -->

# Waffen

[Start](README.md) · [Sternenkarte](karte.md) · [Mechs](mechs.md) · **Waffen** · [Werkstatt](werkstatt.md) · [Module](module.md) · [Pilot](pilot.md) · [Gegner](gegner.md) · [Beute](beute.md) · [Welten](welten.md) · [Läufe](laeufe.md) · [Erfolge](erfolge.md) · [Kampfregeln](kampf.md) · [English](en/weapons.md)

41 Waffen: 6 Klassen mit Varianten für alle Mechs und je 3 eigene Waffen pro Mech.

## So funktionieren Waffen

- **Eine Waffe zugleich.** Es feuert immer nur die gewählte Waffe. Zwei zugleich nur in der Verwandlung oder mit dem [Zweitarm](werkstatt.md) aus der Werkstatt.
- **Slot 1 bis 6** sind Waffenklassen für alle Mechs. Je Klasse rüstest du eine Waffe aus: die Startwaffe oder eine spätere Variante.
- **Slot 7 bis 9** sind die eigenen Waffen deines Mechs, siehe [Mechs](mechs.md).
- **Stufen 1 bis 10.** Jede Stufe gibt +15 % Schaden. Die Reichweite wächst von 75 % auf 100 %.
- **Drei Formen.** Basis bis Stufe 4, Erweitert ab Stufe 5, auf Stufe 10 eines von 2 Augmenten (6 Fragmente, ein gekauftes Augment kannst du jederzeit wieder einsetzen).
- **Seltenheit.** Jede Waffe hat eine Grundseltenheit, die erweiterte Form hebt sie um eine Stufe, ein Augment um zwei (siehe [unten](#seltenheit)).
- **Stufen-Grenze.** Ohne Boss-Sieg geht es bis Stufe 4, jeder Boss-Sieg hebt die Grenze um 2 (siehe [Pilot](pilot.md#stufen-grenze)).
- **Munition.** Manche Waffen brauchen Munition. Pakete kaufst du im Hangar, Kisten und Gegner lassen welche fallen.

Alle Schadenswerte sind mit dem Spieler-Faktor ×0,5 gerechnet, ohne Skills und Module. „Grundwert/s“ ist Schaden je Treffer mal Schüsse je Sekunde. Fächer, Salven, Flächen, Brand und Gift kommen noch dazu, die Formen beschreiben sie.

## Seltenheit

Die Farbe zeigt, wie weit eine Waffe ist: im Hangar am Rahmen der Karte, in der Waffenleiste am Rahmen des Slots. Die Grundseltenheit hängt an der Freischalt-Stufe, eigene Mech-Waffen nach Slot (7: Verbessert, 8: Selten, 9: Episch). Standard, Selten und Episch haben dieselben Farben wie bei den [Modulen](module.md).

|  | Seltenheit | Farbe | Grundseltenheit von | so viele Waffen erweitert | so viele mit Augment |
|---|---|---|---|---:|---:|
| <img src="img/rar-0.svg" height="16" alt="Standard"> | **Standard** | `#c8d6e6` | [Impulslaser](waffen.md#impulslaser), [Massetreiber](waffen.md#massetreiber) | – | – |
| <img src="img/rar-1.svg" height="16" alt="Verbessert"> | **Verbessert** | `#5fe07a` | [Ionenrepetierer](waffen.md#ionenrepetierer), [Spulenkanone](waffen.md#spulenkanone), [Lichtbogen](waffen.md#lichtbogen), [Sprengkapsel](waffen.md#sprengkapsel), [Magnetminen](waffen.md#magnetminen), [Nadelwerfer](waffen.md#nadelwerfer), [Fangnetz](waffen.md#fangnetz), [Rammsporn](waffen.md#rammsporn), [Bohrkopf](waffen.md#bohrkopf), [Wachsatellit](waffen.md#wachsatellit), [Frostlanze](waffen.md#frostlanze), [Lichtstrahl](waffen.md#lichtstrahl) | 2 | – |
| <img src="img/rar-2.svg" height="16" alt="Selten"> | **Selten** | `#6ebeff` | [Plasmaschneider](waffen.md#plasmaschneider), [Partikelkanone](waffen.md#partikelkanone), [Rotationslaser](waffen.md#rotationslaser), [Hartlicht-Klingen](waffen.md#hartlicht-klingen), [Druckwelle](waffen.md#druckwelle), [EMP-Puls](waffen.md#emp-puls), [Schwerkraftsenke](waffen.md#schwerkraftsenke), [Brutkapseln](waffen.md#brutkapseln), [Fangharpune](waffen.md#fangharpune), [Kristalldorn](waffen.md#kristalldorn), [Belagerungsgeschütz](waffen.md#belagerungsgeschütz), [Eissplitter](waffen.md#eissplitter), [Spiegelscheibe](waffen.md#spiegelscheibe) | 12 | 2 |
| <img src="img/rar-3.svg" height="16" alt="Episch"> | **Episch** | `#c88cff` | [Plasmawerfer](waffen.md#plasmawerfer), [Schrapnellwerfer](waffen.md#schrapnellwerfer), [Schienenkanone](waffen.md#schienenkanone), [Torpedowerfer](waffen.md#torpedowerfer), [Satellitenschlag](waffen.md#satellitenschlag), [Ätzbombe](waffen.md#ätzbombe), [Drohnenschwarm](waffen.md#drohnenschwarm), [Sprengkette](waffen.md#sprengkette), [Ätzstachel](waffen.md#ätzstachel), [Glutkugel](waffen.md#glutkugel), [Subraum-Mine](waffen.md#subraum-mine), [Schildwand](waffen.md#schildwand), [Kältefeld](waffen.md#kältefeld), [Brennglas](waffen.md#brennglas) | 13 | 12 |
| <img src="img/rar-4.svg" height="16" alt="Legendär"> | **Legendär** | `#ff9a3a` | – | 14 | 13 |
| <img src="img/rar-5.svg" height="16" alt="Mythisch"> | **Mythisch** | `#ff5fb4` | – | – | 14 |

## Nach Klasse

| Slot | Klasse | Startwaffe | Varianten |
|---:|---|---|---|
| 1 | Impuls | <img src="img/w-pistol.svg" width="16" height="16" alt=""> [Impulslaser](waffen.md#impulslaser) | <img src="img/w-plasma.svg" width="16" height="16" alt=""> [Plasmawerfer](waffen.md#plasmawerfer) |
| 2 | Nahbereich | <img src="img/w-slug.svg" width="16" height="16" alt=""> [Massetreiber](waffen.md#massetreiber) | <img src="img/w-saw.svg" width="16" height="16" alt=""> [Plasmaschneider](waffen.md#plasmaschneider), <img src="img/w-shotgun.svg" width="16" height="16" alt=""> [Schrapnellwerfer](waffen.md#schrapnellwerfer) |
| 3 | Dauerfeuer | <img src="img/w-lmg.svg" width="16" height="16" alt=""> [Ionenrepetierer](waffen.md#ionenrepetierer) | – |
| 4 | Spule | <img src="img/w-rifle.svg" width="16" height="16" alt=""> [Spulenkanone](waffen.md#spulenkanone) | – |
| 5 | Fernbereich | <img src="img/w-sniper.svg" width="16" height="16" alt=""> [Partikelkanone](waffen.md#partikelkanone) | <img src="img/w-rail.svg" width="16" height="16" alt=""> [Schienenkanone](waffen.md#schienenkanone) |
| 6 | Schwer | <img src="img/w-gatling.svg" width="16" height="16" alt=""> [Rotationslaser](waffen.md#rotationslaser) | <img src="img/w-rocket.svg" width="16" height="16" alt=""> [Torpedowerfer](waffen.md#torpedowerfer) |

## Nach Mech

| Mech | Slot 7 | Slot 8 | Slot 9 |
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

## Alle Waffen

|  | Waffe | Seltenheit | Slot | Gruppe | Schaden je Treffer (1 → 10) | Schüsse/s | Grundwert/s (10) | Reichweite (1 → 10) | Munition | Preis |
|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|
| <img src="img/w-pistol.svg" width="20" height="20" alt=""> | [Impulslaser](waffen.md#impulslaser) | <img src="img/rar-0.svg" height="16" alt="Standard"> | 1 | Impuls, Startwaffe | 8 → 19 | 2,0 | 37 | 83 → 110 | ∞ | frei |
| <img src="img/w-plasma.svg" width="20" height="20" alt=""> | [Plasmawerfer](waffen.md#plasmawerfer) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 1 | Impuls, Variante | 6,5 → 15 | 2,8 | 42 | 86 → 115 | ∞ | 6 000 Cr |
| <img src="img/w-slug.svg" width="20" height="20" alt=""> | [Massetreiber](waffen.md#massetreiber) | <img src="img/rar-0.svg" height="16" alt="Standard"> | 2 | Nahbereich, Startwaffe | 17 → 40 | 1,2 | 47 | 53 → 70 | ∞ | 400 Cr |
| <img src="img/w-saw.svg" width="20" height="20" alt=""> | [Plasmaschneider](waffen.md#plasmaschneider) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 2 | Nahbereich, Variante | 3 → 7 | 8,8 | 62 | 18 → 24 | ∞ | 3 500 Cr |
| <img src="img/w-shotgun.svg" width="20" height="20" alt=""> | [Schrapnellwerfer](waffen.md#schrapnellwerfer) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 2 | Nahbereich, Variante | 3,5 → 8,2 | 1,5 | 12 | 45 → 60 | ∞ | 5 000 Cr |
| <img src="img/w-lmg.svg" width="20" height="20" alt=""> | [Ionenrepetierer](waffen.md#ionenrepetierer) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 3 | Dauerfeuer, Startwaffe | 3,5 → 8,2 | 5,9 | 48 | 64 → 85 | ∞ | 1 000 Cr |
| <img src="img/w-rifle.svg" width="20" height="20" alt=""> | [Spulenkanone](waffen.md#spulenkanone) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 4 | Spule, Startwaffe | 6 → 14 | 2,9 | 41 | 113 → 150 | ∞ | 1 500 Cr |
| <img src="img/w-sniper.svg" width="20" height="20" alt=""> | [Partikelkanone](waffen.md#partikelkanone) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 5 | Fernbereich, Startwaffe | 40 → 94 | 0,6 | 55 | 158 → 210 | 24 | 3 000 Cr |
| <img src="img/w-rail.svg" width="20" height="20" alt=""> | [Schienenkanone](waffen.md#schienenkanone) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 5 | Fernbereich, Variante | 28 → 65 | 0,7 | 44 | 150 → 200 | 20 | 12 000 Cr |
| <img src="img/w-gatling.svg" width="20" height="20" alt=""> | [Rotationslaser](waffen.md#rotationslaser) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 6 | Schwer, Startwaffe | 2,5 → 5,9 | 11,0 | 65 | 90 → 120 | 300 | 5 000 Cr |
| <img src="img/w-rocket.svg" width="20" height="20" alt=""> | [Torpedowerfer](waffen.md#torpedowerfer) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 6 | Schwer, Variante | 12 → 28 | 0,8 | 23 | 120 → 160 | 30 | 9 000 Cr |
| <img src="img/w-tesla.svg" width="20" height="20" alt=""> | [Lichtbogen](waffen.md#lichtbogen) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 7 | Android | 7,5 → 18 | 1,6 | 28 | 64 → 85 | 60 | 4 000 Cr |
| <img src="img/w-blades.svg" width="20" height="20" alt=""> | [Hartlicht-Klingen](waffen.md#hartlicht-klingen) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 8 | Android | 4,5 → 11 | 0,3 | 3,1 | 24 → 32 | 15 | 6 500 Cr |
| <img src="img/w-orbital.svg" width="20" height="20" alt=""> | [Satellitenschlag](waffen.md#satellitenschlag) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 9 | Android | 25 → 59 | 0,4 | 21 | 113 → 150 | 12 | 9 000 Cr |
| <img src="img/w-grenade.svg" width="20" height="20" alt=""> | [Sprengkapsel](waffen.md#sprengkapsel) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 7 | Radpanzer | 14 → 33 | 1,1 | 36 | 86 → 115 | 30 | 4 000 Cr |
| <img src="img/w-shock.svg" width="20" height="20" alt=""> | [Druckwelle](waffen.md#druckwelle) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 8 | Radpanzer | 13 → 31 | 0,5 | 17 | 36 → 48 | 20 | 6 500 Cr |
| <img src="img/w-acid.svg" width="20" height="20" alt=""> | [Ätzbombe](waffen.md#ätzbombe) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 9 | Radpanzer | 10 → 23 | 0,4 | 9,4 | 105 → 140 | 12 | 9 000 Cr |
| <img src="img/w-mines.svg" width="20" height="20" alt=""> | [Magnetminen](waffen.md#magnetminen) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 7 | Schwebe-Mech | 16 → 38 | 1,0 | 37 | 45 → 60 | 30 | 4 000 Cr |
| <img src="img/w-emp.svg" width="20" height="20" alt=""> | [EMP-Puls](waffen.md#emp-puls) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 8 | Schwebe-Mech | 5 → 12 | 0,2 | 2,6 | 47 → 62 | 12 | 6 500 Cr |
| <img src="img/w-swarm.svg" width="20" height="20" alt=""> | [Drohnenschwarm](waffen.md#drohnenschwarm) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 9 | Schwebe-Mech | 8 → 19 | 0,4 | 6,6 | 113 → 150 | 15 | 9 000 Cr |
| <img src="img/w-needle.svg" width="20" height="20" alt=""> | [Nadelwerfer](waffen.md#nadelwerfer) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 7 | Falke | 4,5 → 11 | 1,3 | 13 | 83 → 110 | 40 | 4 000 Cr |
| <img src="img/w-gust.svg" width="20" height="20" alt=""> | [Schwerkraftsenke](waffen.md#schwerkraftsenke) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 8 | Falke | 7 → 16 | 0,4 | 6,6 | 90 → 120 | 16 | 6 500 Cr |
| <img src="img/w-carpet.svg" width="20" height="20" alt=""> | [Sprengkette](waffen.md#sprengkette) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 9 | Falke | 15 → 35 | 0,4 | 13 | 113 → 150 | 12 | 9 000 Cr |
| <img src="img/w-net.svg" width="20" height="20" alt=""> | [Fangnetz](waffen.md#fangnetz) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 7 | Weber | 5 → 12 | 0,8 | 9,4 | 75 → 100 | 30 | 4 000 Cr |
| <img src="img/w-brood.svg" width="20" height="20" alt=""> | [Brutkapseln](waffen.md#brutkapseln) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 8 | Weber | 11 → 26 | 0,4 | 9,5 | 90 → 120 | 16 | 6 500 Cr |
| <img src="img/w-venom.svg" width="20" height="20" alt=""> | [Ätzstachel](waffen.md#ätzstachel) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 9 | Weber | 17 → 40 | 0,5 | 22 | 128 → 170 | 12 | 9 000 Cr |
| <img src="img/w-hammer.svg" width="20" height="20" alt=""> | [Rammsporn](waffen.md#rammsporn) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 7 | Brecher | 15 → 35 | 1,0 | 36 | 23 → 30 | 40 | 4 000 Cr |
| <img src="img/w-anchor.svg" width="20" height="20" alt=""> | [Fangharpune](waffen.md#fangharpune) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 8 | Brecher | 13 → 31 | 0,5 | 15 | 83 → 110 | 20 | 6 500 Cr |
| <img src="img/w-meteor.svg" width="20" height="20" alt=""> | [Glutkugel](waffen.md#glutkugel) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 9 | Brecher | 20 → 47 | 0,3 | 15 | 113 → 150 | 12 | 9 000 Cr |
| <img src="img/w-drill.svg" width="20" height="20" alt=""> | [Bohrkopf](waffen.md#bohrkopf) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 7 | Bohrer | 3 → 7 | 7,3 | 52 | 21 → 28 | 40 | 4 000 Cr |
| <img src="img/w-spike.svg" width="20" height="20" alt=""> | [Kristalldorn](waffen.md#kristalldorn) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 8 | Bohrer | 11 → 26 | 0,8 | 21 | 83 → 110 | 30 | 6 500 Cr |
| <img src="img/w-tmine.svg" width="20" height="20" alt=""> | [Subraum-Mine](waffen.md#subraum-mine) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 9 | Bohrer | 17 → 40 | 0,5 | 22 | 105 → 140 | 20 | 9 000 Cr |
| <img src="img/w-turret.svg" width="20" height="20" alt=""> | [Wachsatellit](waffen.md#wachsatellit) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 7 | Bastion | 4,5 → 11 | 0,4 | 4,7 | 83 → 110 | 30 | 4 000 Cr |
| <img src="img/w-mortar.svg" width="20" height="20" alt=""> | [Belagerungsgeschütz](waffen.md#belagerungsgeschütz) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 8 | Bastion | 18 → 42 | 0,5 | 21 | 128 → 170 | 20 | 6 500 Cr |
| <img src="img/w-wall.svg" width="20" height="20" alt=""> | [Schildwand](waffen.md#schildwand) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 9 | Bastion | 5 → 12 | 0,3 | 3,2 | 30 → 40 | 12 | 9 000 Cr |
| <img src="img/w-frost.svg" width="20" height="20" alt=""> | [Frostlanze](waffen.md#frostlanze) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 7 | Kryo | 10 → 23 | 1,0 | 23 | 113 → 150 | 40 | 4 000 Cr |
| <img src="img/w-shard.svg" width="20" height="20" alt=""> | [Eissplitter](waffen.md#eissplitter) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 8 | Kryo | 3,5 → 8,2 | 1,1 | 9 | 53 → 70 | 30 | 6 500 Cr |
| <img src="img/w-cold.svg" width="20" height="20" alt=""> | [Kältefeld](waffen.md#kältefeld) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 9 | Kryo | 4 → 9,4 | 0,3 | 3,2 | 98 → 130 | 16 | 9 000 Cr |
| <img src="img/w-beam.svg" width="20" height="20" alt=""> | [Lichtstrahl](waffen.md#lichtstrahl) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 7 | Prisma | 7,5 → 18 | 1,6 | 28 | 120 → 160 | 40 | 4 000 Cr |
| <img src="img/w-mirror.svg" width="20" height="20" alt=""> | [Spiegelscheibe](waffen.md#spiegelscheibe) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 8 | Prisma | 7 → 16 | 0,4 | 6,6 | 45 → 60 | 20 | 6 500 Cr |
| <img src="img/w-lens.svg" width="20" height="20" alt=""> | [Brennglas](waffen.md#brennglas) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 9 | Prisma | 2 → 4,7 | 8,8 | 41 | 90 → 120 | 30 | 9 000 Cr |

## Ranglisten

Dieselben Waffen, anders sortiert. Werte auf Stufe 10.

### Nach Schaden je Treffer

| # |  | Waffe | Gruppe | Schaden je Treffer |
|---:|---|---|---|---:|
| 1 | <img src="img/w-sniper.svg" width="16" height="16" alt=""> | [Partikelkanone](waffen.md#partikelkanone) | Fernbereich, Startwaffe | 94 |
| 2 | <img src="img/w-rail.svg" width="16" height="16" alt=""> | [Schienenkanone](waffen.md#schienenkanone) | Fernbereich, Variante | 65 |
| 3 | <img src="img/w-orbital.svg" width="16" height="16" alt=""> | [Satellitenschlag](waffen.md#satellitenschlag) | Android | 59 |
| 4 | <img src="img/w-meteor.svg" width="16" height="16" alt=""> | [Glutkugel](waffen.md#glutkugel) | Brecher | 47 |
| 5 | <img src="img/w-mortar.svg" width="16" height="16" alt=""> | [Belagerungsgeschütz](waffen.md#belagerungsgeschütz) | Bastion | 42 |
| 6 | <img src="img/w-slug.svg" width="16" height="16" alt=""> | [Massetreiber](waffen.md#massetreiber) | Nahbereich, Startwaffe | 40 |
| 7 | <img src="img/w-venom.svg" width="16" height="16" alt=""> | [Ätzstachel](waffen.md#ätzstachel) | Weber | 40 |
| 8 | <img src="img/w-tmine.svg" width="16" height="16" alt=""> | [Subraum-Mine](waffen.md#subraum-mine) | Bohrer | 40 |
| 9 | <img src="img/w-mines.svg" width="16" height="16" alt=""> | [Magnetminen](waffen.md#magnetminen) | Schwebe-Mech | 38 |
| 10 | <img src="img/w-carpet.svg" width="16" height="16" alt=""> | [Sprengkette](waffen.md#sprengkette) | Falke | 35 |
| 11 | <img src="img/w-hammer.svg" width="16" height="16" alt=""> | [Rammsporn](waffen.md#rammsporn) | Brecher | 35 |
| 12 | <img src="img/w-grenade.svg" width="16" height="16" alt=""> | [Sprengkapsel](waffen.md#sprengkapsel) | Radpanzer | 33 |
| 13 | <img src="img/w-shock.svg" width="16" height="16" alt=""> | [Druckwelle](waffen.md#druckwelle) | Radpanzer | 31 |
| 14 | <img src="img/w-anchor.svg" width="16" height="16" alt=""> | [Fangharpune](waffen.md#fangharpune) | Brecher | 31 |
| 15 | <img src="img/w-rocket.svg" width="16" height="16" alt=""> | [Torpedowerfer](waffen.md#torpedowerfer) | Schwer, Variante | 28 |
| 16 | <img src="img/w-brood.svg" width="16" height="16" alt=""> | [Brutkapseln](waffen.md#brutkapseln) | Weber | 26 |
| 17 | <img src="img/w-spike.svg" width="16" height="16" alt=""> | [Kristalldorn](waffen.md#kristalldorn) | Bohrer | 26 |
| 18 | <img src="img/w-acid.svg" width="16" height="16" alt=""> | [Ätzbombe](waffen.md#ätzbombe) | Radpanzer | 23 |
| 19 | <img src="img/w-frost.svg" width="16" height="16" alt=""> | [Frostlanze](waffen.md#frostlanze) | Kryo | 23 |
| 20 | <img src="img/w-pistol.svg" width="16" height="16" alt=""> | [Impulslaser](waffen.md#impulslaser) | Impuls, Startwaffe | 19 |
| 21 | <img src="img/w-swarm.svg" width="16" height="16" alt=""> | [Drohnenschwarm](waffen.md#drohnenschwarm) | Schwebe-Mech | 19 |
| 22 | <img src="img/w-tesla.svg" width="16" height="16" alt=""> | [Lichtbogen](waffen.md#lichtbogen) | Android | 18 |
| 23 | <img src="img/w-beam.svg" width="16" height="16" alt=""> | [Lichtstrahl](waffen.md#lichtstrahl) | Prisma | 18 |
| 24 | <img src="img/w-gust.svg" width="16" height="16" alt=""> | [Schwerkraftsenke](waffen.md#schwerkraftsenke) | Falke | 16 |
| 25 | <img src="img/w-mirror.svg" width="16" height="16" alt=""> | [Spiegelscheibe](waffen.md#spiegelscheibe) | Prisma | 16 |
| 26 | <img src="img/w-plasma.svg" width="16" height="16" alt=""> | [Plasmawerfer](waffen.md#plasmawerfer) | Impuls, Variante | 15 |
| 27 | <img src="img/w-rifle.svg" width="16" height="16" alt=""> | [Spulenkanone](waffen.md#spulenkanone) | Spule, Startwaffe | 14 |
| 28 | <img src="img/w-emp.svg" width="16" height="16" alt=""> | [EMP-Puls](waffen.md#emp-puls) | Schwebe-Mech | 12 |
| 29 | <img src="img/w-net.svg" width="16" height="16" alt=""> | [Fangnetz](waffen.md#fangnetz) | Weber | 12 |
| 30 | <img src="img/w-wall.svg" width="16" height="16" alt=""> | [Schildwand](waffen.md#schildwand) | Bastion | 12 |
| 31 | <img src="img/w-blades.svg" width="16" height="16" alt=""> | [Hartlicht-Klingen](waffen.md#hartlicht-klingen) | Android | 11 |
| 32 | <img src="img/w-needle.svg" width="16" height="16" alt=""> | [Nadelwerfer](waffen.md#nadelwerfer) | Falke | 11 |
| 33 | <img src="img/w-turret.svg" width="16" height="16" alt=""> | [Wachsatellit](waffen.md#wachsatellit) | Bastion | 11 |
| 34 | <img src="img/w-cold.svg" width="16" height="16" alt=""> | [Kältefeld](waffen.md#kältefeld) | Kryo | 9,4 |
| 35 | <img src="img/w-shotgun.svg" width="16" height="16" alt=""> | [Schrapnellwerfer](waffen.md#schrapnellwerfer) | Nahbereich, Variante | 8,2 |
| 36 | <img src="img/w-lmg.svg" width="16" height="16" alt=""> | [Ionenrepetierer](waffen.md#ionenrepetierer) | Dauerfeuer, Startwaffe | 8,2 |
| 37 | <img src="img/w-shard.svg" width="16" height="16" alt=""> | [Eissplitter](waffen.md#eissplitter) | Kryo | 8,2 |
| 38 | <img src="img/w-saw.svg" width="16" height="16" alt=""> | [Plasmaschneider](waffen.md#plasmaschneider) | Nahbereich, Variante | 7 |
| 39 | <img src="img/w-drill.svg" width="16" height="16" alt=""> | [Bohrkopf](waffen.md#bohrkopf) | Bohrer | 7 |
| 40 | <img src="img/w-gatling.svg" width="16" height="16" alt=""> | [Rotationslaser](waffen.md#rotationslaser) | Schwer, Startwaffe | 5,9 |
| 41 | <img src="img/w-lens.svg" width="16" height="16" alt=""> | [Brennglas](waffen.md#brennglas) | Prisma | 4,7 |

### Nach Grundwert pro Sekunde

| # |  | Waffe | Gruppe | Grundwert pro Sekunde |
|---:|---|---|---|---:|
| 1 | <img src="img/w-gatling.svg" width="16" height="16" alt=""> | [Rotationslaser](waffen.md#rotationslaser) | Schwer, Startwaffe | 65 |
| 2 | <img src="img/w-saw.svg" width="16" height="16" alt=""> | [Plasmaschneider](waffen.md#plasmaschneider) | Nahbereich, Variante | 62 |
| 3 | <img src="img/w-sniper.svg" width="16" height="16" alt=""> | [Partikelkanone](waffen.md#partikelkanone) | Fernbereich, Startwaffe | 55 |
| 4 | <img src="img/w-drill.svg" width="16" height="16" alt=""> | [Bohrkopf](waffen.md#bohrkopf) | Bohrer | 52 |
| 5 | <img src="img/w-lmg.svg" width="16" height="16" alt=""> | [Ionenrepetierer](waffen.md#ionenrepetierer) | Dauerfeuer, Startwaffe | 48 |
| 6 | <img src="img/w-slug.svg" width="16" height="16" alt=""> | [Massetreiber](waffen.md#massetreiber) | Nahbereich, Startwaffe | 47 |
| 7 | <img src="img/w-rail.svg" width="16" height="16" alt=""> | [Schienenkanone](waffen.md#schienenkanone) | Fernbereich, Variante | 44 |
| 8 | <img src="img/w-plasma.svg" width="16" height="16" alt=""> | [Plasmawerfer](waffen.md#plasmawerfer) | Impuls, Variante | 42 |
| 9 | <img src="img/w-rifle.svg" width="16" height="16" alt=""> | [Spulenkanone](waffen.md#spulenkanone) | Spule, Startwaffe | 41 |
| 10 | <img src="img/w-lens.svg" width="16" height="16" alt=""> | [Brennglas](waffen.md#brennglas) | Prisma | 41 |
| 11 | <img src="img/w-pistol.svg" width="16" height="16" alt=""> | [Impulslaser](waffen.md#impulslaser) | Impuls, Startwaffe | 37 |
| 12 | <img src="img/w-mines.svg" width="16" height="16" alt=""> | [Magnetminen](waffen.md#magnetminen) | Schwebe-Mech | 37 |
| 13 | <img src="img/w-hammer.svg" width="16" height="16" alt=""> | [Rammsporn](waffen.md#rammsporn) | Brecher | 36 |
| 14 | <img src="img/w-grenade.svg" width="16" height="16" alt=""> | [Sprengkapsel](waffen.md#sprengkapsel) | Radpanzer | 36 |
| 15 | <img src="img/w-tesla.svg" width="16" height="16" alt=""> | [Lichtbogen](waffen.md#lichtbogen) | Android | 28 |
| 16 | <img src="img/w-beam.svg" width="16" height="16" alt=""> | [Lichtstrahl](waffen.md#lichtstrahl) | Prisma | 28 |
| 17 | <img src="img/w-frost.svg" width="16" height="16" alt=""> | [Frostlanze](waffen.md#frostlanze) | Kryo | 23 |
| 18 | <img src="img/w-rocket.svg" width="16" height="16" alt=""> | [Torpedowerfer](waffen.md#torpedowerfer) | Schwer, Variante | 23 |
| 19 | <img src="img/w-venom.svg" width="16" height="16" alt=""> | [Ätzstachel](waffen.md#ätzstachel) | Weber | 22 |
| 20 | <img src="img/w-tmine.svg" width="16" height="16" alt=""> | [Subraum-Mine](waffen.md#subraum-mine) | Bohrer | 22 |
| 21 | <img src="img/w-orbital.svg" width="16" height="16" alt=""> | [Satellitenschlag](waffen.md#satellitenschlag) | Android | 21 |
| 22 | <img src="img/w-mortar.svg" width="16" height="16" alt=""> | [Belagerungsgeschütz](waffen.md#belagerungsgeschütz) | Bastion | 21 |
| 23 | <img src="img/w-spike.svg" width="16" height="16" alt=""> | [Kristalldorn](waffen.md#kristalldorn) | Bohrer | 21 |
| 24 | <img src="img/w-shock.svg" width="16" height="16" alt=""> | [Druckwelle](waffen.md#druckwelle) | Radpanzer | 17 |
| 25 | <img src="img/w-anchor.svg" width="16" height="16" alt=""> | [Fangharpune](waffen.md#fangharpune) | Brecher | 15 |
| 26 | <img src="img/w-meteor.svg" width="16" height="16" alt=""> | [Glutkugel](waffen.md#glutkugel) | Brecher | 15 |
| 27 | <img src="img/w-needle.svg" width="16" height="16" alt=""> | [Nadelwerfer](waffen.md#nadelwerfer) | Falke | 13 |
| 28 | <img src="img/w-carpet.svg" width="16" height="16" alt=""> | [Sprengkette](waffen.md#sprengkette) | Falke | 13 |
| 29 | <img src="img/w-shotgun.svg" width="16" height="16" alt=""> | [Schrapnellwerfer](waffen.md#schrapnellwerfer) | Nahbereich, Variante | 12 |
| 30 | <img src="img/w-brood.svg" width="16" height="16" alt=""> | [Brutkapseln](waffen.md#brutkapseln) | Weber | 9,5 |
| 31 | <img src="img/w-acid.svg" width="16" height="16" alt=""> | [Ätzbombe](waffen.md#ätzbombe) | Radpanzer | 9,4 |
| 32 | <img src="img/w-net.svg" width="16" height="16" alt=""> | [Fangnetz](waffen.md#fangnetz) | Weber | 9,4 |
| 33 | <img src="img/w-shard.svg" width="16" height="16" alt=""> | [Eissplitter](waffen.md#eissplitter) | Kryo | 9 |
| 34 | <img src="img/w-swarm.svg" width="16" height="16" alt=""> | [Drohnenschwarm](waffen.md#drohnenschwarm) | Schwebe-Mech | 6,6 |
| 35 | <img src="img/w-gust.svg" width="16" height="16" alt=""> | [Schwerkraftsenke](waffen.md#schwerkraftsenke) | Falke | 6,6 |
| 36 | <img src="img/w-mirror.svg" width="16" height="16" alt=""> | [Spiegelscheibe](waffen.md#spiegelscheibe) | Prisma | 6,6 |
| 37 | <img src="img/w-turret.svg" width="16" height="16" alt=""> | [Wachsatellit](waffen.md#wachsatellit) | Bastion | 4,7 |
| 38 | <img src="img/w-wall.svg" width="16" height="16" alt=""> | [Schildwand](waffen.md#schildwand) | Bastion | 3,2 |
| 39 | <img src="img/w-cold.svg" width="16" height="16" alt=""> | [Kältefeld](waffen.md#kältefeld) | Kryo | 3,2 |
| 40 | <img src="img/w-blades.svg" width="16" height="16" alt=""> | [Hartlicht-Klingen](waffen.md#hartlicht-klingen) | Android | 3,1 |
| 41 | <img src="img/w-emp.svg" width="16" height="16" alt=""> | [EMP-Puls](waffen.md#emp-puls) | Schwebe-Mech | 2,6 |

### Nach Reichweite

| # |  | Waffe | Gruppe | Reichweite |
|---:|---|---|---|---:|
| 1 | <img src="img/w-sniper.svg" width="16" height="16" alt=""> | [Partikelkanone](waffen.md#partikelkanone) | Fernbereich, Startwaffe | 210 (26 Felder) |
| 2 | <img src="img/w-rail.svg" width="16" height="16" alt=""> | [Schienenkanone](waffen.md#schienenkanone) | Fernbereich, Variante | 200 (25 Felder) |
| 3 | <img src="img/w-venom.svg" width="16" height="16" alt=""> | [Ätzstachel](waffen.md#ätzstachel) | Weber | 170 (21 Felder) |
| 4 | <img src="img/w-mortar.svg" width="16" height="16" alt=""> | [Belagerungsgeschütz](waffen.md#belagerungsgeschütz) | Bastion | 170 (21 Felder) |
| 5 | <img src="img/w-rocket.svg" width="16" height="16" alt=""> | [Torpedowerfer](waffen.md#torpedowerfer) | Schwer, Variante | 160 (20 Felder) |
| 6 | <img src="img/w-beam.svg" width="16" height="16" alt=""> | [Lichtstrahl](waffen.md#lichtstrahl) | Prisma | 160 (20 Felder) |
| 7 | <img src="img/w-rifle.svg" width="16" height="16" alt=""> | [Spulenkanone](waffen.md#spulenkanone) | Spule, Startwaffe | 150 (19 Felder) |
| 8 | <img src="img/w-orbital.svg" width="16" height="16" alt=""> | [Satellitenschlag](waffen.md#satellitenschlag) | Android | 150 (19 Felder) |
| 9 | <img src="img/w-swarm.svg" width="16" height="16" alt=""> | [Drohnenschwarm](waffen.md#drohnenschwarm) | Schwebe-Mech | 150 (19 Felder) |
| 10 | <img src="img/w-carpet.svg" width="16" height="16" alt=""> | [Sprengkette](waffen.md#sprengkette) | Falke | 150 (19 Felder) |
| 11 | <img src="img/w-meteor.svg" width="16" height="16" alt=""> | [Glutkugel](waffen.md#glutkugel) | Brecher | 150 (19 Felder) |
| 12 | <img src="img/w-frost.svg" width="16" height="16" alt=""> | [Frostlanze](waffen.md#frostlanze) | Kryo | 150 (19 Felder) |
| 13 | <img src="img/w-acid.svg" width="16" height="16" alt=""> | [Ätzbombe](waffen.md#ätzbombe) | Radpanzer | 140 (18 Felder) |
| 14 | <img src="img/w-tmine.svg" width="16" height="16" alt=""> | [Subraum-Mine](waffen.md#subraum-mine) | Bohrer | 140 (18 Felder) |
| 15 | <img src="img/w-cold.svg" width="16" height="16" alt=""> | [Kältefeld](waffen.md#kältefeld) | Kryo | 130 (16 Felder) |
| 16 | <img src="img/w-gatling.svg" width="16" height="16" alt=""> | [Rotationslaser](waffen.md#rotationslaser) | Schwer, Startwaffe | 120 (15 Felder) |
| 17 | <img src="img/w-gust.svg" width="16" height="16" alt=""> | [Schwerkraftsenke](waffen.md#schwerkraftsenke) | Falke | 120 (15 Felder) |
| 18 | <img src="img/w-brood.svg" width="16" height="16" alt=""> | [Brutkapseln](waffen.md#brutkapseln) | Weber | 120 (15 Felder) |
| 19 | <img src="img/w-lens.svg" width="16" height="16" alt=""> | [Brennglas](waffen.md#brennglas) | Prisma | 120 (15 Felder) |
| 20 | <img src="img/w-plasma.svg" width="16" height="16" alt=""> | [Plasmawerfer](waffen.md#plasmawerfer) | Impuls, Variante | 115 (14 Felder) |
| 21 | <img src="img/w-grenade.svg" width="16" height="16" alt=""> | [Sprengkapsel](waffen.md#sprengkapsel) | Radpanzer | 115 (14 Felder) |
| 22 | <img src="img/w-pistol.svg" width="16" height="16" alt=""> | [Impulslaser](waffen.md#impulslaser) | Impuls, Startwaffe | 110 (14 Felder) |
| 23 | <img src="img/w-needle.svg" width="16" height="16" alt=""> | [Nadelwerfer](waffen.md#nadelwerfer) | Falke | 110 (14 Felder) |
| 24 | <img src="img/w-anchor.svg" width="16" height="16" alt=""> | [Fangharpune](waffen.md#fangharpune) | Brecher | 110 (14 Felder) |
| 25 | <img src="img/w-spike.svg" width="16" height="16" alt=""> | [Kristalldorn](waffen.md#kristalldorn) | Bohrer | 110 (14 Felder) |
| 26 | <img src="img/w-turret.svg" width="16" height="16" alt=""> | [Wachsatellit](waffen.md#wachsatellit) | Bastion | 110 (14 Felder) |
| 27 | <img src="img/w-net.svg" width="16" height="16" alt=""> | [Fangnetz](waffen.md#fangnetz) | Weber | 100 (13 Felder) |
| 28 | <img src="img/w-lmg.svg" width="16" height="16" alt=""> | [Ionenrepetierer](waffen.md#ionenrepetierer) | Dauerfeuer, Startwaffe | 85 (11 Felder) |
| 29 | <img src="img/w-tesla.svg" width="16" height="16" alt=""> | [Lichtbogen](waffen.md#lichtbogen) | Android | 85 (11 Felder) |
| 30 | <img src="img/w-slug.svg" width="16" height="16" alt=""> | [Massetreiber](waffen.md#massetreiber) | Nahbereich, Startwaffe | 70 (8,8 Felder) |
| 31 | <img src="img/w-shard.svg" width="16" height="16" alt=""> | [Eissplitter](waffen.md#eissplitter) | Kryo | 70 (8,8 Felder) |
| 32 | <img src="img/w-emp.svg" width="16" height="16" alt=""> | [EMP-Puls](waffen.md#emp-puls) | Schwebe-Mech | 62 (7,8 Felder) |
| 33 | <img src="img/w-shotgun.svg" width="16" height="16" alt=""> | [Schrapnellwerfer](waffen.md#schrapnellwerfer) | Nahbereich, Variante | 60 (7,5 Felder) |
| 34 | <img src="img/w-mines.svg" width="16" height="16" alt=""> | [Magnetminen](waffen.md#magnetminen) | Schwebe-Mech | 60 (7,5 Felder) |
| 35 | <img src="img/w-mirror.svg" width="16" height="16" alt=""> | [Spiegelscheibe](waffen.md#spiegelscheibe) | Prisma | 60 (7,5 Felder) |
| 36 | <img src="img/w-shock.svg" width="16" height="16" alt=""> | [Druckwelle](waffen.md#druckwelle) | Radpanzer | 48 (6 Felder) |
| 37 | <img src="img/w-wall.svg" width="16" height="16" alt=""> | [Schildwand](waffen.md#schildwand) | Bastion | 40 (5 Felder) |
| 38 | <img src="img/w-blades.svg" width="16" height="16" alt=""> | [Hartlicht-Klingen](waffen.md#hartlicht-klingen) | Android | 32 (4 Felder) |
| 39 | <img src="img/w-hammer.svg" width="16" height="16" alt=""> | [Rammsporn](waffen.md#rammsporn) | Brecher | 30 (3,8 Felder) |
| 40 | <img src="img/w-drill.svg" width="16" height="16" alt=""> | [Bohrkopf](waffen.md#bohrkopf) | Bohrer | 28 (3,5 Felder) |
| 41 | <img src="img/w-saw.svg" width="16" height="16" alt=""> | [Plasmaschneider](waffen.md#plasmaschneider) | Nahbereich, Variante | 24 (3 Felder) |

### Nach Preis

| # |  | Waffe | Gruppe | Preis |
|---:|---|---|---|---:|
| 1 | <img src="img/w-pistol.svg" width="16" height="16" alt=""> | [Impulslaser](waffen.md#impulslaser) | Impuls, Startwaffe | frei |
| 2 | <img src="img/w-slug.svg" width="16" height="16" alt=""> | [Massetreiber](waffen.md#massetreiber) | Nahbereich, Startwaffe | 400 Cr |
| 3 | <img src="img/w-lmg.svg" width="16" height="16" alt=""> | [Ionenrepetierer](waffen.md#ionenrepetierer) | Dauerfeuer, Startwaffe | 1 000 Cr |
| 4 | <img src="img/w-rifle.svg" width="16" height="16" alt=""> | [Spulenkanone](waffen.md#spulenkanone) | Spule, Startwaffe | 1 500 Cr |
| 5 | <img src="img/w-sniper.svg" width="16" height="16" alt=""> | [Partikelkanone](waffen.md#partikelkanone) | Fernbereich, Startwaffe | 3 000 Cr |
| 6 | <img src="img/w-saw.svg" width="16" height="16" alt=""> | [Plasmaschneider](waffen.md#plasmaschneider) | Nahbereich, Variante | 3 500 Cr |
| 7 | <img src="img/w-tesla.svg" width="16" height="16" alt=""> | [Lichtbogen](waffen.md#lichtbogen) | Android | 4 000 Cr |
| 8 | <img src="img/w-grenade.svg" width="16" height="16" alt=""> | [Sprengkapsel](waffen.md#sprengkapsel) | Radpanzer | 4 000 Cr |
| 9 | <img src="img/w-mines.svg" width="16" height="16" alt=""> | [Magnetminen](waffen.md#magnetminen) | Schwebe-Mech | 4 000 Cr |
| 10 | <img src="img/w-needle.svg" width="16" height="16" alt=""> | [Nadelwerfer](waffen.md#nadelwerfer) | Falke | 4 000 Cr |
| 11 | <img src="img/w-net.svg" width="16" height="16" alt=""> | [Fangnetz](waffen.md#fangnetz) | Weber | 4 000 Cr |
| 12 | <img src="img/w-hammer.svg" width="16" height="16" alt=""> | [Rammsporn](waffen.md#rammsporn) | Brecher | 4 000 Cr |
| 13 | <img src="img/w-drill.svg" width="16" height="16" alt=""> | [Bohrkopf](waffen.md#bohrkopf) | Bohrer | 4 000 Cr |
| 14 | <img src="img/w-turret.svg" width="16" height="16" alt=""> | [Wachsatellit](waffen.md#wachsatellit) | Bastion | 4 000 Cr |
| 15 | <img src="img/w-frost.svg" width="16" height="16" alt=""> | [Frostlanze](waffen.md#frostlanze) | Kryo | 4 000 Cr |
| 16 | <img src="img/w-beam.svg" width="16" height="16" alt=""> | [Lichtstrahl](waffen.md#lichtstrahl) | Prisma | 4 000 Cr |
| 17 | <img src="img/w-shotgun.svg" width="16" height="16" alt=""> | [Schrapnellwerfer](waffen.md#schrapnellwerfer) | Nahbereich, Variante | 5 000 Cr |
| 18 | <img src="img/w-gatling.svg" width="16" height="16" alt=""> | [Rotationslaser](waffen.md#rotationslaser) | Schwer, Startwaffe | 5 000 Cr |
| 19 | <img src="img/w-plasma.svg" width="16" height="16" alt=""> | [Plasmawerfer](waffen.md#plasmawerfer) | Impuls, Variante | 6 000 Cr |
| 20 | <img src="img/w-blades.svg" width="16" height="16" alt=""> | [Hartlicht-Klingen](waffen.md#hartlicht-klingen) | Android | 6 500 Cr |
| 21 | <img src="img/w-shock.svg" width="16" height="16" alt=""> | [Druckwelle](waffen.md#druckwelle) | Radpanzer | 6 500 Cr |
| 22 | <img src="img/w-emp.svg" width="16" height="16" alt=""> | [EMP-Puls](waffen.md#emp-puls) | Schwebe-Mech | 6 500 Cr |
| 23 | <img src="img/w-gust.svg" width="16" height="16" alt=""> | [Schwerkraftsenke](waffen.md#schwerkraftsenke) | Falke | 6 500 Cr |
| 24 | <img src="img/w-brood.svg" width="16" height="16" alt=""> | [Brutkapseln](waffen.md#brutkapseln) | Weber | 6 500 Cr |
| 25 | <img src="img/w-anchor.svg" width="16" height="16" alt=""> | [Fangharpune](waffen.md#fangharpune) | Brecher | 6 500 Cr |
| 26 | <img src="img/w-spike.svg" width="16" height="16" alt=""> | [Kristalldorn](waffen.md#kristalldorn) | Bohrer | 6 500 Cr |
| 27 | <img src="img/w-mortar.svg" width="16" height="16" alt=""> | [Belagerungsgeschütz](waffen.md#belagerungsgeschütz) | Bastion | 6 500 Cr |
| 28 | <img src="img/w-shard.svg" width="16" height="16" alt=""> | [Eissplitter](waffen.md#eissplitter) | Kryo | 6 500 Cr |
| 29 | <img src="img/w-mirror.svg" width="16" height="16" alt=""> | [Spiegelscheibe](waffen.md#spiegelscheibe) | Prisma | 6 500 Cr |
| 30 | <img src="img/w-rocket.svg" width="16" height="16" alt=""> | [Torpedowerfer](waffen.md#torpedowerfer) | Schwer, Variante | 9 000 Cr |
| 31 | <img src="img/w-orbital.svg" width="16" height="16" alt=""> | [Satellitenschlag](waffen.md#satellitenschlag) | Android | 9 000 Cr |
| 32 | <img src="img/w-acid.svg" width="16" height="16" alt=""> | [Ätzbombe](waffen.md#ätzbombe) | Radpanzer | 9 000 Cr |
| 33 | <img src="img/w-swarm.svg" width="16" height="16" alt=""> | [Drohnenschwarm](waffen.md#drohnenschwarm) | Schwebe-Mech | 9 000 Cr |
| 34 | <img src="img/w-carpet.svg" width="16" height="16" alt=""> | [Sprengkette](waffen.md#sprengkette) | Falke | 9 000 Cr |
| 35 | <img src="img/w-venom.svg" width="16" height="16" alt=""> | [Ätzstachel](waffen.md#ätzstachel) | Weber | 9 000 Cr |
| 36 | <img src="img/w-meteor.svg" width="16" height="16" alt=""> | [Glutkugel](waffen.md#glutkugel) | Brecher | 9 000 Cr |
| 37 | <img src="img/w-tmine.svg" width="16" height="16" alt=""> | [Subraum-Mine](waffen.md#subraum-mine) | Bohrer | 9 000 Cr |
| 38 | <img src="img/w-wall.svg" width="16" height="16" alt=""> | [Schildwand](waffen.md#schildwand) | Bastion | 9 000 Cr |
| 39 | <img src="img/w-cold.svg" width="16" height="16" alt=""> | [Kältefeld](waffen.md#kältefeld) | Kryo | 9 000 Cr |
| 40 | <img src="img/w-lens.svg" width="16" height="16" alt=""> | [Brennglas](waffen.md#brennglas) | Prisma | 9 000 Cr |
| 41 | <img src="img/w-rail.svg" width="16" height="16" alt=""> | [Schienenkanone](waffen.md#schienenkanone) | Fernbereich, Variante | 12 000 Cr |

## Im Detail

### Impulslaser

<img src="img/w-pistol.svg" width="40" height="40" alt=""> **Slot 1** · Impuls, Startwaffe · <img src="img/rar-0.svg" height="16" alt="Standard">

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
- **Munition:** unendlich
- **Freischalten:** von Anfang an
- **Stufen 2 bis 10:** 40 · 64 · 102 · 164 · 262 · 419 · 671 · 1 074 · 1 718 Credits, zusammen 4 514 Cr

### Plasmawerfer

<img src="img/w-plasma.svg" width="40" height="40" alt=""> **Slot 1** · Impuls, Variante · <img src="img/rar-3.svg" height="16" alt="Episch">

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
- **Munition:** unendlich
- **Freischalten:** Impulslaser Stufe 7, Pilot 12, 2 Boss-Siege, 6 000 Cr
- **Stufen 2 bis 10:** 220 · 352 · 563 · 901 · 1 442 · 2 307 · 3 691 · 5 906 · 9 449 Credits, zusammen 24 831 Cr

### Massetreiber

<img src="img/w-slug.svg" width="40" height="40" alt=""> **Slot 2** · Nahbereich, Startwaffe · <img src="img/rar-0.svg" height="16" alt="Standard">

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
- **Munition:** unendlich
- **Freischalten:** 400 Cr
- **Stufen 2 bis 10:** 52 · 83 · 133 · 213 · 341 · 545 · 872 · 1 396 · 2 233 Credits, zusammen 5 868 Cr

### Plasmaschneider

<img src="img/w-saw.svg" width="40" height="40" alt=""> **Slot 2** · Nahbereich, Variante · <img src="img/rar-2.svg" height="16" alt="Selten">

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
- **Munition:** unendlich
- **Freischalten:** Massetreiber Stufe 5, Pilot 7, 1 Boss-Sieg, 3 500 Cr
- **Stufen 2 bis 10:** 145 · 232 · 371 · 594 · 950 · 1 520 · 2 433 · 3 892 · 6 228 Credits, zusammen 16 365 Cr

### Schrapnellwerfer

<img src="img/w-shotgun.svg" width="40" height="40" alt=""> **Slot 2** · Nahbereich, Variante · <img src="img/rar-3.svg" height="16" alt="Episch">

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
- **Munition:** unendlich
- **Freischalten:** Massetreiber Stufe 7, Pilot 11, 2 Boss-Siege, 5 000 Cr
- **Stufen 2 bis 10:** 190 · 304 · 486 · 778 · 1 245 · 1 992 · 3 188 · 5 100 · 8 160 Credits, zusammen 21 443 Cr

### Ionenrepetierer

<img src="img/w-lmg.svg" width="40" height="40" alt=""> **Slot 3** · Dauerfeuer, Startwaffe · <img src="img/rar-1.svg" height="16" alt="Verbessert">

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
- **Munition:** unendlich
- **Freischalten:** Impulslaser Stufe 3, Pilot 2, 1 000 Cr
- **Stufen 2 bis 10:** 70 · 112 · 179 · 287 · 459 · 734 · 1 174 · 1 879 · 3 006 Credits, zusammen 7 900 Cr

### Spulenkanone

<img src="img/w-rifle.svg" width="40" height="40" alt=""> **Slot 4** · Spule, Startwaffe · <img src="img/rar-1.svg" height="16" alt="Verbessert">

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
- **Munition:** unendlich
- **Freischalten:** Impulslaser Stufe 4, Pilot 3, 1 500 Cr
- **Stufen 2 bis 10:** 85 · 136 · 218 · 348 · 557 · 891 · 1 426 · 2 282 · 3 651 Credits, zusammen 9 594 Cr

### Partikelkanone

<img src="img/w-sniper.svg" width="40" height="40" alt=""> **Slot 5** · Fernbereich, Startwaffe · <img src="img/rar-2.svg" height="16" alt="Selten">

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
- **Munition:** 24 Schuss je Paket, 39 Cr
- **Freischalten:** Spulenkanone Stufe 4, Pilot 6, 1 Boss-Sieg, 3 000 Cr
- **Stufen 2 bis 10:** 130 · 208 · 333 · 532 · 852 · 1 363 · 2 181 · 3 490 · 5 583 Credits, zusammen 14 672 Cr

### Schienenkanone

<img src="img/w-rail.svg" width="40" height="40" alt=""> **Slot 5** · Fernbereich, Variante · <img src="img/rar-3.svg" height="16" alt="Episch">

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
- **Munition:** 20 Schuss je Paket, 111 Cr
- **Freischalten:** Partikelkanone Stufe 7, Pilot 20, 4 Boss-Siege, 12 000 Cr
- **Stufen 2 bis 10:** 400 · 640 · 1 024 · 1 638 · 2 621 · 4 194 · 6 711 · 10 737 · 17 180 Credits, zusammen 45 145 Cr

### Rotationslaser

<img src="img/w-gatling.svg" width="40" height="40" alt=""> **Slot 6** · Schwer, Startwaffe · <img src="img/rar-2.svg" height="16" alt="Selten">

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
- **Munition:** 300 Schuss je Paket, 55 Cr
- **Freischalten:** Ionenrepetierer Stufe 5, Pilot 8, 1 Boss-Sieg, 5 000 Cr
- **Stufen 2 bis 10:** 190 · 304 · 486 · 778 · 1 245 · 1 992 · 3 188 · 5 100 · 8 160 Credits, zusammen 21 443 Cr

### Torpedowerfer

<img src="img/w-rocket.svg" width="40" height="40" alt=""> **Slot 6** · Schwer, Variante · <img src="img/rar-3.svg" height="16" alt="Episch">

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
- **Munition:** 30 Schuss je Paket, 87 Cr
- **Freischalten:** Rotationslaser Stufe 5, Pilot 16, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Lichtbogen

<img src="img/w-tesla.svg" width="40" height="40" alt=""> **Slot 7** · Android · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 7,5 | 12 | 18 |
| Reichweite | 64 (8 Felder) | 73 | 85 (11 Felder) |
| Schüsse je Sekunde | 1,6 |  |  |
| Grundwert/s | 12 | 19 | 28 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> Bogen springt auf 2 Sonden
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> 4 Sprünge, lähmt kurz
- **Augment 1, Kettenblitz** <img src="img/rar-3.svg" height="16" alt="Episch"> 8 Sprünge
- **Augment 2, Bogenfeld** <img src="img/rar-3.svg" height="16" alt="Episch"> Feld am Ziel, blitzt 3 s
- **Munition:** 60 Schuss je Paket, 47 Cr
- **Freischalten:** Android besitzen, Massetreiber Stufe 3, Ionenrepetierer Stufe 3, Pilot 5, 4 000 Cr
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Hartlicht-Klingen

<img src="img/w-blades.svg" width="40" height="40" alt=""> **Slot 8** · Android · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 4,5 | 7,2 | 11 |
| Reichweite | 24 (3 Felder) | 28 | 32 (4 Felder) |
| Schüsse je Sekunde | 0,3 |  |  |
| Grundwert/s | 1,3 | 2,1 | 3,1 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Klingen kreisen 3 s um dich
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> grösserer Kreis, 5 s
- **Augment 1, Schnitter** <img src="img/rar-4.svg" height="16" alt="Legendär"> Klingen zerschneiden Geschosse
- **Augment 2, Wurfklingen** <img src="img/rar-4.svg" height="16" alt="Legendär"> am Ende fliegen die Klingen los
- **Munition:** 15 Schuss je Paket, 67 Cr
- **Freischalten:** Android besitzen, Lichtbogen Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Satellitenschlag

<img src="img/w-orbital.svg" width="40" height="40" alt=""> **Slot 9** · Android · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 25 | 40 | 59 |
| Reichweite | 113 (14 Felder) | 129 | 150 (19 Felder) |
| Schüsse je Sekunde | 0,4 |  |  |
| Grundwert/s | 8,8 | 14 | 21 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> ein Begleitsatellit feuert auf die Markierung am Ziel
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> 2 Einschläge
- **Augment 1, Leitstrahl** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Strahl folgt dem Ziel 2 s
- **Augment 2, Sperrfeuer** <img src="img/rar-5.svg" height="16" alt="Mythisch"> 6 kleine Einschläge
- **Munition:** 12 Schuss je Paket, 87 Cr
- **Freischalten:** Android besitzen, Hartlicht-Klingen Stufe 4, Partikelkanone Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Sprengkapsel

<img src="img/w-grenade.svg" width="40" height="40" alt=""> **Slot 7** · Radpanzer · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 14 | 22 | 33 |
| Reichweite | 86 (11 Felder) | 99 | 115 (14 Felder) |
| Schüsse je Sekunde | 1,1 |  |  |
| Grundwert/s | 15 | 25 | 36 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> Kapsel fliegt zum Ziel und explodiert
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> Splitter: 3 kleine Nachexplosionen
- **Augment 1, Glutladung** <img src="img/rar-3.svg" height="16" alt="Episch"> hinterlässt eine Glutwolke
- **Augment 2, Magnetkern** <img src="img/rar-3.svg" height="16" alt="Episch"> zieht Sonden vor der Explosion zusammen
- **Munition:** 30 Schuss je Paket, 47 Cr
- **Freischalten:** Radpanzer besitzen, Massetreiber Stufe 3, Ionenrepetierer Stufe 3, Pilot 5, 4 000 Cr
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Druckwelle

<img src="img/w-shock.svg" width="40" height="40" alt=""> **Slot 8** · Radpanzer · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 13 | 21 | 31 |
| Reichweite | 36 (4,5 Felder) | 41 | 48 (6 Felder) |
| Schüsse je Sekunde | 0,5 |  |  |
| Grundwert/s | 7,1 | 11 | 17 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Ring um dich, stösst weg
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> grösserer Ring, lähmt
- **Augment 1, Echo** <img src="img/rar-4.svg" height="16" alt="Legendär"> zwei weitere Wellen
- **Augment 2, Reflektor** <img src="img/rar-4.svg" height="16" alt="Legendär"> Ring wirft Geschosse auf die Sonden zurück
- **Munition:** 20 Schuss je Paket, 67 Cr
- **Freischalten:** Radpanzer besitzen, Sprengkapsel Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Ätzbombe

<img src="img/w-acid.svg" width="40" height="40" alt=""> **Slot 9** · Radpanzer · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 10 | 16 | 23 |
| Reichweite | 105 (13 Felder) | 121 | 140 (18 Felder) |
| Schüsse je Sekunde | 0,4 |  |  |
| Grundwert/s | 4 | 6,4 | 9,4 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> fliegt durch alles, hinterlässt eine Ätzwolke
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> grössere Wolke, hält länger
- **Augment 1, Kettenreaktion** <img src="img/rar-5.svg" height="16" alt="Mythisch"> wer in der Wolke zerfällt, explodiert
- **Augment 2, Streuladung** <img src="img/rar-5.svg" height="16" alt="Mythisch"> teilt sich in 4 Bomben
- **Munition:** 12 Schuss je Paket, 87 Cr
- **Freischalten:** Radpanzer besitzen, Druckwelle Stufe 4, Partikelkanone Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Magnetminen

<img src="img/w-mines.svg" width="40" height="40" alt=""> **Slot 7** · Schwebe-Mech · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 16 | 26 | 38 |
| Reichweite | 45 (5,6 Felder) | 52 | 60 (7,5 Felder) |
| Schüsse je Sekunde | 1,0 |  |  |
| Grundwert/s | 16 | 25 | 37 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> Mine, explodiert bei Nähe
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> 2 Minen, ziehen Sonden an
- **Augment 1, Streumine** <img src="img/rar-3.svg" height="16" alt="Episch"> Explosion streut 3 kleine Minen
- **Augment 2, Haftmine** <img src="img/rar-3.svg" height="16" alt="Episch"> wird ausgestossen und haftet an der Sonde
- **Munition:** 30 Schuss je Paket, 47 Cr
- **Freischalten:** Schwebe-Mech besitzen, Massetreiber Stufe 3, Ionenrepetierer Stufe 3, Pilot 5, 4 000 Cr
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### EMP-Puls

<img src="img/w-emp.svg" width="40" height="40" alt=""> **Slot 8** · Schwebe-Mech · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 5 | 8 | 12 |
| Reichweite | 47 (5,8 Felder) | 53 | 62 (7,8 Felder) |
| Schüsse je Sekunde | 0,2 |  |  |
| Grundwert/s | 1,1 | 1,8 | 2,6 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> lähmt alle in der Nähe, löscht Geschosse
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> grösserer Puls, lähmt länger
- **Augment 1, Überspannung** <img src="img/rar-4.svg" height="16" alt="Legendär"> Gelähmte nehmen +50 % Schaden
- **Augment 2, Kaskade** <img src="img/rar-4.svg" height="16" alt="Legendär"> zweiter Puls nach 1 s
- **Munition:** 12 Schuss je Paket, 67 Cr
- **Freischalten:** Schwebe-Mech besitzen, Magnetminen Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Drohnenschwarm

<img src="img/w-swarm.svg" width="40" height="40" alt=""> **Slot 9** · Schwebe-Mech · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 8 | 13 | 19 |
| Reichweite | 113 (14 Felder) | 129 | 150 (19 Felder) |
| Schüsse je Sekunde | 0,4 |  |  |
| Grundwert/s | 2,8 | 4,5 | 6,6 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> 4 Kampfdrohnen suchen ihr Ziel
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> 6 Drohnen
- **Augment 1, Jäger** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Drohnen jagen 6 s lang weiter
- **Augment 2, Kamikaze** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Drohnen explodieren beim Treffer
- **Munition:** 15 Schuss je Paket, 87 Cr
- **Freischalten:** Schwebe-Mech besitzen, EMP-Puls Stufe 4, Partikelkanone Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Nadelwerfer

<img src="img/w-needle.svg" width="40" height="40" alt=""> **Slot 7** · Falke · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 4,5 | 7,2 | 11 |
| Reichweite | 83 (10 Felder) | 95 | 110 (14 Felder) |
| Schüsse je Sekunde | 1,3 |  |  |
| Grundwert/s | 5,7 | 9,1 | 13 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> 5 Nadeln im Fächer, stecken fest und zünden nach 0,8 s
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> 7 Nadeln, grössere Zündung
- **Augment 1, Doppelsalve** <img src="img/rar-3.svg" height="16" alt="Episch"> zweite Salve gleich hinterher
- **Augment 2, Splitterkern** <img src="img/rar-3.svg" height="16" alt="Episch"> jede Zündung streut 3 Nadeln
- **Munition:** 40 Schuss je Paket, 47 Cr
- **Freischalten:** Falke besitzen, Massetreiber Stufe 3, Ionenrepetierer Stufe 3, Pilot 5, 4 000 Cr
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Schwerkraftsenke

<img src="img/w-gust.svg" width="40" height="40" alt=""> **Slot 8** · Falke · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 7 | 11 | 16 |
| Reichweite | 90 (11 Felder) | 103 | 120 (15 Felder) |
| Schüsse je Sekunde | 0,4 |  |  |
| Grundwert/s | 2,8 | 4,5 | 6,6 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Senke am Ziel zieht Sonden 2 s an
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> 3 s, stärkerer Sog
- **Augment 1, Doppelsenke** <img src="img/rar-4.svg" height="16" alt="Legendär"> zwei Senken
- **Augment 2, Blitzsenke** <img src="img/rar-4.svg" height="16" alt="Legendär"> die Senke blitzt um sich
- **Munition:** 16 Schuss je Paket, 67 Cr
- **Freischalten:** Falke besitzen, Nadelwerfer Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Sprengkette

<img src="img/w-carpet.svg" width="40" height="40" alt=""> **Slot 9** · Falke · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 15 | 24 | 35 |
| Reichweite | 113 (14 Felder) | 129 | 150 (19 Felder) |
| Schüsse je Sekunde | 0,4 |  |  |
| Grundwert/s | 5,5 | 8,8 | 13 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> 5 Ladungen zünden in einer Linie bis zum Ziel
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> 8 Ladungen, breiter
- **Augment 1, Glutkette** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Ladungen lassen Glutwolken zurück
- **Augment 2, Streuladungen** <img src="img/rar-5.svg" height="16" alt="Mythisch"> jede Ladung zerfällt in 3
- **Munition:** 12 Schuss je Paket, 87 Cr
- **Freischalten:** Falke besitzen, Schwerkraftsenke Stufe 4, Partikelkanone Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Fangnetz

<img src="img/w-net.svg" width="40" height="40" alt=""> **Slot 7** · Weber · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 5 | 8 | 12 |
| Reichweite | 75 (9,4 Felder) | 86 | 100 (13 Felder) |
| Schüsse je Sekunde | 0,8 |  |  |
| Grundwert/s | 4 | 6,4 | 9,4 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> Netz am Ziel, fesselt Sonden 1,5 s
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> grösseres Netz, Gefesselte nehmen +50 % Schaden
- **Augment 1, Klebenetz** <img src="img/rar-3.svg" height="16" alt="Episch"> Netz bleibt 4 s stehen und bremst
- **Augment 2, Stromnetz** <img src="img/rar-3.svg" height="16" alt="Episch"> Netz steht unter Strom
- **Munition:** 30 Schuss je Paket, 47 Cr
- **Freischalten:** Weber besitzen, Massetreiber Stufe 3, Ionenrepetierer Stufe 3, Pilot 5, 4 000 Cr
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Brutkapseln

<img src="img/w-brood.svg" width="40" height="40" alt=""> **Slot 8** · Weber · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 11 | 18 | 26 |
| Reichweite | 90 (11 Felder) | 103 | 120 (15 Felder) |
| Schüsse je Sekunde | 0,4 |  |  |
| Grundwert/s | 4 | 6,5 | 9,5 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> 3 Kapseln, aus jeder schlüpft ein Schwärmer, sucht sein Ziel und platzt
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> 5 Kapseln
- **Augment 1, Ätzbrut** <img src="img/rar-4.svg" height="16" alt="Legendär"> Schwärmer hinterlassen eine Ätzwolke
- **Augment 2, Mutterkapsel** <img src="img/rar-4.svg" height="16" alt="Legendär"> ein grosser Schwärmer, der 6 s lang beisst
- **Munition:** 16 Schuss je Paket, 67 Cr
- **Freischalten:** Weber besitzen, Fangnetz Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Ätzstachel

<img src="img/w-venom.svg" width="40" height="40" alt=""> **Slot 9** · Weber · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 17 | 27 | 40 |
| Reichweite | 128 (16 Felder) | 146 | 170 (21 Felder) |
| Schüsse je Sekunde | 0,5 |  |  |
| Grundwert/s | 9,3 | 15 | 22 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> langer Stachel durchschlägt alle, zersetzt
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> 3 Stacheln im Fächer
- **Augment 1, Störgift** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Getroffene erstarren 1 s
- **Augment 2, Befall** <img src="img/rar-5.svg" height="16" alt="Mythisch"> springt auf 2 Sonden in der Nähe über
- **Munition:** 12 Schuss je Paket, 87 Cr
- **Freischalten:** Weber besitzen, Brutkapseln Stufe 4, Partikelkanone Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Rammsporn

<img src="img/w-hammer.svg" width="40" height="40" alt=""> **Slot 7** · Brecher · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 15 | 24 | 35 |
| Reichweite | 23 (2,8 Felder) | 26 | 30 (3,8 Felder) |
| Schüsse je Sekunde | 1,0 |  |  |
| Grundwert/s | 16 | 25 | 36 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> schwerer Stoss nach vorn, wirft zurück, lähmt kurz
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> breiter, Druckwelle bis weit nach vorn
- **Augment 1, Raumriss** <img src="img/rar-3.svg" height="16" alt="Episch"> reisst vor dir einen Riss auf
- **Augment 2, Doppelstoss** <img src="img/rar-3.svg" height="16" alt="Episch"> zweiter Stoss gleich hinterher
- **Munition:** 40 Schuss je Paket, 47 Cr
- **Freischalten:** Brecher besitzen, Massetreiber Stufe 3, Ionenrepetierer Stufe 3, Pilot 5, 4 000 Cr
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Fangharpune

<img src="img/w-anchor.svg" width="40" height="40" alt=""> **Slot 8** · Brecher · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 13 | 21 | 31 |
| Reichweite | 83 (10 Felder) | 95 | 110 (14 Felder) |
| Schüsse je Sekunde | 0,5 |  |  |
| Grundwert/s | 6,4 | 10 | 15 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Harpune trifft und reisst die Sonde zu dir
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> reisst auch Sonden um das Ziel mit
- **Augment 1, Schleuderkette** <img src="img/rar-4.svg" height="16" alt="Legendär"> Harpune kreist 1 s um dich
- **Augment 2, Widerhaken** <img src="img/rar-4.svg" height="16" alt="Legendär"> Gezogene verlieren 3 s lang Hülle
- **Munition:** 20 Schuss je Paket, 67 Cr
- **Freischalten:** Brecher besitzen, Rammsporn Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Glutkugel

<img src="img/w-meteor.svg" width="40" height="40" alt=""> **Slot 9** · Brecher · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 20 | 32 | 47 |
| Reichweite | 113 (14 Felder) | 129 | 150 (19 Felder) |
| Schüsse je Sekunde | 0,3 |  |  |
| Grundwert/s | 6,3 | 10 | 15 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> grosse Glutkugel fliegt langsam durch alles, zieht eine Glutspur, Explosion am Ende
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> grösser, längere Glutspur
- **Augment 1, Kernschmelze** <img src="img/rar-5.svg" height="16" alt="Mythisch"> riesige Explosion am Ende
- **Augment 2, Dreifach** <img src="img/rar-5.svg" height="16" alt="Mythisch"> drei kleinere Kugeln im Fächer
- **Munition:** 12 Schuss je Paket, 87 Cr
- **Freischalten:** Brecher besitzen, Fangharpune Stufe 4, Partikelkanone Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Bohrkopf

<img src="img/w-drill.svg" width="40" height="40" alt=""> **Slot 7** · Bohrer · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 3 | 4,8 | 7 |
| Reichweite | 21 (2,6 Felder) | 24 | 28 (3,5 Felder) |
| Schüsse je Sekunde | 7,3 |  |  |
| Grundwert/s | 22 | 35 | 52 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> Bohrer vorn, Dauerschaden, bremst
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> länger und breiter, bricht Panzer (Getroffene nehmen kurz mehr Schaden)
- **Augment 1, Spiralbohrer** <img src="img/rar-3.svg" height="16" alt="Episch"> jeder 5. Stoss schleudert einen Bohrkopf durch alles
- **Augment 2, Glutbohrer** <img src="img/rar-3.svg" height="16" alt="Episch"> überhitzt
- **Munition:** 40 Schuss je Paket, 47 Cr
- **Freischalten:** Bohrer besitzen, Massetreiber Stufe 3, Ionenrepetierer Stufe 3, Pilot 5, 4 000 Cr
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Kristalldorn

<img src="img/w-spike.svg" width="40" height="40" alt=""> **Slot 8** · Bohrer · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 11 | 18 | 26 |
| Reichweite | 83 (10 Felder) | 95 | 110 (14 Felder) |
| Schüsse je Sekunde | 0,8 |  |  |
| Grundwert/s | 8,8 | 14 | 21 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Kristalldornen wachsen in einer Reihe bis zum Ziel, schleudern und lähmen
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> zwei Reihen im Fächer
- **Augment 1, Dornenkranz** <img src="img/rar-4.svg" height="16" alt="Legendär"> Dornen brechen in zwei Ringen um dich aus
- **Augment 2, Kristallgrab** <img src="img/rar-4.svg" height="16" alt="Legendär"> am Ende ein grosser Kristall, der 3 s festhält
- **Munition:** 30 Schuss je Paket, 67 Cr
- **Freischalten:** Bohrer besitzen, Bohrkopf Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Subraum-Mine

<img src="img/w-tmine.svg" width="40" height="40" alt=""> **Slot 9** · Bohrer · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 17 | 27 | 40 |
| Reichweite | 105 (13 Felder) | 121 | 140 (18 Felder) |
| Schüsse je Sekunde | 0,5 |  |  |
| Grundwert/s | 9,3 | 15 | 22 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> taucht durch den Subraum zur nächsten Sonde und bricht dort aus
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> zwei Minen, grössere Explosion
- **Augment 1, Minenkette** <img src="img/rar-5.svg" height="16" alt="Mythisch"> bricht dreimal hintereinander aus
- **Augment 2, Sog** <img src="img/rar-5.svg" height="16" alt="Mythisch"> zieht Sonden zusammen, bevor sie ausbricht
- **Munition:** 20 Schuss je Paket, 87 Cr
- **Freischalten:** Bohrer besitzen, Kristalldorn Stufe 4, Partikelkanone Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Wachsatellit

<img src="img/w-turret.svg" width="40" height="40" alt=""> **Slot 7** · Bastion · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 4,5 | 7,2 | 11 |
| Reichweite | 83 (10 Felder) | 95 | 110 (14 Felder) |
| Schüsse je Sekunde | 0,4 |  |  |
| Grundwert/s | 2 | 3,2 | 4,7 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> setzt einen Satelliten aus, der 12 s lang feuert (2 gleichzeitig)
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> 3 Satelliten, feuern schneller
- **Augment 1, Flaksatellit** <img src="img/rar-3.svg" height="16" alt="Episch"> Satelliten feuern Sprenggeschosse
- **Augment 2, Lenksatellit** <img src="img/rar-3.svg" height="16" alt="Episch"> Satelliten feuern zielsuchende Torpedos
- **Munition:** 30 Schuss je Paket, 47 Cr
- **Freischalten:** Bastion besitzen, Massetreiber Stufe 3, Ionenrepetierer Stufe 3, Pilot 5, 4 000 Cr
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Belagerungsgeschütz

<img src="img/w-mortar.svg" width="40" height="40" alt=""> **Slot 8** · Bastion · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 18 | 29 | 42 |
| Reichweite | 128 (16 Felder) | 146 | 170 (21 Felder) |
| Schüsse je Sekunde | 0,5 |  |  |
| Grundwert/s | 8,8 | 14 | 21 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> schwere Granate, grosse Explosion am Ziel
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> 3 Granaten verteilt
- **Augment 1, Glutgranaten** <img src="img/rar-4.svg" height="16" alt="Legendär"> Einschläge hinterlassen Glutwolken
- **Augment 2, Sperrfeuer** <img src="img/rar-4.svg" height="16" alt="Legendär"> 8 kleine Granaten über die Fläche
- **Munition:** 20 Schuss je Paket, 67 Cr
- **Freischalten:** Bastion besitzen, Wachsatellit Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Schildwand

<img src="img/w-wall.svg" width="40" height="40" alt=""> **Slot 9** · Bastion · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 5 | 8 | 12 |
| Reichweite | 30 (3,8 Felder) | 34 | 40 (5 Felder) |
| Schüsse je Sekunde | 0,3 |  |  |
| Grundwert/s | 1,4 | 2,2 | 3,2 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> Energiewand vor dir hält 6 s lang Sonden und ihre Schüsse auf
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> breiter, hält 9 s
- **Augment 1, Stachelwand** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Sonden an der Wand nehmen Schaden
- **Augment 2, Spiegelwand** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Schüsse prallen zu den Sonden zurück
- **Munition:** 12 Schuss je Paket, 87 Cr
- **Freischalten:** Bastion besitzen, Belagerungsgeschütz Stufe 4, Partikelkanone Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Frostlanze

<img src="img/w-frost.svg" width="40" height="40" alt=""> **Slot 7** · Kryo · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 10 | 16 | 23 |
| Reichweite | 113 (14 Felder) | 129 | 150 (19 Felder) |
| Schüsse je Sekunde | 1,0 |  |  |
| Grundwert/s | 9,8 | 16 | 23 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> Eisspeer durchschlägt 2 Sonden und kühlt stark
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> durchschlägt alle, fliegt schneller
- **Augment 1, Eisdorn** <img src="img/rar-3.svg" height="16" alt="Episch"> Gefrorene nehmen dreifachen Schaden
- **Augment 2, Eisspur** <img src="img/rar-3.svg" height="16" alt="Episch"> Speer hinterlässt eine Eisspur
- **Munition:** 40 Schuss je Paket, 47 Cr
- **Freischalten:** Kryo besitzen, Massetreiber Stufe 3, Ionenrepetierer Stufe 3, Pilot 5, 4 000 Cr
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Eissplitter

<img src="img/w-shard.svg" width="40" height="40" alt=""> **Slot 8** · Kryo · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 3,5 | 5,6 | 8,2 |
| Reichweite | 53 (6,6 Felder) | 60 | 70 (8,8 Felder) |
| Schüsse je Sekunde | 1,1 |  |  |
| Grundwert/s | 3,8 | 6,2 | 9 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Fächer aus 7 Eissplittern, kurz, jeder kühlt
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> 11 Splitter, prallen einmal ab
- **Augment 1, Hagelsturm** <img src="img/rar-4.svg" height="16" alt="Legendär"> zwei Fächer kurz nacheinander
- **Augment 2, Frostbiss** <img src="img/rar-4.svg" height="16" alt="Legendär"> Splitter kühlen doppelt
- **Munition:** 30 Schuss je Paket, 67 Cr
- **Freischalten:** Kryo besitzen, Frostlanze Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Kältefeld

<img src="img/w-cold.svg" width="40" height="40" alt=""> **Slot 9** · Kryo · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 4 | 6,4 | 9,4 |
| Reichweite | 98 (12 Felder) | 112 | 130 (16 Felder) |
| Schüsse je Sekunde | 0,3 |  |  |
| Grundwert/s | 1,4 | 2,2 | 3,2 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> Feld am Ziel kühlt und bremst alles darin 4 s lang
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> grösser, hält 6 s
- **Augment 1, Kometenschweif** <img src="img/rar-5.svg" height="16" alt="Mythisch"> das Feld wandert mit dir
- **Augment 2, Dauerfrost** <img src="img/rar-5.svg" height="16" alt="Mythisch"> am Ende friert alles im Feld ein
- **Munition:** 16 Schuss je Paket, 87 Cr
- **Freischalten:** Kryo besitzen, Eissplitter Stufe 4, Partikelkanone Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Lichtstrahl

<img src="img/w-beam.svg" width="40" height="40" alt=""> **Slot 7** · Prisma · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 7,5 | 12 | 18 |
| Reichweite | 120 (15 Felder) | 138 | 160 (20 Felder) |
| Schüsse je Sekunde | 1,6 |  |  |
| Grundwert/s | 12 | 19 | 28 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> gerader Lichtstrahl bis zur ersten Sonde, Spiegel lenken ihn auf weitere um
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> durchschlägt alle, Spiegel lenken stärker um
- **Augment 1, Doppelstrahl** <img src="img/rar-3.svg" height="16" alt="Episch"> zwei parallele Strahlen
- **Augment 2, Blendstrahl** <img src="img/rar-3.svg" height="16" alt="Episch"> Getroffene sind 1 s geblendet
- **Munition:** 40 Schuss je Paket, 47 Cr
- **Freischalten:** Prisma besitzen, Massetreiber Stufe 3, Ionenrepetierer Stufe 3, Pilot 5, 4 000 Cr
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Spiegelscheibe

<img src="img/w-mirror.svg" width="40" height="40" alt=""> **Slot 8** · Prisma · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 7 | 11 | 16 |
| Reichweite | 45 (5,6 Felder) | 52 | 60 (7,5 Felder) |
| Schüsse je Sekunde | 0,4 |  |  |
| Grundwert/s | 2,8 | 4,5 | 6,6 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Spiegeldrohne kreist 10 s um dich und lenkt deine Strahlen um (2 gleichzeitig)
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> 3 Drohnen, sie schneiden Sonden beim Kreisen
- **Augment 1, Prismenfächer** <img src="img/rar-4.svg" height="16" alt="Legendär"> jede Drohne lenkt auf 2 Sonden um
- **Augment 2, Spiegelbruch** <img src="img/rar-4.svg" height="16" alt="Legendär"> Drohne zerspringt am Ende in Lichtsplitter
- **Munition:** 20 Schuss je Paket, 67 Cr
- **Freischalten:** Prisma besitzen, Lichtstrahl Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Brennglas

<img src="img/w-lens.svg" width="40" height="40" alt=""> **Slot 9** · Prisma · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 2 | 3,2 | 4,7 |
| Reichweite | 90 (11 Felder) | 103 | 120 (15 Felder) |
| Schüsse je Sekunde | 8,8 |  |  |
| Grundwert/s | 18 | 28 | 41 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> gebündelter Strahl, wird auf demselben Ziel immer heisser (bis dreifach)
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> heizt schneller auf, überhitzt
- **Augment 1, Brennfleck** <img src="img/rar-5.svg" height="16" alt="Mythisch"> am Ziel bleibt ein Brennfleck
- **Augment 2, Linsenkette** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Strahl springt auf eine zweite Sonde
- **Munition:** 30 Schuss je Paket, 87 Cr
- **Freischalten:** Prisma besitzen, Spiegelscheibe Stufe 4, Partikelkanone Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr
