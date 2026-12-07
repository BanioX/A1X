# Recherche: Claude-Code-Skills, Repos, Pipelines und Wissensablage für A1X

Stand: 07.12.2026. Sterne-Zahlen stammen von der GitHub-Seite des Repos (per WebFetch abgerufen), weil `gh api` und die GitHub-API in dieser Sitzung für fremde Repos gesperrt waren. Die Skill-Texte habe ich direkt über `raw.githubusercontent.com` gelesen, nicht aus Verzeichnisseiten. Nichts in `/home/user/A1X` wurde verändert.

Kurzfazit vorweg: Für A1X lohnt sich kein großes Framework. Am meisten bringen dir vier Ideen, die du ohne Installation übernehmen kannst: das Grilling-Interview von Matt Pocock, die Balance- und Ökonomie-Prüfung aus Claude Code Game Studios, die Juice-Stufen aus `game-feel` und eine CI, die `tsc` und Build erzwingt und auf itch.io bzw. Steam hochlädt.

---

## 1. Matt Pocock: `mattpocock/skills`

- URL: https://github.com/mattpocock/skills (MIT, laut Seite ca. 342k Sterne, 29k Forks)
- Installation in Claude Code: `claude plugin install mattpocock-skills@claude-plugins-official`, danach einmal pro Repo `/setup-matt-pocock-skills` (fragt Issue-Tracker, Triage-Labels, Ablageort für Doku).
- Umbenennungen laut CHANGELOG: `to-prd` heißt jetzt `to-spec`; `to-plan` und `to-issues` wurden zu `to-tickets` zusammengelegt. Die älteren Namen `write-a-prd` und `prd-to-issues` gibt es im Repo nicht mehr (404). `diagnose` heißt jetzt `diagnosing-bugs`, `CONTEXT.md` heißt jetzt `GLOSSARY.md`.

### 1.1 `grill-me` (genauer Inhalt)

`skills/productivity/grill-me/SKILL.md` ist nur ein Verweis: „Call the Skill tool with "grilling".“ Die eigentliche Anweisung steht in `skills/productivity/grilling/SKILL.md`. Sinngemäß:

1. Interviewe den Nutzer unerbittlich, bis ihr dasselbe Verständnis habt. Bilde die Entscheidungen als **Entscheidungsbaum** ab: jede Entscheidung verzweigt in die, die von ihr abhängen.
2. Arbeite in **Runden**. Die **Frontier** sind alle Entscheidungen, deren Voraussetzungen schon geklärt sind. Stelle die ganze Frontier in einer Runde, nummeriert, und gib zu jeder Frage deine **empfohlene Antwort**. Dann warte.
3. Formatiere jede Frage als `❓ **Q1** - **Titel**: Frage (mit Optionen)` und darunter `➡️ empfohlene Antwort`. Formuliere so, dass „ja“ deine Empfehlung annimmt.
4. Nach jeder Runde Frontier neu berechnen. Eine Frage, die von einer noch offenen Frage derselben Runde abhängt, gehört in eine spätere Runde.
5. **Fakten sucht der Agent selbst** (Dateisystem, Tools, per Sub-Agent mit frischem Kontext). Der Nutzer wird nur nach **Entscheidungen** gefragt.
6. Fertig, wenn die Frontier leer ist und nichts stillschweigend angenommen wurde. Erst handeln, wenn der Nutzer das gemeinsame Verständnis bestätigt.

`grill-with-docs` = `grilling` + `domain-modeling` (pflegt nebenbei `GLOSSARY.md` und ADRs).

### 1.2 Weitere Skills, die für einen Solo-Entwickler taugen

| Skill | Kern (Paraphrase) | Nutzen für A1X |
|---|---|---|
| `domain-modeling` | Begriffe gegen `GLOSSARY.md` prüfen, schwammige Wörter schärfen („meinst du Kunde oder Nutzer?“), Edge-Case-Szenarien erfinden, Code gegen Aussagen prüfen, Glossar sofort aktualisieren (ohne Implementierungsdetails). ADR nur, wenn Entscheidung schwer umkehrbar, ohne Kontext überraschend und echte Abwägung ist. | Hoch. A1X hat viele Eigenbegriffe (Raum, Augment, Fragmente, Elite, Slot). Ein kurzes `GLOSSARY.md` spart Tokens und Missverständnisse. |
| `diagnosing-bugs` | Phase 1 ist alles: erst eine **enge Feedback-Schleife** bauen, die bei genau diesem Bug rot wird (schnell, deterministisch, vom Agenten ausführbar). Dann minimieren, 3–5 falsifizierbare Hypothesen ranken, eine Variable pro Probe ändern, Debug-Logs mit Präfix `[DEBUG-xxxx]` taggen, Regressionstest vor dem Fix. Bei Performance: erst Baseline messen (`performance.now()`, Profiler), dann bisecten. | Hoch, vor allem für FPS-Einbrüche auf dem Handy und Seed-abhängige Bugs in `roomAt(i, seed)`. |
| `tdd` | Tests nur an vorher vereinbarten **Seams** (öffentliche Schnittstellen). Vertikale Slices: ein Test, eine minimale Implementierung, wiederholen. Anti-Patterns: an Interna gekoppelt, tautologische Assertions, alle Tests zuerst. | Mittel. Passt gut für reine Logik (`gen.ts`, Preise in `arsenal.ts`, `meta.ts`). |
| `to-tickets` | Arbeit in **Tracer-Bullet-Tickets** zerlegen: jeder Slice geht durch alle Schichten, ist allein demo-fähig, passt in ein frisches Kontextfenster, nennt seine blockierenden Tickets. Lokal als `.scratch/<feature>/issues/NN-slug.md`. | Mittel. |
| `to-spec` | Gespräch in eine Spec gießen (Problem, Lösung, lange Liste User Stories, Implementierungs- und Testentscheidungen, Out of Scope), ohne Dateipfade. | Mittel, eher für größere Features (z. B. Steam-Version). |
| `prototype` | Wegwerf-Code, der eine Frage beantwortet; als Prototyp markiert, mit einem Befehl startbar, ohne Persistenz, zeigt den Zustand nach jeder Aktion; validierte Entscheidung in echten Code übernehmen, Prototyp auf Wegwerf-Branch. | Mittel (z. B. neue Bewegungsart je Mech testen). |
| `handoff` | Gespräch in ein Übergabedokument verdichten; Datum/Uhrzeit oben, „alles war damals wahr, Zustand prüfen“; Abschnitt „suggested skills“; nichts doppeln, was in Specs/Commits steht; Secrets schwärzen. | Hoch, A1X hat schon `HANDOFF.md`. Die Regeln lassen sich direkt übernehmen. |
| `retro` | Nach einer Sitzung Verbesserungen an der Agenten-Umgebung vorschlagen: Navigation, automatische Checks (ein Repo ohne Pre-Commit-Hook und ohne CI ist selbst ein Befund), Coding-Standards, Tool-Ökonomie, No-Op-Anweisungen. CLAUDE.md sparsam, vor allem als Navigationszeiger. | Hoch als Denkmuster: Die Regel „tsc + build vor Commit“ steht nur als Text in CLAUDE.md; ein Hook oder eine CI wäre die mechanische Absicherung. |
| `writing-for-agents` | Regeln für Skills und CLAUDE.md: Kontext-Zeiger mit klaren Auslösern, jede Stufe endet mit prüfbarem Abschlusskriterium, Progressive Disclosure, „Leitwörter“ statt langer Erklärungen. | Mittel, wenn du eigene Skills für A1X schreibst. |

**Empfehlung:** Plugin nicht zwingend installieren. Das Grilling-Format (Runden, Frontier, Empfehlung pro Frage, Fakten selbst suchen) kannst du sofort anwenden. `diagnosing-bugs`, `domain-modeling` und `handoff` sind die drei, die ich für A1X als Dateien unter `.claude/skills/` übernehmen würde, falls der Besitzer installieren will. `to-spec`, `to-tickets`, `triage`, `implement` setzen einen konfigurierten Issue-Tracker voraus und sind für ein Solo-Projekt eher Ballast.

---

## 2. Taste-Skill (Design-Geschmack)

### 2.1 `Leonxlnx/taste-skill`

- URL: https://github.com/Leonxlnx/taste-skill (MIT, ca. 127k Sterne, 8.6k Forks), Website tasteskill.dev
- Aktuell (`tasteskill 2.5.1`) enthält das Repo nur noch einen Skill, `design-taste-frontend`. Er baut **Firmen-Websites**: ordnet das Geschäft einer Kategorie zu (software, gaming, tech, product, service, place), würfelt Palette, Google-Fonts-Paar und Hero-Layout aus Bibliotheken, startet von `assets/starter.html`, prüft die Seite in Headless-Chrome bei 1440/1024/768/390 px und lässt eine „Finish Gate“ (auch als Stop-Hook) bis zu drei Runden laufen. Braucht Node 22+ und Chrome.
- Install: `npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"` oder `/plugin marketplace add Leonxlnx/taste-skill`.
- **Für A1X nicht geeignet**: zielt auf Landingpages, nicht auf Canvas-Spiele oder HUDs.

### 2.2 Die alte v1 (jetzt in `Leonxlnx/taste-skill-classics`)

- URL: https://github.com/Leonxlnx/taste-skill-classics, Datei `skills/taste-skill-v1/SKILL.md`. Daneben `soft-skill`, `minimalist-skill`, `brutalist-skill` (industriell, Swiss Type, harte Kontraste; passt vom Ton am ehesten zu Mechs).
- Kern: drei Regler 1–10 oben in der Datei: `DESIGN_VARIANCE` (symmetrisch bis asymmetrisch), `MOTION_INTENSITY` (nur Hover bis scroll-getrieben), `VISUAL_DENSITY` (Galerie bis Cockpit). Danach Regeln gegen typische KI-UI-Muster.
- Übertragbare Regeln für Hangar, Waffenleiste und HUD (React/Tailwind-Teile ignorieren):
  - Höchstens **eine Akzentfarbe**, Sättigung unter 80 %, keine lila/blauen Neon-Verläufe, keine Glow-Schatten, kein reines `#000000`.
  - Keine Emojis in UI und Texten; saubere Icons/Vektoren.
  - Cockpit-Dichte: kleine Abstände, 1-px-Linien statt Karten, **alle Zahlen in Monospace** (passt zu Credits/EXP/Munition).
  - Vollständige Zustände: leer, lädt, Fehler; taktiles Feedback beim Drücken (z. B. 1 px nach unten oder Skalierung 0.98).
  - Nur `transform` und `opacity` animieren; Rausch-/Grain-Effekte nur auf fixierten Ebenen; volle Höhe mit `100dvh` statt `100vh` (iOS Safari).
  - Keine generischen Platzhalter-Daten (99,99 %, „Acme“, „Nexus“), keine Floskelwörter („Elevate“, „Seamless“, „Next-Gen“).

### 2.3 `senlindesign/taste-skill`

- URL: https://github.com/senlindesign/taste-skill. Ein `/taste`-Befehl, der den Design-Geschmack einer bestehenden Website per Playwright MCP ausliest und als Tokens/Regeln für CLAUDE.md ausgibt. Für A1X kaum relevant.

**Empfehlung:** Nichts installieren. Die Regeln aus 2.2 als kurzen Abschnitt „UI-Stil“ in eine Datei legen, auf die CLAUDE.md zeigt.

---

## 3. „Unslop“ und Anti-Slop-Skills

Es gibt kein einzelnes offizielles „unslop“. Mehrere Repos nutzen den Namen:

| Repo | Sterne | Was es ist |
|---|---|---|
| `cursor/plugins` → `pstack/skills/unslop/SKILL.md` (https://github.com/cursor/plugins) | k. A. | Kompakte Liste von ca. 30 nummerierten Regeln für Prosa. Nur manuell aufrufbar. |
| `cursor/plugins` → `cursor-team-kit/skills/deslop/SKILL.md` | k. A. | Gegenstück für **Code**: Diff gegen `main` prüfen und KI-Müll entfernen. |
| `MohamedAbdallah-14/unslop` (https://github.com/MohamedAbdallah-14/unslop) | 203 | Plugin mit Dauer-Modus (Badge in der Statuszeile), Stufen subtle/balanced/full/voice-match/anti-detector, plus PyPI-CLI. Wird von `popey/claude-code-skills` gespiegelt. |
| `theclaymethod/unslop` (https://github.com/theclaymethod/unslop) | 1.3k | Befehle teach/cleanup/rewrite/mimic, drei deterministische Python-Scanner (Phrasen, Struktur, „Silhouette“). Eigener Benchmark sagt offen „no-ship“ (Präzision und Kollateralschaden noch nicht gut genug). |
| `hardikpandya/stop-slop` (https://github.com/hardikpandya/stop-slop) | 19.5k | 8 Regeln + Schnellcheck + Bewertung 1–10 auf 5 Achsen, unter 35/50 überarbeiten. |
| `blader/humanizer` (https://github.com/blader/humanizer) | 78k | Musterkatalog nach Wikipedias „Signs of AI writing“, v4.0.0, mit Stimm-Abgleich aus Textproben. |

### 3.1 Kernregeln (Paraphrase, direkt anwendbar)

**cursor `deslop` (Code, am wichtigsten für A1X):**
- Überflüssige oder stilfremde Kommentare entfernen.
- Defensive Checks und try/catch entfernen, die für vertrauenswürdige Pfade unüblich sind.
- `as any`-Casts entfernen, die nur Typfehler umgehen.
- Tief verschachtelten Code mit Early Returns glätten.
- Alles, was nicht zum Stil der Datei passt.
- Leitplanken: Verhalten nicht ändern (außer klarer Bug), kleine gezielte Änderungen, Zusammenfassung in 1–3 Sätzen.

**cursor `unslop` (Prosa, Auswahl):** keine angehängten „-ing“-Floskeln ohne Fakt; keine vagen Quellen („Experten meinen“); KI-Vokabular streichen (crucial, delve, foster, landscape, pivotal, showcase, testament, vibrant …); „ist/hat“ statt „dient als“; kein „nicht nur X, sondern Y“; nicht alles in Dreiergruppen; ein Name pro Ding; keine Gedankenstriche; keine fetten Label mit Doppelpunkt, die die Zeile wiederholen; Satzanfang-Großschreibung in Überschriften; keine Deko-Emojis; keine Chatbot-Floskeln und Lob-Einstiege; höchstens eine Absicherung; keine generischen Schlüsse; konkrete Wörter statt Metaphern („Flywheel“, „Paradigma“); Zahl statt Adverb; aktiv statt passiv.

**stop-slop:** Füllphrasen und Adverbien raus; formelhafte Strukturen brechen; aktiv; konkret; Leser direkt ansprechen; Rhythmus variieren, keine Gedankenstriche; Leser vertrauen; zitierfähige Pointen umschreiben.

**humanizer:** Stärkste Muster zuerst (Nicht-X-sondern-Y, Einzeiler-Pointen, „tiefe“ Sprüche, Anlauf vor dem Punkt), dann Text neu schreiben und prüfen, dass kein Fakt, Name, keine Zahl verloren ging. Informelle Texte oft unverändert lassen.

**Hinweis:** Alle Prosa-Skills sind auf Englisch ausgelegt. Für deutsche Texte (A1X-UI, Antworten an den Nutzer) gelten die strukturellen Regeln trotzdem; die Wortlisten nicht.

**Empfehlung:** `deslop` als Checkliste vor Commits übernehmen (passt zu TypeScript strict). Für Steam-Seite, Patch-Notes und README die cursor-`unslop`-Regeln oder stop-slop als Prüfliste nutzen. Kein Plugin mit Dauer-Modus installieren.

---

## 4. Game-Design-Skill-Sammlungen

Ein Repo mit genau **49 Skills** habe ich nicht gefunden. Die Zahl 49 passt zu **Claude Code Game Studios**, dort sind es aber 49 **Agenten** (und 75 Skills). Daneben gibt es eine zweite große Sammlung mit 79 Skills.

### 4.1 `Donchitos/Claude-Code-Game-Studios` (CCGS)

- URL: https://github.com/Donchitos/Claude-Code-Game-Studios (MIT, ca. 42.5k Sterne, 5.6k Forks)
- Inhalt laut README: 49 Agenten (Directors, Leads, Spezialisten wie `economy-designer`, `systems-designer`, `live-ops-designer`, `performance-analyst`), 75 Skills, 15 Hooks, 14 pfadbezogene Regeln, 62 Vorlagen. Engines: Web (Default, Vite + TypeScript), Godot, Unity, Unreal.
- Gedacht als **Projekt-Template zum Klonen**, mit `project.yaml`, Python- und Bash-Hooks. Standard-Strenge `minimal`. Eigene Messung im README: Die Stufe `standard` schrieb 30 Dokumente vor der ersten Codezeile und wurde von Testern am schlechtesten bewertet. Deshalb ist der leichte Pfad Default.
- Skill-Gruppen: Make a Game (`/prototype`, `/cut`), Onboarding, Game Design (`/brainstorm`, `/map-systems`, `/design-system`, `/quick-design` …), Art, UX, Architektur, Stories/Sprints, Reviews (`/balance-check`, `/scope-check`, `/perf-profile`, `/content-audit`, `/tech-debt` …), QA (`/smoke-check`, `/soak-test`, `/regression-suite` …), Production (`/playtest-report`, `/retrospective`, `/bug-report` …), Release (`/release-checklist`, `/launch-checklist`, `/patch-notes`, `/hotfix`, `/day-one-patch`), Team-Pipelines (`/team-combat`, `/team-polish`, `/team-live-ops` …).

**Für einen Roguelite/Survivor-artigen Mech-Shooter relevant:**

| Skill/Agent | Kern (Paraphrase) |
|---|---|
| `/balance-check` | Domäne wählen: **Kampf** (DPS je Waffe und Stufe, Time-to-Kill, dominante Optionen, unkillbare Zustände), **Ökonomie** (alle Quellen und Senken mit Raten, Anhäufung über Zeit, Endlosschleifen, nie kaufenswerte Items), **Progression** (EXP- und Power-Kurve, tote Zonen, Power-Spitzen), **Loot** (erwartete Zeit bis zu jeder Seltenheit, Pity-Mathe, kein nutzloses Loot). Jeden Wert gegen einen Zielbereich prüfen; Werte ohne Ziel als „nicht beurteilt“ führen. Wichtige Regel: fehlen Daten, ist die Antwort „NOT ASSESSED“, kein grüner Bericht. Ergebnis: Ausreißer-Tabelle, degenerierte Strategien, Empfehlungen nach Priorität. |
| Agent `economy-designer` | Für jede Währung Zufluss, Senkenkapazität (auch Senken, die ausgehen, z. B. ein leer gekaufter Shop) und Überschuss über Zeit angeben; offene Senkenfrage heißt „nicht balanciert“. Drop-Tabellen mit expliziten Raten, die sich zu 100 % summieren, erwartete Versuche bis zu jeder Stufe, Pity/Untergrenzen. Kurven als Formel mit Variablen und durchgerechneten Werten an beiden Enden. |
| `/playtest-report` | Vorlage: erste 5 Minuten (Ziel verstanden? Steuerung verstanden? Emotion), was gut lief, Schmerzpunkte mit Schwere, Verwirrung, Momente der Freude, Bugs, Zahlen (Tode, Zeit pro Bereich), Gesamturteil, Top 3. Befunde in vier Eimer: Design, Balance, Bugs, Politur. |
| `/cut` | Spiel fertigstellen heißt auswählen, was nicht gebaut wird. Schlägt Streichungen mit Begründung vor, führt eine Politur-Liste, bei Verkaufsziel Zieldatum und Feature-Freeze bei 70 % der Zeit bis zum Ziel. |
| `/launch-checklist` | Bei Ziel `steam`: Steamworks-SDK integriert und getestet, Store-Seite komplett (Capsule-Art, Trailer, Beschreibung, Systemanforderungen), Content-Regeln geprüft, Wishlist-Kampagnen. |
| `/team-polish`, `/perf-profile`, `/scope-check` | Polish-Pipeline (Performance, Technical Art, Sound, QA), Profiling gegen ein Budget, Scope-Kontrolle. |

Weitere übertragbare Idee: der Hook `validate-push.sh` warnt bei `butler push` und `steamcmd +run_app_build`, bevor der Agent veröffentlicht.

**Empfehlung:** Nicht klonen, A1X hat schon Struktur und Regeln. `/balance-check` und den `economy-designer` als Prompt-Vorlage übernehmen und auf `src/arsenal.ts`, `src/foes.ts`, `src/meta.ts` richten. Die Playtest-Vorlage ist sofort nutzbar.

### 4.2 `gamedev-skills/awesome-gamedev-agent-skills` (AGDS)

- URL: https://github.com/gamedev-skills/awesome-gamedev-agent-skills (Apache-2.0, ca. 13.8k Sterne, 1.5k Forks)
- 79 Skills und ein Router für 12 Engines (u. a. Phaser, PixiJS, three.js). Disziplin- und Genre-Skills sind engine-neutral. Install: `npx skills add gamedev-skills/awesome-gamedev-agent-skills` (einzeln mit `--skill game-feel`).
- Relevant: `game-feel`, `roguelike`, `procedural-gen` (Seeds, Loot-Tabellen), `game-ai`, `performance-optimization`, `game-ui-ux`, `audio-design`, `save-systems`, `prototype-fast`, `steam-publish`, `itch-publish`, `game-docs`.

**`game-feel` (Paraphrase):** Juice hängt an diskreten Events (`hit`, `landed`, `picked_up`, `died`). Jedes Event bekommt eine Stufe und wird über einen Aufruf `feedback(tier, pos)` ausgelöst:

| Stufe | Trauma | Hit-Stop | Partikel | Extra | Beispiele |
|---|---|---|---|---|---|
| klein | 0.10–0.20 | keiner | 0–4 | Tick-Sound | Schritt, Münze |
| mittel | 0.30–0.50 | 0.04–0.06 s | 6–12 | Blitz | normaler Treffer, Pickup |
| groß | 0.70–1.00 | 0.10–0.15 s | 20–40 | Blitz, Zoom, Zahl | Krit, Bosstreffer, Tod, Explosion |

Regeln: Shake = Trauma², bewegt nur die Kamera, Abklingen in Echtzeit; Summen aus Sinuswellen statt Zufall pro Frame; Hit-Stop skaliert die Zeit, nur der neueste Aufruf stellt zurück; nur ein Hit-Stop pro Einschlag, Einfrieren unter ca. 0.15 s und Eingaben puffern; alles easen (Overshoot für Pops); jede Animation endet exakt im Ruhewert; Optionen für Shake-Stärke 0–100 %, weniger Blitze (max. 3 helle Blitze pro Sekunde), weniger Kamerabewegung.

**`roguelike` (Paraphrase, für A1X übertragbar):** Run-Zustand und Profil-Zustand trennen. Alles aus einem Run-Seed mit Sub-Seeds pro Etage und Zweck ableiten (sonst verschiebt ein Kampf in Raum 1 den Inhalt von Raum 3). Wahl zwischen Wegen oder Belohnungen alle paar Minuten. Meta-Progression lieber als neue Optionen (Mechs, Items im Pool) statt flacher Werte-Boni, sonst wird es Grind. Nach dem ersten Sieg eine stapelbare Schwierigkeitsleiter. Test: gleicher Seed ergibt denselben Hash für Räume 1 bis N, auch wenn Raum 1 anders gespielt wurde.

**`steam-publish` (Paraphrase):** Zwei Spuren parallel, Store-Seite und Build. Eigener Build-Account nur mit „Edit App Metadata“ und „Publish App Changes To Steam“. Depots im Developer-Comp-Paket, Konfiguration veröffentlichen. Erst mit `"Preview" "1"` testen, dann hochladen, zuerst auf einen Beta-Branch, `default` nur von Hand. Build-Review braucht mindestens 5 Minuten Spielzeit über den Play-Button von Steam. Freischalten passiert nie automatisch.

**Empfehlung:** `game-feel` und `roguelike` sind die wertvollsten Einzeldateien für A1X. Die Code-Beispiele sind Godot/Unity, die Regeln passen 1:1 auf eine eigene Canvas-Schleife.

---

## 5. Wissensablage (Obsidian + Claude Code), nur die meistzitierten

| Muster/Repo | Sterne | Kern |
|---|---|---|
| Karpathy „LLM Wiki“ Gist: https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f | 5000+ | Drei Schichten: **raw/** (unveränderliche Quellen), **wiki/** (vom LLM gepflegte Markdown-Seiten), **Schema** (CLAUDE.md mit Struktur und Abläufen). Operationen: **Ingest** (Quelle lesen, Zusammenfassung, Index und betroffene Seiten aktualisieren, Log-Eintrag), **Query** (Wiki durchsuchen, mit Zitaten antworten, gute Antworten als Seite ablegen), **Lint** (Widersprüche, veraltete Aussagen, verwaiste Seiten, fehlende Querverweise). `index.md` als Katalog, `log.md` nur anhängend mit Einträgen wie `## [2026-04-02] ingest | Titel`. Obsidian nur als Betrachter, alles in git. |
| `kepano/obsidian-skills`: https://github.com/kepano/obsidian-skills | 57.1k | Offizielle Skills vom Obsidian-CEO: `obsidian-markdown`, `obsidian-bases`, `json-canvas`, `obsidian-cli`, `obsidian-headless`, `defuddle` (Webseiten als sauberes Markdown), `knap`. Nur sinnvoll, wenn wirklich ein Obsidian-Vault genutzt wird. |
| `heyitsnoah/claudesidian`: https://github.com/heyitsnoah/claudesidian | 2.6k | Starter-Vault mit PARA-Ordnern (`00_Inbox` … `06_Metadata`), Setup-Assistent für CLAUDE.md, Befehle wie `thinking-partner`, `daily-review`, `de-ai-ify`, `pragmatic-review`. |

**Empfehlung für A1X:** Kein Obsidian nötig. Das Karpathy-Muster leicht übernehmen: `docs/index.md` (Katalog mit Ein-Zeilen-Zusammenfassung), `docs/log.md` (Entscheidungen und Balance-Änderungen mit Datum), `GLOSSARY.md`. CLAUDE.md bleibt klein und zeigt nur darauf. `HANDOFF.md` erfüllt schon einen Teil davon.

---

## 6. Automatisierung für ein Web-Spiel

### 6.1 Absicherung (zuerst)
Eine GitHub-Action, die bei Push und PR `npx tsc --noEmit && npm run build` ausführt. Das setzt die Regel aus CLAUDE.md mechanisch durch (Pococks `retro`: ein Repo ohne CI-Guardrail ist ein Befund).

### 6.2 PWA
- GitHub Pages: `actions/upload-pages-artifact` + `actions/deploy-pages`. Für A1X optional, da bereits als Artifact veröffentlicht wird.

### 6.3 itch.io (butler)
- `jdno/setup-butler@v2.0.0` installiert butler (Optionen `version`, `architecture`), danach `butler push dist <user>/<spiel>:html5 --userversion <version>` mit API-Key als Secret.
- Alternative Docker-Action `yeslayla/butler-publish-itchio-action` (146 Sterne; Env: `BUTLER_CREDENTIALS`, `CHANNEL`, `ITCH_GAME`, `ITCH_USER`, `PACKAGE`, optional `VERSION`/`VERSION_FILE`). Laut einem Index letzte Release über 2 Jahre alt, deshalb eher `setup-butler` + eigener `run`-Schritt.
- Ungeprüft: Bei HTML5-Uploads muss die Datei im itch-Dashboard einmal als „im Browser spielbar“ markiert werden; der AGDS-Skill `itch-publish` deckt HTML5-Builds und CI ab.

### 6.4 Desktop: Tauri oder Electron
- **Tauri:** `tauri-apps/tauri-action@v1` (ca. 1.6k Sterne). Beispiel-Matrix im README: `macos-latest` (aarch64 und x86_64), `ubuntu-22.04` (vorher `libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf` installieren), `windows-latest`. `tagName`, `releaseName`, `releaseId` weglassen, wenn nur Artefakte gebaut werden sollen. Achtung: Tauri nutzt die System-WebView (WebView2, WebKit, unter Linux/Steam Deck WebKitGTK). Rendering und Performance können je Plattform abweichen; konkrete Messungen für Canvas-Spiele auf dem Steam Deck habe ich nicht gefunden.
- **Electron:** liefert überall dasselbe Chromium, daher berechenbareres Canvas-Verhalten. Die bekannte Action `samuelmeuli/action-electron-builder` ist seit 13.10.2024 **archiviert**; besser electron-builder oder Electron Forge direkt im `run`-Schritt.
- **Steamworks im JS-Spiel:** `ceifa/steamworks.js` (643 Sterne, natives Modul, nur im Main-Prozess, Aufrufe aus dem Renderer per IPC; Issues melden Overlay-Probleme). Alternative `steamworks-ffi-node` (Overlay als experimentell markiert). Beides nicht selbst getestet.

### 6.5 Android mit Capacitor
- Keine offizielle Action. Übliche Schritte: `actions/setup-java` (Temurin), `npm ci`, `npm run build`, `npx cap sync android`, `cd android && ./gradlew bundleRelease`, Signatur mit Keystore aus einem Base64-Secret (jarsigner oder `keystore.properties`), `versionCode` aus der Run-Nummer. Ergebnis: `android/app/build/outputs/bundle/release/app-release.aab`.
- Community-Action `bytevictor/action-capacitor-android` (nicht geprüft). Quellen: https://ionic.io/docs/tutorials/integrations/github-actions/build-android

### 6.6 Steam-Upload
- `game-ci/steam-deploy@v3` (https://github.com/game-ci/steam-deploy, ca. 348 Sterne). Inzwischen eine dünne Hülle um `game-ci/cli`; lädt Valves steamcmd bei jedem Lauf und führt es direkt auf dem Runner aus.
- Eingaben: `username`, `appId`, `buildDescription`, `rootPath`, `depot1Path`…`depot9Path` (optional `depotNId` bei nicht fortlaufenden Depot-IDs), `depotNInstallScriptPath`, `releaseBranch` (z. B. `prerelease`/`beta`).
- Anmeldung: (a) `configVdf` = Base64 der `config.vdf` nach lokalem steamcmd-Login; bei „License expired“ neu erzeugen. (b) TOTP über `CyberAndrii/steam-totp@v1` mit `shared_secret`, dann `password` + `totp` (Passwort ist jetzt immer Pflicht).
- Build-Account nur mit „Edit App Metadata“ und „Publish App Changes To Steam“. Live auf `default` setzt du von Hand.

### 6.7 Skizze (nicht ausgeführt, nur Orientierung)

```yaml
name: ci
on: { push: { branches: [main], tags: ['v*'] }, pull_request: {} }
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci && npx tsc --noEmit && npm run build
      - uses: actions/upload-artifact@v4
        with: { name: web, path: dist }
  itch:
    if: startsWith(github.ref, 'refs/tags/v')
    needs: check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v4
        with: { name: web, path: dist }
      - uses: jdno/setup-butler@v2.0.0
      - run: butler push dist ITCH_USER/a1x:html5 --userversion ${GITHUB_REF_NAME#v}
        env: { BUTLER_API_KEY: '${{ secrets.BUTLER_API_KEY }}' }
  # steam: Desktop-Build (Electron/Tauri) als Artefakt, dann game-ci/steam-deploy@v3
  #        mit releaseBranch: beta
```

---

## 7. Was ich nicht finden oder prüfen konnte

- Ein Game-Design-Repo mit genau 49 **Skills** gibt es nach meiner Suche nicht. Gemeint ist sehr wahrscheinlich CCGS (49 Agenten, 75 Skills).
- `v2.tauri.app` war aus der Sitzung nicht erreichbar; die Tauri-Angaben stammen aus dem README von `tauri-action`.
- Sterne für `cursor/plugins` und die Release-Daten der Actions waren auf den abgerufenen Seiten nicht sichtbar.
- Ob Tauri-Builds auf dem Steam Deck für Canvas 2D genug Leistung bringen, ist offen und müsste auf dem Gerät gemessen werden.
- Die Sternezahl für `mattpocock/skills` (ca. 342k) wirkt sehr hoch, so stand sie aber auf der Seite.
