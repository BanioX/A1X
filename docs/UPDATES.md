# Updates: wie eine neue Version entsteht und ankommt

Kurz: Alles kommt aus einem Code-Stand. Eine neue Version wird gebaut, als Seite veröffentlicht, und das Spiel auf dem Gerät holt sie sich selbst. Der Spielstand bleibt dabei immer erhalten.

## Ablauf für eine neue Version

1. **Ändern** auf dem Arbeits-Branch, nie direkt auf `main`.
2. **Prüfen:** `npx tsc --noEmit && npm run build`. Nach Daten-Änderungen `npm run wiki`, nach sichtbaren Änderungen an Schiffen `npm run wiki:img`. Neue Texte über `t()` und in `src/lang/en.ts`, Stand mit `node scripts/i18n.mjs`.
3. **Testen:** `node scripts/playtest.mjs` oder im Hangar „Test: direkt in Raum“ (Skill `playtest`).
4. **Cache-Version** in `public/sw.js` um 1 erhöhen (`a1x-vNN`). Daran merkt das Gerät, dass es etwas Neues gibt.
5. **Festhalten:** Eintrag in `docs/log.md` (was und warum), Commit, dann `main` per Fast-Forward nachziehen.
6. **Veröffentlichen:** Testseite (Artifact, Skill `veroeffentlichen`) und Spiele-Link (Cloudflare Worker). Später zusätzlich Steam und die Stores, siehe unten.

## Was beim Spieler passiert

- Das Spiel ist eine PWA. Der Service Worker (`public/sw.js`) prüft beim Öffnen im Hintergrund, ob es eine neue Version gibt.
- Ist eine da, erscheint im Hangar oben die Karte „Neue Version · Laden“. Ein Tipp lädt neu, mitten im Lauf wird nie neu geladen.
- Wer nichts tippt, bekommt die neue Version beim nächsten Start.

## Spielstand: was nie kaputtgehen darf

- Der Spielstand liegt im Browser (`localStorage`, Schlüssel `a1x-save-v1`) und hat eine Versionsnummer (`SAVE_V` in `src/meta.ts`).
- Neue Felder bekommen in `fresh()` einen Standardwert. `migrate()` ergänzt sie beim Laden, alles Vorhandene bleibt.
- Felder nie löschen oder umdeuten, ohne einen Umzug in `migrate()` zu schreiben. Beispiele: Skillpunkte und Baupläne für schon besiegte Bosse wurden einmalig nachgezählt, umbenannte Waffen nehmen Stufen, Munition und Augmente mit.
- Werte ändern (Preise, Schaden) ist erlaubt, wegnehmen nicht: Wer etwas gekauft hat, behält es.
- Sprache, FPS und Joystick sind Geräte-Einstellungen und liegen getrennt vom Spielstand.

## Inhalte nachliefern

Fast alles ist Daten: Ein neues Schiff, eine Waffe, ein Chip, ein Modul, ein Gegner oder eine Welt ist ein neuer Eintrag in der passenden Datei (Liste in `CLAUDE.md`). Darum sind Inhalts-Updates klein und sicher. Neue Systeme (wie Rivalen oder Chips) brauchen zusätzlich Code in `game.ts` und eine Karte im Hangar.

## Rhythmus (Vorschlag)

- **Fehler-Updates** sofort, einzeln.
- **Inhalts-Updates** gebündelt, etwa alle 4 bis 6 Wochen, mit kurzen Patch-Notes (aus `docs/log.md`).
- **Grosse Updates** (neue Reiseziele, neue Schiffe, neuer Modus) mit Ankündigung, auf Steam als Event.

## Später: Steam und Handy

- **Steam:** Build mit Electron, Upload über SteamPipe. Erst auf einen Beta-Zweig, dann auf `default`. Patch-Notes als Steam-Ankündigung. Spielstand zusätzlich als Datei mit Steam Cloud.
- **Handy-Stores:** Jede Version geht durch die Prüfung des Stores (meist 1 bis 2 Tage). Darum dort seltener, gebündelt.
- **Versionsnummer:** Bis zum Launch 0.x, zum Launch 1.0, danach 1.1, 1.2 für Inhalts-Updates und 1.1.1 für Fehler-Updates. Die Nummer steht in `package.json`, die Cache-Version in `public/sw.js` zählt unabhängig davon hoch.

## Sprachen

- Deutsch ist der Quelltext. Englisch steht in `src/lang/en.ts`, Schlüssel ist der deutsche Text. Fehlt eine Übersetzung, erscheint Deutsch.
- `node scripts/i18n.mjs` zeigt, was fehlt. Vor dem Release: `node scripts/i18n.mjs --strict` muss durchlaufen, dann `AUTO_LANG = true` in `src/i18n.ts`, damit das Spiel beim ersten Start der Gerätesprache folgt.
