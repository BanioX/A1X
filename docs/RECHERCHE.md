# Recherche: Skills, Repos, Pipelines

Kurzfassung der Recherche vom 7.12.2026. Die vollständigen Berichte mit allen Quellen liegen in `docs/quellen/`.

## Was übernommen wurde

| Quelle | Was A1X davon nutzt | Wo |
|---|---|---|
| Matt Pocock, `grilling` / `grill-me` (MIT) | Fragen in Runden, nummeriert, mit Empfehlung. Fakten sucht der Agent, den Nutzer fragt er nur nach Entscheidungen. | `docs/OFFENE-FRAGEN.md`, Skill `.claude/skills/befragen` |
| Matt Pocock, `domain-modeling` | Ein Glossar mit festen Begriffen | `GLOSSARY.md` |
| Matt Pocock, `handoff`, `retro` | Übergabe mit Datum; Regeln mechanisch absichern statt nur aufschreiben | `HANDOFF.md`, CI |
| Taste-Skill v1 (Leonxlnx, `taste-skill-classics`) | Eine Akzentfarbe, kein reines Schwarz, keine Emojis, Zahlen in Monospace, Druck-Feedback, nur `transform` und `opacity` animieren, `100dvh` | `src/style.css`, `src/icons.ts` |
| cursor `deslop`, stop-slop, humanizer | Prüfliste für Code und Texte: keine Floskeln, keine überflüssigen Kommentare, keine Casts gegen Typfehler | Skill `.claude/skills/aufraeumen` |
| Claude Code Game Studios (49 Agenten, 75 Skills) | `/balance-check` und der Agent `economy-designer`: Quellen und Senken je Währung, Drop-Raten, Pity, „nicht beurteilt“ statt grünem Bericht | Skill `.claude/skills/balance` |
| Claude Code Game Studios, `/playtest-report` | Playtest-Vorlage: erste 5 Minuten, Schmerzpunkte, Freude, Top 3 | Skill `.claude/skills/playtest` |
| awesome-gamedev-agent-skills, `game-feel` | Rückmeldung in Stufen: kleiner Treffer ohne Hit-Stop, mittlerer 0,04 bis 0,06 s, grosser 0,1 bis 0,15 s | `game.ts` (`hitStop`) |
| awesome-gamedev-agent-skills, `roguelike` | Lauf-Zustand und Profil trennen, Wahl alle paar Minuten, Meta-Fortschritt eher als neue Optionen | Lauf-Module, Werkstatt, Tageslauf |
| Karpathy, „LLM Wiki“ | `docs/index.md` als Katalog, `docs/log.md` nur anhängen, Rohquellen unverändert in `docs/quellen/` | `docs/` |
| XBlaster (Bigpoint) | Hangar-Schleife, 3 Mech-Klassen mit eigenen Waffen, Kisten aufschiessen; Konter-System und Arena vorgeschlagen | `docs/VORBILD-XBLASTER.md` |
| Vampire Survivors, Hades, Slay the Spire | PowerUp-Laden, Curse/Heat als Übertaktung, Tageslauf mit festem Seed, Freischalten über Ziele | Werkstatt, Übertaktung, Tageslauf, Aufträge |

## Was bewusst nicht übernommen wurde

- **Keine Plugins installiert.** Die Ideen stehen als kurze Projekt-Skills im Repo. Das spart Kontext und Abhängigkeiten.
- **Claude Code Game Studios nicht geklont.** A1X hat schon Struktur und Regeln. Die strenge Stufe des Templates schrieb laut eigener Messung 30 Dokumente vor der ersten Codezeile.
- **Taste-Skill v2** baut Firmen-Websites, nicht Spiel-HUDs.
- **Obsidian:** nicht nötig. Markdown in git reicht, Obsidian kann den Ordner trotzdem öffnen.
- **„49 Skills“:** Ein Repo mit genau 49 Skills gibt es nicht. Gemeint ist sehr wahrscheinlich Claude Code Game Studios mit 49 Agenten.

## Pipelines

| Schritt | Werkzeug | Stand |
|---|---|---|
| Typen und Build bei jedem Push | GitHub Actions, `.github/workflows/ci.yml` | eingerichtet |
| itch.io-Upload | butler, `.github/workflows/itch.yml` | eingerichtet, startet nur von Hand und braucht `BUTLER_API_KEY` |
| Playtest mit Screenshots und FPS | Playwright, `scripts/playtest.mjs` | eingerichtet |
| Desktop-Builds | electron-builder | Phase 1 |
| Steam-Upload | `game-ci/steam-deploy@v3`, Beta-Zweig | Phase 1 |
| Android | Capacitor, `gradlew bundleRelease`, Keystore als Secret | Phase 2 |
