# Space Explorer X: Regeln für die Arbeit an diesem Repo

Mobiler Weltraum-Shooter ohne Ende (Farm-Spiel): Raumflug in offenen Sektoren zu echten Zielen im All. Der Arbeitstitel war A1X: So heisst das Repo, und das Kürzel `a1x` bleibt im Code (Spielstand, `window.a1x`, Cache des Service Workers). Gleiche Technik wie DBX: Vite, TypeScript strict, Canvas 2D, Sprite Stacking, PWA.

## Immer

- Vor jedem Commit: `npx tsc --noEmit && npm run build`. Nur committen, wenn beides fehlerfrei durchläuft.
- Nach Änderungen an Spieldaten: `npm run wiki` und `wiki/` mitcommitten (die CI prüft das). Das Wiki entsteht auf Deutsch (`wiki/`) und Englisch (`wiki/en/`); fehlt Englisch, listet `npm run wiki` die Texte: Wiki-Sätze in `scripts/wiki-en.ts`, Daten-Texte in `src/lang/en-data.ts` ergänzen. Nach sichtbaren Änderungen an Schiffen: `npm run wiki:img` (braucht die Vorschau auf Port 4173).
- Neue Texte in der Anzeige über `t('…')` aus `src/i18n.ts`, Englisch in `src/lang/en.ts` ergänzen. Stand: `node scripts/i18n.mjs`.
- Spielstand nie brechen: neue Felder mit Standardwert in `fresh()`, Umzüge in `migrate()` (siehe `docs/UPDATES.md`).
- Antworten an den Nutzer auf Deutsch, mit „du“.
- Keine fremden Assets, Namen oder Figuren aus Spielen oder Filmen. Stil darf an Weltraum- und Science-Fiction-Filme erinnern, kopiert wird nichts.
- Datengetrieben: Waffen, Schiffe, Gegner, Sektoren und Themen stehen als Daten in eigenen Dateien.
- Name: Das Spiel heisst „Space Explorer X“, immer ausgeschrieben. Kurzform nur „Explorer X“ (Name unter dem App-Icon), nie die Anfangsbuchstaben.
- Begriffe: In Anzeige, Wiki und Doku heisst es Schiff, Sektor, Asteroid, Geode, Wurmloch, Sonde (`GLOSSARY.md`). Im Code bleiben die alten Bezeichner (`mech`, `room`, `crate`, `vault`, `gate`, `foe`).
- Ziel: 60 FPS auf dem Handy.

## Dateien

| Datei | Inhalt |
|---|---|
| `src/arsenal.ts` | Waffen (Basis, Erweitert, 2 Augmente) in vier Familien (`FAMS`): elf Bordgeschütze (`MAIN_IDS`) und die Systeme der Schiffe (`SYS`), Sterne und Durchbrüche (`STAR`, `EVOS`), Seltenheiten (`RARE`), Freischaltung (`UNLOCK`, `UNIQ_UNLOCK`), Schiffe (`MECHS`) mit Bordgeschütz ab Werft (`main`), 3 eigenen Systemen (`uniq`) und Preis in Bauplänen, Baupläne je Sieg (`BP`), Schiffsstufen, Preise, Skills, Kalibrierung (`CAL`), Kampf-Konstanten (`PLAYER`, Kill-Kombo, Overdrive) |
| `src/meta.ts` | Spielstand (versioniert, `migrate()`): Credits, Fragmente, Baupläne, EXP, Kalibrierung, Schiffe, Bordgeschütz je Schiff (`mains`, `mainOf()`), Stufen, Werkstatt, Chips, Erfolge, Sammlung, Freischaltungen, Logbuch der Reise (`found`, `at`, `arriveAt()`), Admin |
| `src/foes.ts` | Gegnerarten (alle fliegen: Sonden, Drohnen, Satelliten, Fregatten), Asteroiden mit Beute, Plasma-Farben, Elite-Eigenschaften |
| `src/swarm.ts` | Schwarm (`SWARM`): Quote an Sonden je Sektor, Grenze der zugleich Lebenden, Wellen mit Sprung-Ankündigung, Härte und Wert der Schwarm-Sonden je Tiefe, Geleit der Wächter, `swarmOf()` |
| `src/loot.ts` | Stufen der Asteroiden, Beutetabellen, Pity |
| `src/mods.ts` | Lauf-Module (nach jedem Sektor sofort eins, ohne Wahl) |
| `src/workshop.ts` | Werkstatt, Übertaktung |
| `src/feats.ts`, `src/paints.ts` | Erfolge (schalten Schiffe, Module, Härtegrade, Lackierungen, Titel frei), Lackierungen (auch Meisterlack je Schiff) |
| `src/heat.ts` | Härtegrade vor dem Lauf, Härte-Punkte |
| `src/events.ts` | Ereignisse im Lauf: Kraftschrein, Fluch-Altar, Händler-Drohne, Zeitschloss |
| `src/mastery.ts` | Meisterschaft je Schiff: Erfahrung, Stufen 1 bis 20, Belohnungen, Meisterlack |
| `src/companions.ts` | Begleiter: 6 Helfer-Bots, Werte je Stufe (`CV`), Skillpunkt-Kosten, zweiter Platz, Skillpunkt je Boss und Wächter |
| `src/store.ts`, `src/platform.ts` | Produkte und Berechtigungen, Plattform-Schicht (alles noch aus) |
| `src/gen.ts`, `src/rooms.ts` | Sektor-Generator (offene Felder), Sektoren als Daten (`RoomDef`), Sektor-Lagen, Boss-Arenen, Bosse (`BOSSES`), Wächter (`MINIS`), Duell-Arena, `roomAt(i, seed, leg?)` (`Leg`: Farbwelt und Ortsnamen eines Reiseziels) |
| `src/rivals.ts` | Rivalen-Duelle: Angriffe je Waffe (`RIVAL_ATK`), Werte (`RIVAL`), Arsenal und Wahl des Rivalen |
| `src/chips.ts` | Chips: Regeln für einen Lauf, Vorteil mit Haken, Preis in Bauplänen |
| `src/cosmos.ts` | Sternenkatalog: echte Reiseziele (`BODIES`, Hauptroute und Abstecher, `tier` = Etappe mit 5 Sektoren), Daten, Fakten, Grundsätze (`law`), Elemente (`ELEMS`, `PSE`), Lohn der Entdeckung (`DISCOVER`), Sprungadressen (`address()`) |
| `src/nav.ts`, `src/nav.css` | Sternenkarte im Hangar (Route, Logbuch, Elemententafel, Grundsätze) und Ankunft mit „Weiterreisen“ oder „Rasten“ |
| `src/i18n.ts`, `src/lang/en.ts` | Sprache: `t()`, Sprachwahl je Gerät, englisches Wörterbuch (Schlüssel = deutscher Text), Texte nur für die Demo in `EN_DEMO`. Der Sternenkatalog auf Englisch liegt in `src/lang/en-cosmos.ts` und wird nur bei Englisch nachgeladen (`localizeCosmos()`) |
| `src/lang/en-data.ts` | Englisch für Spieldaten, die nur das Wiki zeigt (Beschreibungen, Erfolge, Module …), nicht im Spiel-Bundle. Zeigt die Anzeige einen Text über `t()`, wandert er nach `en.ts` |
| `src/game.ts` | Spielschleife: Flug je Schiff (Schub, Trägheit), Bordgeschütz und Systeme, KI, Bosse, Beute, Module, Etappen der Reise (`startRun(…, dest)`, `travel()`, Phase `arrived`) |
| `src/render2.ts` | Pixel-Renderer mit Licht, Effekte, Triebwerksspuren, Wegweiser zum Wurmloch |
| `src/backdrop.ts` | Weltraum-Hintergrund: Sterne, Nebel in der Farbwelt des Ziels, das Reiseziel selbst (wächst mit der Etappe), Staub im Flug, Wurmloch |
| `src/terrain.ts` | Höhenkarte, Wegfelder, Sichtlinie |
| `src/minimap.ts` | Minimap mit Asteroiden, Sonden, Pfad zum Wurmloch |
| `src/models.ts` | Voxel-Modelle (Sonden, Bosse, Asteroiden, Deko), Modell-Cache, Panzerteile je Schiffsstufe |
| `src/heroes.ts` | Voxel-Modelle der Schiffe, normal und verwandelt |
| `src/themes.ts` | Themenwelten: Farben, Licht, Abgrund-Leuchten, Relikte. Farbwelten der Reiseziele tragen `rel` (Relikt welcher alten Welt dort fällt) |
| `src/icons.ts` | SVG-Icons, keine Emojis |
| `src/main.ts`, `src/style.css` | Anzeige, Waffenleiste, Hangar, Design-Sprache |
| `src/title.ts` | Titelmenü vor dem Hangar (Weiter/Neues Spiel, Einstellungen, Über), Seite „Über das Spiel“ (Entwurf, Stellen mit `ENTWURF` markiert), Schluss-Seite der Demo; Tastatur und Gamepad |
| `src/demo.ts` | Demo-Schalter (`DEMO` aus `VITE_DEMO`), `demoSave()` mit der Schwinge (`android`) voll ausgebaut aus den Spieldaten, Ende nach `DEMO_ROOMS` |
| `src/brand/` | Intro beim Start: Zeichen von ONESTRAND (`strand-core.js`, `strand-gl.js`, `collider.js` unverändert aus dem Marken-Repo), Ablauf in `intro.ts`. `start.ts` ist der Einstieg der Seite: erst das erste Bild des Intros, dann das Spiel (`main.ts`), beide per dynamischem Import und gleich mit der Seite vorgeladen (`vite.config.ts`). Steuerung und Text-Ersatz in `index.html` (`#splash`, macht `#game` träge, solange es steht), Merker `a1x-intro-seen`. Skripte warten auf `window.a1x` |
| `AGENTS.md` | Regeln für Antigravity: nur neue Upgrades (Werkstatt, Module), alles Visuelle tabu |
| `scripts/scope.mjs` | Prüft, ob ein `antigravity/*`-Branch nur in seinem Bereich arbeitet (läuft auch in der CI) |
| `scripts/wiki.ts`, `wiki/` | Wiki aus den Spieldaten (`npm run wiki`), Deutsch in `wiki/`, Englisch in `wiki/en/` (Texte über `tx()`, englische Wiki-Sätze in `scripts/wiki-en.ts`), `--strict` für den Release, Bilder mit `npm run wiki:img` |
| `scripts/i18n.mjs` | Stand der Übersetzung, `--strict` für den Release |
| `scripts/icon.mjs` | App-Icon aus dem Spiel selbst: die Schwinge über einem X (`public/icon-*.png`, `apple-touch-icon.png`), braucht die Vorschau auf Port 4173 |
| `HANDOFF.md` | Spielidee und alle Systeme im Überblick |
| `GLOSSARY.md` | Feste Begriffe |
| `docs/index.md` | Katalog: Release-Plan, Monetarisierung, Roadmap, offene Fragen, Updates, Recherche, Log |

## Skills (`.claude/skills/`)

`befragen` (Entscheidungen klären), `balance` (Werte prüfen), `playtest` (Screenshots, FPS), `aufraeumen` (Code und Texte), `veroeffentlichen` (Artifact).

## Antigravity

Antigravity arbeitet auf `antigravity/*`-Branches nur an neuen Upgrades, Optik ist dort tabu (`AGENTS.md`). Vor dem Übernehmen: `node scripts/scope.mjs` auf dem Branch, Werte gegen den Skill `balance` prüfen, Punkte unter „Braucht Optik“ selbst im eigenen Stil bauen.

## Regeln für Käufe

Nichts Kaufbares macht stärker, keine Spielwährung für Geld, keine bezahlten Zufallsboxen. Besitz kommt von der Plattform, nie aus dem Spielstand. Details: `docs/MONETARISIERUNG.md`.

## Testen

- `npm run dev`, oder nach `npm run build` mit `npx vite preview`.
- `node scripts/playtest.mjs <name> <sektor> <schiff> [land]` macht Screenshots und misst FPS (Skill `playtest`).
- In den Einstellungen unter „Test“: „Direkt in Sektor“ startet in jedem Sektor (jeder 5. ist ein Boss).
- Vorschau mit eigenem Spielstand, die den echten nicht anfasst: `VITE_SAVE_KEY=<name> npx vite build --outDir dist-vorschau`.
- Im Browser: `window.a1x.game` und `window.a1x.save`.
- Das Spiel startet auf dem Titel. Skripte klicken zuerst `#tGo`, das öffnet den Hangar.

## Demo

- `npm run build:demo` baut nach `dist-demo/` (Modus `demo`, `VITE_DEMO=1`). Ansehen: `npx vite preview --outDir dist-demo`, entwickeln: `npm run dev -- --mode demo`.
- Inhalt: nur die Schwinge, voll ausgebaut (`demoSave()` in `src/demo.ts`), bis Sektor 10, danach die Schluss-Seite. Kein Geheimcode, Kaufen aus („Im vollen Spiel“), kein Test-Start.
- Spielstand unter `a1x-demo-v1`, bei jedem Aufruf und bei „Nochmal“ frisch. Der Spielstand des vollen Spiels (`a1x-save-v1`) bleibt unberührt.
- Seitentitel, Manifest und Cache-Name des Service Workers (`a1x-demo-vN`) setzt der Build selbst. Im normalen Build bleibt vom Demo-Code nichts übrig.

## Veröffentlichung

- Seite: Artifact `0b6f08a8-e010-47a8-8c5b-22edfe079fe7`, aus `dist/` veröffentlicht (index.html, assets, Icons, Manifest, sw.js; ohne .map).
- Neue Version: Cache-Version in `public/sw.js` hochzählen, Build, dann alle Dateien aus `dist/` mit `publish_files` und der aktuellen Version als base_version; alte Asset-Namen über `remove` entfernen (Skill `veroeffentlichen`).
