<!-- Erzeugt von scripts/wiki.ts aus den Spieldaten. Nicht von Hand ändern, sondern: npm run wiki -->

# Kampfregeln

[Start](README.md) · [Sternenkarte](karte.md) · [Mechs](mechs.md) · [Waffen](waffen.md) · [Werkstatt](werkstatt.md) · [Module](module.md) · [Pilot](pilot.md) · [Gegner](gegner.md) · [Beute](beute.md) · [Welten](welten.md) · [Läufe](laeufe.md) · [Erfolge](erfolge.md) · **Kampfregeln** · [English](en/combat.md)

Wie Schaden, Feuertempo, Reichweite, Leben und die Überladungen zusammenspielen.

## Schaden

Schaden je Treffer = Grundschaden der Waffe × 0,5 × Stufen-Faktor × Skill Waffenkern × Modul Kampfkern × Kill-Kombo, dazu Overdrive und Verwandlung.

| Faktor | Wert |
|---|---|
| Spieler-Faktor | ×0,5 |
| Waffenstufe | +15 % je Stufe über 1 (Stufe 10: ×2,35) |
| Skill Waffenkern | +5 % Schaden aller Waffen |
| Modul Kampfkern | +12 % Schaden je Stufe |
| Overdrive | ×2 für 6 s |
| Verwandlung | ×1,5 |

## Feuertempo

Jede Waffe hat eine Nachladezeit. Das Grundtempo aller Waffen ist ×0,88. Die Verwandlung feuert ×2 so schnell, Overdrive ×1,4. Turbo kürzt die Nachladezeit, das Modul Taktgeber ebenso (−7 % Nachladezeit je Stufe). Systeme feuern von selbst: ihre Nachladezeit ist ×2 so lang, ihr Schaden ×0,75.

## Reichweite

Reichweite = Grundreichweite × (0,75 + 0,25 × (Stufe − 1) / 9). Auf Stufe 1 also 75 %, auf Stufe 10 100 %. Ein Bodenfeld ist 8 Einheiten breit.

## Leben

Leben = Grundleben des Mechs × 0,5 (Spieler-Faktor) + 10 je Stufe des Relikts Presskolben, dann × Mech-Stufe (+8 % je Stufe), × Skill Panzerung (+10 % Leben je Punkt), × Modul Panzerplatten (+15 % Leben, sofort aufgefüllt).

## Schild

Das Schild hält je nach Mech einige Sekunden und blockt jeden Treffer. Ab dem Einschalten ist es nach Schilddauer plus 12 s wieder bereit, je Punkt im Skill Schild 0,6 s früher, mindestens nach Schilddauer plus 4 s. Das Modul Schildbatterie kürzt die Wartezeit weiter (−15 % Abklingzeit für Schild und Spezial je Stufe).

## Verwandlung

Slot 10: eine kurze Überladung mit eigenem Modell. Feuertempo ×2, Schaden ×1,5, erlittener Schaden ×0,6, Tempo ×1,2. Dazu feuert die zuvor gewählte Waffe mit, und jede Verwandlung hat eine eigene Dauerattacke (siehe [Mechs](mechs.md)).

## Overdrive

Fundstück aus der Beute: 6 s lang Schaden ×2 und Feuertempo ×1,4.

## Kill-Kombo

Abschüsse kurz hintereinander (höchstens 2,5 s Abstand) zählen als Kombo. Je 10 Abschüsse +3 % Schaden, höchstens +15 %.
