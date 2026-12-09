# A1X: Regeln für die Arbeit an diesem Repo

Mobiler Mech-Shooter ohne Ende (Farm-Spiel). Gleiche Technik wie DBX: Vite, TypeScript strict, Canvas 2D, Sprite Stacking, PWA.

## Immer

- Vor jedem Commit: `npx tsc --noEmit && npm run build`. Nur committen, wenn beides fehlerfrei durchläuft.
- Nach Änderungen an Spieldaten: `npm run wiki` und `wiki/` mitcommitten (die CI prüft das). Das Wiki entsteht auf Deutsch (`wiki/`) und Englisch (`wiki/en/`); fehlt Englisch, listet `npm run wiki` die Texte: Wiki-Sätze in `scripts/wiki-en.ts`, Daten-Texte in `src/lang/en-data.ts` ergänzen. Nach sichtbaren Änderungen an Mechs: `npm run wiki:img` (braucht die Vorschau auf Port 4173).
- Neue Texte in der Anzeige über `t('…')` aus `src/i18n.ts`, Englisch in `src/lang/en.ts` ergänzen. Stand: `node scripts/i18n.mjs`.
- Spielstand nie brechen: neue Felder mit Standardwert in `fresh()`, Umzüge in `migrate()` (siehe `docs/UPDATES.md`).
- Antworten an den Nutzer auf Deutsch, mit „du“.
- Keine fremden Assets, Namen oder Figuren aus Spielen oder Filmen. Stil darf an Mecha- und Cyborg-Filme erinnern, kopiert wird nichts.
- Datengetrieben: Waffen, Mechs, Gegner, Räume und Themen stehen als Daten in eigenen Dateien.
- Ziel: 60 FPS auf dem Handy.

## Dateien

| Datei | Inhalt |
|---|---|
| `src/arsenal.ts` | Waffen (Basis, Erweitert, 2 Augmente), Sterne und Verschmelzungen (`STAR`, `EVOS`), Seltenheiten (`RARE`), Waffenklassen und Freischaltung (`CLASSES`, `UNLOCK`), Mechs mit 3 eigenen Waffen und Preis in Bauplänen, Baupläne je Sieg (`BP`), Mech-Stufen, Preise, Skills, Kalibrierung (`CAL`), Kampf-Konstanten (`PLAYER`, Zweitarm, Kill-Kombo, Overdrive) |
| `src/meta.ts` | Spielstand (versioniert, `migrate()`): Credits, Fragmente, Baupläne, EXP, Kalibrierung, Mechs, Stufen, Werkstatt, Chips, Erfolge, Sammlung, Freischaltungen, Logbuch der Reise (`found`, `at`, `arriveAt()`), Admin |
| `src/foes.ts` | Gegnerarten, Kisten, Plasma-Farben, Elite-Eigenschaften |
| `src/loot.ts` | Kistenstufen, Beutetabellen, Pity |
| `src/mods.ts` | Lauf-Module (nach jedem Raum sofort eins, ohne Wahl) |
| `src/workshop.ts` | Werkstatt, Übertaktung |
| `src/feats.ts`, `src/paints.ts` | Erfolge (schalten Mechs, Welten, Module, Härtegrade, Lackierungen, Titel frei), Lackierungen (auch Meisterlack je Mech) |
| `src/heat.ts` | Härtegrade vor dem Lauf, Härte-Punkte |
| `src/events.ts` | Ereignisse im Lauf: Kraftschrein, Fluch-Altar, Händler-Drohne, Zeitschloss |
| `src/mastery.ts` | Mech-Meisterschaft: Erfahrung, Stufen 1 bis 20, Belohnungen, Meisterlack |
| `src/companions.ts` | Begleiter: 6 Helfer-Bots, Werte je Stufe (`CV`), Skillpunkt-Kosten, zweiter Platz, Skillpunkt je Boss und Wächter |
| `src/store.ts`, `src/platform.ts` | Produkte und Berechtigungen, Plattform-Schicht (alles noch aus) |
| `src/gen.ts` | Raum-Generator, Raum-Lagen, Boss-Arenen, Bosse (`BOSSES`), Wächter (`MINIS`), Duell-Arena, `roomAt(i, seed, leg?)` (`Leg`: Farbwelt und Ortsnamen eines Reiseziels) |
| `src/rivals.ts` | Rivalen-Duelle: Angriffe je Waffe (`RIVAL_ATK`), Werte (`RIVAL`), Arsenal und Wahl des Rivalen |
| `src/chips.ts` | Chips: Regeln für einen Lauf, Vorteil mit Haken, Preis in Bauplänen |
| `src/cosmos.ts` | Sternenkatalog: echte Reiseziele (`BODIES`, Hauptroute und Abstecher, `tier` = Etappe mit 5 Räumen), Daten, Fakten, Grundsätze (`law`), Elemente (`ELEMS`, `PSE`), Lohn der Entdeckung (`DISCOVER`), Sprungadressen (`address()`) |
| `src/nav.ts`, `src/nav.css` | Sternenkarte im Hangar (Route, Logbuch, Elemententafel, Grundsätze) und Ankunft mit „Weiterreisen“ oder „Rasten“ |
| `src/i18n.ts`, `src/lang/en.ts` | Sprache: `t()`, Sprachwahl je Gerät, englisches Wörterbuch (Schlüssel = deutscher Text), Texte nur für die Demo in `EN_DEMO`. Der Sternenkatalog auf Englisch liegt in `src/lang/en-cosmos.ts` und wird nur bei Englisch nachgeladen (`localizeCosmos()`) |
| `src/lang/en-data.ts` | Englisch für Spieldaten, die nur das Wiki zeigt (Beschreibungen, Erfolge, Module …), nicht im Spiel-Bundle. Zeigt die Anzeige einen Text über `t()`, wandert er nach `en.ts` |
| `src/game.ts` | Spielschleife: Bewegung je Mech, Waffen, KI, Bosse, Beute, Module, Etappen der Reise (`startRun(…, dest)`, `travel()`, Phase `arrived`) |
| `src/render2.ts` | Pixel-Renderer mit Licht, Effekte, Wegweiser zum Ausgang |
| `src/terrain.ts` | Höhenkarte, Wegfelder, Sichtlinie |
| `src/minimap.ts` | Minimap mit Kisten, Gegnern, Pfad zum Ausgang |
| `src/models.ts` | Voxel-Modelle (Gegner, Kisten, Deko), Modell-Cache, Verschlanken der Mechs und Panzerteile je Mech-Stufe |
| `src/heroes.ts` | Voxel-Modelle der Mechs, normal und verwandelt |
| `src/themes.ts` | Themenwelten: Farben, Licht, Abgrund-Leuchten, Relikte. Farbwelten der Reiseziele tragen `rel` (Relikt welcher alten Welt dort fällt) |
| `src/icons.ts` | SVG-Icons, keine Emojis |
| `src/main.ts`, `src/style.css` | Anzeige, Waffenleiste, Hangar, Design-Sprache |
| `src/title.ts` | Titelmenü vor dem Hangar (Weiter/Neues Spiel, Einstellungen, Über), Seite „Über A1X“ (Entwurf, Stellen mit `ENTWURF` markiert), Schluss-Seite der Demo; Tastatur und Gamepad |
| `src/demo.ts` | Demo-Schalter (`DEMO` aus `VITE_DEMO`), `demoSave()` mit Android voll ausgebaut aus den Spieldaten, Ende nach `DEMO_ROOMS` |
| `src/brand/` | Intro beim Start: Zeichen von ONESTRAND (`strand-core.js`, `strand-gl.js`, `collider.js` unverändert aus dem Marken-Repo), Ablauf in `intro.ts`. `start.ts` ist der Einstieg der Seite: erst das erste Bild des Intros, dann das Spiel (`main.ts`), beide per dynamischem Import und gleich mit der Seite vorgeladen (`vite.config.ts`). Steuerung und Text-Ersatz in `index.html` (`#splash`, macht `#game` träge, solange es steht), Merker `a1x-intro-seen`. Skripte warten auf `window.a1x` |
| `AGENTS.md` | Regeln für Antigravity: nur neue Upgrades (Werkstatt, Module), alles Visuelle tabu |
| `scripts/scope.mjs` | Prüft, ob ein `antigravity/*`-Branch nur in seinem Bereich arbeitet (läuft auch in der CI) |
| `scripts/wiki.ts`, `wiki/` | Wiki aus den Spieldaten (`npm run wiki`), Deutsch in `wiki/`, Englisch in `wiki/en/` (Texte über `tx()`, englische Wiki-Sätze in `scripts/wiki-en.ts`), `--strict` für den Release, Bilder mit `npm run wiki:img` |
| `scripts/i18n.mjs` | Stand der Übersetzung, `--strict` für den Release |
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
- `node scripts/playtest.mjs <name> <raum> <mech> [land]` macht Screenshots und misst FPS (Skill `playtest`).
- Im Hangar unter „Einsatz“: „Test: direkt in Raum“ startet in jedem Raum (jeder 5. ist ein Boss).
- Im Browser: `window.a1x.game` und `window.a1x.save`.
- Das Spiel startet auf dem Titel. Skripte klicken zuerst `#tGo`, das öffnet den Hangar.

## Demo

- `npm run build:demo` baut nach `dist-demo/` (Modus `demo`, `VITE_DEMO=1`). Ansehen: `npx vite preview --outDir dist-demo`, entwickeln: `npm run dev -- --mode demo`.
- Inhalt: nur Android, voll ausgebaut (`demoSave()` in `src/demo.ts`), bis Raum 10, danach die Schluss-Seite. Kein Geheimcode, Kaufen aus („Im vollen Spiel“), kein Test-Start.
- Spielstand unter `a1x-demo-v1`, bei jedem Aufruf und bei „Nochmal“ frisch. Der Spielstand des vollen Spiels (`a1x-save-v1`) bleibt unberührt.
- Seitentitel, Manifest und Cache-Name des Service Workers (`a1x-demo-vN`) setzt der Build selbst. Im normalen Build bleibt vom Demo-Code nichts übrig.

## Veröffentlichung

- Seite: Artifact `0b6f08a8-e010-47a8-8c5b-22edfe079fe7`, aus `dist/` veröffentlicht (index.html, assets, Icons, Manifest, sw.js; ohne .map).
- Neue Version: Cache-Version in `public/sw.js` hochzählen, Build, dann alle Dateien aus `dist/` mit `publish_files` und der aktuellen Version als base_version; alte Asset-Namen über `remove` entfernen (Skill `veroeffentlichen`).
