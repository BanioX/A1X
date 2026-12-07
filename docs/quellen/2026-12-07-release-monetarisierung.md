# A1X: Veröffentlichung, Monetarisierung, Plattformen (Recherche, Stand 7.12.2026)

Diese Recherche lief nur im Web, im Repo wurde nichts geändert. Einige Seiten waren aus der Sandbox nicht direkt abrufbar (partner.steamgames.com, gamingonlinux.com, summerengine.com). Deren Inhalte stammen aus Suchergebnis-Auszügen. Github.com und raw.githubusercontent.com ließen sich direkt lesen. Zahlen von Drittanbietern (SteamDB, Analyse-Blogs) sind Momentaufnahmen.

---

## Kurzfassung: die 12 wichtigsten Empfehlungen

1. **Desktop/Steam: Electron** statt Tauri. Steam-Anbindung über `steamworks-ffi-node` (aktiv gepflegt, SDK 1.64, Cloud, DLC und Overlay) oder `steamworks.js`. Tauri fällt für Steam weg: Das Steam-Overlay erscheint auf WebView2 nicht, und WebKitGTK unter Linux/Deck ist für Canvas langsam.
2. **Spielstand als JSON-Datei** im userData-Ordner speichern, nicht nur in localStorage. Steam Auto-Cloud synchronisiert nur Dateien.
3. **Steam Deck von Anfang an mitdenken**: volle Gamepad-Bedienung mit passenden Tastensymbolen, Schrift mindestens 9 px (besser 12 px) bei 1280×800, kein Launcher. Wer Deck-Verified ist, gilt automatisch auch als Steam-Machine-Verified.
4. **Bald eine Coming-Soon-Seite**, mindestens 3 Monate vor Release, besser 6 bis 12. Pflicht sind nur 2 Wochen. Die Prüfung dauert 3 bis 5 Werktage, plane 7 ein.
5. **Next Fest: Februar 2027 ist abgesagt** (Bekanntgabe 30.11.2026). Das nächste ist im **Juni 2027 (14. bis 21.6.)**. Plane darauf hin und veröffentliche die Demo Monate vorher.
6. **Preis 4,99 bis 5,99 $**, beim Launch 10 bis 20 % Rabatt (erlaubt sind höchstens 40 %). Achtung: Wer den Grundpreis erhöht, darf 30 Tage lang nicht rabattieren.
7. **Wunschlisten-Ziel**: mindestens 7.000 als Untergrenze, 10.000 bis 20.000 als gutes Ziel. Seit Juni 2026 liegt „Popular Upcoming“ geschätzt bei 80.000 bis 100.000. Erreichbar ist der persönliche Kalender ab etwa 8.000.
8. **Konkurrenz kennen:** „Vital Shell“ (Jan. 2026, Mech-Bullet-Heaven, 5,99 $, 98 % positiv) besetzt genau die Nische „Mechs + Survivors“. A1X braucht einen klaren Unterschied: Farm-Schleife ohne Ende, 9 Slots mit Augmenten, Räume und Bosse statt einer offenen Arena, Handy zuerst.
9. **Monetarisierung wie Vampire Survivors**: billiges Grundspiel, kleine DLCs zu 0,99 bis 3,99 $ mit neuen Mechs, Waffen und Arenen, optional ein „Supporter Pack“ und Soundtrack. Keine Zufallskäufe, keine bezahlte Spielwährung, kein Pay-to-win.
10. **Handy**: Capacitor für iOS und Android aus einem Code. Ein TWA wäre nur für ein reines Android-Release die schnellste Lösung. Fürs Bezahlen RevenueCat (bis 2.500 $ Umsatz pro Monat gratis) oder `cordova-plugin-purchase` v13.
11. **Jetzt vorbereiten**: ein Produktkatalog als Daten (`src/shop.ts`), eine Abstraktion für Berechtigungen (Entitlements) und Adapter je Plattform. Den Spielstand vom Besitz trennen: Was gekauft ist, ergibt sich aus der Plattform, nicht aus dem Spielstand.
12. **Recht**: Der Entwurf des EU Digital Fairness Act (11.11.2026) will bezahlte Lootboxen und Pay-to-win für Minderjährige verbieten und verlangt Echtgeldpreise neben virtueller Währung. Das Modell „DLC zum Festpreis“ ist davon nicht betroffen.

---

## 1. Desktop und Steam: Electron, Tauri v2 oder NW.js

### Vergleich

| | **Electron** | **Tauri v2** | **NW.js** |
|---|---|---|---|
| Engine | gebündeltes Chromium | System-WebView (WebView2 / WKWebView / WebKitGTK) | gebündeltes Chromium |
| Größe | groß: ca. 85 MB „Hello World“, reale Apps 100 bis 250 MB | sehr klein: 3 bis 10 MB | ähnlich wie Electron |
| Steam-Overlay Windows | **funktioniert** (Flag `--in-process-gpu`, Helfer `electronEnableSteamOverlay`) | **funktioniert nicht**: WebView2 rendert in einem eigenen Prozess (tauri#6196 „not planned“, nur ein Community-Hack) | funktioniert (ebenfalls `--in-process-gpu`) |
| Linux/Deck | Chromium, gleiche Darstellung wie auf Windows | WebKitGTK: Canvas/WebGL landet teils still auf einem langsamen Pfad (laut Tauri-Doku) | Chromium |
| Steamworks | `steamworks.js` (Rust/napi, 643 Sterne, 53 offene Issues), `steamworks-ffi-node` (Koffi-FFI, ohne Kompilieren, SDK 1.64, aktiv) | nur über Rust (`steamworks-rs`) und eigene Commands | `greenworks`, nach eigener Angabe nur „best-effort“ gepflegt, SDK 1.62 |
| Gleiche Darstellung wie im Browser-Test | ja | nein (drei Engines) | ja |

**Empfehlung: Electron.** Ausschlaggebend sind gleiches Rendering auf allen Systemen, ein funktionierendes Overlay unter Windows und die gepflegten Steam-Bibliotheken. Die Größe ist für ein Steam-Spiel egal. Vampire Survivors lief selbst bis August 2023 als „im Grunde ein Browserspiel“ (Phaser/JS) auf Steam, bevor es nach Unity portiert wurde.

**Steamworks-Bibliothek:**
- `steamworks-ffi-node`: kein node-gyp nötig. Es deckt Achievements, Stats, Leaderboards, Cloud, DLC (28 Funktionen), Overlay (8 Funktionen) und Workshop ab und läuft auf Win/Mac/Linux x64/ARM64. Das native Overlay gilt dort als „experimental“. **Wichtig:** `steamworks-ffi-node`, `koffi` und `redistributable_bin` müssen über `asarUnpack` aus der asar-Datei ausgepackt werden.
- `steamworks.js`: verbreiteter. Für das Overlay ruft man `electronEnableSteamOverlay()` am Ende von main.js auf. Es gibt Berichte über stille Abstürze und Geisterfenster durch `--disable-direct-composition`.
- Beide in einem Prototyp gegen eine **App-ID 480 (Spacewar)** testen und dann die besser laufende nehmen.

**Overlay unter Linux/macOS**: Hier ist es bei allen Web-Wrappern wackelig. Auf dem Steam Deck erreicht man das Steam-Menü über die Steam-Taste (gamescope) trotzdem. Für die Deck-Prüfung ist das Overlay kein bekanntes Muss.

### Steam-Deck-Prüfung (A1X-Checkliste)
- **Eingabe:** Die Standard-Controllerbelegung muss *alles* erreichen, auch Hangar und Menüs. Die Tastensymbole müssen zum Controller passen. Erkennung über `isSteamRunningOnSteamDeck()`.
- **Texteingabe:** Falls nötig, die Bildschirmtastatur über `ShowFloatingGamepadTextInput` öffnen.
- **Anzeige:** 1280×800 (16:10) bzw. 1280×720 unterstützen, kleinste Schrift **≥ 9 px, Ziel 12 px**. Der Pixel-Renderer braucht eine UI-Skalierung.
- **Nahtlos:** kein Launcher, keine Warnmeldungen.
- **System:** Valve testet zuerst einen nativen Linux-Build, falls vorhanden, sonst Windows über Proton. Electron-Apps brauchten im Deck-Spielmodus teils `--no-sandbox`. Am echten Gerät testen.
- Steam Machine (2026): Deck-Verified gilt automatisch, dazu kommt ein Leistungsziel (laut Berichten 30 FPS bei 1080p).

### Spielstand und Steam Cloud
Auto-Cloud synchronisiert **Dateien** über Root-Pfade, nicht localStorage. Darum in Electron per IPC `save.json` nach `app.getPath('userData')` schreiben und Auto-Cloud auf diesen Pfad mit einem Unterordner je Steam-ID zeigen lassen. Im Browser und in der PWA bleibt localStorage, abstrahiert hinter `SaveStore`.

---

## 2. Handy: Capacitor oder TWA, In-App-Käufe

| | **TWA (Bubblewrap)** | **Capacitor 8** (Dez. 2025) |
|---|---|---|
| Plattformen | nur Android (Chrome) | Android **und iOS** |
| Inhalt | lädt die live PWA, Updates ohne Store | Web-Build liegt in der App (offline), Updates über den Store |
| Bezahlen | Google Play Billing über **Digital Goods API und Payment Request API** (Chrome ≥ 101). Die Produkt-IDs kommen vom eigenen Backend, die Zuordnung zum Nutzer übernimmt das eigene Backend. | Native Plugins (RevenueCat, cordova-plugin-purchase) |
| Aufwand | sehr gering | mittel. SPM ist Standard unter iOS, Edge-to-Edge gibt es eingebaut über SystemBars |

**Empfehlung:** **Capacitor**, weil iOS sowieso Capacitor braucht und so ein einziger Kaufcode für beide Plattformen reicht. TWA lohnt sich nur, wenn du Android allein und sehr früh testen willst.

**iOS-Risiko:** Richtlinie 4.2 „Minimum Functionality“ trifft Web-Wrapper. Ein vollwertiges, offline laufendes Spiel mit Game-Center-Achievements, Haptik und Controller-Unterstützung ist auf der sicheren Seite. Eine reine Webseite im Rahmen ist es nicht.

**Kauf-Plugins:**
- **RevenueCat** (`@revenuecat/purchases-capacitor`): nur iOS und Android. Kostenlos bis **2.500 $ MTR pro Monat**, danach **1 % auf den ganzen Monatsumsatz**. Fürs Web gibt es separat „RevenueCat Billing“ über Stripe (Beta), mit eigenem Web-SDK. Vorteil: Server-Validierung und Entitlement-Abgleich über Plattformen hinweg sind schon eingebaut.
- **cordova-plugin-purchase v13** (mit Capacitor über `capacitor-plugin-cdv-purchase`): kostenlos und Open Source, StoreKit 2 ab iOS 15, **Google Play Billing 8.3**. Billing 7 ist seit 31.8.2026 für neue Uploads gesperrt. Die Belegprüfung braucht einen eigenen Server oder den Dienst iaptic.
- Ein Solo-Entwickler mit wenig Umsatz fährt mit RevenueCat am bequemsten.

**Store-Gebühren:** Apple Small Business Program 15 %, Google Play 15 % auf die ersten 1 Mio. $ pro Jahr (veröffentlichter Satz, hier nicht neu geprüft). EU ab 1.10.2026: Apple verlangt 15 % auf Link-outs (10 % in Programmen). In den USA ist eine Link-out-Gebühr von bis zu 15 % (5 % für das Small Business Program) vorgeschlagen, aber noch nicht genehmigt.

**Google Play, neues Privatkonto:** Vor dem Live-Gang ist ein geschlossener Test mit **12 Testern über 14 Tage** nötig. Seit 30.9.2026 läuft außerdem die Entwickler-Verifizierung (zuerst in BR, ID, SG, TH, 2027 weltweit).

---

## 3. Steam-Playbook für ein kleines Indie-Spiel

**Kosten und Anteil:** Steam Direct kostet 100 $ pro App. Das Geld kommt zurück, sobald 1.000 $ bereinigter Bruttoumsatz erreicht sind. 65,9 % der Releases von 2025 haben das nicht geschafft. Valve nimmt 30 %, ab 10 Mio. $ 25 %, ab 50 Mio. $ 20 %. Die Mehrwertsteuer führt Valve ab.

**Zeitplan:**
1. Store-Seite einreichen: 3 bis 5 Werktage Prüfung, plane 7 ein. Ein Trailer ist laut Berichten keine Pflicht mehr.
2. **Coming Soon so früh wie möglich**, mindestens 3 Monate vor Release (Game Developer, Zukowski). Pflicht sind 2 Wochen. Ab 14 Tagen vor Release lässt sich das Datum nur noch über Valve ändern.
3. **Demo** als eigene App, mehrere Monate vor dem Next Fest. Demos, die schon Monate vorher draußen waren, holten laut Umfrage etwa **das 2,5-Fache** an Wunschlisten. Median im Februar 2026: ca. 806 Wunschlisten aus dem Fest (Zweitquelle). Den größten Einfluss hatte die Zahl der Wunschlisten *vor* dem Fest.
4. **Next Fest:** Jedes Spiel darf nur einmal teilnehmen, die Demo muss spätestens 3 Wochen vorher zur Prüfung. **Feb. 2027 ist abgesagt (Rückstau bei den Prüfungen)**, das nächste läuft vom **14. bis 21.6.2027**. Wer für Februar angemeldet war, kann sich für Juni anmelden. Live-Streams sind seit Okt. 2024 freiwillig.
5. Release 0 bis 8 Wochen nach dem Next Fest. Zukowski rät: „das letzte Next Fest vor dem Launch nehmen“.

**Wunschlisten (Chris Zukowski):**
- Die alte Faustregel lautete **7.000** für „Popular Upcoming“.
- **Juni 2026:** Valve hat „Popular Upcoming“ auf die meisterwarteten Spiele beschränkt (geschätzte Hürde 80.000 bis 100.000) und den **persönlichen Kalender** eingeführt, der ab etwa **8.000** erreichbar ist. Neue Stufen nach Zukowski: 7.000 bis 10.000 für einen kurzen Auftritt, 10.000 bis 20.000 für einen Platz einen Monat vor dem Launch. Spiele auf der Liste lagen im Median bei 13.270.
- Liegst du weniger als 1.000 unter dem Ziel, lohnt es sich, ein paar Monate zu verschieben. Liegst du weit darunter, verschiebe nicht.

**Preis (Bullet Heaven / Survivors-like):**

| Spiel | Grundpreis Steam | Anmerkung |
|---|---|---|
| Vampire Survivors | **4,99 $** (EA: 2,99 $, erhöht am 21.9.2022) | Laut SteamDB geschätzt 5 bis 10 Mio. Exemplare, 27 Mio. Spieler auf allen Plattformen |
| Brotato | 4,99 $ | DLC Abyssal Terrors 3,99 $, Primal Dread 3,99 $. Handy: Premium 4,99 $ plus eine Gratis-Version mit Werbung und IAP |
| 20 Minutes Till Dawn | 4,99 $ | Handy beim Start 2,99 $ Premium, heute Gratis mit IAP |
| Halls of Torment | **6,66 $** | DLC Boglands 3,99 $, Supporter Pack 3,99 $ |
| Soulstone Survivors | 14,99 $ (1.0) | deutlich mehr Inhalt, Launch-Rabatt 35 % |
| Megabonk (2025) | 9,99 $ (Start 5,49 $) | 1 Mio. Exemplare in 2 Wochen |
| **Vital Shell** (Jan. 2026, Mechs) | **5,99 $** (Start 4,79 $) | 98 % positiv, Demo, Solo-Entwickler. **Direkter Vergleich für A1X** |

- Nischendaten (Sept. 2026): **329 Bullet-Heaven-Releases** im Jahr 2026 (2025: 103), Median **75 Reviews**, 13,1 % erreichen 1.000 Reviews (ca. 150.000 $ brutto). Im Preisband **5 bis 9,99 $** schnitt die Gruppe am besten ab (14,3 % mit 1.000+ Reviews). Die meisten Spiele kosten unter 5 $.
- **Empfehlung A1X:** **5,99 $** (oder 4,99 $, wenn der Inhalt dünn ist) mit **15 bis 20 % Launch-Rabatt**. **Den Preis später nicht erhöhen**, denn das sperrt Rabatte 30 Tage lang und damit auch Seasonal Sales. Weitere Regeln: 30 Tage Abstand zwischen zwei Rabatten (Seasonal Sales sind ausgenommen), Rabatte zwischen 10 und 95 %, Launch-Rabatt höchstens 40 %.

**Capsule-Grafiken (aktuelle, verdoppelte Größen):**
Header 920×430, Small 462×174, Main 1232×706, Vertical 748×896, Library Capsule 600×900, Library Header 920×430, Library Hero 3840×1240, dazu ein Logo. Mindestens 5 Screenshots (1920×1080). Das Logo muss auf der Capsule lesbar sein, keine Wertungen und keine Rabattsprüche.

**Tags** (bis zu 20, die wichtigsten zuerst): **Bullet Heaven** (seit 18.5.2026 offiziell, ID 723991), Action Roguelike, Roguelite, Mechs, Top-Down Shooter, Pixel Graphics, Singleplayer, Sci-fi, Robots, Replay Value, Controller, Casual, Shoot 'Em Up, Score Attack, später Co-op.

**Steam-Regeln:** **Keine Werbung im Spiel** als Geschäftsmodell. Die belohnten Werbevideos von VS-Mobile darf man also nicht auf Steam übernehmen. Käufe *im* Steam-Build müssen über die Steam Wallet (MicroTxn) laufen.

---

## 4. itch.io

- **Web-Build:** Einen ZIP-Ordner mit `index.html` an der Wurzel hochladen. Grenzen: höchstens 500 MB entpackt, 200 MB pro Datei, rund 1.000 Dateien. Unter Embed-Optionen **„Mobile Friendly“** und **„Fullscreen button“** aktivieren und die Ausrichtung auf Landscape stellen. Unter iOS gibt es keine Fullscreen-API, itch maximiert dann das Fenster. SharedArrayBuffer braucht A1X nicht.
- **butler:** `butler push dist/ dein-name/a1x:html5 --userversion 0.3.1`, dazu `:win`, `:linux` und `:mac` für die Electron-Builds. Es lädt nur Änderungen als Patch hoch, das itch-Plugin aktualisiert automatisch. Ein per Web hochgeladener Kanal lässt sich nicht nachträglich zu butler umziehen, also von Anfang an butler nutzen.
- **Preismodelle:** „No payments“, „Paid“ (Mindestpreis, mehr zahlen erlaubt) oder „Donate“. **Empfehlung:** Die Web-Version (Demo oder erste Welt) gratis mit Spendenoption als Funnel zu Steam. Die volle Version für Windows, Linux und Mac zum Steam-Preis mit „mehr zahlen“, oder per Bundle mit Steam-Key (itch kann Steam-Keys ausgeben).
- **Gebühren:** Den Anteil wählst du selbst (0 bis 100 %, Standard 10 %), plus Zahlungsgebühr (Stripe/PayPal ca. 2,9 % + 0,30 $). Im **Payout-Modus ist itch Merchant of Record und zieht die Mehrwertsteuer ein**. Nimm diesen Modus und mach das Steuerinterview, sonst werden 30 % US-Quellensteuer einbehalten. **Creator Days** (mehrmals im Jahr, zuletzt 27.11.2026) sind ohne itch-Anteil, gut für Rabattaktionen.
- **Devlogs:** Sie erscheinen bei Followern und auf der Spielseite. Rhythmus etwa alle 2 bis 4 Wochen: GIF, Patchnotes, Ausblick. Dieselben Inhalte als Steam-Event und Newsposts recyceln.

---

## 5. Vampire Survivors: Monetarisierung im Detail

**PC/Konsole:** Grundspiel **4,99 $** (bis Sept. 2022 2,99 $). Begründung des Entwicklers für den Zeitpunkt der Erhöhung: wegen der Sales-Sperre so, dass der Sales-Kalender intakt bleibt.

**DLCs (Steam, US-Listenpreise):**
| DLC | Preis | Inhalt |
|---|---|---|
| Legacy of the Moonspell (2022) | 1,99 $, laut Berichten mit Bloodmoon auf **0,99 $** gesenkt | neue Stage, Charaktere, Waffen |
| Tides of the Foscari (2023) | 1,99 $ | Stage, Charaktere, Waffen |
| Emergency Meeting (2023, Kollab) | ca. 2,49 $ | Kollab-Charaktere und Waffen |
| Operation Guns (2024, Kollab) | 2,49 $ | Kollab-Inhalt |
| Ode to Castlevania (31.10.2024) | **3,99 $** | über 20 Charaktere, über 40 Waffen, große Stage. Laut poncle „etwa 1 $ unter dem Grundspiel“, passend zum Umfang |
| Emerald Diorama (11.4.2025), Ante Chamber (29.10.2025) | **gratis** | Kollab-DLCs |
| Legacy of the Bloodmoon (28.8.2026) | **0,99 $** | über 10 Charaktere, über 16 Waffen, Stage, Adventure |

Dazu kommen große kostenlose Updates, die Pausen zwischen den DLCs füllen.

**Handy (Dez. 2022):** **Gratis, ohne Pflichtwerbung.** Werbung gibt es nur **freiwillig** für eine Wiederbelebung oder Extra-Gold. Die DLCs sind einmalige IAPs, im App Store z. B. 0,99 $, 1,79 $ und 2,49 $. **Jeder DLC-Kauf schaltet zusätzlich eine Option frei, die Werbe-Mechaniken abschaltet.** Einen eigenen „Werbung entfernen“-Kauf gibt es nicht. **Apple Arcade** („Vampire Survivors+“, 1.8.2024): ganz ohne Werbung, mit Moonspell und Foscari, ohne die Kollab-DLCs (Lizenzgründe).

**Meta-Progression:**
- **PowerUps-Laden:** Gold aus den Runs kauft dauerhafte Werte wie Might, Armor, Greed, Luck und Revival. Jeder Kauf verteuert die anderen. **Rückerstattung jederzeit zu 100 %**, damit sich Ausprobieren lohnt. Alles zusammen kostete früher etwa 202.000 Gold.
- **Freischalten über Erfolge:** Charaktere, Waffen, Stages und Relikte kommen über In-Game-Ziele („überlebe 10 min mit X“) und einen sichtbaren Freischalt-Bildschirm.
- **Arcanas:** 22 Run-Modifikatoren, bis zu 3 pro Run, freigeschaltet über ein Relikt. **Golden Eggs:** dauerhafte Werte pro Charakter.
- **Wahlbare Schwierigkeit:** Curse-Stat (Gegner schneller, zäher, zahlreicher), Hyper (pro Stage), Hurry (Uhr läuft doppelt so schnell, +25 % XP), Inverse (+Gold, Gegner zäher), Endless.

**Warum das als „fair“ gilt:**
1. Niedriger Einstiegspreis, auf dem Handy ganz gratis.
2. **Nichts Kaufbares verschafft Macht im Grundspiel.** DLCs bringen *mehr Spiel* (Stages, Figuren), keine Abkürzungen.
3. Keine Spielwährung für Geld, keine Lootboxen, keine Zeitsperren, keine Energiesysteme.
4. Werbung ist freiwillig, wird belohnt und lässt sich durch einen Kauf abschalten.
5. DLC-Preise liegen fest unter dem Grundspiel und richten sich nach dem Umfang. Kostenlose Updates gibt es weiter.
6. Kein Run fühlt sich verschwendet an: Gold fließt immer in den Fortschritt.

**Übertragen auf A1X:** Das Grundspiel enthält 3 Mechs mit allen Systemen. **DLC-Pakete zu 0,99 bis 3,99 $**, jeweils mit 1 neuem Mech (eigene Bewegungsart), 6 bis 10 Waffen und Augmenten, einem neuen Raumthema und Boss. Daneben ein „Supporter Pack“ (Lackierungen, Hangar-Deko) und der Soundtrack. Auf dem Handy gratis mit freiwilliger Werbung für Bonus-Credits oder eine Wiederbelebung. Jeder Kauf schaltet die Werbung ab und erhält das alte Gratis-Gefühl. Oder Premium für 2,99 bis 4,99 $. Brotato fährt beide Varianten parallel.

---

## 6. Bezahlen vorbereiten (jetzt im Code, vor dem Store)

### Architektur
```
src/shop.ts         Produktkatalog als Daten (IDs, Art, Inhalt, Preisstufe, Plattform-IDs)
src/entitle.ts      Entitlements: owns(id), list(), refresh(), purchase(id)
src/pay/steam.ts    Adapter: DLC-Besitz über isDlcInstalled/isSubscribedApp (kein Server nötig)
src/pay/play.ts     Adapter: Google Play (Capacitor-Plugin oder Digital Goods API im TWA)
src/pay/apple.ts    Adapter: StoreKit 2 (über RevenueCat / cdv-purchase)
src/pay/web.ts      Adapter: Paddle/Stripe Checkout + eigener Server (Webhook -> Konto)
src/pay/dev.ts      Adapter: alles frei (Tests, window.a1x)
```
```ts
type ProductKind = 'dlc' | 'cosmetic' | 'supporter' | 'adfree';
interface Product { id: string; kind: ProductKind; grants: string[];  // z. B. ['mech:warden','theme:ice']
  tier: 'p099'|'p199'|'p299'|'p399'; steamAppId?: number; playSku?: string; appleSku?: string; }
interface Store { init(): Promise<void>; owned(): Promise<Set<string>>;
  buy(id: string): Promise<'ok'|'cancel'|'pending'>; restore(): Promise<void>; }
```
- **Besitz nie im Spielstand speichern.** Die Freischaltungen aus `grants` beim Start aus `Store.owned()` neu berechnen. Lokal nur zwischenspeichern, damit es offline läuft.
- Inhalte gehören nur zu `grants`. Spielsysteme prüfen `has('mech:warden')`, nicht die Plattform.
- **Fürs erste Steam-Release DLC statt Microtransactions.** DLC braucht keinen Server. MicroTxn (`ISteamMicroTxn`) verlangt einen sicheren Server mit Publisher-Key (InitTxn, Callback, FinalizeTxn). Das lohnt sich erst mit Konten.
- **Web/PWA:** Einen **Merchant of Record** nehmen. Paddle wirbt mit 5 % + 0,50 $ inklusive Mehrwertsteuer, Stripe Managed Payments ist eine Alternative, itch.io ebenfalls. Damit entfällt die eigene MwSt-Registrierung (EU-OSS, Schweiz). Ein Web-Kauf braucht ein Konto, sonst ist er nicht übertragbar.
- **Plattformübergreifende Käufe:** Apple erlaubt den Zugriff auf anderswo gekaufte Inhalte (3.1.3(b)), *wenn* dieselben Artikel auch als IAP in der App zu kaufen sind. Im Steam-Build dürfen keine externen Kauf-Links stehen. Käufe außerhalb des Steam-Clients unterliegen nach verbreiteter Lesart nicht der Wallet-Pflicht (Zweitquelle).

### Rechtliches
- **Mehrwertsteuer:** Steam, Apple, Google, itch (Payout-Modus) und Paddle führen sie als Händler ab. Bei eigenem Verkauf über Stripe ohne MoR bist du selbst steuerpflichtig.
- **Lootboxen:** In Belgien seit 2018 als Glücksspiel eingestuft. **EU Digital Fairness Act, Entwurf COM(2026) 1100 vom 11.11.2026, noch kein Gesetz:** verbietet bezahlte Zufallsbelohnungen und Pay-to-win für Minderjährige, macht bezahlte Spielwährung für Minderjährige standardmäßig aus und verlangt Echtgeldpreise neben virtueller Währung. **Folgerung: keine bezahlten Zufallsboxen, keine bezahlte Premium-Währung, keine kaufbaren Kampfwerte.** Zufällige Beute aus *Gameplay* ist unproblematisch.
- Steam: DLCs, die angekündigt waren und nicht erscheinen, müssen laut neuer Regel erstattet werden. Deshalb keine Season-Pässe auf zukünftige Inhalte verkaufen.

---

## 7. Plattformübergreifende Spielstände, Konten, Mehrspieler (kurz)

- **Phase 1 (Release):** lokaler Spielstand. Steam Cloud per Auto-Cloud, auf Android Auto-Backup oder Play Games, auf iOS iCloud KV. Das Speicherformat versionieren (`v`) und Migrationen vorsehen.
- **Phase 2 (Konten):**
  - **Supabase:** Auth mit anonymer Anmeldung und späterer Verknüpfung, Postgres mit RLS, Tabelle `saves(user_id, blob, updated_at)`. Free-Tarif 50.000 MAU, pausiert nach 1 Woche Inaktivität. Pro kostet 25 $/Monat (100.000 MAU). Gut für Cloud-Saves und Bestenlisten.
  - **Nakama** (Apache-2.0, 13.800 Sterne): Server-Module in TypeScript, Speicher, Leaderboards, Turniere, Matchmaking, IAP-Validierung, Login u. a. über Steam, Apple und Google (letzteres aus der Doku, hier nicht im Detail geprüft). Selbst gehostet gratis, Heroic Cloud auf Anfrage.
  - **PlayFab:** Der Gratis-Tarif wurde 2026 laut Konkurrenzberichten stark gekürzt („Foundation Mode“). Eher nicht.
- **Konflikte:** Bei Spielständen über mehrere Geräte nicht blind „neuester gewinnt“ verwenden, sondern Fortschritt zusammenführen: Maximum je Freischaltung und je Stufe, Summe bei Ressourcen mit Zeitstempel. Bei Account-Login auf iOS Sign in with Apple oder einen gleichwertigen Login anbieten und das Löschen des Kontos in der App ermöglichen (Apple-Regeln 4.8 und 5.1.1(v), hier nicht im Wortlaut geprüft).
- **Mehrspieler (später, Koop):**
  - **Colyseus** (MIT, 7.600 Sterne): Räume, autoritativer Server, automatische Delta-Synchronisierung. Passt am besten zu TS und Canvas. Selbst hosten oder Colyseus Cloud.
  - **geckos.io v3:** UDP-ähnlich über WebRTC, braucht offene UDP-Ports und lohnt sich erst bei schnellen Shootern.
  - Für Koop mit 2 bis 4 Spielern genügen WebSockets mit Colyseus. Auf Steam alternativ Steam Networking oder Lobbies über steamworks.
  - Crossplay setzt deterministische, datengetriebene Spiellogik und eine feste Tickrate voraus. Gegner-KI und Beute laufen dann auf dem Server.

---

## 8. Bewährte Hebel für Wiederspielwert

| Hebel | Vorbild | Umsetzung in A1X |
|---|---|---|
| Sichtbare Freischalt-Liste mit Zielen | VS-Freischaltbildschirm, Brotato | „Hangar-Akte“: 60 bis 100 Ziele (z. B. „Boss 3 ohne Treffer“, „Raum 25 mit nur Laser“), jedes schaltet Waffe, Augment, Lackierung oder Mech frei. Gleichzeitig Steam-Achievements. |
| Erstattbare Meta-Upgrades | VS-PowerUps (100 % Rückerstattung) | Hangar-Stufen jederzeit gratis neu verteilen |
| Gestufte Schwierigkeit pro Mech | Brotato Danger 0–5, StS Ascension, Hades Heat | „Gefahrenstufe“ 0 bis 10 je Mech, Belohnung beim ersten Sieg je Stufe und Mech |
| Frei wählbare Erschwernisse für mehr Beute | Hades-Pakt (Bounties je Waffe und Heat), VS Curse/Inverse | „Protokolle“: Gegner +30 % HP, Elite-Häufigkeit, kein Heilen … Jedes bringt +x % Credits oder Fragmente |
| Run-Modifikatoren | VS Arcanas (3 aus 22) | „Kern-Chips“: 3 pro Einsatz, freigeschaltet über Bosse |
| Tageslauf mit festem Seed | Slay the Spire Daily Climb (gleicher Seed, 3 Modifikatoren, Bestenliste) | `roomAt(i, seed)` gibt es schon: täglicher Seed plus 3 Protokolle, Bestenliste über Steam Leaderboards (kein Server nötig) |
| Figuren mit eigener Mechanik | Brotato-Charaktere, VS | Jeder Mech mit eigener Bewegung und Passivfähigkeit. DLC-Mechs ändern die Spielweise, nicht nur Werte |
| Endlos-Modus und Rekorde | VS Endless | Passt zu A1X von Haus aus: Rekordraum je Mech, „Tiefe“ als Hauptwert |
| Geheimnisse und Codes | VS-Relikte und Codes | versteckte Räume, Bossvarianten |
| Regelmäßige Gratis-Updates | VS, Brotato | jedes Quartal ein Update, dazwischen DLCs |

---

## Quellen

**Desktop/Steam-Technik**
- Tauri-Overlay-Issue: https://github.com/tauri-apps/tauri/issues/6196
- WebView2-Diskussion: https://github.com/MicrosoftEdge/WebView2Feedback/discussions/4019
- Construct, Overlay über WebView2: https://www.construct.net/en/blogs/ashleys-blog-2/trying-show-steam-overlay-1861
- Tauri, Linux-Grafik: https://v2.tauri.app/develop/debug/linux-graphics/
- steamworks.js: https://github.com/ceifa/steamworks.js
- steamworks-ffi-node README: https://raw.githubusercontent.com/ArtyProf/steamworks-ffi-node/main/README.md
- greenworks: https://github.com/greenheartgames/greenworks
- Electron-Steam-Notizen: https://github.com/JamesMoulang/electron-steam-notes
- HTML5-Spiel auf Steam (Drawize): https://www.drawize.com/blog/tech-how-to-release-html5-game-on-steam
- Größenvergleich Tauri/Electron: https://dev.to/gethopp/tauri-vs-electron-performance-bundle-size-and-the-real-trade-offs-1el4
- Steam Deck Compat: https://partner.steamgames.com/doc/steamdeck/compat
- Steam Machine Verified: https://www.tomshardware.com/video-games/pc-gaming/valve-details-new-game-verification-system-for-upcoming-steam-frame-and-steam-machine-30-fps-at-1080p-for-steam-frame-verified-same-as-steam-deck
- Steam Cloud: https://partner.steamgames.com/doc/features/cloud
- VS-Engine-Wechsel: https://www.gamingonlinux.com/2023/07/vampire-survivors-switching-to-new-game-engine-on-august-17

**Handy**
- TWA und Play Billing: https://developer.chrome.com/docs/android/trusted-web-activity/receive-payments-play-billing
- Capacitor 8: https://ionic.io/blog/announcing-capacitor-8
- RevenueCat Capacitor: https://www.revenuecat.com/docs/getting-started/installation/capacitor
- RevenueCat-Preise: https://www.revenuecat.com/pricing
- RevenueCat Web Billing: https://revenuecat.com/docs/web/revenuecat-billing
- cordova-plugin-purchase Release Notes: https://cdn.jsdelivr.net/npm/cordova-plugin-purchase@13.15.0/RELEASE_NOTES.md
- Apple-Link-out-Gebühren: https://www.macrumors.com/2026/08/13/app-store-fees-apple-link-outs/
- Apple EU: https://www.macrumors.com/2026/08/18/eu-app-store-fee-change/
- Android-Verifizierung: https://developer.android.com/developer-verification/guides
- 12 Tester / 14 Tage: https://cybernews.com/tech/google-android-developer-verification-backlash/
- Apple-Richtlinien: https://developer.apple.com/app-store/review/guidelines/

**Steam-Playbook**
- Steam-Direct-Gebühr: https://partner.steamgames.com/doc/gettingstarted/appfee
- Coming-Soon-Seite: https://partner.steamgames.com/doc/store/coming_soon
- Wann die Seite posten: https://howtomarketagame.com/2025/03/10/when-should-i-post-my-steam-coming-soon-page/
- Wie viele Wunschlisten: https://howtomarketagame.com/2022/09/26/how-many-wishlists-should-i-have-when-i-launch-my-game/
- Persönlicher Kalender: https://howtomarketagame.com/2026/06/25/how-the-steam-personal-calendar-affects-your-launch/
- Popular Upcoming: https://www.trapster.gg/blog/steam-popular-upcoming
- Next-Fest-Benchmarks: https://howtomarketagame.com/2025/03/26/benchmarks-how-many-wishlists-can-i-get-from-steam-next-fest/
- Februar 2026 im Rückblick: https://howtomarketagame.com/2026/04/13/making-sense-of-the-february-2026-steam-next-fest/
- Next Fest Feb. 2027 abgesagt: https://www.ggrecon.com/articles/steam-next-fest-february-2027-cancelled/
- Next Fest Feb. 2027 (Steamworks): https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest/feb_2027
- Sales-Termine 1. Hälfte 2027: https://www.pcgamer.com/games/steam-reveals-all-the-sale-dates-and-themed-events-for-the-first-half-of-2027/
- Rabattregeln: https://partner.steamgames.com/doc/marketing/discounts
- Store-Grafiken: https://partner.steamgames.com/doc/store/assets
- Capsule-Größen: https://www.steampageanalyzer.com/blog/steam-capsule-sizes
- Bullet-Heaven-Tag: https://pcgamer.com/gaming-industry/its-official-steam-decrees-bullet-heaven-the-name-of-the-vampire-survivors-genre
- Bullet-Heaven-Nischendaten: https://www.steampageanalyzer.com/niches/bullet-heaven
- Bullet Heavens 2026 / Vital Shell: https://howtomarketagame.com/2026/05/19/2026-state-of-bullet-heavens-how-vital-shell-succeeded/
- Vital Shell: https://store.steampowered.com/app/3741860 , https://kotaku.com/vampire-survivors-armored-core-vital-shell-mechs-2000658252
- Megabonk: https://www.pcgamer.com/games/roguelike/vampire-survivors-like-megabonk-makes-megabucks-selling-a-million-copies-in-2-weeks-and-currently-has-more-daily-players-than-borderlands-4-on-steam-ill-be-eating-spaghetti-with-extra-sauce-tonight
- Werbeverbot auf Steam: https://www.tomshardware.com/video-games/pc-gaming/valve-clarifies-ban-on-in-game-advertising-on-steam
- Steam-Microtransactions: https://partner.steamgames.com/doc/features/microtransactions
- ISteamMicroTxn: https://partner.steamgames.com/doc/webapi/ISteamMicroTxn
- Steam-Erlösanteil: https://www.neowin.net/news/valve-introduces-new-revenue-share-tiers-for-steam-promising-bigger-cuts-for-studios/
- Steam-Steuer-FAQ: https://partner.steamgames.com/doc/finance/taxfaq
- Indie-Preise: https://howtomarketagame.com/2022/08/17/are-indie-games-too-cheap

**itch.io**
- Zahlungen: https://itch.io/docs/creators/payments
- HTML5: https://itch.io/docs/creators/html5
- butler: https://itch.io/docs/butler/pushing
- Creator Day: https://itch.io/updates/what-is-creator-day

**Vampire Survivors und Vergleichsspiele**
- Preiserhöhung: https://www.pcgamesn.com/vampire-survivors/price-increase-steam
- Ode to Castlevania: https://www.pcgamesn.com/vampire-survivors/castlevania-dlc
- Legacy of the Bloodmoon: https://www.psu.com/news/vampire-survivors-legacy-of-the-bloodmoon-dlc-confirmed-for-august-28-release/
- DLC-Liste: https://altema.jp/vampiresurvivors/dlclist
- 2-$-DLC: https://www.gamesradar.com/quiet-goty-contender-vampire-survivors-says-yes-you-can-sell-good-dlc-for-dollar2
- VS auf dem Handy: https://pcgamer.com/vampire-survivors-gets-surprise-mobile-release-and-its-free
- DLC auf dem Handy kaufen (poncle): https://poncle.zendesk.com/hc/en-gb/articles/14803391394705-How-do-I-buy-DLC-on-mobile
- Apple Arcade: https://www.pocketgamer.com/vampire-survivors-plus/launches-on-apple-arcade
- PowerUps: https://gamerjournalist.com/vampire-survivors-powerups/
- Curse: https://www.siliconera.com/what-does-curse-do-in-vampire-survivors/
- VS-Statistiken: https://www.steampageanalyzer.com/games/1794680
- Brotato auf dem Handy: https://toucharcade.com/2023/03/28/top-down-roguelite-shooter-brotato-is-out-now-on-ios-and-android-as-a-premium-release/
- Brotato DLC: https://store.steampowered.com/app/2868390
- Halls of Torment: https://www.gamedeveloper.com/press-release/halls-of-torment-will-release-its-1-0-version-on-steam-this-september-24 , https://steamdb.info/app/2218750
- Soulstone Survivors: https://www.pcgamesn.com/soulstone-survivors/steam-user-ratings-full-launch
- 20 Minutes Till Dawn: https://steamdb.info/app/1966900 , https://www.pocketgamer.com/20-minutes-till-dawn/launch

**Recht und Bezahlen**
- Digital Fairness Act und Spiele: https://www.lewissilkin.com/insights/2026/11/12/come-on-now-play-fair-what-the-digital-fairness-act-means-for-video-games-102o9e6
- DFA: Lootboxen und virtuelle Währung: https://www.liaiseadvocaten.nl/en/digital-fairness-act-video-games/
- Belgien: https://gamedeveloper.com/business/belgian-gaming-commission-declares-loot-boxes-illegal
- Paddle und Stripe: https://paddle.com/compare/stripe
- Steam-Regeln für DLC und Season-Pässe: https://www.pcgamer.com/software/platforms/steam-has-changed-its-policy-on-dlc-content-and-season-passes-so-now-players-are-entitled-to-proper-compensation-if-future-plans-fall-through-customers-will-be-offered-a-refund-for-the-value-of-unreleased-dlc

**Backend und Mehrspieler**
- Colyseus: https://github.com/colyseus/colyseus
- Nakama: https://github.com/heroiclabs/nakama
- geckos.io: https://github.com/geckosio/geckos.io
- Supabase-Preise: https://supabase.com/pricing
- PlayFab-Gratis-Tarif: https://accelbyte.io/blog/playfab-just-cut-its-free-tier-by-99.-heres-what-that-means-for-your-game

**Wiederspielwert**
- Brotato-Fortschritt: https://brotato.wiki.spellsandguns.com/Progress
- Hades-Heat: https://rpgsite.net/feature/10287-hades-pact-of-punishment-heat-modifiers-and-how-to-maximize-your-rewards
- Slay the Spire Daily: https://www.pcgamesn.com/slay-the-spire/slay-the-spire-daily-challenge
- Analyse: https://loopandledger.beehiiv.com/p/the-overlooked-but-humble-magic-sauce-of-vampire-survivors
