# Glossar

Ein Wort für ein Ding. Gilt für Code-Kommentare, UI-Texte und Doku.

| Begriff | Bedeutung | Im Code |
|---|---|---|
| **Einsatz**, **Lauf** | Vom Start im Hangar bis zum Tod. „Einsatz“ in der UI, „Lauf“ in Regeln und Doku. | `startRun`, `RunStats` |
| **Sektor** | Ein offenes Feld im All mit Sonden, Asteroiden und einem Wurmloch. Endlos durchnummeriert. | `roomAt(i, seed, leg?)` |
| **Etappe** | 5 Sektoren bis zu einem echten Reiseziel, im fünften wartet der Wächter der Etappe | `idx % 5`, `tier` in `cosmos.ts` |
| **Wurmloch** | Der Ausgang eines Sektors, oben in der Mitte. Reisst auf, wenn die Quote zerstört ist, im Sektor eines Wächters nach dessen Ende. | `gateX`, `gateOpen`, `backdrop.ts` |
| **Schwarm** | Die Sonden eines Sektors als Ganzes. Sie springen in Wellen herein, ein Aufblitzen kündigt jede Welle an. | `src/swarm.ts`, `SWARM` |
| **Quote** | So viele Sonden schickt der Schwarm in einen Sektor (40 im ersten). Der Rest steht oben links. | `SWARM.quota`, `quotaLeft()` |
| **Welle** | Ein Verband, der zusammen hereinspringt. Zugleich lebt nur eine begrenzte Zahl Sonden. | `SWARM.wave`, `SWARM.cap` |
| **Geleit** | Die wenigen Sonden, die einen Wächter begleiten. Sie zählen nicht für das Wurmloch. | `SWARM.escort` |
| **Sektor-Lage** | Sonderregel eines Sektors, z. B. Stromausfall, Schwarm, Lager | `gen.ts` |
| **Wegweiser** | Pfeile im Feld und am Bildrand: blau zum offenen Wurmloch, rot zur nächsten Sonde, wenn länger keine zu sehen war | `exitPath`, `huntPath` |
| **Kaufbar-Punkt** | Gelber Punkt am Hangar-Tab und gelber Knopf: das geht gerade zu kaufen oder abzuholen | `buyable()` in `meta.ts` |
| **Hangar** | Menü zwischen den Einsätzen | `main.ts` |
| **Schiff** | Spielfigur mit eigener Flugart, eigenem Bordgeschütz ab Werft, drei eigenen Systemen und einer Verwandlung. Im Code heisst es weiter `mech`. | `MECHS`, `MechDef` |
| **Schiffsstufe** | Stufe 1 bis 10 je Schiff: mehr Leben und mehr Tempo | `save.mlvl`, `MECH_LVL` |
| **Panzerteile** | Sichtbare Platten am Schiff ab Stufe 4 und 8 | `tierOf`, `plate` |
| **Bordgeschütz** | Die eine Waffe auf dem Feuerknopf. Jedes Schiff bringt eins ab Werft mit, im Hangar lässt es sich je Schiff tauschen. Elf gibt es. | `MAIN_IDS`, `MechDef.main`, `save.mains`, `mainOf()` |
| **System** | Eine der drei eigenen Waffen eines Schiffs. Feuert von selbst, sobald eine Sonde in Reichweite ist, lädt länger und trifft schwächer als ein Bordgeschütz. | `MechDef.uniq`, `SYS` |
| **Familie** | Licht, Plasma, Masse oder Feld: die Art einer Waffe, je mit fester Farbe | `FAMS`, `famOf` |
| **Basis, Erweitert, Augment** | Die drei Formen einer Waffe: Stufe 1–4, ab Stufe 5, auf Stufe 10 mit einem von 2 Augmenten. Reichweite wächst mit der Stufe von 75 % auf 100 %. | `arsenal.ts`, `rangeK` |
| **Credits** | Hauptwährung, nur aus dem Spiel | `save.credits` |
| **Seltenheit** | Standard, Verbessert, Selten, Episch, Legendär, Mythisch, je mit fester Farbe. Waffen haben eine Grundseltenheit, Erweitert hebt sie um 1, ein Augment um 2. Module nutzen Standard, Selten, Episch. | `RARE`, `rareOf`, `formRare` in `arsenal.ts` |
| **Fragmente** | Seltene Währung für Augmente | `save.frags` |
| **EXP, Skillpunkte** | Pilot-Stufe und Punkte für Pilot-Skills | `save.exp` |
| **Elite** | Sonde mit Eigenschaft (Gepanzert, Getarnt …), mehr Beute | `ELITES` |
| **Erzasteroid, Reicher Asteroid, Geode** | Drei Stufen von Asteroiden mit Beute, die du aufschiesst. Die Geode gibt immer Fragmente und einen Kern. Der Gasbrocken explodiert. | `CrateKind`, `CRATE_LOOT`, `tnt` |
| **Kern** | Beute aus Geoden und Bossen. Gibt sofort ein Modul. | `PickKind 'core'` |
| **Pity** | Zähler, der nach erfolglosen Elite-Kills ein Fragment erzwingt | `save.pity` |
| **Modul** | Verbesserung nur für diesen Lauf. Kommt nach jedem geräumten Sektor sofort, ohne Wahl. | `mods.ts`, `grantMod` |
| **Werkstatt** | Dauerhafte Verbesserungen für Credits | `workshop.ts` |
| **Übertaktung** | Freiwillige Schwierigkeit 0 bis 10: Gegner härter, mehr Beute | `save.oc` |
| **Tageslauf** | Einsatz mit dem Startwert des Tages, für alle gleich | `dailySeed()` |
| **Erfolg** | Ziel über viele Läufe, schaltet Inhalte frei, später ein Steam-Achievement (früher „Auftrag“) | `feats.ts`, `FEATS` |
| **Sammlung** | Alles Freischaltbare in Prozent, das grosse Ziel | `collection()` |
| **Titel** | Name neben der Pilot-Stufe, aus Erfolgen | `TITLES`, `save.title` |
| **Leitkern** | End-Boss in Sektor 50, vier Phasen | `core`, `CORE` |
| **Kühlmantel**, **Sprungfeder**, **Reflexpanzer** | Lauf-Module aus Erfolgen | `mods.ts` |
| **Lackierung** | Farbschema für alle Schiffe, reine Optik | `paints.ts` |
| **Kill-Kombo** | Abschüsse kurz hintereinander, je 10 +3 % Schaden, höchstens +15 % | `hero.kc`, `KILL_*` |
| **Verwandlung** | Kurze Überladung mit eigenem Modell und eigenem Namen je Schiff (Klingenform, Belagerung …). Bordgeschütz und Systeme feuern schneller, dazu eine eigene Dauerattacke. | `ult`, `ULT` |
| **Overdrive** | Boost aus der Beute: 6 s doppelter Schaden, schnelleres Feuer | `hero.over`, `OVER` |
| **Farbwelt** | Farben, Licht und Treibgut einer Etappe. Jedes Reiseziel hat seine Farbwelt. | `themes.ts`, `Leg` |
| **Relikt** | Dauerhafter Bonus bis Stufe 10, fällt beim Wächter der Etappe. Welches fällt, bestimmt die Farbwelt des Reiseziels. | `relicLvl`, `Theme.rel` |
| **Pause**, **Runde beenden** | Spiel anhalten; zurück in den Hangar, Beute bleibt | `pause`, `endRun` |
| **Produkt** | Etwas, das man später kaufen kann | `store.ts` |
| **Berechtigung** | Was ein Produkt freischaltet, z. B. `paint:chrom`. Kommt von der Plattform, nie aus dem Spielstand. | `grant`, `has` |
| **Hülle** | Electron oder Capacitor um die Web-App, setzt `window.a1xHost` | `platform.ts` |
| **Einstellungen** | Knopf oben rechts im Hangar: Anzeige, Geheimcode, Spielstand, Test, Steuerung | `tab === 'set'`, `setTab` |
| **Geheimcode** | Schaltet die Admin-Werkzeuge frei. Im Repo steht nur der Hash, nie der Code. | `ADMIN_HASH`, `adminUnlock` |
| **Minimap-Fenster** | Bei langen Sektoren zeigt die Minimap nur einen Ausschnitt um das Schiff, Linien am Rand zeigen, wo es weitergeht | `TALL`, `viewH` |
| **Störung** | Wirkung eines Gegners auf dich: Betäubung, Gestört, Netz, Gift. Immer mit Vorwarnung. | `DEBUFF` |
| **Betäubung** | Kurz nicht bewegen, nicht feuern. Danach eine Weile keine neue. | `hero.stun`, `stunImm` |
| **Gestört** | Waffen laden halb so schnell nach, Leiste flackert cyan | `hero.jam` |
| **Störsonde** | Sonde mit Störimpuls | `jammer` |
| **Fangnetz (Gegner)** | Netz der Zangensonde an deiner Stelle, bremst, rosa | `eweb` |
| **Giftwolke** | Grüne Wolke, Säure solange man drin steht | `gas` |
| **Spielleiter** | Passt den Druck an: mehr, wenn es zu leicht ist, weniger, wenn es eng wird | `DIRECTOR`, `pressure()` |
| **Druck** | Stufe des Spielleiters (0 bis 3), neben dem Sektornamen | `press` |
| **Rudel** | Gruppe schneller Gegner, die der Spielleiter schickt | `PACK` |
| **Stern** | Laufstufe einer Waffe, 0 bis 5, aus Abschüssen oder einem Waffenkern. Nur für diesen Lauf. Systeme sammeln langsamer. | `stars`, `STAR` |
| **Waffenkern** | Fundstück: +1 Stern für das Bordgeschütz | `PickKind 'star'` |
| **Waffenfund** | Ein anderes Bordgeschütz für diesen Lauf, treibt im Feld und ersetzt das eigene | `PickKind 'gun'`, `loan` |
| **Durchbruch** | Bordgeschütz oder erstes System mit 5 Sternen wird beim Räumen zu einer neuen Waffe, nur für diesen Lauf (früher „Verschmelzung“) | `EVOS`, `save.evos` |
| **Härtegrad**, **Härte-Punkte** | Erschwernis vor dem Lauf, jede Stufe zählt Punkte, jeder Punkt gibt mehr Credits und EXP | `heat.ts`, `HEAT` |
| **Ereignis** | Ding im Sektor, das du durch kurzes Hineinfliegen auslöst: Kraftschrein, Fluch-Altar, Händler-Drohne, Zeitschloss | `events.ts` |
| **Segen** | Wirkung des Kraftschreins für diesen Lauf | `BLESS` |
| **Meisterschaft** | Stufe 1 bis 20 je Schiff aus eigener Erfahrung, mit Meisterlack (5), Titel (10) und Fähigkeiten (15, 20) | `mastery.ts`, `save.mxp` |
| **Meisterlack** | Lackierung aus Meisterschaft 5 eines Schiffs | `meister-<mech>` |
| **Begleiter** | Helfer-Bot neben dem Schiff mit Daueraktion und Fähigkeit, kostet Skillpunkte. Platz 1 mit Knopf, Platz 2 löst von selbst aus | `companions.ts`, `save.comp`, `save.compSel` |
| **Sammler**, **Köder**, **Störbot**, **Taktgeber**, **Greifhaken**, **Frostbot** | die sechs Begleiter; ihre Fähigkeiten: Sammelsturm, Trugbild, Störfeld, Taktsprung, Hakenzug, Kälteschock | `collector`, `decoy`, `disrupt`, `pulse`, `hook`, `frostbot` |
| **Trugbild** | flackernde Kopie deines Schiffs (Köder), zieht Sonden auf sich und explodiert | `game.lure` |
| **Wächter** | Zwischenboss in Sektor 3, 13, 23 …: Rammbock, Artillerieplattform, Relaisknoten. Der **Wächter der Etappe** ist der Boss im fünften Sektor. | `MINIS`, `FoeDef.mini`, `isMini`, `BOSSES` |
| **Rivale**, **Duell** | Zwischenboss in Sektor 8, 18, 28 …: ein anderes Schiff mit Bordgeschütz, seinen Systemen, Schild, Ausweichen und Verwandlung, 1 gegen 1 in einer Arena. Trägt Rivalen-Lack (rot) | `rivals.ts`, `FOES.rival`, `Foe.rv`, `isDuel`, `duelRoom` |
| **Baupläne** | Währung nur aus Siegen (Boss, Duell, Leitkern). Damit baust du Schiffe und Chips | `save.bp`, `BP`, `bpWin` |
| **Kalibrierung** | Skillpunkte ohne Ende, sobald alle Pilot-Skills voll sind: Feinzielung, Panzerguss, Beutescanner, Kühlzyklus, mit abnehmendem Ertrag | `CAL`, `calVal`, `save.cal` |
| **Chip** | Regel für einen ganzen Lauf, vorher im Einsatz-Reiter gewählt: Vorteil mit Haken. Nicht verwechseln mit **Kern** (Beute) | `chips.ts`, `save.chips`, `save.chip`, `game.ck` |
| **Parade** | Schild kurz vor dem Treffer: Geschoss fliegt zurück, kurze Zeitlupe | `PARRY`, `hero.parry` |
| **Rammstoss** | Ausweichen in eine Sonde stösst sie weg | `SHOVE` |
| **Sprache**, **Übersetzung** | Deutsch ist der Quelltext, Englisch übersetzt ihn; Schlüssel ist der deutsche Text | `i18n.ts` (`t`), `lang/en.ts` |
| **Schmelzwerk**, **Muttersonde**, **Belagerer**, **Leerengreifer**, **Kreuzer**, **Kristallherz** | Die sechs Wächter der Etappen in fester Folge; Schildkristalle schirmen das Kristallherz ab | `titan`, `queen`, `siege`, `abyss`, `cruiser`, `quartz`, `pylon` |
| **Schwinge**, **Kanonenboot**, **Träger**, **Falke**, **Weber**, **Brecher**, **Bohrer**, **Bastion**, **Kryo**, **Prisma** | Die zehn Schiffe: wendig, träge, gleitet, rast, huscht, wuchtig, taucht, treibt, driftet, springt | `android`, `rover`, `hover`, `falcon`, `weaver`, `breaker`, `driller`, `bastion`, `cryo`, `prism` |
| **Abgetaucht** | Der Bohrer beim Ausweichen: im Subraum, unverwundbar, am Ende eine Schockwelle | `burrowed()`, `BURROW` |
| **Verankert** | Die Bastion treibt kurz still: mehr Schaden, weniger erlittener Schaden | `braced()`, `BRACE` |
| **Wachsatellit**, **Schildwand** | Systeme der Bastion: der Satellit schiesst selbst, die Wand hält Sonden und ihre Schüsse auf | `turrets`, `walls` |
| **Kälte**, **Eingefroren**, **Zerspringen** | Kryo-Treffer kühlen, volle Kälte friert ein, Eingefrorene nehmen mehr Schaden und zerspringen beim Tod in Splitter | `chill`, `frz`, `shatter` |
| **Lichtsprung**, **Spiegeldrohne** | Prisma: Ausweichen ist ein Sprung, Spiegel kreisen und lenken Strahlen um | `lightJump`, `mirrors` |
| **Trägersonde**, **Splitterling** | Sonde, die beim Tod in drei kleine, schnelle Splitterlinge zerfällt | `carrier`, `mite` |
| **Schirmdrohne** | Gegner, der anderen eine Barriere gibt | `warden`, `FoeDef.ward` |
| **Kältespule**, **Gnadenstoss** | Lauf-Module: Treffer kühlen ab; mehr Schaden gegen angeschlagene Gegner | `frost`, `exec` |
| **Sonde** | Gegner. Alle Gegner fliegen: Sonden, Drohnen, Satelliten, Fregatten. | `FOES`, `foes.ts` |
| **Reiseziel**, **Sternenkarte**, **Logbuch** | Echte Orte im All als Ziele der Etappen. Die Karte im Hangar zeigt Route und Abstecher, das Logbuch die entdeckten Orte mit Daten, Fakten und einem Grundsatz. | `cosmos.ts` (`BODIES`), `nav.ts`, `save.found` |
| **Ankunft**, **Raststätte** | Nach dem Wächter der Etappe: weiterreisen (Module, Sterne und Leben bleiben) oder rasten (Hangar, volle Reparatur). Ein zerstörtes Schiff steht wieder an der letzten Raststätte. | Phase `arrived`, `travel()`, `save.at`, `arriveAt()` |
