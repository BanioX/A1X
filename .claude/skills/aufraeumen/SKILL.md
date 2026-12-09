---
name: aufraeumen
description: Den aktuellen Diff von typischem KI-Ballast befreien, in Code und in Texten. Nutzen vor einem Commit mit vielen Änderungen, oder wenn der Nutzer „unslop“, „deslop“ oder „aufräumen“ sagt.
---

# Aufräumen

Nach cursor `deslop`, stop-slop und humanizer, angepasst an dieses Repo. Verhalten nicht ändern, ausser bei einem klaren Fehler.

## Code (`git diff`)

- Kommentare entfernen, die nur sagen, was die Zeile tut, oder die nicht zum Stil der Datei passen.
- Defensive Prüfungen und `try/catch` entfernen, wo der Pfad vertrauenswürdig ist.
- Keine `as any` und keine Casts, die nur einen Typfehler verdecken.
- Tiefe Verschachtelung mit frühem `return` glätten.
- Daten gehören in die Datendateien (`arsenal.ts`, `foes.ts`, `loot.ts` …), nicht als Zahl in `game.ts`.

## Texte (UI, Doku, Commit-Nachrichten)

- Deutsch, „du“, kurze Sätze, aktiv.
- Keine Floskeln, kein „nicht nur … sondern auch“, keine Dreier-Aufzählungen aus Gewohnheit.
- Zahlen statt Adverbien („+15 %“ statt „deutlich mehr“).
- Keine Gedankenstriche als Satzzeichen, keine Deko-Emojis, keine fetten Label, die die Zeile wiederholen.
- Ein Begriff pro Ding, wie in `GLOSSARY.md`.

Am Ende: `npx tsc --noEmit && npm run build`, dann 1 bis 3 Sätze, was geändert wurde.
