<!-- Erzeugt von scripts/wiki.ts aus den Spieldaten. Nicht von Hand ändern, sondern: npm run wiki -->

# Mechs

[Start](README.md) · **Mechs** · [Waffen](waffen.md) · [Werkstatt](werkstatt.md) · [Module](module.md) · [Pilot](pilot.md) · [Gegner](gegner.md) · [Beute](beute.md) · [Welten](welten.md) · [Erfolge](erfolge.md) · [Kampfregeln](kampf.md)

Jeder Mech bewegt sich anders, hat 3 eigene Waffen (Slot 7, 8, 9) und eine eigene Verwandlung. Die Waffen auf Slot 1 bis 6 teilen sich alle Mechs.

## Vergleich

|  | Mech | Bewegung | Leben (Stufe 1 → 10) | Tempo (1 → 10) | Schild | Ausweichen | Preis | Eigene Waffen |
|---|---|---|---:|---:|---:|---|---:|---|
| <img src="img/mech-android-1.png" width="56" alt=""> | [Android](mechs.md#android) | läuft | 50 → 86 | 58 → 66 | 3 s | alle 0,5 s | 12 000 Cr | [Tesla-Bogen](waffen.md#tesla-bogen), [Klingensturm](waffen.md#klingensturm), [Orbitalschlag](waffen.md#orbitalschlag) |
| <img src="img/mech-rover-1.png" width="56" alt=""> | [Radpanzer](mechs.md#radpanzer) | rollt | 80 → 138 | 66 → 75 | 3 s | alle 1,1 s | 12 000 Cr | [Granatwerfer](waffen.md#granatwerfer), [Schockwelle](waffen.md#schockwelle), [Säure-Plasmabombe](waffen.md#säure-plasmabombe) |
| <img src="img/mech-hover-1.png" width="56" alt=""> | [Schwebe-Mech](mechs.md#schwebe-mech) | schwebt | 60 → 103 | 60 → 68 | 2,4 s | alle 0,75 s | 14 000 Cr | [Magnetminen](waffen.md#magnetminen), [EMP-Puls](waffen.md#emp-puls), [Drohnenschwarm](waffen.md#drohnenschwarm) |
| <img src="img/mech-falcon-1.png" width="56" alt=""> | [Falke](mechs.md#falke) | fliegt | 46 → 79 | 68 → 77 | 2,6 s | alle 0,6 s | 16 000 Cr, nach dem Erfolg [Bosskenner](erfolge.md) | [Nadelwerfer](waffen.md#nadelwerfer), [Windhose](waffen.md#windhose), [Bombenteppich](waffen.md#bombenteppich) |
| <img src="img/mech-weaver-1.png" width="56" alt=""> | [Weber](mechs.md#weber) | krabbelt | 68 → 116 | 60 → 68 | 3 s | alle 0,7 s | 17 000 Cr, nach dem Erfolg [Spurensucher](erfolge.md) | [Fangnetz](waffen.md#fangnetz), [Brutkapseln](waffen.md#brutkapseln), [Giftstachel](waffen.md#giftstachel) |
| <img src="img/mech-breaker-1.png" width="56" alt=""> | [Brecher](mechs.md#brecher) | stampft | 105 → 181 | 50 → 57 | 3,4 s | alle 1 s | 20 000 Cr, nach dem Erfolg [Fuhrpark](erfolge.md) | [Rammhammer](waffen.md#rammhammer), [Kettenanker](waffen.md#kettenanker), [Glutkugel](waffen.md#glutkugel) |
| <img src="img/mech-liquid-1.png" width="56" alt=""> | [Quecksilber](mechs.md#quecksilber) | fliesst | 65 → 112 | 62 → 70 | Pfütze | alle 0,55 s | Unikat | [Silberstab](waffen.md#silberstab), [Silberbolzen](waffen.md#silberbolzen), [Zugkette](waffen.md#zugkette) |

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
| Preis | 12 000 Cr |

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
| Preis | 12 000 Cr |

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
| Preis | 14 000 Cr |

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
| Preis | 16 000 Cr |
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
| Preis | 17 000 Cr |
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
| Preis | 20 000 Cr |
| Freischalten | Erfolg [Fuhrpark](erfolge.md): Besitze 3 Mechs |

**Eigene Waffen:** Slot 7 <img src="img/w-hammer.svg" width="16" height="16" alt=""> [Rammhammer](waffen.md#rammhammer) · Slot 8 <img src="img/w-anchor.svg" width="16" height="16" alt=""> [Kettenanker](waffen.md#kettenanker) · Slot 9 <img src="img/w-meteor.svg" width="16" height="16" alt=""> [Glutkugel](waffen.md#glutkugel)

**Verwandlung Bollwerk:** Panzerplatten und Glutofen, jeder Schritt bebt. Dauer 5,5 s, danach 37 s Abklingzeit, Dauerattacke alle 0,7 s. Dazu feuert die zuvor gewählte Waffe mit, siehe [Kampfregeln](kampf.md#verwandlung).

## Quecksilber

| Stufe 1 | Stufe 4 | Stufe 8 | Verwandlung: Dornenflut |
|---|---|---|---|
| <img src="img/mech-liquid-1.png" width="150" alt=""> | <img src="img/mech-liquid-4.png" width="150" alt=""> | <img src="img/mech-liquid-8.png" width="150" alt=""> | <img src="img/mech-liquid-u.png" width="150" alt=""> |

Flüssigmetall, Nahkampf-Monster: Silberstab, Silberbolzen, Zugkette. Wird zur Pfütze, dann Eisendornen.. Besonderheiten: Pfütze statt Schild, Unikat, nur mit Admin-Freischaltung.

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
