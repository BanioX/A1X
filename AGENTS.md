# Space Explorer X: Regeln für Antigravity

Space Explorer X (Arbeitstitel A1X) ist ein mobiler Weltraum-Shooter (Vite, TypeScript strict, Canvas 2D). Gebaut wird er vor allem mit Claude Code, dessen Regeln in `CLAUDE.md` stehen. Du arbeitest nur an einem klar begrenzten Teil: **neue Upgrades**. Alles Visuelle ist tabu.

## Was du darfst: neue Upgrades

1. **Werkstatt-Stufen** (dauerhaft, für Credits)
   - Neue `UpId` und ein Eintrag in `UPGRADES` in `src/workshop.ts`.
   - Die Wirkung kommt in `src/game.ts` und fragt die Stufe mit `upl('deine-id')` ab.
   - Der Werkstatt-Tab zeigt neue Einträge von selbst an, ohne Änderung an der Anzeige.
2. **Lauf-Module** (nur für einen Lauf)
   - Neue `ModId` und ein Eintrag in `MODS` in `src/mods.ts`.
   - Die Wirkung kommt in `src/game.ts` und fragt die Stufe mit `this.mk('deine-id')` ab.
3. **Doku**
   - Ein Eintrag `## [Datum] balance | Titel` am Ende von `docs/log.md`: Was ist neu, mit welchen Werten?
   - Neue Begriffe gehören in `GLOSSARY.md`.
   - Danach `npm run wiki` und den geänderten Ordner `wiki/` mitcommitten. Das Wiki entsteht aus den Daten, von Hand änderst du dort nichts.
   - Das Wiki gibt es auch auf Englisch (`wiki/en/`). Fehlen dafür Texte, listet `npm run wiki` sie auf. Das Übersetzen musst du nicht übernehmen, die Liste kommt beim Übernehmen dazu.

So baust du ein Upgrade:
- Die Wirkung ist klein und klar, z. B. „+6 % Credits je Stufe“. Der Infotext nennt die Zahl.
- Das Spiel wurde gerade bewusst schwerer gemacht (`docs/log.md`, 2026-12-08). Halte neue Upgrades darum bescheiden:
  - **Wirkung:** etwa 3 bis 8 % je Stufe.
  - **Stufen:** höchstens 5.
  - **Preise:** wie die vorhandenen, also `base` 300 bis 1200 und `mul` 1,45 bis 2.
  - **Starke Upgrades:** bekommen `bosses: 2` oder mehr.
- Nichts davon wird je für echtes Geld verkauft (`docs/MONETARISIERUNG.md`).
- Bestehende Upgrades, Module und ihre IDs bleiben, wie sie sind, denn alte Spielstände hängen daran. Fällt dir ein Wert auf, schreib ihn als Vorschlag in deine Zusammenfassung.
- Am Spielstand änderst du nichts: `SAVE_V` und `migrate()` in `src/meta.ts` bleiben, wie sie sind. Neue IDs brauchen das nicht, `upl()` gibt für Unbekanntes 0 zurück.
- In `src/game.ts` darfst du vorhandene Effekte aufrufen, etwa `this.texts.push(...)` mit einer vorhandenen Farbe, `sfx.*` oder `this.wave2(...)`. Neue Effekte baust du nicht, und vorhandene änderst du nicht.
- Halte die Wirkung billig, Ziel sind 60 FPS auf dem Handy. Gibt es schon eine Schleife über die Gegner, nutze sie und bau keine zusätzliche pro Bild.

## Was tabu ist: alles Visuelle

Diese Dateien fasst du nicht an:

| Bereich | Dateien |
|---|---|
| Grafik, Licht, Effekte | `src/render2.ts`, `src/terrain.ts`, `src/minimap.ts` |
| Modelle und Schiffe | `src/models.ts`, `src/heroes.ts`, `src/backdrop.ts` |
| Farben, Themen, Lackierungen | `src/themes.ts`, `src/paints.ts` |
| Icons und Schrift | `src/icons.ts` |
| Hangar, HUD, Layout | `src/main.ts`, `src/style.css`, `index.html` |
| App-Hülle | `public/` (Icons, Manifest, Service Worker) |

Ebenso tabu: neue Farben, Partikel, Sprites, Voxel-Modelle, Animationen, Schriften, Icons, Layout oder Design-Sprache, auch nicht in `src/game.ts`. Braucht ein Upgrade etwas Sichtbares, lass es weg und schreib es unter „Braucht Optik“ in deine Zusammenfassung. Das übernimmt Claude Code im eigenen Stil.

## Nur nach Rückfrage beim Nutzer

- Waffen, Schiffe, Pilot-Skills und Grundwerte: `src/arsenal.ts`, z. B. `PLAYER` oder Preise.
- Gegner, Beute und Sektoren: `src/foes.ts`, `src/loot.ts`, `src/gen.ts`, `src/rooms.ts`.
- Spielstand (`src/meta.ts`), Käufe (`src/store.ts`, `src/platform.ts`) und Erfolge (`src/feats.ts`).
- Härtegrade (`src/heat.ts`), Ereignisse (`src/events.ts`) und Meisterschaft (`src/mastery.ts`).
- Gar nicht: Veröffentlichen, Deploy (`.cf/`, `wrangler.jsonc`, `scripts/cf-embed.mjs`), `CLAUDE.md`, `.claude/`, `.github/`.

## Arbeitsweise

- **Branch:** Arbeite auf einem eigenen Branch `antigravity/<thema>`, z. B. `antigravity/upgrade-schildfalle`.
  - Nie direkt auf `main` oder auf `claude/*` pushen, nie mit Force-Push.
  - Fertig ist ein Pull Request auf `main`. Der Nutzer entscheidet.
- **Vor jedem Commit:** `npx tsc --noEmit && npm run build && node scripts/scope.mjs`.
  - `scope.mjs` bricht ab, sobald eine tabu Datei geändert ist.
  - Die CI prüft das bei jedem Push auf `antigravity/*` noch einmal.
- **Testen:**
  - `npm run dev` starten, im Hangar die Werkstatt öffnen.
  - In den Einstellungen unter „Test“ mit „Direkt in Sektor“ spielen.
  - Credits zum Testen in der Browser-Konsole setzen: `window.a1x.save.credits = 1e6`. Danach nichts davon committen.
- **Sprache:**
  - Texte im Spiel, Commits und Antworten an den Nutzer auf Deutsch, mit „du“.
  - Schweizer Schreibung: „ss“ statt „ß“.
  - Keine Emojis.
  - Keine Namen, Figuren oder Begriffe aus fremden Spielen oder Filmen.
- **Feste Begriffe:** Die Wörter aus `GLOSSARY.md` gelten, z. B. Werkstatt, Modul, Lauf, Verwandlung.
