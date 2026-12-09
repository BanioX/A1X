---
name: balance
description: Wirtschaft, Kampfwerte und Beute von Space Explorer X (A1X) prüfen. Nutzen nach Änderungen an src/arsenal.ts, src/foes.ts, src/loot.ts, src/workshop.ts, src/mods.ts oder src/meta.ts, oder wenn der Nutzer fragt, ob etwas zu stark, zu billig oder zu zäh ist.
---

# Balance prüfen

Nach `/balance-check` und dem Agenten `economy-designer` aus Claude Code Game Studios (MIT), angepasst an dieses Repo.

Wähle eine oder mehrere Domänen und rechne mit den echten Werten aus den Dateien:

- **Kampf:** Schaden pro Sekunde je Waffe und Stufe (1, 5, 10, beide Augmente), Zeit bis zum Kill für normale Gegner, Elite und Boss in Sektor 5, 15, 30. Bordgeschütz und die drei Systeme zusammen rechnen: Systeme feuern von selbst. Welche Waffe dominiert? Gibt es Zustände, in denen man nicht stirbt (z. B. Pfütze plus Heilung)?
- **Wirtschaft:** Für Credits und Fragmente alle Quellen (Gegner, Asteroiden, Bosse, Erfolge, erste Ankunft an einem Reiseziel) mit Rate pro Sektor und alle Senken (Waffenstufen, Schiffe, Werkstatt, Augmente). Wie viele Sektoren bis zur nächsten sinnvollen Ausgabe? Wann ist alles gekauft, und was bleibt dann als Senke?
- **Fortschritt:** EXP-Kurve, tote Zonen ohne neue Freischaltung, Leistungssprünge.
- **Beute:** Erwartete Sektoren bis zur ersten Geode, bis zum ersten Fragment, Wirkung der Pity. Raten einer Tabelle müssen zusammen 100 % ergeben.
- **Lauf-Systeme:** Sterne und Durchbrüche (`STAR`, `EVOS` in `src/arsenal.ts`), Härtegrade (`src/heat.ts`: lohnt sich jeder Punkt?), Ereignisse (`src/events.ts`: Preise der Händler-Drohne gegen Credits pro Sektor), Meisterschaft (`src/mastery.ts`: Sektoren bis Stufe 5, 10, 20). Begleiter (`src/companions.ts`: Skillpunkte je Stufe gegen den Nutzen, Abklingzeiten, Skillpunkte aus Bossen und Wächtern).

Regeln:
- Jeder Wert wird gegen einen Zielbereich geprüft. Fehlt der Zielbereich, steht „nicht beurteilt“, kein grünes Häkchen.
- Rechne Kurven an beiden Enden (Stufe 1 und Höchststufe) durch.
- Keine Änderung ohne Rückfrage. Vorschläge als Tabelle: Datei, Wert alt, Wert neu, Grund.

Ergebnis: Ausreisser-Tabelle, Strategien, die alles andere schlagen, Empfehlungen nach Priorität. Angenommene Änderungen als `balance`-Eintrag in `docs/log.md`.
