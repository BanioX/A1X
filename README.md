# Space Explorer X

Weltraum-Shooter ohne Ende, fürs Handy und später für PC. Du fliegst ein Schiff durch offene Sektoren voller Sonden, schiesst Asteroiden auf und nimmst das Wurmloch zum nächsten Sektor. Jede Etappe führt zu einem echten Ort im All, vom Mond bis zum Rand des Sonnensystems und weiter. Wird dein Schiff zerstört, steht es wieder an der letzten Raststätte. Im Hangar rüstest du auf und brichst wieder auf. Was du gesammelt hast, bleibt.

- 10 Schiffe mit eigener Flugart, eigenem Bordgeschütz ab Werft, drei eigenen Systemen und einer Verwandlung. Schiffsstufen 1–10 mit sichtbaren Panzerteilen, Meisterschaft je Schiff bis Stufe 20.
- Ein Bordgeschütz auf dem Feuerknopf, drei Systeme, die von selbst feuern. Keine Munition, keine Waffenleiste. Vier Familien: Licht, Plasma, Masse, Feld.
- Jede Waffe hat drei Formen: Basis, Erweitert ab Stufe 5, Augmentiert auf Stufe 10 (eines von 2 Augmenten, bezahlt mit Fragmenten).
- Nach jedem Sektor sofort 1 Modul, nur für diesen Einsatz. Im Lauf sammeln die Waffen Sterne, mit 5 Sternen gelingt ein Durchbruch zu einer neuen Waffe.
- Sternenkarte mit echten Reisezielen, Logbuch mit Daten, Fakten und einem Grundsatz aus Physik oder Mathematik je Ort.
- Asteroiden in drei Stufen bis zur Geode, Minimap mit Asteroiden und Weg zum Wurmloch
- Härtegrade vor dem Lauf, Ereignisse im Sektor (Kraftschrein, Fluch-Altar, Händler-Drohne, Zeitschloss)
- Werkstatt, Übertaktung (freiwillig schwerer, mehr Beute), Tageslauf, Erfolge mit Freischaltungen und Sammlung, Lackierungen
- Alle Gegner fliegen: Sonden, Drohnen, Satelliten, Fregatten. Elite, Sektor-Lagen, ein Wächter am Ende jeder Etappe, End-Boss in Sektor 50, jeder Einsatz neu erzeugt

## Wiki

Alle Schiffe, Waffen, Upgrades und Werte mit Bildern: [wiki/](wiki/README.md). Die Seiten werden aus den Spieldaten erzeugt (`npm run wiki`).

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
