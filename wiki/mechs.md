<!-- Erzeugt von scripts/wiki.ts aus den Spieldaten. Nicht von Hand ändern, sondern: npm run wiki -->

# Schiffe

[Start](README.md) · [Sternenkarte](karte.md) · **Schiffe** · [Waffen](waffen.md) · [Werkstatt](werkstatt.md) · [Module](module.md) · [Pilot](pilot.md) · [Gegner](gegner.md) · [Beute](beute.md) · [Welten](welten.md) · [Läufe](laeufe.md) · [Erfolge](erfolge.md) · [Kampfregeln](kampf.md) · [English](en/mechs.md)

Jedes Schiff fliegt anders, bringt sein eigenes Bordgeschütz mit, hat 3 eigene Systeme, die von selbst feuern, und eine eigene Verwandlung. Das Bordgeschütz tauschst du im Hangar je Schiff gegen ein anderes, das du freigeschaltet hast.

## Vergleich

|  | Schiff | Bewegung | Leben (Stufe 1 → 10) | Tempo (1 → 10) | Schild | Ausweichen | Preis | Bordgeschütz | Systeme |
|---|---|---|---:|---:|---:|---|---:|---|---|
| <img src="img/mech-android-1.png" width="56" alt=""> | [Schwinge](mechs.md#schwinge) | wendig | 60 → 103 | 58 → 66 | 3 s | alle 0,5 s | 3 Baupläne | [Impulslaser](waffen.md#impulslaser) | [Lichtbogen](waffen.md#lichtbogen), [Hartlicht-Klingen](waffen.md#hartlicht-klingen), [Satellitenschlag](waffen.md#satellitenschlag) |
| <img src="img/mech-rover-1.png" width="56" alt=""> | [Kanonenboot](mechs.md#kanonenboot) | träge | 96 → 165 | 66 → 75 | 3 s | alle 1,1 s | 3 Baupläne | [Massetreiber](waffen.md#massetreiber) | [Sprengkapsel](waffen.md#sprengkapsel), [Druckwelle](waffen.md#druckwelle), [Ätzbombe](waffen.md#ätzbombe) |
| <img src="img/mech-hover-1.png" width="56" alt=""> | [Träger](mechs.md#träger) | gleitet | 72 → 124 | 60 → 68 | 2,4 s | alle 0,75 s | 4 Baupläne | [Ionenrepetierer](waffen.md#ionenrepetierer) | [Magnetminen](waffen.md#magnetminen), [EMP-Puls](waffen.md#emp-puls), [Drohnenschwarm](waffen.md#drohnenschwarm) |
| <img src="img/mech-falcon-1.png" width="56" alt=""> | [Falke](mechs.md#falke) | rast | 55 → 95 | 68 → 77 | 2,6 s | alle 0,6 s | 4 Baupläne, nach dem Erfolg [Bosskenner](erfolge.md) | [Spulenkanone](waffen.md#spulenkanone) | [Nadelwerfer](waffen.md#nadelwerfer), [Schwerkraftsenke](waffen.md#schwerkraftsenke), [Sprengkette](waffen.md#sprengkette) |
| <img src="img/mech-weaver-1.png" width="56" alt=""> | [Weber](mechs.md#weber) | huscht | 81 → 139 | 60 → 68 | 3 s | alle 0,7 s | 4 Baupläne, nach dem Erfolg [Spurensucher](erfolge.md) | [Plasmawerfer](waffen.md#plasmawerfer) | [Fangnetz](waffen.md#fangnetz), [Brutkapseln](waffen.md#brutkapseln), [Ätzstachel](waffen.md#ätzstachel) |
| <img src="img/mech-breaker-1.png" width="56" alt=""> | [Brecher](mechs.md#brecher) | wuchtig | 126 → 217 | 50 → 57 | 3,4 s | alle 1 s | 5 Baupläne, nach dem Erfolg [Flottille](erfolge.md) | [Schrapnellwerfer](waffen.md#schrapnellwerfer) | [Rammsporn](waffen.md#rammsporn), [Fangharpune](waffen.md#fangharpune), [Glutkugel](waffen.md#glutkugel) |
| <img src="img/mech-driller-1.png" width="56" alt=""> | [Bohrer](mechs.md#bohrer) | taucht | 90 → 155 | 56 → 64 | 3 s | alle 1,3 s | 5 Baupläne, nach dem Erfolg [Tiefbohrung](erfolge.md) | [Plasmaschneider](waffen.md#plasmaschneider) | [Bohrkopf](waffen.md#bohrkopf), [Kristalldorn](waffen.md#kristalldorn), [Subraum-Mine](waffen.md#subraum-mine) |
| <img src="img/mech-bastion-1.png" width="56" alt=""> | [Bastion](mechs.md#bastion) | treibt | 114 → 196 | 48 → 54 | 3,6 s | alle 1,2 s | 5 Baupläne, nach dem Erfolg [Stellung halten](erfolge.md) | [Torpedowerfer](waffen.md#torpedowerfer) | [Wachsatellit](waffen.md#wachsatellit), [Belagerungsgeschütz](waffen.md#belagerungsgeschütz), [Schildwand](waffen.md#schildwand) |
| <img src="img/mech-cryo-1.png" width="56" alt=""> | [Kryo](mechs.md#kryo) | driftet | 69 → 119 | 60 → 68 | 3 s | alle 0,7 s | 5 Baupläne, nach dem Erfolg [Kaltblütig](erfolge.md) | [Partikelkanone](waffen.md#partikelkanone) | [Frostlanze](waffen.md#frostlanze), [Eissplitter](waffen.md#eissplitter), [Kältefeld](waffen.md#kältefeld) |
| <img src="img/mech-prism-1.png" width="56" alt=""> | [Prisma](mechs.md#prisma) | springt | 63 → 108 | 62 → 70 | 2,6 s | alle 0,9 s | 5 Baupläne, nach dem Erfolg [Lichtblick](erfolge.md) | [Rotationslaser](waffen.md#rotationslaser) | [Lichtstrahl](waffen.md#lichtstrahl), [Spiegelscheibe](waffen.md#spiegelscheibe), [Brennglas](waffen.md#brennglas) |

Das erste Schiff bekommst du geschenkt, jedes weitere kostet den Preis. Leben ist schon mit dem Spieler-Faktor ×0,6 gerechnet (siehe [Kampfregeln](kampf.md)).

## Schiffsstufen

Jedes Schiff hat eigene Stufen 1 bis 10. Jede Stufe gibt 8 % Leben und 1,5 % Tempo. Ab Stufe 4 trägt das Schiff erste Panzerteile, ab Stufe 8 die volle Panzerung.

| Stufe | Leben | Tempo | Preis dieser Stufe | Summe | Aussehen |
|---:|---:|---:|---:|---:|---|
| 1 | +0 % | +0 % | – | – | schlank |
| 2 | +8 % | +1,5 % | 400 Cr | 400 Cr | schlank |
| 3 | +16 % | +3 % | 640 Cr | 1 040 Cr | schlank |
| 4 | +24 % | +4,5 % | 1 024 Cr | 2 064 Cr | erste Panzerteile |
| 5 | +32 % | +6 % | 1 638 Cr | 3 702 Cr | erste Panzerteile |
| 6 | +40 % | +7,5 % | 2 621 Cr | 6 323 Cr | erste Panzerteile |
| 7 | +48 % | +9 % | 4 194 Cr | 10 517 Cr | erste Panzerteile |
| 8 | +56 % | +10,5 % | 6 711 Cr | 17 228 Cr | volle Panzerung |
| 9 | +64 % | +12 % | 10 737 Cr | 27 965 Cr | volle Panzerung |
| 10 | +72 % | +13,5 % | 17 180 Cr | 45 145 Cr | volle Panzerung |

## Schwinge

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Klingenform |
|---|---|---|---|
| <img src="img/mech-android-1.png" width="150" alt=""> | <img src="img/mech-android-4.png" width="150" alt=""> | <img src="img/mech-android-8.png" width="150" alt=""> | <img src="img/mech-android-u.png" width="150" alt=""> |

Leichter Jäger, dreht sofort, kurze Schubstösse zum Ausweichen.

| Wert |  |
|---|---|
| Leben | 60 auf Stufe 1, 103 auf Stufe 10 |
| Tempo | 58 auf Stufe 1, 66 auf Stufe 10 |
| Wenden | sofort |
| Haftung | voll |
| Schild | 3 s |
| Ausweichen | 0,22 s lang, alle 0,5 s |
| Preis | 3 Baupläne |

**Bordgeschütz ab Werft:** <img src="img/w-pistol.svg" width="16" height="16" alt=""> [Impulslaser](waffen.md#impulslaser)

**Systeme:** <img src="img/w-tesla.svg" width="16" height="16" alt=""> [Lichtbogen](waffen.md#lichtbogen) · <img src="img/w-blades.svg" width="16" height="16" alt=""> [Hartlicht-Klingen](waffen.md#hartlicht-klingen) · <img src="img/w-orbital.svg" width="16" height="16" alt=""> [Satellitenschlag](waffen.md#satellitenschlag)

**Verwandlung Klingenform:** Lichtklingen fahren aus, Lichtbögen springen von selbst auf Sonden. Dauer 5 s, danach 34 s Abklingzeit, Dauerattacke alle 0,45 s. Bordgeschütz und Systeme feuern dabei schneller, siehe [Kampfregeln](kampf.md#verwandlung).

## Kanonenboot

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Belagerung |
|---|---|---|---|
| <img src="img/mech-rover-1.png" width="150" alt=""> | <img src="img/mech-rover-4.png" width="150" alt=""> | <img src="img/mech-rover-8.png" width="150" alt=""> | <img src="img/mech-rover-u.png" width="150" alt=""> |

Schwer gepanzert, dreht träge, rammt beim Schubstoss.

| Wert |  |
|---|---|
| Leben | 96 auf Stufe 1, 165 auf Stufe 10 |
| Tempo | 66 auf Stufe 1, 75 auf Stufe 10 |
| Wenden | 4,5 rad/s |
| Haftung | voll |
| Schild | 3 s |
| Ausweichen | 0,4 s lang, alle 1,1 s |
| Preis | 3 Baupläne |

**Bordgeschütz ab Werft:** <img src="img/w-slug.svg" width="16" height="16" alt=""> [Massetreiber](waffen.md#massetreiber)

**Systeme:** <img src="img/w-grenade.svg" width="16" height="16" alt=""> [Sprengkapsel](waffen.md#sprengkapsel) · <img src="img/w-shock.svg" width="16" height="16" alt=""> [Druckwelle](waffen.md#druckwelle) · <img src="img/w-acid.svg" width="16" height="16" alt=""> [Ätzbombe](waffen.md#ätzbombe)

**Verwandlung Belagerung:** fährt Werfer aus, Sprengkapseln hageln auf alles in Reichweite. Dauer 5 s, danach 36 s Abklingzeit, Dauerattacke alle 0,5 s. Bordgeschütz und Systeme feuern dabei schneller, siehe [Kampfregeln](kampf.md#verwandlung).

## Träger

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Schwarmträger |
|---|---|---|---|
| <img src="img/mech-hover-1.png" width="150" alt=""> | <img src="img/mech-hover-4.png" width="150" alt=""> | <img src="img/mech-hover-8.png" width="150" alt=""> | <img src="img/mech-hover-u.png" width="150" alt=""> |

Drohnenträger, gleitet lange nach.

| Wert |  |
|---|---|
| Leben | 72 auf Stufe 1, 124 auf Stufe 10 |
| Tempo | 60 auf Stufe 1, 68 auf Stufe 10 |
| Wenden | 9 rad/s |
| Haftung | 22 % (gleitet) |
| Schild | 2,4 s |
| Ausweichen | 0,26 s lang, alle 0,75 s |
| Preis | 4 Baupläne |

**Bordgeschütz ab Werft:** <img src="img/w-lmg.svg" width="16" height="16" alt=""> [Ionenrepetierer](waffen.md#ionenrepetierer)

**Systeme:** <img src="img/w-mines.svg" width="16" height="16" alt=""> [Magnetminen](waffen.md#magnetminen) · <img src="img/w-emp.svg" width="16" height="16" alt=""> [EMP-Puls](waffen.md#emp-puls) · <img src="img/w-swarm.svg" width="16" height="16" alt=""> [Drohnenschwarm](waffen.md#drohnenschwarm)

**Verwandlung Schwarmträger:** Ring aus Drohnenbuchten, laufend neue Jagddrohnen. Dauer 5 s, danach 35 s Abklingzeit, Dauerattacke alle 0,55 s. Bordgeschütz und Systeme feuern dabei schneller, siehe [Kampfregeln](kampf.md#verwandlung).

## Falke

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Jagdflug |
|---|---|---|---|
| <img src="img/mech-falcon-1.png" width="150" alt=""> | <img src="img/mech-falcon-4.png" width="150" alt=""> | <img src="img/mech-falcon-8.png" width="150" alt=""> | <img src="img/mech-falcon-u.png" width="150" alt=""> |

Abfangjäger, sehr schnell, wenig Panzerung, Nachbrenner als Ausweichen.

| Wert |  |
|---|---|
| Leben | 55 auf Stufe 1, 95 auf Stufe 10 |
| Tempo | 68 auf Stufe 1, 77 auf Stufe 10 |
| Wenden | 11 rad/s |
| Haftung | 45 % (gleitet) |
| Schild | 2,6 s |
| Ausweichen | 0,24 s lang, alle 0,6 s |
| Preis | 4 Baupläne |
| Freischalten | Erfolg [Bosskenner](erfolge.md): Besiege 3 Bosse |

**Bordgeschütz ab Werft:** <img src="img/w-rifle.svg" width="16" height="16" alt=""> [Spulenkanone](waffen.md#spulenkanone)

**Systeme:** <img src="img/w-needle.svg" width="16" height="16" alt=""> [Nadelwerfer](waffen.md#nadelwerfer) · <img src="img/w-gust.svg" width="16" height="16" alt=""> [Schwerkraftsenke](waffen.md#schwerkraftsenke) · <img src="img/w-carpet.svg" width="16" height="16" alt=""> [Sprengkette](waffen.md#sprengkette)

**Verwandlung Jagdflug:** Schwingen klappen aus, Nadelsalven auf alles in der Nähe. Dauer 5 s, danach 34 s Abklingzeit, Dauerattacke alle 0,4 s. Bordgeschütz und Systeme feuern dabei schneller, siehe [Kampfregeln](kampf.md#verwandlung).

## Weber

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Brutmutter |
|---|---|---|---|
| <img src="img/mech-weaver-1.png" width="150" alt=""> | <img src="img/mech-weaver-4.png" width="150" alt=""> | <img src="img/mech-weaver-8.png" width="150" alt=""> | <img src="img/mech-weaver-u.png" width="150" alt=""> |

Netzleger, säurefest, schneller Satz als Ausweichen. Besonderheiten: Säure und Brand am Boden schaden nicht.

| Wert |  |
|---|---|
| Leben | 81 auf Stufe 1, 139 auf Stufe 10 |
| Tempo | 60 auf Stufe 1, 68 auf Stufe 10 |
| Wenden | sofort |
| Haftung | voll |
| Schild | 3 s |
| Ausweichen | 0,3 s lang, alle 0,7 s |
| Preis | 4 Baupläne |
| Freischalten | Erfolg [Spurensucher](erfolge.md): Zerstöre 50 Elite-Gegner |

**Bordgeschütz ab Werft:** <img src="img/w-plasma.svg" width="16" height="16" alt=""> [Plasmawerfer](waffen.md#plasmawerfer)

**Systeme:** <img src="img/w-net.svg" width="16" height="16" alt=""> [Fangnetz](waffen.md#fangnetz) · <img src="img/w-brood.svg" width="16" height="16" alt=""> [Brutkapseln](waffen.md#brutkapseln) · <img src="img/w-venom.svg" width="16" height="16" alt=""> [Ätzstachel](waffen.md#ätzstachel)

**Verwandlung Brutmutter:** Brutsack am Rumpf, laufend neue Schwärmer. Dauer 5 s, danach 36 s Abklingzeit, Dauerattacke alle 0,5 s. Bordgeschütz und Systeme feuern dabei schneller, siehe [Kampfregeln](kampf.md#verwandlung).

## Brecher

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Bollwerk |
|---|---|---|---|
| <img src="img/mech-breaker-1.png" width="150" alt=""> | <img src="img/mech-breaker-4.png" width="150" alt=""> | <img src="img/mech-breaker-8.png" width="150" alt=""> | <img src="img/mech-breaker-u.png" width="150" alt=""> |

Rammschiff, sehr schwer, nimmt 15 % weniger Schaden, Ausweichen ist ein Rammstoss. Besonderheiten: nimmt 15 % weniger Schaden.

| Wert |  |
|---|---|
| Leben | 126 auf Stufe 1, 217 auf Stufe 10 |
| Tempo | 50 auf Stufe 1, 57 auf Stufe 10 |
| Wenden | 6 rad/s |
| Haftung | voll |
| Schild | 3,4 s |
| Ausweichen | 0,3 s lang, alle 1 s |
| Preis | 5 Baupläne |
| Freischalten | Erfolg [Flottille](erfolge.md): Besitze 3 Schiffe |

**Bordgeschütz ab Werft:** <img src="img/w-shotgun.svg" width="16" height="16" alt=""> [Schrapnellwerfer](waffen.md#schrapnellwerfer)

**Systeme:** <img src="img/w-hammer.svg" width="16" height="16" alt=""> [Rammsporn](waffen.md#rammsporn) · <img src="img/w-anchor.svg" width="16" height="16" alt=""> [Fangharpune](waffen.md#fangharpune) · <img src="img/w-meteor.svg" width="16" height="16" alt=""> [Glutkugel](waffen.md#glutkugel)

**Verwandlung Bollwerk:** Panzerplatten und Glutofen, laufend Druckwellen um das Schiff. Dauer 5,5 s, danach 37 s Abklingzeit, Dauerattacke alle 0,7 s. Bordgeschütz und Systeme feuern dabei schneller, siehe [Kampfregeln](kampf.md#verwandlung).

## Bohrer

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Kristallsturm |
|---|---|---|---|
| <img src="img/mech-driller-1.png" width="150" alt=""> | <img src="img/mech-driller-4.png" width="150" alt=""> | <img src="img/mech-driller-8.png" width="150" alt=""> | <img src="img/mech-driller-u.png" width="150" alt=""> |

Bergbauschiff, taucht beim Ausweichen in den Subraum, dort unverwundbar, bricht mit einer Schockwelle wieder aus.

| Wert |  |
|---|---|
| Leben | 90 auf Stufe 1, 155 auf Stufe 10 |
| Tempo | 56 auf Stufe 1, 64 auf Stufe 10 |
| Wenden | sofort |
| Haftung | voll |
| Schild | 3 s |
| Ausweichen | 0,5 s lang, alle 1,3 s |
| Preis | 5 Baupläne |
| Freischalten | Erfolg [Tiefbohrung](erfolge.md): Erreiche Sektor 30 |

**Bordgeschütz ab Werft:** <img src="img/w-saw.svg" width="16" height="16" alt=""> [Plasmaschneider](waffen.md#plasmaschneider)

**Systeme:** <img src="img/w-drill.svg" width="16" height="16" alt=""> [Bohrkopf](waffen.md#bohrkopf) · <img src="img/w-spike.svg" width="16" height="16" alt=""> [Kristalldorn](waffen.md#kristalldorn) · <img src="img/w-tmine.svg" width="16" height="16" alt=""> [Subraum-Mine](waffen.md#subraum-mine)

**Verwandlung Kristallsturm:** Kristalldornen brechen laufend bei Sonden in der Nähe aus. Dauer 5 s, danach 35 s Abklingzeit, Dauerattacke alle 0,5 s. Bordgeschütz und Systeme feuern dabei schneller, siehe [Kampfregeln](kampf.md#verwandlung).

## Bastion

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Festung |
|---|---|---|---|
| <img src="img/mech-bastion-1.png" width="150" alt=""> | <img src="img/mech-bastion-4.png" width="150" alt=""> | <img src="img/mech-bastion-8.png" width="150" alt=""> | <img src="img/mech-bastion-u.png" width="150" alt=""> |

Fliegende Festung, langsam, setzt Wachsatelliten aus. Treibt sie kurz still, verankert sie sich: +30 % Schaden, 30 % weniger Schaden genommen.

| Wert |  |
|---|---|
| Leben | 114 auf Stufe 1, 196 auf Stufe 10 |
| Tempo | 48 auf Stufe 1, 54 auf Stufe 10 |
| Wenden | sofort |
| Haftung | voll |
| Schild | 3,6 s |
| Ausweichen | 0,25 s lang, alle 1,2 s |
| Preis | 5 Baupläne |
| Freischalten | Erfolg [Stellung halten](erfolge.md): Besiege 5 Bosse |

**Bordgeschütz ab Werft:** <img src="img/w-rocket.svg" width="16" height="16" alt=""> [Torpedowerfer](waffen.md#torpedowerfer)

**Systeme:** <img src="img/w-turret.svg" width="16" height="16" alt=""> [Wachsatellit](waffen.md#wachsatellit) · <img src="img/w-mortar.svg" width="16" height="16" alt=""> [Belagerungsgeschütz](waffen.md#belagerungsgeschütz) · <img src="img/w-wall.svg" width="16" height="16" alt=""> [Schildwand](waffen.md#schildwand)

**Verwandlung Festung:** Geschütze feuern von selbst auf die nächsten Sonden, Wachsatelliten schiessen doppelt so schnell. Dauer 5,5 s, danach 37 s Abklingzeit, Dauerattacke alle 0,6 s. Bordgeschütz und Systeme feuern dabei schneller, siehe [Kampfregeln](kampf.md#verwandlung).

## Kryo

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Eiszeit |
|---|---|---|---|
| <img src="img/mech-cryo-1.png" width="150" alt=""> | <img src="img/mech-cryo-4.png" width="150" alt=""> | <img src="img/mech-cryo-8.png" width="150" alt=""> | <img src="img/mech-cryo-u.png" width="150" alt=""> |

Kometenschiff, kühlt mit jedem Treffer. Gefrorene nehmen mehr Schaden und zerspringen. Ausweichen hinterlässt eine Eisspur.

| Wert |  |
|---|---|
| Leben | 69 auf Stufe 1, 119 auf Stufe 10 |
| Tempo | 60 auf Stufe 1, 68 auf Stufe 10 |
| Wenden | sofort |
| Haftung | 50 % (gleitet) |
| Schild | 3 s |
| Ausweichen | 0,3 s lang, alle 0,7 s |
| Preis | 5 Baupläne |
| Freischalten | Erfolg [Kaltblütig](erfolge.md): Zerstöre 100 Elite-Gegner |

**Bordgeschütz ab Werft:** <img src="img/w-sniper.svg" width="16" height="16" alt=""> [Partikelkanone](waffen.md#partikelkanone)

**Systeme:** <img src="img/w-frost.svg" width="16" height="16" alt=""> [Frostlanze](waffen.md#frostlanze) · <img src="img/w-shard.svg" width="16" height="16" alt=""> [Eissplitter](waffen.md#eissplitter) · <img src="img/w-cold.svg" width="16" height="16" alt=""> [Kältefeld](waffen.md#kältefeld)

**Verwandlung Eiszeit:** Kältewellen kühlen alles in der Nähe, Eissplitter fliegen rundum. Dauer 5 s, danach 35 s Abklingzeit, Dauerattacke alle 0,5 s. Bordgeschütz und Systeme feuern dabei schneller, siehe [Kampfregeln](kampf.md#verwandlung).

## Prisma

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Lichtkrone |
|---|---|---|---|
| <img src="img/mech-prism-1.png" width="150" alt=""> | <img src="img/mech-prism-4.png" width="150" alt=""> | <img src="img/mech-prism-8.png" width="150" alt=""> | <img src="img/mech-prism-u.png" width="150" alt=""> |

Lichtsegler, Lichtsprung statt Ausweichen, Spiegeldrohnen lenken Strahlen um.

| Wert |  |
|---|---|
| Leben | 63 auf Stufe 1, 108 auf Stufe 10 |
| Tempo | 62 auf Stufe 1, 70 auf Stufe 10 |
| Wenden | sofort |
| Haftung | 60 % (gleitet) |
| Schild | 2,6 s |
| Ausweichen | 0,12 s lang, alle 0,9 s |
| Preis | 5 Baupläne |
| Freischalten | Erfolg [Lichtblick](erfolge.md): Besitze 5 Schiffe |

**Bordgeschütz ab Werft:** <img src="img/w-gatling.svg" width="16" height="16" alt=""> [Rotationslaser](waffen.md#rotationslaser)

**Systeme:** <img src="img/w-beam.svg" width="16" height="16" alt=""> [Lichtstrahl](waffen.md#lichtstrahl) · <img src="img/w-mirror.svg" width="16" height="16" alt=""> [Spiegelscheibe](waffen.md#spiegelscheibe) · <img src="img/w-lens.svg" width="16" height="16" alt=""> [Brennglas](waffen.md#brennglas)

**Verwandlung Lichtkrone:** Strahlen schiessen von selbst auf die nächsten 3 Sonden, Spiegel lenken mit. Dauer 5 s, danach 35 s Abklingzeit, Dauerattacke alle 0,35 s. Bordgeschütz und Systeme feuern dabei schneller, siehe [Kampfregeln](kampf.md#verwandlung).
