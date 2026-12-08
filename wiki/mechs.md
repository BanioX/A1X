<!-- Erzeugt von scripts/wiki.ts aus den Spieldaten. Nicht von Hand ändern, sondern: npm run wiki -->

# Mechs

[Start](README.md) · **Mechs** · [Waffen](waffen.md) · [Werkstatt](werkstatt.md) · [Module](module.md) · [Pilot](pilot.md) · [Gegner](gegner.md) · [Beute](beute.md) · [Welten](welten.md) · [Läufe](laeufe.md) · [Erfolge](erfolge.md) · [Kampfregeln](kampf.md)

Jeder Mech bewegt sich anders, hat 3 eigene Waffen (Slot 7, 8, 9) und eine eigene Verwandlung. Die Waffen auf Slot 1 bis 6 teilen sich alle Mechs.

## Vergleich

|  | Mech | Bewegung | Leben (Stufe 1 → 10) | Tempo (1 → 10) | Schild | Ausweichen | Preis | Eigene Waffen |
|---|---|---|---:|---:|---:|---|---:|---|
| <img src="img/mech-android-1.png" width="56" alt=""> | [Android](mechs.md#android) | läuft | 50 → 86 | 58 → 66 | 3 s | alle 0,5 s | 3 Baupläne | [Tesla-Bogen](waffen.md#tesla-bogen), [Klingensturm](waffen.md#klingensturm), [Orbitalschlag](waffen.md#orbitalschlag) |
| <img src="img/mech-rover-1.png" width="56" alt=""> | [Radpanzer](mechs.md#radpanzer) | rollt | 80 → 138 | 66 → 75 | 3 s | alle 1,1 s | 3 Baupläne | [Granatwerfer](waffen.md#granatwerfer), [Schockwelle](waffen.md#schockwelle), [Säure-Plasmabombe](waffen.md#säure-plasmabombe) |
| <img src="img/mech-hover-1.png" width="56" alt=""> | [Schwebe-Mech](mechs.md#schwebe-mech) | schwebt | 60 → 103 | 60 → 68 | 2,4 s | alle 0,75 s | 4 Baupläne | [Magnetminen](waffen.md#magnetminen), [EMP-Puls](waffen.md#emp-puls), [Drohnenschwarm](waffen.md#drohnenschwarm) |
| <img src="img/mech-falcon-1.png" width="56" alt=""> | [Falke](mechs.md#falke) | fliegt | 46 → 79 | 68 → 77 | 2,6 s | alle 0,6 s | 4 Baupläne, nach dem Erfolg [Bosskenner](erfolge.md) | [Nadelwerfer](waffen.md#nadelwerfer), [Windhose](waffen.md#windhose), [Bombenteppich](waffen.md#bombenteppich) |
| <img src="img/mech-weaver-1.png" width="56" alt=""> | [Weber](mechs.md#weber) | krabbelt | 68 → 116 | 60 → 68 | 3 s | alle 0,7 s | 4 Baupläne, nach dem Erfolg [Spurensucher](erfolge.md) | [Fangnetz](waffen.md#fangnetz), [Brutkapseln](waffen.md#brutkapseln), [Giftstachel](waffen.md#giftstachel) |
| <img src="img/mech-breaker-1.png" width="56" alt=""> | [Brecher](mechs.md#brecher) | stampft | 105 → 181 | 50 → 57 | 3,4 s | alle 1 s | 5 Baupläne, nach dem Erfolg [Fuhrpark](erfolge.md) | [Rammhammer](waffen.md#rammhammer), [Kettenanker](waffen.md#kettenanker), [Glutkugel](waffen.md#glutkugel) |
| <img src="img/mech-driller-1.png" width="56" alt=""> | [Bohrer](mechs.md#bohrer) | gräbt | 75 → 129 | 56 → 64 | 3 s | alle 1,3 s | 5 Baupläne, nach dem Erfolg [Tiefbohrung](erfolge.md) | [Bohrkopf](waffen.md#bohrkopf), [Erdstachel](waffen.md#erdstachel), [Tunnelmine](waffen.md#tunnelmine) |
| <img src="img/mech-bastion-1.png" width="56" alt=""> | [Bastion](mechs.md#bastion) | stapft | 95 → 163 | 48 → 54 | 3,6 s | alle 1,2 s | 5 Baupläne, nach dem Erfolg [Stellung halten](erfolge.md) | [Wachturm](waffen.md#wachturm), [Mörser](waffen.md#mörser), [Schutzwall](waffen.md#schutzwall) |
| <img src="img/mech-cryo-1.png" width="56" alt=""> | [Kryo](mechs.md#kryo) | schlittert | 58 → 99 | 60 → 68 | 3 s | alle 0,7 s | 5 Baupläne, nach dem Erfolg [Kaltblütig](erfolge.md) | [Frostlanze](waffen.md#frostlanze), [Eissplitter](waffen.md#eissplitter), [Kältefeld](waffen.md#kältefeld) |
| <img src="img/mech-prism-1.png" width="56" alt=""> | [Prisma](mechs.md#prisma) | gleitet | 53 → 90 | 62 → 70 | 2,6 s | alle 0,9 s | 5 Baupläne, nach dem Erfolg [Lichtblick](erfolge.md) | [Lichtstrahl](waffen.md#lichtstrahl), [Spiegelscheibe](waffen.md#spiegelscheibe), [Brennglas](waffen.md#brennglas) |
| <img src="img/mech-liquid-1.png" width="56" alt=""> | [Silver](mechs.md#silver) | fliesst | 65 → 112 | 62 → 70 | Pfütze | alle 0,55 s | Unikat | [Silberstab](waffen.md#silberstab), [Silberbolzen](waffen.md#silberbolzen), [Zugkette](waffen.md#zugkette) |

Den ersten Mech bekommst du geschenkt, jeder weitere kostet den Preis. Leben ist schon mit dem Spieler-Faktor ×0,5 gerechnet (siehe [Kampfregeln](kampf.md)).

## Mech-Stufen

Jeder Mech hat eigene Stufen 1 bis 10. Jede Stufe gibt 8 % Leben und 1,5 % Tempo. Ab Stufe 4 trägt der Mech erste Panzerteile, ab Stufe 8 die volle Panzerung.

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

## Android

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Klingenform |
|---|---|---|---|
| <img src="img/mech-android-1.png" width="150" alt=""> | <img src="img/mech-android-4.png" width="150" alt=""> | <img src="img/mech-android-8.png" width="150" alt=""> | <img src="img/mech-android-u.png" width="150" alt=""> |

Läuft, wendig, schnelle Ausweichschritte.

| Wert |  |
|---|---|
| Leben | 50 auf Stufe 1, 86 auf Stufe 10 |
| Tempo | 58 auf Stufe 1, 66 auf Stufe 10 |
| Wenden | sofort |
| Haftung | voll |
| Schild | 3 s |
| Ausweichen | 0,22 s lang, alle 0,5 s |
| Preis | 3 Baupläne |

**Eigene Waffen:** Slot 7 <img src="img/w-tesla.svg" width="16" height="16" alt=""> [Tesla-Bogen](waffen.md#tesla-bogen) · Slot 8 <img src="img/w-blades.svg" width="16" height="16" alt=""> [Klingensturm](waffen.md#klingensturm) · Slot 9 <img src="img/w-orbital.svg" width="16" height="16" alt=""> [Orbitalschlag](waffen.md#orbitalschlag)

**Verwandlung Klingenform:** Lichtklingen am Rücken, Blitze springen von selbst auf Gegner. Dauer 5 s, danach 34 s Abklingzeit, Dauerattacke alle 0,45 s. Dazu feuert die zuvor gewählte Waffe mit, siehe [Kampfregeln](kampf.md#verwandlung).

## Radpanzer

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Belagerung |
|---|---|---|---|
| <img src="img/mech-rover-1.png" width="150" alt=""> | <img src="img/mech-rover-4.png" width="150" alt=""> | <img src="img/mech-rover-8.png" width="150" alt=""> | <img src="img/mech-rover-u.png" width="150" alt=""> |

Rollt, viel Panzerung, rammt beim Ausweichen.

| Wert |  |
|---|---|
| Leben | 80 auf Stufe 1, 138 auf Stufe 10 |
| Tempo | 66 auf Stufe 1, 75 auf Stufe 10 |
| Wenden | 4,5 rad/s |
| Haftung | voll |
| Schild | 3 s |
| Ausweichen | 0,4 s lang, alle 1,1 s |
| Preis | 3 Baupläne |

**Eigene Waffen:** Slot 7 <img src="img/w-grenade.svg" width="16" height="16" alt=""> [Granatwerfer](waffen.md#granatwerfer) · Slot 8 <img src="img/w-shock.svg" width="16" height="16" alt=""> [Schockwelle](waffen.md#schockwelle) · Slot 9 <img src="img/w-acid.svg" width="16" height="16" alt=""> [Säure-Plasmabombe](waffen.md#säure-plasmabombe)

**Verwandlung Belagerung:** fährt Werfer aus, Granaten hageln auf alles in Reichweite. Dauer 5 s, danach 36 s Abklingzeit, Dauerattacke alle 0,5 s. Dazu feuert die zuvor gewählte Waffe mit, siehe [Kampfregeln](kampf.md#verwandlung).

## Schwebe-Mech

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Schwarmträger |
|---|---|---|---|
| <img src="img/mech-hover-1.png" width="150" alt=""> | <img src="img/mech-hover-4.png" width="150" alt=""> | <img src="img/mech-hover-8.png" width="150" alt=""> | <img src="img/mech-hover-u.png" width="150" alt=""> |

Gleitet, schwebt über Abgründe. Besonderheiten: schwebt über Abgründe.

| Wert |  |
|---|---|
| Leben | 60 auf Stufe 1, 103 auf Stufe 10 |
| Tempo | 60 auf Stufe 1, 68 auf Stufe 10 |
| Wenden | 9 rad/s |
| Haftung | 22 % (gleitet) |
| Schild | 2,4 s |
| Ausweichen | 0,26 s lang, alle 0,75 s |
| Preis | 4 Baupläne |

**Eigene Waffen:** Slot 7 <img src="img/w-mines.svg" width="16" height="16" alt=""> [Magnetminen](waffen.md#magnetminen) · Slot 8 <img src="img/w-emp.svg" width="16" height="16" alt=""> [EMP-Puls](waffen.md#emp-puls) · Slot 9 <img src="img/w-swarm.svg" width="16" height="16" alt=""> [Drohnenschwarm](waffen.md#drohnenschwarm)

**Verwandlung Schwarmträger:** Ring aus Drohnenbuchten, laufend neue Jagddrohnen. Dauer 5 s, danach 35 s Abklingzeit, Dauerattacke alle 0,55 s. Dazu feuert die zuvor gewählte Waffe mit, siehe [Kampfregeln](kampf.md#verwandlung).

## Falke

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Überschall |
|---|---|---|---|
| <img src="img/mech-falcon-1.png" width="150" alt=""> | <img src="img/mech-falcon-4.png" width="150" alt=""> | <img src="img/mech-falcon-8.png" width="150" alt=""> | <img src="img/mech-falcon-u.png" width="150" alt=""> |

Fliegt, sehr schnell, wenig Panzerung, Düsenstoss als Ausweichen. Besonderheiten: schwebt über Abgründe.

| Wert |  |
|---|---|
| Leben | 46 auf Stufe 1, 79 auf Stufe 10 |
| Tempo | 68 auf Stufe 1, 77 auf Stufe 10 |
| Wenden | 11 rad/s |
| Haftung | 45 % (gleitet) |
| Schild | 2,6 s |
| Ausweichen | 0,24 s lang, alle 0,6 s |
| Preis | 4 Baupläne |
| Freischalten | Erfolg [Bosskenner](erfolge.md): Besiege 3 Bosse |

**Eigene Waffen:** Slot 7 <img src="img/w-needle.svg" width="16" height="16" alt=""> [Nadelwerfer](waffen.md#nadelwerfer) · Slot 8 <img src="img/w-gust.svg" width="16" height="16" alt=""> [Windhose](waffen.md#windhose) · Slot 9 <img src="img/w-carpet.svg" width="16" height="16" alt=""> [Bombenteppich](waffen.md#bombenteppich)

**Verwandlung Überschall:** Schwingen klappen aus, Nadelsalven auf alles in der Nähe. Dauer 5 s, danach 34 s Abklingzeit, Dauerattacke alle 0,4 s. Dazu feuert die zuvor gewählte Waffe mit, siehe [Kampfregeln](kampf.md#verwandlung).

## Weber

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Brutmutter |
|---|---|---|---|
| <img src="img/mech-weaver-1.png" width="150" alt=""> | <img src="img/mech-weaver-4.png" width="150" alt=""> | <img src="img/mech-weaver-8.png" width="150" alt=""> | <img src="img/mech-weaver-u.png" width="150" alt=""> |

Krabbelt, säurefest, springt beim Ausweichen über Abgründe. Besonderheiten: Säure und Brand am Boden schaden nicht.

| Wert |  |
|---|---|
| Leben | 68 auf Stufe 1, 116 auf Stufe 10 |
| Tempo | 60 auf Stufe 1, 68 auf Stufe 10 |
| Wenden | sofort |
| Haftung | voll |
| Schild | 3 s |
| Ausweichen | 0,3 s lang, alle 0,7 s |
| Preis | 4 Baupläne |
| Freischalten | Erfolg [Spurensucher](erfolge.md): Zerstöre 50 Elite-Gegner |

**Eigene Waffen:** Slot 7 <img src="img/w-net.svg" width="16" height="16" alt=""> [Fangnetz](waffen.md#fangnetz) · Slot 8 <img src="img/w-brood.svg" width="16" height="16" alt=""> [Brutkapseln](waffen.md#brutkapseln) · Slot 9 <img src="img/w-venom.svg" width="16" height="16" alt=""> [Giftstachel](waffen.md#giftstachel)

**Verwandlung Brutmutter:** Brutsack auf dem Rücken, laufend neue Spinnlinge. Dauer 5 s, danach 36 s Abklingzeit, Dauerattacke alle 0,5 s. Dazu feuert die zuvor gewählte Waffe mit, siehe [Kampfregeln](kampf.md#verwandlung).

## Brecher

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Bollwerk |
|---|---|---|---|
| <img src="img/mech-breaker-1.png" width="150" alt=""> | <img src="img/mech-breaker-4.png" width="150" alt=""> | <img src="img/mech-breaker-8.png" width="150" alt=""> | <img src="img/mech-breaker-u.png" width="150" alt=""> |

Stampft, sehr schwer, nimmt 15 % weniger Schaden, Ausweichen ist ein Stampfer. Besonderheiten: nimmt 15 % weniger Schaden.

| Wert |  |
|---|---|
| Leben | 105 auf Stufe 1, 181 auf Stufe 10 |
| Tempo | 50 auf Stufe 1, 57 auf Stufe 10 |
| Wenden | 6 rad/s |
| Haftung | voll |
| Schild | 3,4 s |
| Ausweichen | 0,3 s lang, alle 1 s |
| Preis | 5 Baupläne |
| Freischalten | Erfolg [Fuhrpark](erfolge.md): Besitze 3 Mechs |

**Eigene Waffen:** Slot 7 <img src="img/w-hammer.svg" width="16" height="16" alt=""> [Rammhammer](waffen.md#rammhammer) · Slot 8 <img src="img/w-anchor.svg" width="16" height="16" alt=""> [Kettenanker](waffen.md#kettenanker) · Slot 9 <img src="img/w-meteor.svg" width="16" height="16" alt=""> [Glutkugel](waffen.md#glutkugel)

**Verwandlung Bollwerk:** Panzerplatten und Glutofen, jeder Schritt bebt. Dauer 5,5 s, danach 37 s Abklingzeit, Dauerattacke alle 0,7 s. Dazu feuert die zuvor gewählte Waffe mit, siehe [Kampfregeln](kampf.md#verwandlung).

## Bohrer

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Beben |
|---|---|---|---|
| <img src="img/mech-driller-1.png" width="150" alt=""> | <img src="img/mech-driller-4.png" width="150" alt=""> | <img src="img/mech-driller-8.png" width="150" alt=""> | <img src="img/mech-driller-u.png" width="150" alt=""> |

Gräbt sich beim Ausweichen ein, unverwundbar unter der Erde, bricht mit einem Beben wieder aus.

| Wert |  |
|---|---|
| Leben | 75 auf Stufe 1, 129 auf Stufe 10 |
| Tempo | 56 auf Stufe 1, 64 auf Stufe 10 |
| Wenden | sofort |
| Haftung | voll |
| Schild | 3 s |
| Ausweichen | 0,5 s lang, alle 1,3 s |
| Preis | 5 Baupläne |
| Freischalten | Erfolg [Tiefbohrung](erfolge.md): Erreiche Raum 30 |

**Eigene Waffen:** Slot 7 <img src="img/w-drill.svg" width="16" height="16" alt=""> [Bohrkopf](waffen.md#bohrkopf) · Slot 8 <img src="img/w-spike.svg" width="16" height="16" alt=""> [Erdstachel](waffen.md#erdstachel) · Slot 9 <img src="img/w-tmine.svg" width="16" height="16" alt=""> [Tunnelmine](waffen.md#tunnelmine)

**Verwandlung Beben:** Felsstacheln brechen laufend unter Gegnern in der Nähe aus. Dauer 5 s, danach 35 s Abklingzeit, Dauerattacke alle 0,5 s. Dazu feuert die zuvor gewählte Waffe mit, siehe [Kampfregeln](kampf.md#verwandlung).

## Bastion

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Festung |
|---|---|---|---|
| <img src="img/mech-bastion-1.png" width="150" alt=""> | <img src="img/mech-bastion-4.png" width="150" alt=""> | <img src="img/mech-bastion-8.png" width="150" alt=""> | <img src="img/mech-bastion-u.png" width="150" alt=""> |

Langsam und schwer, stellt Türme auf. Steht er kurz still, verankert er sich: +30 % Schaden, 30 % weniger Schaden genommen.

| Wert |  |
|---|---|
| Leben | 95 auf Stufe 1, 163 auf Stufe 10 |
| Tempo | 48 auf Stufe 1, 54 auf Stufe 10 |
| Wenden | sofort |
| Haftung | voll |
| Schild | 3,6 s |
| Ausweichen | 0,25 s lang, alle 1,2 s |
| Preis | 5 Baupläne |
| Freischalten | Erfolg [Stellung halten](erfolge.md): Besiege 5 Bosse |

**Eigene Waffen:** Slot 7 <img src="img/w-turret.svg" width="16" height="16" alt=""> [Wachturm](waffen.md#wachturm) · Slot 8 <img src="img/w-mortar.svg" width="16" height="16" alt=""> [Mörser](waffen.md#mörser) · Slot 9 <img src="img/w-wall.svg" width="16" height="16" alt=""> [Schutzwall](waffen.md#schutzwall)

**Verwandlung Festung:** Mörser feuern von selbst auf die nächsten Gegner, Türme schiessen doppelt so schnell. Dauer 5,5 s, danach 37 s Abklingzeit, Dauerattacke alle 0,6 s. Dazu feuert die zuvor gewählte Waffe mit, siehe [Kampfregeln](kampf.md#verwandlung).

## Kryo

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Eiszeit |
|---|---|---|---|
| <img src="img/mech-cryo-1.png" width="150" alt=""> | <img src="img/mech-cryo-4.png" width="150" alt=""> | <img src="img/mech-cryo-8.png" width="150" alt=""> | <img src="img/mech-cryo-u.png" width="150" alt=""> |

Schlittert, kühlt mit jedem Treffer. Gefrorene nehmen mehr Schaden und zerspringen. Ausweichen hinterlässt eine Eisspur.

| Wert |  |
|---|---|
| Leben | 58 auf Stufe 1, 99 auf Stufe 10 |
| Tempo | 60 auf Stufe 1, 68 auf Stufe 10 |
| Wenden | sofort |
| Haftung | 50 % (gleitet) |
| Schild | 3 s |
| Ausweichen | 0,3 s lang, alle 0,7 s |
| Preis | 5 Baupläne |
| Freischalten | Erfolg [Kaltblütig](erfolge.md): Zerstöre 100 Elite-Gegner |

**Eigene Waffen:** Slot 7 <img src="img/w-frost.svg" width="16" height="16" alt=""> [Frostlanze](waffen.md#frostlanze) · Slot 8 <img src="img/w-shard.svg" width="16" height="16" alt=""> [Eissplitter](waffen.md#eissplitter) · Slot 9 <img src="img/w-cold.svg" width="16" height="16" alt=""> [Kältefeld](waffen.md#kältefeld)

**Verwandlung Eiszeit:** Kältewellen kühlen alles in der Nähe, Eissplitter fliegen rundum. Dauer 5 s, danach 35 s Abklingzeit, Dauerattacke alle 0,5 s. Dazu feuert die zuvor gewählte Waffe mit, siehe [Kampfregeln](kampf.md#verwandlung).

## Prisma

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Lichtkrone |
|---|---|---|---|
| <img src="img/mech-prism-1.png" width="150" alt=""> | <img src="img/mech-prism-4.png" width="150" alt=""> | <img src="img/mech-prism-8.png" width="150" alt=""> | <img src="img/mech-prism-u.png" width="150" alt=""> |

Schwebt knapp über dem Boden, Lichtsprung statt Ausweichen, Spiegeldrohnen lenken Strahlen um.

| Wert |  |
|---|---|
| Leben | 53 auf Stufe 1, 90 auf Stufe 10 |
| Tempo | 62 auf Stufe 1, 70 auf Stufe 10 |
| Wenden | sofort |
| Haftung | 60 % (gleitet) |
| Schild | 2,6 s |
| Ausweichen | 0,12 s lang, alle 0,9 s |
| Preis | 5 Baupläne |
| Freischalten | Erfolg [Lichtblick](erfolge.md): Besitze 5 Mechs |

**Eigene Waffen:** Slot 7 <img src="img/w-beam.svg" width="16" height="16" alt=""> [Lichtstrahl](waffen.md#lichtstrahl) · Slot 8 <img src="img/w-mirror.svg" width="16" height="16" alt=""> [Spiegelscheibe](waffen.md#spiegelscheibe) · Slot 9 <img src="img/w-lens.svg" width="16" height="16" alt=""> [Brennglas](waffen.md#brennglas)

**Verwandlung Lichtkrone:** Strahlen schiessen von selbst auf die nächsten 3 Gegner, Spiegel lenken mit. Dauer 5 s, danach 35 s Abklingzeit, Dauerattacke alle 0,35 s. Dazu feuert die zuvor gewählte Waffe mit, siehe [Kampfregeln](kampf.md#verwandlung).

## Silver

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Dornenflut |
|---|---|---|---|
| <img src="img/mech-liquid-1.png" width="150" alt=""> | <img src="img/mech-liquid-4.png" width="150" alt=""> | <img src="img/mech-liquid-8.png" width="150" alt=""> | <img src="img/mech-liquid-u.png" width="150" alt=""> |

Flüssigmetall mit acht Zauberkugeln: Mana statt Munition, Ringmenü statt Waffenleiste. Silberstab, Silberbolzen, Zugkette. Wird zur Pfütze, dann Eisendornen.. Besonderheiten: Pfütze statt Schild, Unikat, nur mit Admin-Freischaltung.

| Wert |  |
|---|---|
| Leben | 65 auf Stufe 1, 112 auf Stufe 10 |
| Tempo | 62 auf Stufe 1, 70 auf Stufe 10 |
| Wenden | sofort |
| Haftung | voll |
| Spezial | Pfütze, siehe unten |
| Ausweichen | 0,2 s lang, alle 0,55 s |
| Preis | Unikat |

**Eigene Waffen:** Slot 7 <img src="img/w-staff.svg" width="16" height="16" alt=""> [Silberstab](waffen.md#silberstab) · Slot 8 <img src="img/w-sbolt.svg" width="16" height="16" alt=""> [Silberbolzen](waffen.md#silberbolzen) · Slot 9 <img src="img/w-chain.svg" width="16" height="16" alt=""> [Zugkette](waffen.md#zugkette)

**Verwandlung Dornenflut:** Dornen brechen unter Gegnern in der Nähe aus. Dauer 5 s, danach 34 s Abklingzeit, Dauerattacke alle 0,5 s. Dazu feuert die zuvor gewählte Waffe mit, siehe [Kampfregeln](kampf.md#verwandlung).

**Pfütze:** Der Mech wird zur Pfütze, ist unverwundbar, schadet allen Gegnern im Radius und repariert sich dabei. Am Ende brechen Eisendornen hervor.

| Wert | Grundwert | Stufen | Preise je Stufe |
|---|---|---|---|
| Dauer | 3 s | bis 9 s | 500 Cr · 850 Cr · 1 445 Cr · 2 456 Cr · 4 176 Cr · 7 099 Cr |
| Radius | 22 | bis 34 | 800 Cr · 1 360 Cr · 2 312 Cr |
| Eisendornen | 70 Schaden | bis ×3 | 600 Cr · 1 020 Cr · 1 734 Cr · 2 948 Cr · 5 011 Cr |
| Schaden in der Pfütze | 22/s |  |  |
| Reparatur | 15 % des Schadens |  |  |
| Abklingzeit | 11 s |  |  |

**Zauberkugeln:** Silver zaubert mit Mana statt mit Munition, als einziger Mech. Mana: 100 plus 6 je Mech-Stufe, lädt 7 je Sekunde nach, 2 je Abschuss, 30 je Munitionsfund. Gewählt wird im Ringmenü (Handy: runder Knopf oben links, Rechner: V oder rechte Maustaste, offen wählen 1 bis 8 die Kugel). Jede Kugel wirkt auf drei Arten: auf einen Gegner, auf dich Selbst, auf die Fläche rundum. Kosten steigen je Stufe um 25 %. Jede gefundene Stufe bleibt wählbar (Ringmenü, Stufen-Knopf unter dem Ring oder Taste X): tiefere Stufen kosten weniger Mana.

Am Anfang hat Silver Feuer. Bosse, Wächter und Rivalen bringen der Reihe nach Eis, Heilung, Blitz, Erde, Säure, Zeit, danach Stufen. Licht kommt zuletzt, wenn alle anderen auf Stufe 3 sind.

| Kugel | Stufen | Gegner (Mana auf Stufe 1) | Selbst (Mana auf Stufe 1) | Fläche (Mana auf Stufe 1) |
|---|---|---|---|---|
| **Feuer** | 3 | Feuerball: explodiert beim Aufschlag und lässt Glut liegen (10) | Flammenmantel: verbrennt alles, was dir zu nahe kommt (18) | Feuerring: Explosion rundum (24) |
| **Eis** | 3 | Frostlanze: friert das Ziel ein, ab Stufe 2 durchbohrend (10) | Eispanzer: weniger Schaden, Angreifer erstarren (16) | Frostnova: friert alle rundum ein (24) |
| **Heilung** | 3 | Lebensraub: der Schaden heilt dich (12) | Heilen: stellt Leben her, mehr je Stufe (22) | Heilwelle: heilt dich und trifft alle rundum (26) |
| **Blitz** | 3 | Kettenblitz: springt von Ziel zu Ziel (12) | Ladung: Blitze schlagen in Gegner in deiner Nähe (18) | Gewitter: Blitze schlagen rundum ein (26) |
| **Erde** | 3 | Felsbrocken: schwerer Wurf, betäubt rundum (12) | Steinhaut: fängt Schaden ab, bis sie bricht (16) | Beben: Felsdornen brechen rundum auf (24) |
| **Säure** | 3 | Säurekugel: ätzt, das Ziel nimmt mehr Schaden (10) | Reinigung: löst Lähmung, Gift und Netz, kurz immun (12) | Säureregen: ätzende Fläche rundum (22) |
| **Zeit** | 3 | Zeitfalle: das Ziel erstarrt (12) | Hast: schneller fahren, feuern und zaubern (18) | Zeitlupe: Gegner und ihre Schüsse rundum werden langsam (26) |
| **Licht** | 1 | Lichtlanze: durchbohrt alles in einer Linie, löst Barrieren auf (35) | Strahlenkranz: kurz unverwundbar, heilt, blendet Gegner rundum (45) | Lichtflut: trifft alle Gegner im Raum, löscht feindliche Schüsse (70) |

**Stufen:** Jede Stufe bringt eine neue Wendung je Wirkweise.

| Kugel | Wirkweise | Stufe 2 | Stufe 3 |
|---|---|---|---|
| **Feuer** | Gegner | grössere Glut, die länger brennt | zerplatzt in drei kleine Feuerbälle |
| **Feuer** | Selbst | wer dich trifft, fängt Feuer | endet mit einer Explosion |
| **Feuer** | Fläche | ein zweiter, weiterer Ring folgt | ein Flammenkreis bleibt stehen |
| **Eis** | Gegner | durchbohrt ein Ziel mehr | zieht eine Eisspur, durchbohrt zwei |
| **Eis** | Selbst | Angreifer frieren sofort ein | zerspringt am Ende zur Frostnova |
| **Eis** | Fläche | friert länger und weiter | ein Eisfeld bleibt liegen |
| **Heilung** | Gegner | heilt mehr | springt auf zwei weitere Gegner |
| **Heilung** | Selbst | heilt danach noch vier Sekunden nach | löst alle Lähmungen, kurz unverwundbar |
| **Heilung** | Fläche | stösst Gegner kräftig zurück | eine Heilquelle bleibt am Boden |
| **Blitz** | Gegner | springt einmal mehr | jeder Sprung lähmt länger |
| **Blitz** | Selbst | schlägt schneller zu | Ausweichen entlädt einen Blitzring |
| **Blitz** | Fläche | mehr Einschläge | jeder Einschlag springt weiter |
| **Erde** | Gegner | grösserer Brocken, betäubt länger | rollt durch drei Gegner |
| **Erde** | Selbst | Angreifer prallen an Dornen ab | bricht als Felsdornen rundum |
| **Erde** | Fläche | Brocken fallen auf die nächsten Gegner | ein Nachbeben folgt |
| **Säure** | Gegner | spritzt auf Gegner daneben | zerfrisst Barrieren |
| **Säure** | Selbst | frisst feindliche Schüsse in deiner Nähe | Säurehaut: wer dich trifft, verätzt |
| **Säure** | Fläche | wandert mit dir | wer im Regen steht, nimmt mehr Schaden |
| **Zeit** | Gegner | erfasst auch Gegner daneben | Zeitschuld: Schaden in der Falle kommt am Ende nochmals |
| **Zeit** | Selbst | Mana lädt doppelt so schnell | Schild und Ausweichen laden doppelt so schnell |
| **Zeit** | Fläche | feindliche Schüsse stehen fast still | feindliche Schüsse kehren um |

**Reaktionen:** Ein Zauber markiert sein Ziel 4 s lang mit seiner Kugel. Trifft eine andere Kugel dasselbe Ziel, entsteht eine Reaktion. Zeit, Heilung und Licht reagieren mit jeder Kugel.

| Reaktion | Kugeln | Wirkung |
|---|---|---|
| **Dampfstoss** | Feuer + Eis | heisser Dampf verbrüht und betäubt rundum |
| **Entzündung** | Feuer + Säure | die Säure fängt Feuer und explodiert |
| **Magma** | Feuer + Erde | eine glühende Lache bleibt liegen |
| **Plasma** | Feuer + Blitz | eine Plasmakugel platzt und lähmt |
| **Zersplittern** | Blitz + Eis | das Ziel nimmt anderthalbfachen Schaden, Eissplitter fliegen |
| **Leiter** | Blitz + Säure | der Strom fliesst in alle Gegner rundum |
| **Magnetsog** | Blitz + Erde | zieht Gegner rundum zum Ziel |
| **Permafrost** | Erde + Eis | friert alles rundum ein |
| **Erosion** | Säure + Erde | Barriere weg, das Ziel nimmt lange mehr Schaden |
| **Echo** | Zeit + jede | der Treffer wiederholt sich |
| **Lebensfunke** | Heilung + jede | heilt dich und gibt Mana |
| **Läuterung** | Licht + jede | doppelter Schaden, Barriere weg |

**Opus:** Sind alle acht Kugeln gefunden, wird die Verwandlung zum Opus: alle Kugeln kreisen um Silver, Zaubern kostet nichts, alle 0,12 s ein Zauber, die Kugeln wechseln sich ab und wirken auch von selbst auf den nächsten Gegner. Jeder Zauber füllt das Werk um 2, jede Reaktion um 4, jeder Abschuss um 3 (bis 100), in drei Stufen: Nigredo, Albedo, Rubedo. Voll vollendet es sich zum **Grossen Werk**: alle acht Kugeln treffen nacheinander jeden Gegner im Umkreis von 220 mit je 16 Schaden. Wer daran stirbt oder danach unter 35 % Leben hat, wird zu Silber und gibt ×2 Credits. Bosse und Rivalen verlieren 5 % ihres Lebens. Danach beginnt das Werk von vorn.
