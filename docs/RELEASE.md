# Release-Plan: Steam und itch.io

Stand 7.12.2026. Quellen und Zahlen: `docs/quellen/2026-12-07-release-monetarisierung.md`.

## Eckdaten

| Punkt | Plan |
|---|---|
| Preis | 5,99 $ (4,99 $, falls der Inhalt zum Launch dünn ist). 15 bis 20 % Launch-Rabatt. Den Preis später nie erhöhen: Eine Erhöhung sperrt Rabatte für 30 Tage. |
| Genre-Tags | Bullet Heaven, Action Roguelike, Roguelite, Space, Top-Down Shooter, Pixel Graphics, Singleplayer, Sci-fi, Exploration, Replay Value, Controller. Seit der Generalrevision ohne Mechs und Robots; vor der Steam-Seite gegen die aktuelle Tag-Liste prüfen. |
| Direkter Vergleich | Offen seit der Generalrevision. Der alte Vergleich war „Vital Shell“ (Mech-Bullet-Heaven, 5,99 $, Januar 2026). Das Spiel grenzt sich jetzt so ab: Reise zu echten Zielen im All mit Logbuch, Sektoren mit Wurmloch statt offener Arena, Farm-Schleife ohne Ende, ein Bordgeschütz und drei Systeme je Schiff, Flugart je Schiff, Handy zuerst. Ein neuer Vergleichstitel braucht eine Recherche. |
| Wunschlisten-Ziel | 7.000 als Untergrenze, 10.000 bis 20.000 als gutes Ziel |
| Kosten | Steam Direct 100 $ pro App, zurück ab 1.000 $ Umsatz. Valve nimmt 30 %. |
| Desktop-Hülle | Electron mit `steamworks-ffi-node` (oder `steamworks.js`, beide an App-ID 480 testen). Tauri fällt weg: Das Steam-Overlay geht dort nicht, und WebKitGTK ist auf dem Deck langsam. |

## Zeitplan

| Wann | Was |
|---|---|
| Dez. 2026 | Endgültigen Namen festlegen und Markenrecht prüfen. Steamworks-Konto anlegen, 100 $ zahlen, Steuer- und Bankdaten eintragen. Electron-Prototyp mit App-ID 480 (Overlay, Spielstand als Datei, Vollbild). |
| Jan. 2027 | Coming-Soon-Seite einreichen (Prüfung 3 bis 5 Werktage, 7 einplanen). Kostenlose Web-Version auf itch.io als Lockangebot. Erste Devlogs. |
| Feb. bis Apr. 2027 | Gamepad-Bedienung im ganzen Hangar (Pflicht für das Deck). Schriftgrösse mindestens 12 px bei 1280×800. Steam-Achievements aus den Erfolgen. Zwei weitere Schiffe, ein vierter Boss. Alle 2 bis 4 Wochen ein Devlog mit GIF. |
| Apr. 2027 | Steam-Demo als eigene App veröffentlichen. Demos, die Monate vor dem Next Fest erscheinen, holen rund 2,5-mal so viele Wunschlisten. |
| spätestens 24.5.2027 | Demo für das Next Fest einreichen (3 Wochen vorher). |
| 14. bis 21.6.2027 | Steam Next Fest. Das Fest im Februar 2027 ist abgesagt. |
| Juli bis Aug. 2027 | Release, 0 bis 8 Wochen nach dem Next Fest. Liegst du knapp (weniger als 1.000) unter dem Wunschlisten-Ziel, um ein paar Monate verschieben. Liegst du weit darunter, nicht verschieben. |
| danach | Alle 3 Monate ein Gratis-Update, dazwischen kleine DLCs. Handy-Version (siehe `ROADMAP.md`). |

## Steam-Seite: Grafiken

Alle Bilder selbst aus dem Spiel erzeugen (Voxel-Modelle in gross rendern), keine fremden Assets.

| Bild | Grösse |
|---|---|
| Header Capsule | 920×430 |
| Small Capsule | 462×174 |
| Main Capsule | 1232×706 |
| Vertical Capsule | 748×896 |
| Library Capsule | 600×900 |
| Library Header | 920×430 |
| Library Hero | 3840×1240 |
| Screenshots | mindestens 5, 1920×1080 |

Das Logo muss auf der kleinen Capsule lesbar sein. Keine Wertungen und keine Rabattsprüche auf den Bildern.

## Steam Deck (Verified)

- Die Standard-Controllerbelegung erreicht alles, auch Hangar und Menüs. Heute steuert das Gamepad nur das Spiel, nicht den Hangar.
- Tastensymbole passend zum Controller.
- Schrift mindestens 9 px, Ziel 12 px bei 1280×800.
- Kein Launcher, keine Warnmeldungen.
- Spielstand als Datei (`save.json` im userData-Ordner), damit Steam Auto-Cloud ihn findet. Im Browser bleibt localStorage.

## Steam-Regeln, die das Spiel betreffen

- Keine Werbung im Spiel.
- Käufe im Steam-Build nur über die Steam Wallet. Darum gibt es dort zuerst DLCs (ohne Server), keine Mikrotransaktionen.
- Keine Season-Pässe auf zukünftige Inhalte: Erscheint ein angekündigter DLC nicht, muss Steam erstatten.

## itch.io

- Web-Build als ZIP mit `index.html` an der Wurzel. Im Dashboard „Mobile Friendly“ und „Fullscreen button“ aktivieren.
- Von Anfang an mit butler hochladen, ein per Web erstellter Kanal lässt sich nicht umziehen:
  `butler push dist <name>/a1x:html5 --userversion 0.3.0`, später `:win`, `:linux`, `:mac` für die Electron-Builds.
- Web-Version gratis (mit Spendenoption) als Weg zur Steam-Seite. Desktop-Version zum Steam-Preis oder als Paket mit Steam-Key.
- Den Payout-Modus wählen (itch zieht dann die Mehrwertsteuer ein) und das Steuerformular ausfüllen. Ohne Steuerformular werden 30 % US-Quellensteuer einbehalten.
- Die CI kann hochladen: `.github/workflows/itch.yml`, sobald das Secret `BUTLER_API_KEY` und die Variable `ITCH_TARGET` gesetzt sind.

## Checkliste vor dem Launch

- [ ] Name, Logo, Markenprüfung
- [ ] Electron-Build Win/Linux, auf dem Deck getestet
- [ ] Gamepad im Hangar, Tastensymbole
- [ ] Spielstand als Datei plus Steam Cloud
- [ ] Achievements (aus `src/feats.ts`)
- [ ] Englisch vollständig: `node scripts/i18n.mjs --strict` läuft durch, dann `AUTO_LANG = true` in `src/i18n.ts`
- [ ] Englisches Wiki vollständig: `npm run wiki -- --strict` läuft durch
- [ ] Admin-Werkzeuge im Release-Build ausgebaut (siehe `OFFENE-FRAGEN.md` F7)
- [ ] Musik und Sound selbst gemacht oder mit klarer Lizenz
- [ ] Store-Seite: Text, Tags, Capsules, Screenshots, Trailer (optional)
- [ ] Demo, Next Fest
- [ ] Preis und Launch-Rabatt eingetragen
