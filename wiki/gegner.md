<!-- Erzeugt von scripts/wiki.ts aus den Spieldaten. Nicht von Hand ändern, sondern: npm run wiki -->

# Gegner

[Start](README.md) · [Sternenkarte](karte.md) · [Schiffe](mechs.md) · [Waffen](waffen.md) · [Werkstatt](werkstatt.md) · [Module](module.md) · [Pilot](pilot.md) · **Gegner** · [Beute](beute.md) · [Welten](welten.md) · [Läufe](laeufe.md) · [Erfolge](erfolge.md) · [Kampfregeln](kampf.md) · [English](en/enemies.md)

Alle Gegner, Elite-Eigenschaften, Bosse und Sektor-Lagen.

## Gegner

Werte im ersten Sektor. Leben ×1,3 und Schaden ×1,2 sind schon eingerechnet.

| Gegner | Verhalten | Leben | Schaden | Tempo | Credits | EXP | Besonderes |
|---|---|---:|---:|---:|---:|---:|---|
| **Jägersonde** | hält Abstand, schiesst Plasma | 59 | 11 | 34 | 4 | 6 | Plasma rot, schnell |
| **Schildsonde** | hält Abstand, schiesst Plasma | 91 | 9,6 | 28 | 6 | 9 | Plasma blau, verlangsamt, Energieschild vorne, Geschosse prallen ab |
| **Rammsonde** | umkreist dich, greift einzeln an | 208 | 24 | 30 | 10 | 15 |  |
| **Sturzdrohne** | schwebt, stürzt sich auf dich | 34 | 9,6 | 64 | 3 | 4 | schwebt |
| **Plasmadrohne** | hält Abstand, feuert suchende Kugeln, springt weg | 52 | 14 | 32 | 5 | 7 | Plasma violett, sucht dich, schwebt |
| **Zangensonde** | umkreist dich, greift einzeln an | 52 | 11 | 52 | 3 | 5 |  |
| **Raketenfregatte** | hält Abstand, feuert Raketensalven mit Warnkreisen | 156 | 17 | 22 | 9 | 13 |  |
| **Suchmine** | fliegt auf dich zu und explodiert | 29 | 29 | 62 | 3 | 4 |  |
| **Sperrsatellit** | bewegt sich nicht | 117 | 9,6 | – | 6 | 8 | Plasma grün, hinterlässt eine Säurewolke |
| **Lanzensonde** | weit weg, Laservisier, dann ein harter Strahl | 52 | 26 | 30 | 7 | 9 |  |
| **Störsonde** | hält Abstand, lädt einen Störimpuls: deine Waffen feuern kurz halb so schnell | 62 | 4,8 | 30 | 7 | 8 | schwebt |
| **Wartungsdrohne** | repariert Verbündete oder gibt ihnen eine Barriere, flieht vor dir | 44 | – | 40 | 6 | 7 | schwebt |
| **Trägersonde** | umkreist dich, greift einzeln an | 143 | 17 | 24 | 8 | 11 | zerfällt beim Tod in 3 Splitterlinge |
| **Splitterling** | umkreist dich, greift einzeln an | 12 | 4,8 | 72 | 1 | 1 |  |
| **Schirmdrohne** | repariert Verbündete oder gibt ihnen eine Barriere, flieht vor dir | 52 | – | 38 | 7 | 8 | gibt Verbündeten eine Barriere (30 % ihres Lebens, Bosse ein Zehntel), schwebt |
| **Schildkristall** | bewegt sich nicht | 59 | – | – | 10 | 12 | wächst nur beim Kristallherz und schirmt es ab |

## Härte mit der Tiefe

Je tiefer der Sektor, desto zäher die Gegner. Credits steigen mit.

| Sektor | Leben | Schaden | Credits | EXP | Elite-Chance |
|---:|---:|---:|---:|---:|---:|
| 1 | ×1,3 | ×1,2 | ×1 | ×1 | 4 % |
| 5 | ×2,01 | ×1,44 | ×1,4 | ×1,32 | 7 % |
| 10 | ×3,13 | ×1,74 | ×1,9 | ×1,72 | 11 % |
| 15 | ×4,5 | ×2,04 | ×2,4 | ×2,12 | 15 % |
| 20 | ×6,14 | ×2,34 | ×2,9 | ×2,52 | 19 % |
| 30 | ×10,2 | ×2,94 | ×3,9 | ×3,32 | 27 % |
| 50 | ×21,43 | ×4,14 | ×5,9 | ×4,92 | 35 % |

## Elite

Jeder Gegner kann Elite sein. Die Chance beginnt bei 4 %, steigt je Sektor um 0,8 % bis 35 %, die [Übertaktung](werkstatt.md#übertaktung) kommt dazu. Im Elite-Trupp ist sie ×3, höchstens 70 %. Elite geben Credits ×3 und EXP ×2,5, öfter Beute und mit 35 % ein Fragment (im Elite-Trupp 50 %). Spätestens nach 5 Elite ohne Fragment kommt sicher eins.

| Eigenschaft | Wirkung |
|---|---|
| **Gepanzert** | doppelte Panzerung |
| **Überladen** | schneller, feuert öfter |
| **Barriere** | Schild lädt sich auf |
| **Explosiv** | explodiert beim Tod |
| **Teilend** | zerfällt in Zangensonden |
| **Selbstheilend** | heilt sich und andere |
| **Getarnt** | nur nah sichtbar |
| **Saugend** | Treffer heilen ihn |
| **Giftig** | hinterlässt beim Tod eine Giftwolke |

## Störungen

Jede Störung hat eine Vorwarnung. Wer rechtzeitig ausweicht oder den Schild an hat, bleibt verschont. Wer den Gegner beim Ausholen betäubt oder zerstört, bricht den Angriff ab.

| Störung | Wer | Ab Sektor | Vorwarnung | Wirkung |
|---|---|---|---|---|
| **Betäubung** | Rammsonde: jeder 2. Angriff ein Stampfer | 7 | gelber Ring, 1 s | 0,7 s nicht bewegen, nicht feuern, 80 % Schaden. Danach 2,7 s keine neue Betäubung. |
| **Betäubung** | Schmelzwerk: der erste Einschlag der Salve | 15 | roter Ring | 0.5 s |
| **Gestört** | Störsonde | 10 | cyan Ring um ihn, 1,1 s | 2,5 s laden die Waffen mit 50 % Tempo nach. Schild und Verwandlung gehen. |
| **Netz** | Zangensonde: spuckt alle 6 bis 8 s | 9 | Ring am Boden, 0,7 s | bremst auf 55 %, hält 7 s. Ausweichen reisst durch. |
| **Gift** | Suchmine und Elite „Giftig“ | 13 (Elite immer) | grüne Wolke | Säure, solange du drin stehst, 5 s lang. Schild schützt. |

## Klügere Gegner

Ab Sektor 5 springen Fernkämpfer zur Seite, wenn du auf sie zielst (Chance 35 %, mit Druck bis 65 %). Nahkämpfer kommen von der Seite statt in einer Reihe. Ab Sektor 9 halten Schützen 30 % vor, mit Druck bis 100 %: Wer geradeaus läuft, wird getroffen.

## Spielleiter

Der Spielleiter misst, wie viel Leben du in einem Sektor verlierst. Unter 20 % steigt der Druck um 0,2, über 55 % (oder Leben unter 30 %) sinkt er um 0,35. Jeder Sektor über deinem Rekord bringt 0,06 Druck dazu, höchstens 0,5. Höchster Druck: 1,5. Die Stufe (je 0,5 eine) steht neben dem Sektornamen.

| Druck | Elite-Chance | Angriffe | Vorhalten | Rudel |
|---:|---:|---:|---:|---|
| 0 | +0 % | 100 % so oft | 30 % | – |
| 0,5 | +6 % | 115 % so oft | 70 % | nach 9 s ohne Treffer, 6 Gegner, höchstens 2 je Sektor |
| 1 | +12 % | 130 % so oft | 100 % | nach 9 s ohne Treffer, 7 Gegner, höchstens 2 je Sektor |
| 1,5 | +18 % | 145 % so oft | 100 % | nach 9 s ohne Treffer, 9 Gegner, höchstens 2 je Sektor |

Ein Rudel besteht aus Sturzdrohne, Zangensonde, Suchmine, etwas schneller als sonst, und kommt durch das Wurmloch (oder vom Start, wenn du am Wurmloch stehst).

## Bosse

Jeder 5. Sektor ist ein Boss-Sektor. Die Bosse kommen in fester Reihenfolge, danach geht es von vorn los, mit mehr Leben. Bosse haben ×0,8 des Lebens, das ihnen die Tiefe gäbe. Ein Boss lässt Fragmente (2, je 10 Sektoren Tiefe eins mehr), eine Reparatur und das Relikt der Welt fallen. Danach gibt es ein Modul mit Boss-Chancen und beim ersten Sieg je Sektor 1 Skillpunkt.

| Sektor | Boss | Leben | Schaden | Credits | EXP | Fragmente |
|---:|---|---:|---:|---:|---:|---:|
| 5 | [Schmelzwerk](gegner.md#schmelzwerk) | 1 766 | 32 | 420 | 330 | 2 |
| 10 | [Muttersonde](gegner.md#muttersonde) | 2 500 | 35 | 608 | 447 | 2 |
| 15 | [Belagerer](gegner.md#belagerer) | 4 683 | 37 | 816 | 594 | 3 |
| 20 | [Leerengreifer](gegner.md#leerengreifer) | 6 141 | 51 | 1 102 | 756 | 3 |
| 25 | [Kreuzer](gegner.md#kreuzer) | 7 396 | 48 | 1 224 | 847 | 4 |
| 30 | [Kristallherz](gegner.md#kristallherz) | 9 789 | 53 | 1 482 | 996 | 4 |

### Schmelzwerk

Das Schmelzwerk hält die Mitte des Felds. Weich dem Schmelzstrahl aus und meide die Einschläge.

### Muttersonde

Die Muttersonde spuckt Säure und setzt Zangensonden frei. Bleib in Bewegung.

### Belagerer

Der Belagerer feuert Raketensalven und setzt Suchminen aus. Achte auf die roten Kreise.

### Leerengreifer

Der Leerengreifer wartet im Dunkel. Weich Blitz und Greifarmen aus. Nach dem Armschlag liegt sein Kern offen.

### Kreuzer

Der Kreuzer wirft Bombenteppiche und fächert Laser. Wenn er beidreht, sind seine Triebwerke offen: doppelter Schaden.

### Kristallherz

Das Kristallherz wird von Schildkristallen geschirmt. Zerstör die Kristalle, dann bricht der Schild.

## Wächter

In Sektor 3, 13, 23, … wartet ein Wächter: ein Zwischenboss mit Lebensbalken, der aufwacht, wenn du nah kommst oder ihn triffst. Dazwischen, in Sektor 8, 18, 28, …, kommt stattdessen ein [Rivale](#rivalen-duelle). Im Sektor sind dafür weniger andere Gegner, und es gibt keine Sektor-Lage. Ein Wächter lässt Fragmente (1, je 10 Sektoren Tiefe eins mehr), eine Reparatur, einen Waffenfund und einen Stern fallen. Danach gibt es ein Modul mit Boss-Chancen und beim ersten Sieg je Sektor 1 Skillpunkt.

| Sektor | Wächter | Leben | Schaden | Credits | EXP |
|---:|---|---:|---:|---:|---:|
| 3 | Rammbock | 601 | 26 | 168 | 116 |
| 13 | Artillerieplattform | 1 631 | 27 | 330 | 196 |
| 23 | Relaisknoten | 2 320 | 25 | 480 | 276 |

### Rammbock

Wächter Rammbock: weich seinem Ansturm seitlich aus. Lädt er den Schockring, halte Abstand.

### Artillerieplattform

Wächter Artillerieplattform: Raketen schlagen in Kreisen ein. Bei einem Ring bleib in der Mitte oder flieg raus.

### Relaisknoten

Wächter Relaisknoten: er schirmt seine Helfer ab und ruft Drohnen. Erst ihn, dann den Rest.

## Rivalen-Duelle

In Sektor 8, 18, 28, … fordert dich ein Rivale heraus: ein anderes Schiff mit vollem Arsenal, 1 gegen 1 in einer offenen Arena. Rivalen sind Schiffe, die du noch nicht hast, sonst eines deiner anderen. Er trägt seine 3 Systeme und ein Bordgeschütz, das mit der Tiefe wechselt, und nutzt wie du Schild, Ausweichen und Verwandlung: Schild, wenn er unter 75 % Leben getroffen wird (alle 12 s), Ausweichschritt gegen Schüsse (alle 3 s), Verwandlung bei 50 % Leben für 9 s mit ×1,25 Schaden. Sein Leben hängt vom Schiff ab: 70 % Grundwert plus der Rest nach dem Leben seines Schiffs. Ein Sieg gibt 1 Bauplan (beim ersten Mal je Sektor 2), Fragmente, eine Reparatur, einen Stern und ein Modul mit Boss-Chancen.

| Sektor | Leben (Grundwert) | Schaden | Credits | EXP |
|---:|---:|---:|---:|---:|
| 8 | 847 | 15 | 272 | 187 |
| 18 | 1 746 | 20 | 432 | 283 |
| 28 | 2 977 | 25 | 592 | 379 |
| 38 | 4 541 | 31 | 752 | 475 |

### Leitkern (End-Boss)

Jeder 50. Sektor ist statt des normalen Bosses der Leitkern. In Sektor 50: Leben 25 715, Schaden 99, 3 540 Credits. Der Leitkern steuert alle Wächter. Vier Phasen, bei jedem Wechsel ein Störimpuls: Schild an oder ausweichen. Phase 1 kämpft wie das Schmelzwerk, Phase 2 dazu wie der Belagerer, Phase 3 wie Belagerer, Muttersonde und Leerengreifer, Phase 4 mit allem. Bei jedem Wechsel (75, 50 und 25 % Leben) ein Störimpuls mit Radius 110 und 4 oder mehr Drohnen. Nach dem Klauenschlag liegt sein Kern offen. Danach geht der Einsatz endlos weiter.

## Sektor-Lagen

Ab Sektor 3 hat jeder Sektor mit 50 % Chance eine Sonderregel. Im Schwarm haben die Gegner ×0,6 Leben.

| Lage | Wirkung |
|---|---|
| **Kernschatten** | kaum Licht, +30 % Credits |
| **Elite-Trupp** | viele Elite-Gegner, mehr Fragmente |
| **Schwarm** | viele schwache Gegner |
| **Erzfeld** | viele Erzasteroiden |
| **Überladung** | Gegner schneller, +40 % Credits |
| **Nachschub** | eine zweite Welle kommt durch das Wurmloch |
