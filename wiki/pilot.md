<!-- Erzeugt von scripts/wiki.ts aus den Spieldaten. Nicht von Hand ändern, sondern: npm run wiki -->

# Pilot

[Start](README.md) · [Sternenkarte](karte.md) · [Mechs](mechs.md) · [Waffen](waffen.md) · [Werkstatt](werkstatt.md) · [Module](module.md) · **Pilot** · [Gegner](gegner.md) · [Beute](beute.md) · [Welten](welten.md) · [Läufe](laeufe.md) · [Erfolge](erfolge.md) · [Kampfregeln](kampf.md) · [English](en/pilot.md)

Der Pilot steigt mit jedem Einsatz auf. Seine Stufe schaltet Waffen frei und gibt Skillpunkte.

## Pilot-Stufen

Jeder Abschuss gibt EXP. Die erste Stufe braucht 100 EXP, jede weitere 18 % mehr. Jede Stufe gibt 1 Skillpunkt, Kisten geben manchmal einen dazu.

| Stufe | EXP für diese Stufe | EXP gesamt |
|---:|---:|---:|
| 1 | 100 | 100 |
| 2 | 118 | 218 |
| 3 | 139 | 357 |
| 4 | 164 | 521 |
| 5 | 194 | 715 |
| 6 | 229 | 944 |
| 7 | 270 | 1 214 |
| 8 | 319 | 1 533 |
| 9 | 376 | 1 909 |
| 10 | 444 | 2 353 |
| 11 | 524 | 2 877 |
| 12 | 618 | 3 495 |
| 13 | 729 | 4 224 |
| 14 | 860 | 5 084 |
| 15 | 1 015 | 6 099 |
| 16 | 1 198 | 7 297 |
| 17 | 1 414 | 8 711 |
| 18 | 1 669 | 10 380 |
| 19 | 1 969 | 12 349 |
| 20 | 2 323 | 14 672 |
| 21 | 2 741 | 17 413 |
| 22 | 3 234 | 20 647 |
| 23 | 3 816 | 24 463 |
| 24 | 4 503 | 28 966 |
| 25 | 5 314 | 34 280 |
| 26 | 6 271 | 40 551 |
| 27 | 7 400 | 47 951 |
| 28 | 8 732 | 56 683 |
| 29 | 10 304 | 66 987 |
| 30 | 12 159 | 79 146 |

## Skills

Skillpunkte verteilst du im Hangar unter „Pilot“. Sie gelten für alle Mechs.

| Skill | Wirkung | Höchststufe |
|---|---|---:|
| **Panzerung** | +10 % Leben je Punkt | 10 |
| **Antrieb** | +4 % Tempo je Punkt | 10 |
| **Schild** | +0,3 s Dauer, −0,6 s Abklingzeit | 10 |
| **Waffenkern** | +5 % Schaden aller Waffen | 20 |

## Kalibrierung

Sobald alle Pilot-Skills voll sind, nimmt die Kalibrierung jeden weiteren Skillpunkt, ohne Obergrenze. Jeder Punkt bringt etwas weniger als der vorige: Wert nach n Punkten = Grenze × (1 − (1 − k)^n). Die Grenze wird nie ganz erreicht.

| Kalibrierung | wirkt auf | 1. Punkt | nach 10 | nach 50 | nach 100 | Grenze |
|---|---|---:|---:|---:|---:|---:|
| **Feinzielung** | Schaden | +1 % | +8,9 % | +28,7 % | +36,8 % | +40 % |
| **Panzerguss** | Leben | +1 % | +8,9 % | +28,7 % | +36,8 % | +40 % |
| **Beutescanner** | Credits | +2 % | +18,3 % | +63,6 % | +86,7 % | +100 % |
| **Kühlzyklus** | Abklingzeit von Verwandlung und Schild | −0,5 % | −4,5 % | −14,4 % | −18,4 % | −20 % |

## Begleiter

Kleine Helfer-Bots fliegen neben deinem Mech. Jeder hat eine Daueraktion und eine Fähigkeit. Kauf und Stufen kosten Skillpunkte aus demselben Topf wie die Skills: Kauf 2, dann 1, 2, 2, 3 für Stufe 2 bis 5. Jede Stufe senkt die Abklingzeit um 5 %. Platz 1 löst du mit dem Begleiter-Knopf aus (Taste F oder C, Gamepad X). Platz 2 gibt es ab Pilot 12 für 4 Skillpunkte, er löst von selbst aus. Jeder Boss und jeder Wächter gibt beim ersten Sieg je Raum-Nummer 1 Skillpunkt.

| Begleiter | Dauernd (Stufe 1 / 5) | Fähigkeit (Stufe 1 / 5) | Abklingzeit | Auf Platz 2 |
|---|---|---|---|---|
| **Sammler** | holt alle 2,3 s eine Wertsache im Umkreis von 14 Feldern zu dir / holt alle 1,1 s eine Wertsache im Umkreis von 22 Feldern zu dir | **Sammelsturm**: alle Wertsachen im Raum fliegen zu dir, Kisten im Umkreis von 8 Feldern springen auf / alle Wertsachen im Raum fliegen zu dir, Kisten im Umkreis von 16 Feldern springen auf | 20 / 16 s | sobald 4 Wertsachen am Boden liegen oder eine Kiste nah ist |
| **Köder** | 12 % der Schüsse von Schützen zielen auf ihn statt auf dich / 28 % der Schüsse von Schützen zielen auf ihn statt auf dich | **Trugbild**: ein Trugbild deines Mechs zieht Gegner im Umkreis 4 s lang auf sich, hält 90 Schaden aus und explodiert am Ende / ein Trugbild deines Mechs zieht Gegner im Umkreis 6 s lang auf sich, hält 210 Schaden aus und explodiert am Ende | 18 / 14 s | sobald 3 Gegner nah bei dir sind |
| **Störbot** | alle 3 s ein Stromschlag auf einen Gegner in der Nähe (Grundschaden 9, kurz betäubt) / alle 3 s ein Stromschlag auf einen Gegner in der Nähe (Grundschaden 21, kurz betäubt) | **Störfeld**: löscht feindliche Geschosse im Umkreis von 10 Feldern, bricht Angriffe ab, Gegner darin laden 3 s lang nicht nach (Bosse halb so lang) / löscht feindliche Geschosse im Umkreis von 15 Feldern, bricht Angriffe ab, Gegner darin laden 5 s lang nicht nach (Bosse halb so lang) | 20 / 16 s | sobald 3 Gegner oder 3 Geschosse nah sind |
| **Taktgeber** | +2 % Schaden / +10 % Schaden | **Taktsprung**: 5 s lang +20 % Feuertempo und +15 % Schaden, Ausweichen sofort bereit / 5 s lang +40 % Feuertempo und +35 % Schaden, Ausweichen sofort bereit | 24 / 19 s | sobald du auf einen Boss oder eine Gruppe feuerst |
| **Greifhaken** | Ausweichen lädt 4 % schneller / Ausweichen lädt 20 % schneller | **Hakenzug**: zieht dich bis zu 12 Felder weit in Laufrichtung, über Abgründe, Kanten und Mauern; am Ziel ein Stoss (Grundschaden 15) / zieht dich bis zu 19 Felder weit in Laufrichtung, über Abgründe, Kanten und Mauern; am Ziel ein Stoss (Grundschaden 35) | 12 / 10 s | wenn dein Leben unter 35 % fällt und Gegner nah sind: zieht dich weg |
| **Frostbot** | alle 3 s ein Eispfeil auf einen Gegner in der Nähe (Kälte 20 %) / alle 3 s ein Eispfeil auf einen Gegner in der Nähe (Kälte 40 %) | **Kälteschock**: friert alle Gegner im Umkreis von 11 Feldern ein (1,2 s, Bosse kürzer) / friert alle Gegner im Umkreis von 16 Feldern ein (2 s, Bosse kürzer) | 22 / 18 s | sobald 3 Gegner oder ein Boss im Umkreis sind |

## Stufen-Grenze

Wie weit du Waffen aufrüsten kannst, hängt von den Boss-Siegen ab.

| Boss-Siege | höchste Waffenstufe |
|---|---:|
| 0 | 4 |
| 1 | 6 |
| 2 | 8 |
| 3 oder mehr | 10 |

## Freischalt-Reihenfolge

Neue Waffen brauchen eine Vorgänger-Waffe auf Mindeststufe, eine Pilot-Stufe und Boss-Siege. Erst dann kannst du sie kaufen.

| Pilot | Boss-Siege | Freischaltung | braucht | Preis |
|---:|---:|---|---|---:|
| 1 | 0 | <img src="img/w-slug.svg" width="16" height="16" alt=""> [Massetreiber](waffen.md#massetreiber) | – | 400 Cr |
| 2 | 0 | <img src="img/w-lmg.svg" width="16" height="16" alt=""> [Ionenrepetierer](waffen.md#ionenrepetierer) | Impulslaser 3 | 1 000 Cr |
| 3 | 0 | <img src="img/w-rifle.svg" width="16" height="16" alt=""> [Spulenkanone](waffen.md#spulenkanone) | Impulslaser 4 | 1 500 Cr |
| 5 | 0 | eigene Waffe Slot 7 (je Mech) | Massetreiber 3, Ionenrepetierer 3 | 4 000 Cr |
| 6 | 1 | <img src="img/w-sniper.svg" width="16" height="16" alt=""> [Partikelkanone](waffen.md#partikelkanone) | Spulenkanone 4 | 3 000 Cr |
| 7 | 1 | <img src="img/w-saw.svg" width="16" height="16" alt=""> [Plasmaschneider](waffen.md#plasmaschneider) | Massetreiber 5 | 3 500 Cr |
| 8 | 1 | <img src="img/w-gatling.svg" width="16" height="16" alt=""> [Rotationslaser](waffen.md#rotationslaser) | Ionenrepetierer 5 | 5 000 Cr |
| 10 | 2 | eigene Waffe Slot 8 (je Mech) | eigene Waffe Slot 7 4 | 6 500 Cr |
| 11 | 2 | <img src="img/w-shotgun.svg" width="16" height="16" alt=""> [Schrapnellwerfer](waffen.md#schrapnellwerfer) | Massetreiber 7 | 5 000 Cr |
| 12 | 2 | <img src="img/w-plasma.svg" width="16" height="16" alt=""> [Plasmawerfer](waffen.md#plasmawerfer) | Impulslaser 7 | 6 000 Cr |
| 14 | 3 | eigene Waffe Slot 9 (je Mech) | eigene Waffe Slot 8 4, Partikelkanone 4 | 9 000 Cr |
| 16 | 3 | <img src="img/w-rocket.svg" width="16" height="16" alt=""> [Torpedowerfer](waffen.md#torpedowerfer) | Rotationslaser 5 | 9 000 Cr |
| 20 | 4 | <img src="img/w-rail.svg" width="16" height="16" alt=""> [Schienenkanone](waffen.md#schienenkanone) | Partikelkanone 7 | 12 000 Cr |
