# A1X

Mech-Shooter fürs Handy, ohne Ende. Du wählst einen Mech, räumst Räume, schiesst Kisten auf und kehrst nach dem Tod in den Hangar zurück. Dort rüstest du auf und startest den nächsten Lauf. Der Tod nimmt nichts weg.

- 3 Mechs: Android (läuft), Radpanzer (rollt), Schwebe-Mech (schwebt über Abgründe)
- 9 Waffen-Slots: Slot 1–4, 6 und 8 haben alle Mechs gemeinsam; Slot 5, 7 und 9 sind pro Mech einzigartig.
- Jede Waffe hat drei Formen:
  - Basis
  - Erweitert ab Stufe 5
  - Augmentiert auf Stufe 10: eines von 2 Augmenten, bezahlt mit Fragmenten
- Elite-Gegner, Raum-Lagen, 3 Bosse im Wechsel, jeder Lauf neu erzeugt

## Starten

```
npm install
npm run dev
```

Build: `npm run build` (prüft vorher die Typen).

## Steuerung

- **Handy:**
  - links ziehen = fahren
  - Feuerknopf halten = feuern (zielt selbst)
  - halten und ziehen = zielen
  - 🛡️ = 3 s Schild
  - 💨 = ausweichen
- **Rechner:**
  - WASD = fahren
  - Maus = zielen, linke Taste = feuern
  - 1–9 = Waffe wählen, Q/E oder Mausrad = Waffe wechseln
  - Leertaste = Schild
  - Shift = ausweichen
