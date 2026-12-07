# A1X: Regeln für die Arbeit an diesem Repo

Mobiler Mech-Shooter ohne Ende (Farm-Spiel). Gleiche Technik wie DBX: Vite, TypeScript strict, Canvas 2D, Sprite Stacking, PWA.

## Immer

- Vor jedem Commit: `npx tsc --noEmit && npm run build`. Nur committen, wenn beides fehlerfrei durchläuft.
- Antworten an den Nutzer auf Deutsch, mit „du“.
- Keine fremden Assets, Namen oder Figuren aus Spielen oder Filmen. Stil darf an Mecha- und Cyborg-Filme erinnern, kopiert wird nichts.
- Datengetrieben: Waffen, Mechs, Gegner, Räume und Themen stehen als Daten in eigenen Dateien.
- Ziel: 60 FPS auf dem Handy.

## Dateien

| Datei | Inhalt |
|---|---|
| `src/arsenal.ts` | Waffen (Basis, Erweitert, 2 Augmente), Mechs mit 9 Slots, Preise, Skills |
| `src/meta.ts` | Spielstand: Credits, Fragmente, EXP, Mechs, Stufen, Augmente, Munition |
| `src/foes.ts` | Gegnerarten, Plasma-Farben, Elite-Eigenschaften |
| `src/gen.ts` | Raum-Generator, Raum-Lagen, Boss-Arenen, `roomAt(i, seed)` |
| `src/game.ts` | Spielschleife: Bewegung je Mech, Waffen, KI, Bosse, Beute |
| `src/render2.ts` | Pixel-Renderer mit Licht, Effekte |
| `src/terrain.ts` | Höhenkarte, Wegfeld |
| `src/models.ts` | Voxel-Modelle |
| `src/main.ts` | Anzeige, Waffenleiste, Hangar |
| `HANDOFF.md` | Spielidee und Regeln im Überblick |

## Testen

- `npm run dev`, oder nach `npm run build` mit `npx vite preview`.
- Im Hangar unter „Einsatz“: „Test: direkt in Raum“ startet in jedem Raum (jeder 5. ist ein Boss).
- Im Browser: `window.a1x.game` und `window.a1x.save`.

## Veröffentlichung

- Seite: Artifact `0b6f08a8-e010-47a8-8c5b-22edfe079fe7`, aus `dist/` veröffentlicht (index.html, assets, Icons, Manifest, sw.js; ohne .map).
- Neue Version: Build, dann alle Dateien aus `dist/` mit `publish_files` und der aktuellen Version als base_version; alte Asset-Namen über `remove` entfernen.
