<!-- Erzeugt von scripts/wiki.ts aus den Spieldaten. Nicht von Hand ändern, sondern: npm run wiki -->

# Waffen

[Start](README.md) · [Mechs](mechs.md) · **Waffen** · [Werkstatt](werkstatt.md) · [Module](module.md) · [Pilot](pilot.md) · [Gegner](gegner.md) · [Beute](beute.md) · [Welten](welten.md) · [Aufträge](auftraege.md) · [Kampfregeln](kampf.md)

32 Waffen: 6 Klassen mit Varianten für alle Mechs und je 3 eigene Waffen pro Mech.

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
| <img src="img/rar-0.svg" height="16" alt="Standard"> | **Standard** | `#c8d6e6` | [Pistole](waffen.md#pistole), [Leichte Flinte](waffen.md#leichte-flinte) | – | – |
| <img src="img/rar-1.svg" height="16" alt="Verbessert"> | **Verbessert** | `#5fe07a` | [Leichtes MG](waffen.md#leichtes-mg), [Gewehr](waffen.md#gewehr), [Tesla-Bogen](waffen.md#tesla-bogen), [Granatwerfer](waffen.md#granatwerfer), [Magnetminen](waffen.md#magnetminen), [Nadelwerfer](waffen.md#nadelwerfer), [Fangnetz](waffen.md#fangnetz), [Rammhammer](waffen.md#rammhammer), [Silberstab](waffen.md#silberstab) | 2 | – |
| <img src="img/rar-2.svg" height="16" alt="Selten"> | **Selten** | `#6ebeff` | [Kettensäge](waffen.md#kettensäge), [Scharfschützengewehr](waffen.md#scharfschützengewehr), [Laser-Gatling](waffen.md#laser-gatling), [Klingensturm](waffen.md#klingensturm), [Schockwelle](waffen.md#schockwelle), [EMP-Puls](waffen.md#emp-puls), [Windhose](waffen.md#windhose), [Brutkapseln](waffen.md#brutkapseln), [Kettenanker](waffen.md#kettenanker), [Silberbolzen](waffen.md#silberbolzen) | 9 | 2 |
| <img src="img/rar-3.svg" height="16" alt="Episch"> | **Episch** | `#c88cff` | [Plasma-Laser](waffen.md#plasma-laser), [Streuflinte](waffen.md#streuflinte), [Schienenkanone](waffen.md#schienenkanone), [Raketenwerfer](waffen.md#raketenwerfer), [Orbitalschlag](waffen.md#orbitalschlag), [Säure-Plasmabombe](waffen.md#säure-plasmabombe), [Drohnenschwarm](waffen.md#drohnenschwarm), [Bombenteppich](waffen.md#bombenteppich), [Giftstachel](waffen.md#giftstachel), [Glutkugel](waffen.md#glutkugel), [Zugkette](waffen.md#zugkette) | 10 | 9 |
| <img src="img/rar-4.svg" height="16" alt="Legendär"> | **Legendär** | `#ff9a3a` | – | 11 | 10 |
| <img src="img/rar-5.svg" height="16" alt="Mythisch"> | **Mythisch** | `#ff5fb4` | – | – | 11 |

## Nach Klasse

| Slot | Klasse | Startwaffe | Varianten |
|---:|---|---|---|
| 1 | Pistole | <img src="img/w-pistol.svg" width="16" height="16" alt=""> [Pistole](waffen.md#pistole) | <img src="img/w-plasma.svg" width="16" height="16" alt=""> [Plasma-Laser](waffen.md#plasma-laser) |
| 2 | Flinte | <img src="img/w-slug.svg" width="16" height="16" alt=""> [Leichte Flinte](waffen.md#leichte-flinte) | <img src="img/w-saw.svg" width="16" height="16" alt=""> [Kettensäge](waffen.md#kettensäge), <img src="img/w-shotgun.svg" width="16" height="16" alt=""> [Streuflinte](waffen.md#streuflinte) |
| 3 | Maschinengewehr | <img src="img/w-lmg.svg" width="16" height="16" alt=""> [Leichtes MG](waffen.md#leichtes-mg) | – |
| 4 | Gewehr | <img src="img/w-rifle.svg" width="16" height="16" alt=""> [Gewehr](waffen.md#gewehr) | – |
| 5 | Scharfschütze | <img src="img/w-sniper.svg" width="16" height="16" alt=""> [Scharfschützengewehr](waffen.md#scharfschützengewehr) | <img src="img/w-rail.svg" width="16" height="16" alt=""> [Schienenkanone](waffen.md#schienenkanone) |
| 6 | Schwere Waffe | <img src="img/w-gatling.svg" width="16" height="16" alt=""> [Laser-Gatling](waffen.md#laser-gatling) | <img src="img/w-rocket.svg" width="16" height="16" alt=""> [Raketenwerfer](waffen.md#raketenwerfer) |

## Nach Mech

| Mech | Slot 7 | Slot 8 | Slot 9 |
|---|---|---|---|
| [Android](mechs.md#android) | <img src="img/w-tesla.svg" width="16" height="16" alt=""> [Tesla-Bogen](waffen.md#tesla-bogen) | <img src="img/w-blades.svg" width="16" height="16" alt=""> [Klingensturm](waffen.md#klingensturm) | <img src="img/w-orbital.svg" width="16" height="16" alt=""> [Orbitalschlag](waffen.md#orbitalschlag) |
| [Radpanzer](mechs.md#radpanzer) | <img src="img/w-grenade.svg" width="16" height="16" alt=""> [Granatwerfer](waffen.md#granatwerfer) | <img src="img/w-shock.svg" width="16" height="16" alt=""> [Schockwelle](waffen.md#schockwelle) | <img src="img/w-acid.svg" width="16" height="16" alt=""> [Säure-Plasmabombe](waffen.md#säure-plasmabombe) |
| [Schwebe-Mech](mechs.md#schwebe-mech) | <img src="img/w-mines.svg" width="16" height="16" alt=""> [Magnetminen](waffen.md#magnetminen) | <img src="img/w-emp.svg" width="16" height="16" alt=""> [EMP-Puls](waffen.md#emp-puls) | <img src="img/w-swarm.svg" width="16" height="16" alt=""> [Drohnenschwarm](waffen.md#drohnenschwarm) |
| [Falke](mechs.md#falke) | <img src="img/w-needle.svg" width="16" height="16" alt=""> [Nadelwerfer](waffen.md#nadelwerfer) | <img src="img/w-gust.svg" width="16" height="16" alt=""> [Windhose](waffen.md#windhose) | <img src="img/w-carpet.svg" width="16" height="16" alt=""> [Bombenteppich](waffen.md#bombenteppich) |
| [Weber](mechs.md#weber) | <img src="img/w-net.svg" width="16" height="16" alt=""> [Fangnetz](waffen.md#fangnetz) | <img src="img/w-brood.svg" width="16" height="16" alt=""> [Brutkapseln](waffen.md#brutkapseln) | <img src="img/w-venom.svg" width="16" height="16" alt=""> [Giftstachel](waffen.md#giftstachel) |
| [Brecher](mechs.md#brecher) | <img src="img/w-hammer.svg" width="16" height="16" alt=""> [Rammhammer](waffen.md#rammhammer) | <img src="img/w-anchor.svg" width="16" height="16" alt=""> [Kettenanker](waffen.md#kettenanker) | <img src="img/w-meteor.svg" width="16" height="16" alt=""> [Glutkugel](waffen.md#glutkugel) |
| [Quecksilber](mechs.md#quecksilber) | <img src="img/w-staff.svg" width="16" height="16" alt=""> [Silberstab](waffen.md#silberstab) | <img src="img/w-sbolt.svg" width="16" height="16" alt=""> [Silberbolzen](waffen.md#silberbolzen) | <img src="img/w-chain.svg" width="16" height="16" alt=""> [Zugkette](waffen.md#zugkette) |

## Alle Waffen

|  | Waffe | Seltenheit | Slot | Gruppe | Schaden je Treffer (1 → 10) | Schüsse/s | Grundwert/s (10) | Reichweite (1 → 10) | Munition | Preis |
|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|
| <img src="img/w-pistol.svg" width="20" height="20" alt=""> | [Pistole](waffen.md#pistole) | <img src="img/rar-0.svg" height="16" alt="Standard"> | 1 | Pistole, Startwaffe | 8 → 19 | 2,0 | 37 | 83 → 110 | ∞ | frei |
| <img src="img/w-plasma.svg" width="20" height="20" alt=""> | [Plasma-Laser](waffen.md#plasma-laser) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 1 | Pistole, Variante | 6,5 → 15 | 2,8 | 42 | 86 → 115 | ∞ | 6 000 Cr |
| <img src="img/w-slug.svg" width="20" height="20" alt=""> | [Leichte Flinte](waffen.md#leichte-flinte) | <img src="img/rar-0.svg" height="16" alt="Standard"> | 2 | Flinte, Startwaffe | 17 → 40 | 1,2 | 47 | 53 → 70 | ∞ | 400 Cr |
| <img src="img/w-saw.svg" width="20" height="20" alt=""> | [Kettensäge](waffen.md#kettensäge) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 2 | Flinte, Variante | 3 → 7 | 8,8 | 62 | 18 → 24 | ∞ | 3 500 Cr |
| <img src="img/w-shotgun.svg" width="20" height="20" alt=""> | [Streuflinte](waffen.md#streuflinte) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 2 | Flinte, Variante | 3,5 → 8,2 | 1,5 | 12 | 45 → 60 | ∞ | 5 000 Cr |
| <img src="img/w-lmg.svg" width="20" height="20" alt=""> | [Leichtes MG](waffen.md#leichtes-mg) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 3 | Maschinengewehr, Startwaffe | 3,5 → 8,2 | 5,9 | 48 | 64 → 85 | ∞ | 1 000 Cr |
| <img src="img/w-rifle.svg" width="20" height="20" alt=""> | [Gewehr](waffen.md#gewehr) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 4 | Gewehr, Startwaffe | 6 → 14 | 2,9 | 41 | 113 → 150 | ∞ | 1 500 Cr |
| <img src="img/w-sniper.svg" width="20" height="20" alt=""> | [Scharfschützengewehr](waffen.md#scharfschützengewehr) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 5 | Scharfschütze, Startwaffe | 40 → 94 | 0,6 | 55 | 158 → 210 | 24 | 3 000 Cr |
| <img src="img/w-rail.svg" width="20" height="20" alt=""> | [Schienenkanone](waffen.md#schienenkanone) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 5 | Scharfschütze, Variante | 28 → 65 | 0,7 | 44 | 150 → 200 | 20 | 12 000 Cr |
| <img src="img/w-gatling.svg" width="20" height="20" alt=""> | [Laser-Gatling](waffen.md#laser-gatling) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 6 | Schwere Waffe, Startwaffe | 2,5 → 5,9 | 11,0 | 65 | 90 → 120 | 300 | 5 000 Cr |
| <img src="img/w-rocket.svg" width="20" height="20" alt=""> | [Raketenwerfer](waffen.md#raketenwerfer) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 6 | Schwere Waffe, Variante | 12 → 28 | 0,8 | 23 | 120 → 160 | 30 | 9 000 Cr |
| <img src="img/w-tesla.svg" width="20" height="20" alt=""> | [Tesla-Bogen](waffen.md#tesla-bogen) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 7 | Android | 7,5 → 18 | 1,6 | 28 | 64 → 85 | 60 | 4 000 Cr |
| <img src="img/w-blades.svg" width="20" height="20" alt=""> | [Klingensturm](waffen.md#klingensturm) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 8 | Android | 4,5 → 11 | 0,3 | 3,1 | 24 → 32 | 15 | 6 500 Cr |
| <img src="img/w-orbital.svg" width="20" height="20" alt=""> | [Orbitalschlag](waffen.md#orbitalschlag) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 9 | Android | 25 → 59 | 0,4 | 21 | 113 → 150 | 12 | 9 000 Cr |
| <img src="img/w-grenade.svg" width="20" height="20" alt=""> | [Granatwerfer](waffen.md#granatwerfer) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 7 | Radpanzer | 14 → 33 | 1,1 | 36 | 86 → 115 | 30 | 4 000 Cr |
| <img src="img/w-shock.svg" width="20" height="20" alt=""> | [Schockwelle](waffen.md#schockwelle) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 8 | Radpanzer | 13 → 31 | 0,5 | 17 | 36 → 48 | 20 | 6 500 Cr |
| <img src="img/w-acid.svg" width="20" height="20" alt=""> | [Säure-Plasmabombe](waffen.md#säure-plasmabombe) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 9 | Radpanzer | 10 → 23 | 0,4 | 9,4 | 105 → 140 | 12 | 9 000 Cr |
| <img src="img/w-mines.svg" width="20" height="20" alt=""> | [Magnetminen](waffen.md#magnetminen) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 7 | Schwebe-Mech | 16 → 38 | 1,0 | 37 | 45 → 60 | 30 | 4 000 Cr |
| <img src="img/w-emp.svg" width="20" height="20" alt=""> | [EMP-Puls](waffen.md#emp-puls) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 8 | Schwebe-Mech | 5 → 12 | 0,2 | 2,6 | 47 → 62 | 12 | 6 500 Cr |
| <img src="img/w-swarm.svg" width="20" height="20" alt=""> | [Drohnenschwarm](waffen.md#drohnenschwarm) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 9 | Schwebe-Mech | 8 → 19 | 0,4 | 6,6 | 113 → 150 | 15 | 9 000 Cr |
| <img src="img/w-needle.svg" width="20" height="20" alt=""> | [Nadelwerfer](waffen.md#nadelwerfer) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 7 | Falke | 4,5 → 11 | 1,3 | 13 | 83 → 110 | 40 | 4 000 Cr |
| <img src="img/w-gust.svg" width="20" height="20" alt=""> | [Windhose](waffen.md#windhose) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 8 | Falke | 7 → 16 | 0,4 | 6,6 | 90 → 120 | 16 | 6 500 Cr |
| <img src="img/w-carpet.svg" width="20" height="20" alt=""> | [Bombenteppich](waffen.md#bombenteppich) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 9 | Falke | 15 → 35 | 0,4 | 13 | 113 → 150 | 12 | 9 000 Cr |
| <img src="img/w-net.svg" width="20" height="20" alt=""> | [Fangnetz](waffen.md#fangnetz) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 7 | Weber | 5 → 12 | 0,8 | 9,4 | 75 → 100 | 30 | 4 000 Cr |
| <img src="img/w-brood.svg" width="20" height="20" alt=""> | [Brutkapseln](waffen.md#brutkapseln) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 8 | Weber | 11 → 26 | 0,4 | 9,5 | 90 → 120 | 16 | 6 500 Cr |
| <img src="img/w-venom.svg" width="20" height="20" alt=""> | [Giftstachel](waffen.md#giftstachel) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 9 | Weber | 17 → 40 | 0,5 | 22 | 128 → 170 | 12 | 9 000 Cr |
| <img src="img/w-hammer.svg" width="20" height="20" alt=""> | [Rammhammer](waffen.md#rammhammer) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 7 | Brecher | 15 → 35 | 1,0 | 36 | 23 → 30 | 40 | 4 000 Cr |
| <img src="img/w-anchor.svg" width="20" height="20" alt=""> | [Kettenanker](waffen.md#kettenanker) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 8 | Brecher | 13 → 31 | 0,5 | 15 | 83 → 110 | 20 | 6 500 Cr |
| <img src="img/w-meteor.svg" width="20" height="20" alt=""> | [Glutkugel](waffen.md#glutkugel) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 9 | Brecher | 20 → 47 | 0,3 | 15 | 113 → 150 | 12 | 9 000 Cr |
| <img src="img/w-staff.svg" width="20" height="20" alt=""> | [Silberstab](waffen.md#silberstab) | <img src="img/rar-1.svg" height="16" alt="Verbessert"> | 7 | Quecksilber (Unikat) | 12 → 28 | 1,6 | 45 | 27 → 36 | 40 | 4 000 Cr |
| <img src="img/w-sbolt.svg" width="20" height="20" alt=""> | [Silberbolzen](waffen.md#silberbolzen) | <img src="img/rar-2.svg" height="16" alt="Selten"> | 8 | Quecksilber (Unikat) | 5,5 → 13 | 2,2 | 28 | 105 → 140 | 30 | 6 500 Cr |
| <img src="img/w-chain.svg" width="20" height="20" alt=""> | [Zugkette](waffen.md#zugkette) | <img src="img/rar-3.svg" height="16" alt="Episch"> | 9 | Quecksilber (Unikat) | 13 → 31 | 0,5 | 17 | 90 → 120 | 16 | 9 000 Cr |

## Ranglisten

Dieselben Waffen, anders sortiert. Werte auf Stufe 10.

### Nach Schaden je Treffer

| # |  | Waffe | Gruppe | Schaden je Treffer |
|---:|---|---|---|---:|
| 1 | <img src="img/w-sniper.svg" width="16" height="16" alt=""> | [Scharfschützengewehr](waffen.md#scharfschützengewehr) | Scharfschütze, Startwaffe | 94 |
| 2 | <img src="img/w-rail.svg" width="16" height="16" alt=""> | [Schienenkanone](waffen.md#schienenkanone) | Scharfschütze, Variante | 65 |
| 3 | <img src="img/w-orbital.svg" width="16" height="16" alt=""> | [Orbitalschlag](waffen.md#orbitalschlag) | Android | 59 |
| 4 | <img src="img/w-meteor.svg" width="16" height="16" alt=""> | [Glutkugel](waffen.md#glutkugel) | Brecher | 47 |
| 5 | <img src="img/w-slug.svg" width="16" height="16" alt=""> | [Leichte Flinte](waffen.md#leichte-flinte) | Flinte, Startwaffe | 40 |
| 6 | <img src="img/w-venom.svg" width="16" height="16" alt=""> | [Giftstachel](waffen.md#giftstachel) | Weber | 40 |
| 7 | <img src="img/w-mines.svg" width="16" height="16" alt=""> | [Magnetminen](waffen.md#magnetminen) | Schwebe-Mech | 38 |
| 8 | <img src="img/w-carpet.svg" width="16" height="16" alt=""> | [Bombenteppich](waffen.md#bombenteppich) | Falke | 35 |
| 9 | <img src="img/w-hammer.svg" width="16" height="16" alt=""> | [Rammhammer](waffen.md#rammhammer) | Brecher | 35 |
| 10 | <img src="img/w-grenade.svg" width="16" height="16" alt=""> | [Granatwerfer](waffen.md#granatwerfer) | Radpanzer | 33 |
| 11 | <img src="img/w-shock.svg" width="16" height="16" alt=""> | [Schockwelle](waffen.md#schockwelle) | Radpanzer | 31 |
| 12 | <img src="img/w-anchor.svg" width="16" height="16" alt=""> | [Kettenanker](waffen.md#kettenanker) | Brecher | 31 |
| 13 | <img src="img/w-chain.svg" width="16" height="16" alt=""> | [Zugkette](waffen.md#zugkette) | Quecksilber (Unikat) | 31 |
| 14 | <img src="img/w-rocket.svg" width="16" height="16" alt=""> | [Raketenwerfer](waffen.md#raketenwerfer) | Schwere Waffe, Variante | 28 |
| 15 | <img src="img/w-staff.svg" width="16" height="16" alt=""> | [Silberstab](waffen.md#silberstab) | Quecksilber (Unikat) | 28 |
| 16 | <img src="img/w-brood.svg" width="16" height="16" alt=""> | [Brutkapseln](waffen.md#brutkapseln) | Weber | 26 |
| 17 | <img src="img/w-acid.svg" width="16" height="16" alt=""> | [Säure-Plasmabombe](waffen.md#säure-plasmabombe) | Radpanzer | 23 |
| 18 | <img src="img/w-pistol.svg" width="16" height="16" alt=""> | [Pistole](waffen.md#pistole) | Pistole, Startwaffe | 19 |
| 19 | <img src="img/w-swarm.svg" width="16" height="16" alt=""> | [Drohnenschwarm](waffen.md#drohnenschwarm) | Schwebe-Mech | 19 |
| 20 | <img src="img/w-tesla.svg" width="16" height="16" alt=""> | [Tesla-Bogen](waffen.md#tesla-bogen) | Android | 18 |
| 21 | <img src="img/w-gust.svg" width="16" height="16" alt=""> | [Windhose](waffen.md#windhose) | Falke | 16 |
| 22 | <img src="img/w-plasma.svg" width="16" height="16" alt=""> | [Plasma-Laser](waffen.md#plasma-laser) | Pistole, Variante | 15 |
| 23 | <img src="img/w-rifle.svg" width="16" height="16" alt=""> | [Gewehr](waffen.md#gewehr) | Gewehr, Startwaffe | 14 |
| 24 | <img src="img/w-sbolt.svg" width="16" height="16" alt=""> | [Silberbolzen](waffen.md#silberbolzen) | Quecksilber (Unikat) | 13 |
| 25 | <img src="img/w-emp.svg" width="16" height="16" alt=""> | [EMP-Puls](waffen.md#emp-puls) | Schwebe-Mech | 12 |
| 26 | <img src="img/w-net.svg" width="16" height="16" alt=""> | [Fangnetz](waffen.md#fangnetz) | Weber | 12 |
| 27 | <img src="img/w-blades.svg" width="16" height="16" alt=""> | [Klingensturm](waffen.md#klingensturm) | Android | 11 |
| 28 | <img src="img/w-needle.svg" width="16" height="16" alt=""> | [Nadelwerfer](waffen.md#nadelwerfer) | Falke | 11 |
| 29 | <img src="img/w-shotgun.svg" width="16" height="16" alt=""> | [Streuflinte](waffen.md#streuflinte) | Flinte, Variante | 8,2 |
| 30 | <img src="img/w-lmg.svg" width="16" height="16" alt=""> | [Leichtes MG](waffen.md#leichtes-mg) | Maschinengewehr, Startwaffe | 8,2 |
| 31 | <img src="img/w-saw.svg" width="16" height="16" alt=""> | [Kettensäge](waffen.md#kettensäge) | Flinte, Variante | 7 |
| 32 | <img src="img/w-gatling.svg" width="16" height="16" alt=""> | [Laser-Gatling](waffen.md#laser-gatling) | Schwere Waffe, Startwaffe | 5,9 |

### Nach Grundwert pro Sekunde

| # |  | Waffe | Gruppe | Grundwert pro Sekunde |
|---:|---|---|---|---:|
| 1 | <img src="img/w-gatling.svg" width="16" height="16" alt=""> | [Laser-Gatling](waffen.md#laser-gatling) | Schwere Waffe, Startwaffe | 65 |
| 2 | <img src="img/w-saw.svg" width="16" height="16" alt=""> | [Kettensäge](waffen.md#kettensäge) | Flinte, Variante | 62 |
| 3 | <img src="img/w-sniper.svg" width="16" height="16" alt=""> | [Scharfschützengewehr](waffen.md#scharfschützengewehr) | Scharfschütze, Startwaffe | 55 |
| 4 | <img src="img/w-lmg.svg" width="16" height="16" alt=""> | [Leichtes MG](waffen.md#leichtes-mg) | Maschinengewehr, Startwaffe | 48 |
| 5 | <img src="img/w-slug.svg" width="16" height="16" alt=""> | [Leichte Flinte](waffen.md#leichte-flinte) | Flinte, Startwaffe | 47 |
| 6 | <img src="img/w-staff.svg" width="16" height="16" alt=""> | [Silberstab](waffen.md#silberstab) | Quecksilber (Unikat) | 45 |
| 7 | <img src="img/w-rail.svg" width="16" height="16" alt=""> | [Schienenkanone](waffen.md#schienenkanone) | Scharfschütze, Variante | 44 |
| 8 | <img src="img/w-plasma.svg" width="16" height="16" alt=""> | [Plasma-Laser](waffen.md#plasma-laser) | Pistole, Variante | 42 |
| 9 | <img src="img/w-rifle.svg" width="16" height="16" alt=""> | [Gewehr](waffen.md#gewehr) | Gewehr, Startwaffe | 41 |
| 10 | <img src="img/w-pistol.svg" width="16" height="16" alt=""> | [Pistole](waffen.md#pistole) | Pistole, Startwaffe | 37 |
| 11 | <img src="img/w-mines.svg" width="16" height="16" alt=""> | [Magnetminen](waffen.md#magnetminen) | Schwebe-Mech | 37 |
| 12 | <img src="img/w-hammer.svg" width="16" height="16" alt=""> | [Rammhammer](waffen.md#rammhammer) | Brecher | 36 |
| 13 | <img src="img/w-grenade.svg" width="16" height="16" alt=""> | [Granatwerfer](waffen.md#granatwerfer) | Radpanzer | 36 |
| 14 | <img src="img/w-sbolt.svg" width="16" height="16" alt=""> | [Silberbolzen](waffen.md#silberbolzen) | Quecksilber (Unikat) | 28 |
| 15 | <img src="img/w-tesla.svg" width="16" height="16" alt=""> | [Tesla-Bogen](waffen.md#tesla-bogen) | Android | 28 |
| 16 | <img src="img/w-rocket.svg" width="16" height="16" alt=""> | [Raketenwerfer](waffen.md#raketenwerfer) | Schwere Waffe, Variante | 23 |
| 17 | <img src="img/w-venom.svg" width="16" height="16" alt=""> | [Giftstachel](waffen.md#giftstachel) | Weber | 22 |
| 18 | <img src="img/w-orbital.svg" width="16" height="16" alt=""> | [Orbitalschlag](waffen.md#orbitalschlag) | Android | 21 |
| 19 | <img src="img/w-shock.svg" width="16" height="16" alt=""> | [Schockwelle](waffen.md#schockwelle) | Radpanzer | 17 |
| 20 | <img src="img/w-chain.svg" width="16" height="16" alt=""> | [Zugkette](waffen.md#zugkette) | Quecksilber (Unikat) | 17 |
| 21 | <img src="img/w-anchor.svg" width="16" height="16" alt=""> | [Kettenanker](waffen.md#kettenanker) | Brecher | 15 |
| 22 | <img src="img/w-meteor.svg" width="16" height="16" alt=""> | [Glutkugel](waffen.md#glutkugel) | Brecher | 15 |
| 23 | <img src="img/w-needle.svg" width="16" height="16" alt=""> | [Nadelwerfer](waffen.md#nadelwerfer) | Falke | 13 |
| 24 | <img src="img/w-carpet.svg" width="16" height="16" alt=""> | [Bombenteppich](waffen.md#bombenteppich) | Falke | 13 |
| 25 | <img src="img/w-shotgun.svg" width="16" height="16" alt=""> | [Streuflinte](waffen.md#streuflinte) | Flinte, Variante | 12 |
| 26 | <img src="img/w-brood.svg" width="16" height="16" alt=""> | [Brutkapseln](waffen.md#brutkapseln) | Weber | 9,5 |
| 27 | <img src="img/w-acid.svg" width="16" height="16" alt=""> | [Säure-Plasmabombe](waffen.md#säure-plasmabombe) | Radpanzer | 9,4 |
| 28 | <img src="img/w-net.svg" width="16" height="16" alt=""> | [Fangnetz](waffen.md#fangnetz) | Weber | 9,4 |
| 29 | <img src="img/w-swarm.svg" width="16" height="16" alt=""> | [Drohnenschwarm](waffen.md#drohnenschwarm) | Schwebe-Mech | 6,6 |
| 30 | <img src="img/w-gust.svg" width="16" height="16" alt=""> | [Windhose](waffen.md#windhose) | Falke | 6,6 |
| 31 | <img src="img/w-blades.svg" width="16" height="16" alt=""> | [Klingensturm](waffen.md#klingensturm) | Android | 3,1 |
| 32 | <img src="img/w-emp.svg" width="16" height="16" alt=""> | [EMP-Puls](waffen.md#emp-puls) | Schwebe-Mech | 2,6 |

### Nach Reichweite

| # |  | Waffe | Gruppe | Reichweite |
|---:|---|---|---|---:|
| 1 | <img src="img/w-sniper.svg" width="16" height="16" alt=""> | [Scharfschützengewehr](waffen.md#scharfschützengewehr) | Scharfschütze, Startwaffe | 210 (26 Felder) |
| 2 | <img src="img/w-rail.svg" width="16" height="16" alt=""> | [Schienenkanone](waffen.md#schienenkanone) | Scharfschütze, Variante | 200 (25 Felder) |
| 3 | <img src="img/w-venom.svg" width="16" height="16" alt=""> | [Giftstachel](waffen.md#giftstachel) | Weber | 170 (21 Felder) |
| 4 | <img src="img/w-rocket.svg" width="16" height="16" alt=""> | [Raketenwerfer](waffen.md#raketenwerfer) | Schwere Waffe, Variante | 160 (20 Felder) |
| 5 | <img src="img/w-rifle.svg" width="16" height="16" alt=""> | [Gewehr](waffen.md#gewehr) | Gewehr, Startwaffe | 150 (19 Felder) |
| 6 | <img src="img/w-orbital.svg" width="16" height="16" alt=""> | [Orbitalschlag](waffen.md#orbitalschlag) | Android | 150 (19 Felder) |
| 7 | <img src="img/w-swarm.svg" width="16" height="16" alt=""> | [Drohnenschwarm](waffen.md#drohnenschwarm) | Schwebe-Mech | 150 (19 Felder) |
| 8 | <img src="img/w-carpet.svg" width="16" height="16" alt=""> | [Bombenteppich](waffen.md#bombenteppich) | Falke | 150 (19 Felder) |
| 9 | <img src="img/w-meteor.svg" width="16" height="16" alt=""> | [Glutkugel](waffen.md#glutkugel) | Brecher | 150 (19 Felder) |
| 10 | <img src="img/w-acid.svg" width="16" height="16" alt=""> | [Säure-Plasmabombe](waffen.md#säure-plasmabombe) | Radpanzer | 140 (18 Felder) |
| 11 | <img src="img/w-sbolt.svg" width="16" height="16" alt=""> | [Silberbolzen](waffen.md#silberbolzen) | Quecksilber (Unikat) | 140 (18 Felder) |
| 12 | <img src="img/w-gatling.svg" width="16" height="16" alt=""> | [Laser-Gatling](waffen.md#laser-gatling) | Schwere Waffe, Startwaffe | 120 (15 Felder) |
| 13 | <img src="img/w-gust.svg" width="16" height="16" alt=""> | [Windhose](waffen.md#windhose) | Falke | 120 (15 Felder) |
| 14 | <img src="img/w-brood.svg" width="16" height="16" alt=""> | [Brutkapseln](waffen.md#brutkapseln) | Weber | 120 (15 Felder) |
| 15 | <img src="img/w-chain.svg" width="16" height="16" alt=""> | [Zugkette](waffen.md#zugkette) | Quecksilber (Unikat) | 120 (15 Felder) |
| 16 | <img src="img/w-plasma.svg" width="16" height="16" alt=""> | [Plasma-Laser](waffen.md#plasma-laser) | Pistole, Variante | 115 (14 Felder) |
| 17 | <img src="img/w-grenade.svg" width="16" height="16" alt=""> | [Granatwerfer](waffen.md#granatwerfer) | Radpanzer | 115 (14 Felder) |
| 18 | <img src="img/w-pistol.svg" width="16" height="16" alt=""> | [Pistole](waffen.md#pistole) | Pistole, Startwaffe | 110 (14 Felder) |
| 19 | <img src="img/w-needle.svg" width="16" height="16" alt=""> | [Nadelwerfer](waffen.md#nadelwerfer) | Falke | 110 (14 Felder) |
| 20 | <img src="img/w-anchor.svg" width="16" height="16" alt=""> | [Kettenanker](waffen.md#kettenanker) | Brecher | 110 (14 Felder) |
| 21 | <img src="img/w-net.svg" width="16" height="16" alt=""> | [Fangnetz](waffen.md#fangnetz) | Weber | 100 (13 Felder) |
| 22 | <img src="img/w-lmg.svg" width="16" height="16" alt=""> | [Leichtes MG](waffen.md#leichtes-mg) | Maschinengewehr, Startwaffe | 85 (11 Felder) |
| 23 | <img src="img/w-tesla.svg" width="16" height="16" alt=""> | [Tesla-Bogen](waffen.md#tesla-bogen) | Android | 85 (11 Felder) |
| 24 | <img src="img/w-slug.svg" width="16" height="16" alt=""> | [Leichte Flinte](waffen.md#leichte-flinte) | Flinte, Startwaffe | 70 (8,8 Felder) |
| 25 | <img src="img/w-emp.svg" width="16" height="16" alt=""> | [EMP-Puls](waffen.md#emp-puls) | Schwebe-Mech | 62 (7,8 Felder) |
| 26 | <img src="img/w-shotgun.svg" width="16" height="16" alt=""> | [Streuflinte](waffen.md#streuflinte) | Flinte, Variante | 60 (7,5 Felder) |
| 27 | <img src="img/w-mines.svg" width="16" height="16" alt=""> | [Magnetminen](waffen.md#magnetminen) | Schwebe-Mech | 60 (7,5 Felder) |
| 28 | <img src="img/w-shock.svg" width="16" height="16" alt=""> | [Schockwelle](waffen.md#schockwelle) | Radpanzer | 48 (6 Felder) |
| 29 | <img src="img/w-staff.svg" width="16" height="16" alt=""> | [Silberstab](waffen.md#silberstab) | Quecksilber (Unikat) | 36 (4,5 Felder) |
| 30 | <img src="img/w-blades.svg" width="16" height="16" alt=""> | [Klingensturm](waffen.md#klingensturm) | Android | 32 (4 Felder) |
| 31 | <img src="img/w-hammer.svg" width="16" height="16" alt=""> | [Rammhammer](waffen.md#rammhammer) | Brecher | 30 (3,8 Felder) |
| 32 | <img src="img/w-saw.svg" width="16" height="16" alt=""> | [Kettensäge](waffen.md#kettensäge) | Flinte, Variante | 24 (3 Felder) |

### Nach Preis

| # |  | Waffe | Gruppe | Preis |
|---:|---|---|---|---:|
| 1 | <img src="img/w-pistol.svg" width="16" height="16" alt=""> | [Pistole](waffen.md#pistole) | Pistole, Startwaffe | frei |
| 2 | <img src="img/w-slug.svg" width="16" height="16" alt=""> | [Leichte Flinte](waffen.md#leichte-flinte) | Flinte, Startwaffe | 400 Cr |
| 3 | <img src="img/w-lmg.svg" width="16" height="16" alt=""> | [Leichtes MG](waffen.md#leichtes-mg) | Maschinengewehr, Startwaffe | 1 000 Cr |
| 4 | <img src="img/w-rifle.svg" width="16" height="16" alt=""> | [Gewehr](waffen.md#gewehr) | Gewehr, Startwaffe | 1 500 Cr |
| 5 | <img src="img/w-sniper.svg" width="16" height="16" alt=""> | [Scharfschützengewehr](waffen.md#scharfschützengewehr) | Scharfschütze, Startwaffe | 3 000 Cr |
| 6 | <img src="img/w-saw.svg" width="16" height="16" alt=""> | [Kettensäge](waffen.md#kettensäge) | Flinte, Variante | 3 500 Cr |
| 7 | <img src="img/w-tesla.svg" width="16" height="16" alt=""> | [Tesla-Bogen](waffen.md#tesla-bogen) | Android | 4 000 Cr |
| 8 | <img src="img/w-grenade.svg" width="16" height="16" alt=""> | [Granatwerfer](waffen.md#granatwerfer) | Radpanzer | 4 000 Cr |
| 9 | <img src="img/w-mines.svg" width="16" height="16" alt=""> | [Magnetminen](waffen.md#magnetminen) | Schwebe-Mech | 4 000 Cr |
| 10 | <img src="img/w-needle.svg" width="16" height="16" alt=""> | [Nadelwerfer](waffen.md#nadelwerfer) | Falke | 4 000 Cr |
| 11 | <img src="img/w-net.svg" width="16" height="16" alt=""> | [Fangnetz](waffen.md#fangnetz) | Weber | 4 000 Cr |
| 12 | <img src="img/w-hammer.svg" width="16" height="16" alt=""> | [Rammhammer](waffen.md#rammhammer) | Brecher | 4 000 Cr |
| 13 | <img src="img/w-staff.svg" width="16" height="16" alt=""> | [Silberstab](waffen.md#silberstab) | Quecksilber (Unikat) | 4 000 Cr |
| 14 | <img src="img/w-shotgun.svg" width="16" height="16" alt=""> | [Streuflinte](waffen.md#streuflinte) | Flinte, Variante | 5 000 Cr |
| 15 | <img src="img/w-gatling.svg" width="16" height="16" alt=""> | [Laser-Gatling](waffen.md#laser-gatling) | Schwere Waffe, Startwaffe | 5 000 Cr |
| 16 | <img src="img/w-plasma.svg" width="16" height="16" alt=""> | [Plasma-Laser](waffen.md#plasma-laser) | Pistole, Variante | 6 000 Cr |
| 17 | <img src="img/w-blades.svg" width="16" height="16" alt=""> | [Klingensturm](waffen.md#klingensturm) | Android | 6 500 Cr |
| 18 | <img src="img/w-shock.svg" width="16" height="16" alt=""> | [Schockwelle](waffen.md#schockwelle) | Radpanzer | 6 500 Cr |
| 19 | <img src="img/w-emp.svg" width="16" height="16" alt=""> | [EMP-Puls](waffen.md#emp-puls) | Schwebe-Mech | 6 500 Cr |
| 20 | <img src="img/w-gust.svg" width="16" height="16" alt=""> | [Windhose](waffen.md#windhose) | Falke | 6 500 Cr |
| 21 | <img src="img/w-brood.svg" width="16" height="16" alt=""> | [Brutkapseln](waffen.md#brutkapseln) | Weber | 6 500 Cr |
| 22 | <img src="img/w-anchor.svg" width="16" height="16" alt=""> | [Kettenanker](waffen.md#kettenanker) | Brecher | 6 500 Cr |
| 23 | <img src="img/w-sbolt.svg" width="16" height="16" alt=""> | [Silberbolzen](waffen.md#silberbolzen) | Quecksilber (Unikat) | 6 500 Cr |
| 24 | <img src="img/w-rocket.svg" width="16" height="16" alt=""> | [Raketenwerfer](waffen.md#raketenwerfer) | Schwere Waffe, Variante | 9 000 Cr |
| 25 | <img src="img/w-orbital.svg" width="16" height="16" alt=""> | [Orbitalschlag](waffen.md#orbitalschlag) | Android | 9 000 Cr |
| 26 | <img src="img/w-acid.svg" width="16" height="16" alt=""> | [Säure-Plasmabombe](waffen.md#säure-plasmabombe) | Radpanzer | 9 000 Cr |
| 27 | <img src="img/w-swarm.svg" width="16" height="16" alt=""> | [Drohnenschwarm](waffen.md#drohnenschwarm) | Schwebe-Mech | 9 000 Cr |
| 28 | <img src="img/w-carpet.svg" width="16" height="16" alt=""> | [Bombenteppich](waffen.md#bombenteppich) | Falke | 9 000 Cr |
| 29 | <img src="img/w-venom.svg" width="16" height="16" alt=""> | [Giftstachel](waffen.md#giftstachel) | Weber | 9 000 Cr |
| 30 | <img src="img/w-meteor.svg" width="16" height="16" alt=""> | [Glutkugel](waffen.md#glutkugel) | Brecher | 9 000 Cr |
| 31 | <img src="img/w-chain.svg" width="16" height="16" alt=""> | [Zugkette](waffen.md#zugkette) | Quecksilber (Unikat) | 9 000 Cr |
| 32 | <img src="img/w-rail.svg" width="16" height="16" alt=""> | [Schienenkanone](waffen.md#schienenkanone) | Scharfschütze, Variante | 12 000 Cr |

## Im Detail

### Pistole

<img src="img/w-pistol.svg" width="40" height="40" alt=""> **Slot 1** · Pistole, Startwaffe · <img src="img/rar-0.svg" height="16" alt="Standard">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 8 | 13 | 19 |
| Reichweite | 83 (10 Felder) | 95 | 110 (14 Felder) |
| Schüsse je Sekunde | 2,0 |  |  |
| Grundwert/s | 16 | 25 | 37 |

- **Basis** <img src="img/rar-0.svg" height="16" alt="Standard"> Einzelschuss, mittlere Reichweite
- **Erweitert** (ab Stufe 5) <img src="img/rar-1.svg" height="16" alt="Verbessert"> Doppelschuss: zwei Kugeln kurz nacheinander
- **Augment 1, Salvenpistole** <img src="img/rar-2.svg" height="16" alt="Selten"> 3 Kugeln nacheinander
- **Augment 2, Panzerbrecher** <img src="img/rar-2.svg" height="16" alt="Selten"> Kugeln durchschlagen 2 Gegner und lassen sie taumeln
- **Munition:** unendlich
- **Freischalten:** von Anfang an
- **Stufen 2 bis 10:** 40 · 64 · 102 · 164 · 262 · 419 · 671 · 1 074 · 1 718 Credits, zusammen 4 514 Cr

### Plasma-Laser

<img src="img/w-plasma.svg" width="40" height="40" alt=""> **Slot 1** · Pistole, Variante · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 6,5 | 10 | 15 |
| Reichweite | 86 (11 Felder) | 99 | 115 (14 Felder) |
| Schüsse je Sekunde | 2,8 |  |  |
| Grundwert/s | 18 | 29 | 42 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> grüner Bolzen, mittel
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> Doppelschuss, durchschlägt 1 Gegner
- **Augment 1, Säurekern** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Treffer hinterlassen Säure
- **Augment 2, Überladung** <img src="img/rar-5.svg" height="16" alt="Mythisch"> jeder 4. Schuss: grosse Plasmakugel
- **Munition:** unendlich
- **Freischalten:** Pistole Stufe 7, Pilot 12, 2 Boss-Siege, 6 000 Cr
- **Stufen 2 bis 10:** 220 · 352 · 563 · 901 · 1 442 · 2 307 · 3 691 · 5 906 · 9 449 Credits, zusammen 24 831 Cr

### Leichte Flinte

<img src="img/w-slug.svg" width="40" height="40" alt=""> **Slot 2** · Flinte, Startwaffe · <img src="img/rar-0.svg" height="16" alt="Standard">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 17 | 27 | 40 |
| Reichweite | 53 (6,6 Felder) | 60 | 70 (8,8 Felder) |
| Schüsse je Sekunde | 1,2 |  |  |
| Grundwert/s | 20 | 32 | 47 |

- **Basis** <img src="img/rar-0.svg" height="16" alt="Standard"> Einzelschuss, kurz, mehr Wucht als die Pistole
- **Erweitert** (ab Stufe 5) <img src="img/rar-1.svg" height="16" alt="Verbessert"> Schrotkern: 3 Kugeln im engen Fächer, Gegner taumeln
- **Augment 1, Wuchtgeschoss** <img src="img/rar-2.svg" height="16" alt="Selten"> ein schweres Geschoss, wirft weit zurück
- **Augment 2, Brandladung** <img src="img/rar-2.svg" height="16" alt="Selten"> Kugeln setzen in Brand
- **Munition:** unendlich
- **Freischalten:** 400 Cr
- **Stufen 2 bis 10:** 52 · 83 · 133 · 213 · 341 · 545 · 872 · 1 396 · 2 233 Credits, zusammen 5 868 Cr

### Kettensäge

<img src="img/w-saw.svg" width="40" height="40" alt=""> **Slot 2** · Flinte, Variante · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 3 | 4,8 | 7 |
| Reichweite | 18 (2,3 Felder) | 21 | 24 (3 Felder) |
| Schüsse je Sekunde | 8,8 |  |  |
| Grundwert/s | 26 | 42 | 62 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Nahkampf, Dauerschaden
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> Doppelblatt: breiter, bremst Gegner
- **Augment 1, Funkensturm** <img src="img/rar-4.svg" height="16" alt="Legendär"> Funken springen auf 2 Gegner über
- **Augment 2, Häcksler** <img src="img/rar-4.svg" height="16" alt="Legendär"> zieht Gegner heran, jeder Treffer repariert dich
- **Munition:** unendlich
- **Freischalten:** Leichte Flinte Stufe 5, Pilot 7, 1 Boss-Sieg, 3 500 Cr
- **Stufen 2 bis 10:** 145 · 232 · 371 · 594 · 950 · 1 520 · 2 433 · 3 892 · 6 228 Credits, zusammen 16 365 Cr

### Streuflinte

<img src="img/w-shotgun.svg" width="40" height="40" alt=""> **Slot 2** · Flinte, Variante · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 3,5 | 5,6 | 8,2 |
| Reichweite | 45 (5,6 Felder) | 52 | 60 (7,5 Felder) |
| Schüsse je Sekunde | 1,5 |  |  |
| Grundwert/s | 5,1 | 8,2 | 12 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> kurz, Fächer aus 6 Kugeln
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> 9 Kugeln, Gegner taumeln
- **Augment 1, Querschläger** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Kugeln prallen ab und durchschlagen
- **Augment 2, Brandschrot** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Kugeln setzen in Brand
- **Munition:** unendlich
- **Freischalten:** Leichte Flinte Stufe 7, Pilot 11, 2 Boss-Siege, 5 000 Cr
- **Stufen 2 bis 10:** 190 · 304 · 486 · 778 · 1 245 · 1 992 · 3 188 · 5 100 · 8 160 Credits, zusammen 21 443 Cr

### Leichtes MG

<img src="img/w-lmg.svg" width="40" height="40" alt=""> **Slot 3** · Maschinengewehr, Startwaffe · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 3,5 | 5,6 | 8,2 |
| Reichweite | 64 (8 Felder) | 73 | 85 (11 Felder) |
| Schüsse je Sekunde | 5,9 |  |  |
| Grundwert/s | 21 | 33 | 48 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> Dauerfeuer, kurze Reichweite, streut
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> Gurtzufuhr: streut weniger, durchschlägt 1 Gegner
- **Augment 1, Leuchtspur** <img src="img/rar-3.svg" height="16" alt="Episch"> jeder 4. Schuss setzt in Brand
- **Augment 2, Schwerer Lauf** <img src="img/rar-3.svg" height="16" alt="Episch"> +40 % Schaden, Treffer bremsen
- **Munition:** unendlich
- **Freischalten:** Pistole Stufe 3, Pilot 2, 1 000 Cr
- **Stufen 2 bis 10:** 70 · 112 · 179 · 287 · 459 · 734 · 1 174 · 1 879 · 3 006 Credits, zusammen 7 900 Cr

### Gewehr

<img src="img/w-rifle.svg" width="40" height="40" alt=""> **Slot 4** · Gewehr, Startwaffe · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 6 | 9,6 | 14 |
| Reichweite | 113 (14 Felder) | 129 | 150 (19 Felder) |
| Schüsse je Sekunde | 2,9 |  |  |
| Grundwert/s | 18 | 28 | 41 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> weit, schnelle Einzelschüsse
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> durchschlägt 1 Gegner, feuert schneller
- **Augment 1, Splittermantel** <img src="img/rar-3.svg" height="16" alt="Episch"> Treffer zerspringen in 3 Splitter
- **Augment 2, Durchschlag** <img src="img/rar-3.svg" height="16" alt="Episch"> durchschlägt 3 Gegner, +20 % Schaden
- **Munition:** unendlich
- **Freischalten:** Pistole Stufe 4, Pilot 3, 1 500 Cr
- **Stufen 2 bis 10:** 85 · 136 · 218 · 348 · 557 · 891 · 1 426 · 2 282 · 3 651 Credits, zusammen 9 594 Cr

### Scharfschützengewehr

<img src="img/w-sniper.svg" width="40" height="40" alt=""> **Slot 5** · Scharfschütze, Startwaffe · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 40 | 64 | 94 |
| Reichweite | 158 (20 Felder) | 181 | 210 (26 Felder) |
| Schüsse je Sekunde | 0,6 |  |  |
| Grundwert/s | 23 | 38 | 55 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> sehr weit, langsam, schwerer Einzelschuss
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> durchschlägt 3 Gegner, lädt schneller
- **Augment 1, Kopfschuss** <img src="img/rar-4.svg" height="16" alt="Legendär"> 25 % Chance auf dreifachen Schaden
- **Augment 2, Sprenggeschoss** <img src="img/rar-4.svg" height="16" alt="Legendär"> Explosion am ersten Ziel
- **Munition:** 24 Schuss je Paket, 39 Cr
- **Freischalten:** Gewehr Stufe 4, Pilot 6, 1 Boss-Sieg, 3 000 Cr
- **Stufen 2 bis 10:** 130 · 208 · 333 · 532 · 852 · 1 363 · 2 181 · 3 490 · 5 583 Credits, zusammen 14 672 Cr

### Schienenkanone

<img src="img/w-rail.svg" width="40" height="40" alt=""> **Slot 5** · Scharfschütze, Variante · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 28 | 44 | 65 |
| Reichweite | 150 (19 Felder) | 172 | 200 (25 Felder) |
| Schüsse je Sekunde | 0,7 |  |  |
| Grundwert/s | 19 | 30 | 44 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> sehr weit, durchschlägt alles
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> lädt schneller, bricht Schilde
- **Augment 1, Doppelschiene** <img src="img/rar-5.svg" height="16" alt="Mythisch"> zwei parallele Strahlen
- **Augment 2, Glutspur** <img src="img/rar-5.svg" height="16" alt="Mythisch"> reisst eine brennende Spur auf
- **Munition:** 20 Schuss je Paket, 111 Cr
- **Freischalten:** Scharfschützengewehr Stufe 7, Pilot 20, 4 Boss-Siege, 12 000 Cr
- **Stufen 2 bis 10:** 400 · 640 · 1 024 · 1 638 · 2 621 · 4 194 · 6 711 · 10 737 · 17 180 Credits, zusammen 45 145 Cr

### Laser-Gatling

<img src="img/w-gatling.svg" width="40" height="40" alt=""> **Slot 6** · Schwere Waffe, Startwaffe · <img src="img/rar-2.svg" height="16" alt="Selten">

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
- **Freischalten:** Leichtes MG Stufe 5, Pilot 8, 1 Boss-Sieg, 5 000 Cr
- **Stufen 2 bis 10:** 190 · 304 · 486 · 778 · 1 245 · 1 992 · 3 188 · 5 100 · 8 160 Credits, zusammen 21 443 Cr

### Raketenwerfer

<img src="img/w-rocket.svg" width="40" height="40" alt=""> **Slot 6** · Schwere Waffe, Variante · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 12 | 19 | 28 |
| Reichweite | 120 (15 Felder) | 138 | 160 (20 Felder) |
| Schüsse je Sekunde | 0,8 |  |  |
| Grundwert/s | 9,6 | 15 | 23 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> weit, zielsuchend
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> Salve aus 3 Raketen
- **Augment 1, Schwarmsalve** <img src="img/rar-5.svg" height="16" alt="Mythisch"> 7 kleine Raketen
- **Augment 2, Bunkerbrecher** <img src="img/rar-5.svg" height="16" alt="Mythisch"> eine schwere Rakete, riesige Explosion
- **Munition:** 30 Schuss je Paket, 87 Cr
- **Freischalten:** Laser-Gatling Stufe 5, Pilot 16, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Tesla-Bogen

<img src="img/w-tesla.svg" width="40" height="40" alt=""> **Slot 7** · Android · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 7,5 | 12 | 18 |
| Reichweite | 64 (8 Felder) | 73 | 85 (11 Felder) |
| Schüsse je Sekunde | 1,6 |  |  |
| Grundwert/s | 12 | 19 | 28 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> Blitz springt auf 2 Gegner
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> 4 Sprünge, lähmt kurz
- **Augment 1, Gewitter** <img src="img/rar-3.svg" height="16" alt="Episch"> 8 Sprünge
- **Augment 2, Tesla-Feld** <img src="img/rar-3.svg" height="16" alt="Episch"> Feld am Ziel, blitzt 3 s
- **Munition:** 60 Schuss je Paket, 47 Cr
- **Freischalten:** Android besitzen, Leichte Flinte Stufe 3, Leichtes MG Stufe 3, Pilot 5, 4 000 Cr
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Klingensturm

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
- **Freischalten:** Android besitzen, Tesla-Bogen Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Orbitalschlag

<img src="img/w-orbital.svg" width="40" height="40" alt=""> **Slot 9** · Android · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 25 | 40 | 59 |
| Reichweite | 113 (14 Felder) | 129 | 150 (19 Felder) |
| Schüsse je Sekunde | 0,4 |  |  |
| Grundwert/s | 8,8 | 14 | 21 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> Laser aus dem All, durch Wände
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> 2 Einschläge
- **Augment 1, Lanze** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Strahl folgt dem Ziel 2 s
- **Augment 2, Bombardement** <img src="img/rar-5.svg" height="16" alt="Mythisch"> 6 kleine Einschläge
- **Munition:** 12 Schuss je Paket, 87 Cr
- **Freischalten:** Android besitzen, Klingensturm Stufe 4, Scharfschützengewehr Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Granatwerfer

<img src="img/w-grenade.svg" width="40" height="40" alt=""> **Slot 7** · Radpanzer · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 14 | 22 | 33 |
| Reichweite | 86 (11 Felder) | 99 | 115 (14 Felder) |
| Schüsse je Sekunde | 1,1 |  |  |
| Grundwert/s | 15 | 25 | 36 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> Bogenwurf, Explosion
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> Splitter: 3 kleine Nachexplosionen
- **Augment 1, Napalm** <img src="img/rar-3.svg" height="16" alt="Episch"> hinterlässt eine Brandfläche
- **Augment 2, Magnetkern** <img src="img/rar-3.svg" height="16" alt="Episch"> zieht Gegner vor der Explosion zusammen
- **Munition:** 30 Schuss je Paket, 47 Cr
- **Freischalten:** Radpanzer besitzen, Leichte Flinte Stufe 3, Leichtes MG Stufe 3, Pilot 5, 4 000 Cr
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Schockwelle

<img src="img/w-shock.svg" width="40" height="40" alt=""> **Slot 8** · Radpanzer · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 13 | 21 | 31 |
| Reichweite | 36 (4,5 Felder) | 41 | 48 (6 Felder) |
| Schüsse je Sekunde | 0,5 |  |  |
| Grundwert/s | 7,1 | 11 | 17 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Ring um dich, stösst weg
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> grösserer Ring, lähmt
- **Augment 1, Nachbeben** <img src="img/rar-4.svg" height="16" alt="Legendär"> zwei weitere Wellen
- **Augment 2, Reflektor** <img src="img/rar-4.svg" height="16" alt="Legendär"> Ring wirft Geschosse auf Gegner zurück
- **Munition:** 20 Schuss je Paket, 67 Cr
- **Freischalten:** Radpanzer besitzen, Granatwerfer Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Säure-Plasmabombe

<img src="img/w-acid.svg" width="40" height="40" alt=""> **Slot 9** · Radpanzer · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 10 | 16 | 23 |
| Reichweite | 105 (13 Felder) | 121 | 140 (18 Felder) |
| Schüsse je Sekunde | 0,4 |  |  |
| Grundwert/s | 4 | 6,4 | 9,4 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> fliegt durch Wände, Säurepfütze
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> grössere Pfütze, hält länger
- **Augment 1, Kettenreaktion** <img src="img/rar-5.svg" height="16" alt="Mythisch"> wer in der Säure stirbt, explodiert
- **Augment 2, Ätzregen** <img src="img/rar-5.svg" height="16" alt="Mythisch"> teilt sich in 4 Bomben
- **Munition:** 12 Schuss je Paket, 87 Cr
- **Freischalten:** Radpanzer besitzen, Schockwelle Stufe 4, Scharfschützengewehr Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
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
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> 2 Minen, ziehen Gegner an
- **Augment 1, Streumine** <img src="img/rar-3.svg" height="16" alt="Episch"> Explosion streut 3 kleine Minen
- **Augment 2, Haftmine** <img src="img/rar-3.svg" height="16" alt="Episch"> wird geworfen und haftet am Gegner
- **Munition:** 30 Schuss je Paket, 47 Cr
- **Freischalten:** Schwebe-Mech besitzen, Leichte Flinte Stufe 3, Leichtes MG Stufe 3, Pilot 5, 4 000 Cr
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### EMP-Puls

<img src="img/w-emp.svg" width="40" height="40" alt=""> **Slot 8** · Schwebe-Mech · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 5 | 8 | 12 |
| Reichweite | 47 (5,8 Felder) | 53 | 62 (7,8 Felder) |
| Schüsse je Sekunde | 0,2 |  |  |
| Grundwert/s | 1,1 | 1,8 | 2,6 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> lähmt alle nah, löscht Geschosse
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

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> 4 Kampfdrohnen, durch Wände
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> 6 Drohnen
- **Augment 1, Jäger** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Drohnen jagen 6 s lang weiter
- **Augment 2, Kamikaze** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Drohnen explodieren beim Treffer
- **Munition:** 15 Schuss je Paket, 87 Cr
- **Freischalten:** Schwebe-Mech besitzen, EMP-Puls Stufe 4, Scharfschützengewehr Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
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
- **Freischalten:** Falke besitzen, Leichte Flinte Stufe 3, Leichtes MG Stufe 3, Pilot 5, 4 000 Cr
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Windhose

<img src="img/w-gust.svg" width="40" height="40" alt=""> **Slot 8** · Falke · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 7 | 11 | 16 |
| Reichweite | 90 (11 Felder) | 103 | 120 (15 Felder) |
| Schüsse je Sekunde | 0,4 |  |  |
| Grundwert/s | 2,8 | 4,5 | 6,6 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Wirbel am Ziel, saugt Gegner 2 s an
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> 3 s, stärkerer Sog
- **Augment 1, Sturmzelle** <img src="img/rar-4.svg" height="16" alt="Legendär"> zwei Wirbel
- **Augment 2, Blitzwirbel** <img src="img/rar-4.svg" height="16" alt="Legendär"> der Wirbel blitzt um sich
- **Munition:** 16 Schuss je Paket, 67 Cr
- **Freischalten:** Falke besitzen, Nadelwerfer Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Bombenteppich

<img src="img/w-carpet.svg" width="40" height="40" alt=""> **Slot 9** · Falke · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 15 | 24 | 35 |
| Reichweite | 113 (14 Felder) | 129 | 150 (19 Felder) |
| Schüsse je Sekunde | 0,4 |  |  |
| Grundwert/s | 5,5 | 8,8 | 13 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> 5 Bomben fallen in einer Linie bis zum Ziel
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> 8 Bomben, breiter
- **Augment 1, Brandteppich** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Bomben lassen Feuer zurück
- **Augment 2, Streubomben** <img src="img/rar-5.svg" height="16" alt="Mythisch"> jede Bombe zerfällt in 3
- **Munition:** 12 Schuss je Paket, 87 Cr
- **Freischalten:** Falke besitzen, Windhose Stufe 4, Scharfschützengewehr Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Fangnetz

<img src="img/w-net.svg" width="40" height="40" alt=""> **Slot 7** · Weber · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 5 | 8 | 12 |
| Reichweite | 75 (9,4 Felder) | 86 | 100 (13 Felder) |
| Schüsse je Sekunde | 0,8 |  |  |
| Grundwert/s | 4 | 6,4 | 9,4 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> Netz am Ziel, fesselt Gegner 1,5 s
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> grösseres Netz, Gefesselte nehmen +50 % Schaden
- **Augment 1, Klebenetz** <img src="img/rar-3.svg" height="16" alt="Episch"> Netz bleibt 4 s liegen und bremst
- **Augment 2, Stromnetz** <img src="img/rar-3.svg" height="16" alt="Episch"> Netz steht unter Strom
- **Munition:** 30 Schuss je Paket, 47 Cr
- **Freischalten:** Weber besitzen, Leichte Flinte Stufe 3, Leichtes MG Stufe 3, Pilot 5, 4 000 Cr
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Brutkapseln

<img src="img/w-brood.svg" width="40" height="40" alt=""> **Slot 8** · Weber · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 11 | 18 | 26 |
| Reichweite | 90 (11 Felder) | 103 | 120 (15 Felder) |
| Schüsse je Sekunde | 0,4 |  |  |
| Grundwert/s | 4 | 6,5 | 9,5 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> 3 Kapseln, aus jeder krabbelt ein Spinnling zum Gegner und platzt
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> 5 Kapseln
- **Augment 1, Giftbrut** <img src="img/rar-4.svg" height="16" alt="Legendär"> Spinnlinge hinterlassen Säure
- **Augment 2, Mutterkapsel** <img src="img/rar-4.svg" height="16" alt="Legendär"> ein grosser Spinnling, der 6 s lang beisst
- **Munition:** 16 Schuss je Paket, 67 Cr
- **Freischalten:** Weber besitzen, Fangnetz Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Giftstachel

<img src="img/w-venom.svg" width="40" height="40" alt=""> **Slot 9** · Weber · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 17 | 27 | 40 |
| Reichweite | 128 (16 Felder) | 146 | 170 (21 Felder) |
| Schüsse je Sekunde | 0,5 |  |  |
| Grundwert/s | 9,3 | 15 | 22 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> langer Stachel durchschlägt alle, vergiftet
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> 3 Stacheln im Fächer
- **Augment 1, Lähmgift** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Getroffene erstarren 1 s
- **Augment 2, Seuche** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Gift springt auf 2 Gegner in der Nähe über
- **Munition:** 12 Schuss je Paket, 87 Cr
- **Freischalten:** Weber besitzen, Brutkapseln Stufe 4, Scharfschützengewehr Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Rammhammer

<img src="img/w-hammer.svg" width="40" height="40" alt=""> **Slot 7** · Brecher · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 15 | 24 | 35 |
| Reichweite | 23 (2,8 Felder) | 26 | 30 (3,8 Felder) |
| Schüsse je Sekunde | 1,0 |  |  |
| Grundwert/s | 16 | 25 | 36 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> schwerer Schlag nach vorn, wirft zurück, lähmt kurz
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> breiter, Druckwelle bis weit nach vorn
- **Augment 1, Erdspalte** <img src="img/rar-3.svg" height="16" alt="Episch"> reisst den Boden vor dir auf
- **Augment 2, Doppelschlag** <img src="img/rar-3.svg" height="16" alt="Episch"> zweiter Schlag gleich hinterher
- **Munition:** 40 Schuss je Paket, 47 Cr
- **Freischalten:** Brecher besitzen, Leichte Flinte Stufe 3, Leichtes MG Stufe 3, Pilot 5, 4 000 Cr
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Kettenanker

<img src="img/w-anchor.svg" width="40" height="40" alt=""> **Slot 8** · Brecher · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 13 | 21 | 31 |
| Reichweite | 83 (10 Felder) | 95 | 110 (14 Felder) |
| Schüsse je Sekunde | 0,5 |  |  |
| Grundwert/s | 6,4 | 10 | 15 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> Anker trifft und reisst den Gegner zu dir
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> reisst auch Gegner um das Ziel mit
- **Augment 1, Abrissbirne** <img src="img/rar-4.svg" height="16" alt="Legendär"> Anker kreist 1 s um dich
- **Augment 2, Widerhaken** <img src="img/rar-4.svg" height="16" alt="Legendär"> Gezogene bluten 3 s
- **Munition:** 20 Schuss je Paket, 67 Cr
- **Freischalten:** Brecher besitzen, Rammhammer Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Glutkugel

<img src="img/w-meteor.svg" width="40" height="40" alt=""> **Slot 9** · Brecher · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 20 | 32 | 47 |
| Reichweite | 113 (14 Felder) | 129 | 150 (19 Felder) |
| Schüsse je Sekunde | 0,3 |  |  |
| Grundwert/s | 6,3 | 10 | 15 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> grosse Glutkugel rollt durch alles, Brandspur, Explosion am Ende
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> grösser, längere Brandspur
- **Augment 1, Kernschmelze** <img src="img/rar-5.svg" height="16" alt="Mythisch"> riesige Explosion am Ende
- **Augment 2, Dreifach** <img src="img/rar-5.svg" height="16" alt="Mythisch"> drei kleinere Kugeln im Fächer
- **Munition:** 12 Schuss je Paket, 87 Cr
- **Freischalten:** Brecher besitzen, Kettenanker Stufe 4, Scharfschützengewehr Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr

### Silberstab

<img src="img/w-staff.svg" width="40" height="40" alt=""> **Slot 7** · Quecksilber (Unikat) · <img src="img/rar-1.svg" height="16" alt="Verbessert">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 12 | 19 | 28 |
| Reichweite | 27 (3,4 Felder) | 31 | 36 (4,5 Felder) |
| Schüsse je Sekunde | 1,6 |  |  |
| Grundwert/s | 19 | 31 | 45 |

- **Basis** <img src="img/rar-1.svg" height="16" alt="Verbessert"> weiter Hieb im Halbkreis, stösst Gegner zurück
- **Erweitert** (ab Stufe 5) <img src="img/rar-2.svg" height="16" alt="Selten"> grösserer Bogen, jeder dritte Hieb wirbelt rundum
- **Augment 1, Wirbelstab** <img src="img/rar-3.svg" height="16" alt="Episch"> 3 Wirbel rundum hintereinander
- **Augment 2, Doppelstab** <img src="img/rar-3.svg" height="16" alt="Episch"> nach dem Hieb ein Stoss nach vorn, durchschlägt alles
- **Munition:** 40 Schuss je Paket, 47 Cr
- **Freischalten:** Quecksilber besitzen, Leichte Flinte Stufe 3, Leichtes MG Stufe 3, Pilot 5, 4 000 Cr
- **Stufen 2 bis 10:** 160 · 256 · 410 · 655 · 1 049 · 1 678 · 2 684 · 4 295 · 6 872 Credits, zusammen 18 059 Cr

### Silberbolzen

<img src="img/w-sbolt.svg" width="40" height="40" alt=""> **Slot 8** · Quecksilber (Unikat) · <img src="img/rar-2.svg" height="16" alt="Selten">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 5,5 | 8,8 | 13 |
| Reichweite | 105 (13 Felder) | 121 | 140 (18 Felder) |
| Schüsse je Sekunde | 2,2 |  |  |
| Grundwert/s | 12 | 19 | 28 |

- **Basis** <img src="img/rar-2.svg" height="16" alt="Selten"> 3 Chrombolzen, durchschlagen 2 Gegner
- **Erweitert** (ab Stufe 5) <img src="img/rar-3.svg" height="16" alt="Episch"> durchschlagen 4, Treffer nageln kurz fest
- **Augment 1, Bolzensturm** <img src="img/rar-4.svg" height="16" alt="Legendär"> 6 Bolzen im Fächer
- **Augment 2, Splitterbolzen** <img src="img/rar-4.svg" height="16" alt="Legendär"> Bolzen zerspringen beim Treffer in 3 Splitter
- **Munition:** 30 Schuss je Paket, 67 Cr
- **Freischalten:** Quecksilber besitzen, Silberstab Stufe 4, Pilot 10, 2 Boss-Siege, 6 500 Cr
- **Stufen 2 bis 10:** 235 · 376 · 602 · 963 · 1 540 · 2 464 · 3 943 · 6 308 · 10 093 Credits, zusammen 26 524 Cr

### Zugkette

<img src="img/w-chain.svg" width="40" height="40" alt=""> **Slot 9** · Quecksilber (Unikat) · <img src="img/rar-3.svg" height="16" alt="Episch">

| Wert | Stufe 1 | Stufe 5 | Stufe 10 |
|---|---:|---:|---:|
| Schaden je Treffer | 13 | 21 | 31 |
| Reichweite | 90 (11 Felder) | 103 | 120 (15 Felder) |
| Schüsse je Sekunde | 0,5 |  |  |
| Grundwert/s | 7,1 | 11 | 17 |

- **Basis** <img src="img/rar-3.svg" height="16" alt="Episch"> Kette hakt das Ziel ein und reisst es heran
- **Erweitert** (ab Stufe 5) <img src="img/rar-4.svg" height="16" alt="Legendär"> hakt bis zu 3 Ziele ein
- **Augment 1, Kettensturm** <img src="img/rar-5.svg" height="16" alt="Mythisch"> 6 Ketten rundum
- **Augment 2, Kettenschlag** <img src="img/rar-5.svg" height="16" alt="Mythisch"> Herangerissene schlagen mit einer Druckwelle auf
- **Munition:** 16 Schuss je Paket, 87 Cr
- **Freischalten:** Quecksilber besitzen, Silberbolzen Stufe 4, Scharfschützengewehr Stufe 4, Pilot 14, 3 Boss-Siege, 9 000 Cr
- **Stufen 2 bis 10:** 310 · 496 · 794 · 1 270 · 2 032 · 3 251 · 5 201 · 8 321 · 13 314 Credits, zusammen 34 989 Cr
