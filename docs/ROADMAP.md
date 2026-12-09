# Roadmap

Ein Code für alle Plattformen: Das Spiel bleibt eine Web-App (Vite, TypeScript, Canvas). Hüllen packen sie für Desktop und Handy. Spiellogik und Spielstand sind überall gleich, deshalb ist Crossplay später möglich.

## Phase 0: PWA zum Testen (jetzt)

- Läuft im Browser und als installierte PWA, offline dank Service Worker.
- Spielstand in localStorage, versioniert (`v: 2`, `migrate()` in `src/meta.ts`). Export und Import als Code im Hangar.

## Phase 1: Steam und itch.io (Ziel Sommer 2027)

Details und Termine in `RELEASE.md`.

- **Electron-Hülle** in einem eigenen Ordner `desktop/`. Sie setzt `window.a1xHost` (siehe `src/platform.ts`) und speichert `save.json` im userData-Ordner. Steamworks über `steamworks-ffi-node`. Die Pakete `koffi` und `redistributable_bin` müssen mit `asarUnpack` aus der asar-Datei bleiben.
- **Gamepad im Hangar:** Fokus-Navigation mit Steuerkreuz, A wählt, B zurück, LB/RB wechselt Tabs.
- **UI-Skalierung** für 1280×800, Schrift mindestens 12 px.
- **Steam-Achievements** aus den Erfolgen (`src/feats.ts`).
- **CI:** Build-Matrix für Win/Linux mit electron-builder, Upload mit `game-ci/steam-deploy@v3` auf einen Beta-Zweig. Live schaltest du von Hand.

## Phase 2: Handy (nach dem Steam-Launch)

- **Capacitor 8** für Android und iOS aus demselben Build. Ein TWA ginge nur für Android.
- Käufe mit RevenueCat. Modell: gratis bis Sektor 15, dann ein Einmalkauf (`MONETARISIERUNG.md`).
- iOS-Regel 4.2 (Mindestfunktion): offline spielbar, Game-Center-Achievements, Haptik, Controller. Dann ist das Spiel kein reiner Web-Wrapper.
- Google Play mit neuem Privatkonto: vorher 12 Tester für 14 Tage im geschlossenen Test.
- Spielstand: Android Auto-Backup oder Play Games, iOS iCloud.

## Phase 3: Konten und Cloud-Spielstand

- **Supabase** (Login, auch anonym, Tabelle `saves`) oder **Nakama** (selbst gehostet, kann Login über Steam, Apple und Google, Bestenlisten, Kaufprüfung).
- Spielstände von mehreren Geräten nicht mit „neuester gewinnt“ zusammenlegen, sondern zusammenführen: je Freischaltung und Stufe das Maximum, Ressourcen mit Zeitstempel.
- Tageslauf mit Bestenliste. Auf Steam geht das schon ohne Server über die Steam-Bestenlisten.
- Damit werden Admin-Rechte wirklich sicher: Der Server vergibt sie, nicht ein Code im Spiel.

## Phase 4: Mehrspieler und Crossplay

- Koop mit 2 bis 4 Spielern über **Colyseus** (TypeScript, Räume, autoritativer Server).
- Voraussetzung: feste Tickrate, Gegner-KI und Beute laufen auf dem Server. Der Raum-Generator ist schon deterministisch (`roomAt(i, seed)`).
- Crossplay Handy und PC über dieselben Server und Konten.

Ideen aus den Rückmeldungen (Dezember 2026), noch nicht geplant:

| Idee | Kurz | Braucht |
|---|---|---|
| **Koop** | 2 bis 4 Schiffe im selben Lauf, Beute für alle | Server, feste Tickrate, Gegner-KI auf dem Server |
| **1 gegen 1** | Duell-Arena gegen andere Spieler, wie die Rivalen-Duelle | Konten, angeglichene Ausrüstung, Matchmaking |
| **2 gegen 2** | Teams in grösseren Arenen | wie 1 gegen 1, dazu Team-Wertung |
| **Wechselnde Sektoren und Gegner** | Wöchentliche Regeln für alle: andere Felder, Gegner-Mischungen, Chips | nur Daten und ein Wochen-Startwert, geht auch ohne Server |
| **Clan-Kriege** | Gruppen sammeln Punkte in Wochen-Wertungen | Konten, Gruppen, Bestenlisten, Moderation |
| **Server** | Colyseus oder Nakama für Räume, Konten, Bestenlisten | Betrieb und Kosten, siehe Phase 3 |

Die Rivalen-Duelle im Einzelspieler sind die Vorstufe: Die KI des Rivalen nutzt dieselben Regeln (Schild, Ausweichen, Verwandlung) wie ein Spieler.

## Inhalte

Mehr Schiffe mit eigener Flugart und eigener Fähigkeit sind der wichtigste Hebel für Wiederspielwert und der Inhalt der DLCs. Dazu kommen neue Reiseziele im Sternenkatalog (`src/cosmos.ts`): Jedes ist ein Eintrag mit Daten, Fakten und Farbwelt.

Die Tabelle stammt aus der Zeit vor dem Raumflug (Beine, Ketten, Abgründe). Ein Teil ist als Schiff schon da (Weber, Träger, Bastion). Die Ideen für ein Spezial statt des Schilds gelten weiter, die Flugarten müssen neu gefasst werden:

| Entwurf | Bewegung (alt) | Spezial statt Schild | Idee |
|---|---|---|---|
| Spinnenläufer | 6 Beine, läuft über Abgründe und klettert über niedrige Wände | Netz: verlangsamt alle Gegner im Radius | Kontrolle, Fallen |
| Phasenrahmen | kurze Sprünge statt Ausweichen (Blink) | Echo: ein Abbild wiederholt 3 s lang deine Schüsse | Hohes Risiko, hoher Schaden |
| Trägerschiff | schwebt langsam | Hangar öffnen: 4 Drohnen kämpfen 8 s mit | Begleiter, Schwarm |
| Bollwerk | Ketten, sehr langsam | Frontschild: blockt nur vorne, reflektiert Plasma | Tank, Nahkampf |
| Magnetkern | schwebt, wird von Metall angezogen | Polwechsel: zieht Geschosse an und schleudert sie zurück | Konter, Timing |
| Thermit | läuft, wird beim Feuern heiss | Hitze ablassen: Flammenring, je heisser, desto stärker | Ressource Hitze |

Weitere Inhalte:

- Je Etappe ein eigener Wächter (heute 6 im Wechsel), ein Reiseziel-Paket pro DLC.
- Chips: erster Platz ist da (`src/chips.ts`), weitere Plätze und mehr Chips folgen (F27).
- Übertaktung je Schiff statt global, mit Belohnung für den ersten Sieg je Stufe und Schiff (hängt an F39).
- Werkstatt erstattbar machen (100 % zurück), damit Ausprobieren nichts kostet.
- Geheime Sektoren und Boss-Varianten.
