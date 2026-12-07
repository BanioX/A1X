# Glossar

Ein Wort für ein Ding. Gilt für Code-Kommentare, UI-Texte und Doku.

| Begriff | Bedeutung | Im Code |
|---|---|---|
| **Einsatz**, **Lauf** | Vom Start im Hangar bis zum Tod. „Einsatz“ in der UI, „Lauf“ in Regeln und Doku. | `startRun`, `RunStats` |
| **Raum** | Eine Karte mit Gegnern, Kisten und einer Schleuse. Endlos durchnummeriert. | `roomAt(i, seed)` |
| **Abschnitt** | 5 Räume, der letzte ist ein Boss-Raum | `idx % 5` |
| **Schleuse** | Der Ausgang eines Raums. Öffnet, wenn alle Gegner zerstört sind. | `gateX`, `gateOpen` |
| **Raum-Lage** | Sonderregel eines Raums, z. B. Stromausfall, Schwarm, Lager | `gen.ts` |
| **Hangar** | Menü zwischen den Einsätzen | `main.ts` |
| **Mech** | Spielfigur mit eigener Bewegung, eigenen Waffen (Slot 5, 7, 9) und Schild oder Spezial | `MECHS` |
| **Slot** | Platz 1 bis 9 in der Waffenleiste | `slots` |
| **Basis, Erweitert, Augment** | Die drei Formen einer Waffe: Stufe 1–4, ab Stufe 5, auf Stufe 10 mit einem von 2 Augmenten | `arsenal.ts` |
| **Credits** | Hauptwährung, nur aus dem Spiel | `save.credits` |
| **Fragmente** | Seltene Währung für Augmente | `save.frags` |
| **EXP, Skillpunkte** | Pilot-Stufe und Punkte für Pilot-Skills | `save.exp` |
| **Elite** | Gegner mit Eigenschaft (Gepanzert, Getarnt …), mehr Beute | `ELITES` |
| **Kiste, Verstärkte Kiste, Tresor** | Drei Kistenstufen mit steigender Beute. Der Tresor gibt immer Fragmente und einen Kern. | `CrateKind`, `CRATE_LOOT` |
| **Kern** | Beute aus Tresoren und Bossen. Öffnet sofort eine Modul-Wahl. | `PickKind 'core'` |
| **Pity** | Zähler, der nach erfolglosen Elite-Kills ein Fragment erzwingt | `save.pity` |
| **Modul** | Verbesserung nur für diesen Lauf. Nach jedem gesäuberten Raum 1 aus 3. | `mods.ts` |
| **Neuwurf** | Neue Auswahl bei der Modul-Wahl | `rerolls` |
| **Werkstatt** | Dauerhafte Verbesserungen für Credits | `workshop.ts` |
| **Übertaktung** | Freiwillige Schwierigkeit 0 bis 10: Gegner härter, mehr Beute | `save.oc` |
| **Tageslauf** | Einsatz mit dem Startwert des Tages, für alle gleich | `dailySeed()` |
| **Auftrag** | Langzeit-Ziel mit Belohnung, später ein Achievement | `quests.ts` |
| **Lackierung** | Farbschema für alle Mechs, reine Optik | `paints.ts` |
| **Pfütze** | Spezial des Flüssigmetall-Mechs: unverwundbar, Schaden im Radius, heilt | `melt`, `updatePool` |
| **Eisendornen** | Ende der Pfütze: Dornen schiessen hoch, betäuben und treffen hart | `ironSpikes` |
| **Unikat** | Mech, den es nur einmal gibt (Admin) | `admin: true` |
| **Produkt** | Etwas, das man später kaufen kann | `store.ts` |
| **Berechtigung** | Was ein Produkt freischaltet, z. B. `paint:chrom`. Kommt von der Plattform, nie aus dem Spielstand. | `grant`, `has` |
| **Hülle** | Electron oder Capacitor um die Web-App, setzt `window.a1xHost` | `platform.ts` |
