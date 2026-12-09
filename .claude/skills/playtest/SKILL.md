---
name: playtest
description: A1X im Browser starten, Screenshots von Hangar und Spiel machen, FPS messen und einen Playtest-Bericht schreiben. Nutzen nach sichtbaren Änderungen an HUD, Hangar, Renderer, Räumen oder Mechs, und vor jeder Veröffentlichung.
---

# Playtest

1. `npm run build`, dann `npx vite preview --port 4173` im Hintergrund.
2. `node scripts/playtest.mjs <name> <raum> <mech> [land]`
   - `raum`: Startraum, jeder 5. ist ein Boss
   - `mech`: `android`, `rover`, `hover` oder `liquid` (Silver, das Geschenk: wird für den Test direkt ausgepackt)
   - `land`: Querformat 915×412 statt Pixel 7
   - Screenshots landen in `playtest/` (nicht im Repo), Ausgabe: FPS und Fehler aus der Konsole.
3. Jeden Screenshot ansehen. Achte auf überlappende Texte, abgeschnittene Knöpfe, unlesbare Schrift unter 12 px, fehlende Icons.
4. Bericht (nach der Vorlage `/playtest-report` aus Claude Code Game Studios):
   - Erste 5 Minuten: Ist das Ziel klar? Die Steuerung? Der Weg zur Schleuse?
   - Was gut läuft
   - Schmerzpunkte mit Schwere (hoch, mittel, niedrig)
   - FPS, Fehler
   - Top 3 Verbesserungen, eingeteilt in Design, Balance, Bugs, Politur

Fertig ist der Schritt, wenn das Skript ohne Fehler läuft, die FPS bei mindestens 55 liegen und jeder Screenshot geprüft ist.
