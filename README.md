# A1X

Mech-Shooter ohne Ende, fürs Handy und später für PC. Du wählst einen Mech, räumst Räume, schiesst Kisten auf und findest die Schleuse zum nächsten Raum. Nach dem Tod kehrst du in den Hangar zurück. Dort rüstest du auf und startest den nächsten Einsatz. Was du gesammelt hast, bleibt.

- 10 Mechs mit eigener Bewegung (laufen, rollen, schweben, fliegen, krabbeln, stampfen, graben, schlittern, gleiten), Mech-Stufen 1–10 mit sichtbaren Panzerteilen und Mech-Meisterschaft bis Stufe 20
- 9 Waffen-Slots: Slot 1–6 sind Waffenklassen (Pistole, Flinte, MG, Gewehr, Scharfschütze, Schwere Waffe) mit späten Varianten, Slot 7–9 sind je Mech eigen. Es feuert immer nur die gewählte Waffe.
- Jede Waffe hat drei Formen: Basis, Erweitert ab Stufe 5, Augmentiert auf Stufe 10 (eines von 2 Augmenten, bezahlt mit Fragmenten).
- Nach jedem Raum sofort 1 Modul, nur für diesen Einsatz. Im Lauf sammeln Waffen Sterne und verschmelzen zu neuen Waffen.
- Härtegrade vor dem Lauf, Ereignisse im Raum (Kraftschrein, Fluch-Altar, Händler-Drohne, Zeitschloss)
- Kisten in drei Stufen bis zum Tresor, Minimap mit Kisten und Weg zum Ausgang
- Werkstatt, Übertaktung (freiwillig schwerer, mehr Beute), Tageslauf, Erfolge mit Freischaltungen und Sammlung, Lackierungen
- Elite-Gegner, Raum-Lagen, 4 Bosse im Wechsel, End-Boss in Raum 50, jeder Einsatz neu erzeugt

## Wiki

Alle Mechs, Waffen, Upgrades und Werte mit Bildern: [wiki/](wiki/README.md). Die Seiten werden aus den Spieldaten erzeugt (`npm run wiki`).

In English: [wiki/en/](wiki/en/README.md), generated from the same game data.

## Starten

```
npm install
npm run dev
```

Build: `npm run build` (prüft vorher die Typen). Playtest mit Screenshots: `node scripts/playtest.mjs p 3 android`.

## Steuerung

| | Handy | Tastatur und Maus | Gamepad |
|---|---|---|---|
| Fahren | links ziehen | WASD | linker Stick |
| Zielen | Feuerknopf halten und ziehen | Maus | rechter Stick |
| Feuern | Feuerknopf halten (zielt selbst) | linke Maustaste | RT oder LT |
| Waffe | Leiste oben antippen | 1–9, Q/E, Mausrad | LB/RB, Steuerkreuz |
| Schild | Schild-Knopf | Leertaste | B oder X |
| Ausweichen | Ausweich-Knopf | Shift | A |
| Minimap gross | antippen | | |

## Doku

- `HANDOFF.md`: Spielidee und alle Systeme
- `GLOSSARY.md`: Begriffe
- `docs/index.md`: Release-Plan, Monetarisierung, Roadmap, offene Fragen, Recherche
