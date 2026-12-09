# Glossar

Ein Wort für ein Ding. Gilt für Code-Kommentare, UI-Texte und Doku.

| Begriff | Bedeutung | Im Code |
|---|---|---|
| **Einsatz**, **Lauf** | Vom Start im Hangar bis zum Tod. „Einsatz“ in der UI, „Lauf“ in Regeln und Doku. | `startRun`, `RunStats` |
| **Raum** | Eine Karte mit Gegnern, Kisten und einer Schleuse. Endlos durchnummeriert. | `roomAt(i, seed)` |
| **Abschnitt** | 5 Räume, der letzte ist ein Boss-Raum | `idx % 5` |
| **Schleuse** | Der Ausgang eines Raums. Öffnet, wenn alle Gegner zerstört sind. | `gateX`, `gateOpen` |
| **Raum-Lage** | Sonderregel eines Raums, z. B. Stromausfall, Schwarm, Lager | `gen.ts` |
| **Grundriss** | Form und Grösse eines normalen Raums, z. B. Säulenhalle, Schlucht, Korridor | `PLANS` in `gen.ts` |
| **Wegweiser** | Pfeile am Boden und am Bildrand: blau zur offenen Schleuse, rot zum nächsten Gegner, wenn länger keiner zu sehen war | `exitPath`, `huntPath` |
| **Kaufbar-Punkt** | Gelber Punkt am Hangar-Tab und gelber Knopf: das geht gerade zu kaufen oder abzuholen | `buyable()` in `meta.ts` |
| **Hangar** | Menü zwischen den Einsätzen | `main.ts` |
| **Mech** | Spielfigur mit eigener Bewegung, eigenen Waffen (Slot 7, 8, 9) und Schild oder Spezial | `MECHS` |
| **Mech-Stufe** | Stufe 1 bis 10 je Mech: mehr Leben und mehr Tempo | `save.mlvl`, `MECH_LVL` |
| **Panzerteile** | Sichtbare Platten am Mech ab Stufe 4 und 8 | `tierOf`, `plate` |
| **Slot** | Platz 1 bis 9 in der Waffenleiste. Es feuert immer nur die gewählte Waffe. | `slots`, `cur` |
| **Basis, Erweitert, Augment** | Die drei Formen einer Waffe: Stufe 1–4, ab Stufe 5, auf Stufe 10 mit einem von 2 Augmenten. Reichweite wächst mit der Stufe von 75 % auf 100 %. | `arsenal.ts`, `rangeK` |
| **Credits** | Hauptwährung, nur aus dem Spiel | `save.credits` |
| **Seltenheit** | Standard, Verbessert, Selten, Episch, Legendär, Mythisch, je mit fester Farbe. Waffen haben eine Grundseltenheit, Erweitert hebt sie um 1, ein Augment um 2. Module nutzen Standard, Selten, Episch. | `RARE`, `rareOf`, `formRare` in `arsenal.ts` |
| **Fragmente** | Seltene Währung für Augmente | `save.frags` |
| **EXP, Skillpunkte** | Pilot-Stufe und Punkte für Pilot-Skills | `save.exp` |
| **Elite** | Gegner mit Eigenschaft (Gepanzert, Getarnt …), mehr Beute | `ELITES` |
| **Kiste, Verstärkte Kiste, Tresor** | Drei Kistenstufen mit steigender Beute. Der Tresor gibt immer Fragmente und einen Kern. | `CrateKind`, `CRATE_LOOT` |
| **Kern** | Beute aus Tresoren und Bossen. Gibt sofort ein Modul. | `PickKind 'core'` |
| **Pity** | Zähler, der nach erfolglosen Elite-Kills ein Fragment erzwingt | `save.pity` |
| **Modul** | Verbesserung nur für diesen Lauf. Kommt nach jedem gesäuberten Raum sofort, ohne Wahl. | `mods.ts`, `grantMod` |
| **Werkstatt** | Dauerhafte Verbesserungen für Credits | `workshop.ts` |
| **Übertaktung** | Freiwillige Schwierigkeit 0 bis 10: Gegner härter, mehr Beute | `save.oc` |
| **Tageslauf** | Einsatz mit dem Startwert des Tages, für alle gleich | `dailySeed()` |
| **Erfolg** | Ziel über viele Läufe, schaltet Inhalte frei, später ein Steam-Achievement (früher „Auftrag“) | `feats.ts`, `FEATS` |
| **Sammlung** | Alles Freischaltbare in Prozent, das grosse Ziel | `collection()` |
| **Titel** | Name neben der Pilot-Stufe, aus Erfolgen | `TITLES`, `save.title` |
| **Leitkern** | End-Boss in Raum 50, vier Phasen | `core`, `CORE` |
| **Kühlwerk**, **Giesserei** | Welten aus Erfolgen | `themes.ts` |
| **Kühlmantel**, **Sprungfeder**, **Reflexpanzer** | Lauf-Module aus Erfolgen | `mods.ts` |
| **Lackierung** | Farbschema für alle Mechs, reine Optik | `paints.ts` |
| **Waffenklasse** | Slot 1 bis 6: Pistole, Flinte, Maschinengewehr, Gewehr, Scharfschütze, Schwere Waffe | `CLASSES` |
| **Variante** | Spätere Waffe einer Klasse, z. B. Kettensäge bei der Flinte. Ersetzt die Startwaffe im Slot. | `CLASSES[i].list` |
| **Ausrüsten** | Eine gekaufte Variante in den Slot ihrer Klasse legen | `equip`, `save.equip` |
| **Eigene Waffen** | Slot 7, 8, 9: drei Waffen je Mech | `MechDef.uniq` |
| **Zweitarm** | Werkstatt-Stufe ab 3 Boss-Siegen: die zuvor gewählte Waffe feuert mit, beide 30 % langsamer | `UPGRADES.arm`, `TWIN` |
| **Kill-Kombo** | Abschüsse kurz hintereinander, je 10 +3 % Schaden, höchstens +15 % | `hero.kc`, `KILL_*` |
| **Verwandlung** | Slot 10: kurze Überladung mit eigenem Modell, eigener Name je Mech (Klingenform, Belagerung …). Die zuvor gewählte Waffe feuert mit. | `ult`, `ULT` |
| **Overdrive** | Boost aus der Beute: 6 s doppelter Schaden, schnelleres Feuer | `hero.over`, `OVER` |
| **Themenwelt** | Aussehen und Licht eines Abschnitts, z. B. Reaktor oder Brutnest | `themes.ts` |
| **Relikt** | Dauerhafte Stufe aus einer Themenwelt, fällt vom Boss | `relicLvl` |
| **Pause**, **Runde beenden** | Spiel anhalten; zurück in den Hangar, Beute bleibt | `pause`, `endRun` |
| **Geschenk** | Silver: kostenlos für alle, nach dem ersten Boss im Hangar auspacken, Label GESCHENK | `gift: true`, `giftReady`, `giftOpen` |
| **Produkt** | Etwas, das man später kaufen kann | `store.ts` |
| **Berechtigung** | Was ein Produkt freischaltet, z. B. `paint:chrom`. Kommt von der Plattform, nie aus dem Spielstand. | `grant`, `has` |
| **Hülle** | Electron oder Capacitor um die Web-App, setzt `window.a1xHost` | `platform.ts` |
| **Einstellungen** | Knopf oben rechts im Hangar: Anzeige, Geheimcode, Spielstand, Test, Steuerung | `tab === 'set'`, `setTab` |
| **Geheimcode** | Schaltet die Admin-Werkzeuge frei. Im Repo steht nur der Hash, nie der Code. | `ADMIN_HASH`, `adminUnlock` |
| **Minimap-Fenster** | Bei langen Karten zeigt die Minimap nur einen Ausschnitt um den Mech, Linien am Rand zeigen, wo es weitergeht | `TALL`, `viewH` |
| **Störung** | Wirkung eines Gegners auf dich: Betäubung, Gestört, Netz, Gift. Immer mit Vorwarnung. | `DEBUFF` |
| **Betäubung** | Kurz nicht bewegen, nicht feuern. Danach eine Weile keine neue. | `hero.stun`, `stunImm` |
| **Gestört** | Waffen laden halb so schnell nach, Leiste flackert cyan | `hero.jam` |
| **Störsender** | Schwebende Drohne mit Störimpuls | `jammer` |
| **Stampfer** | Bodenwelle des schweren Androiden, betäubt | `tele.kind === 'stomp'` |
| **Netz (Gegner)** | Klebt am Boden und bremst, rosa | `eweb` |
| **Giftwolke** | Grüne Wolke, Säure solange man drin steht | `gas` |
| **Spielleiter** | Passt den Druck an: mehr, wenn es zu leicht ist, weniger, wenn es eng wird | `DIRECTOR`, `pressure()` |
| **Druck** | Stufe des Spielleiters (0 bis 3), neben dem Raumnamen | `press` |
| **Rudel** | Gruppe schneller Gegner, die der Spielleiter schickt | `PACK` |
| **Stern** | Laufstufe einer Waffe, 0 bis 5, aus Abschüssen oder einem Waffenkern. Nur für diesen Lauf. | `stars`, `STAR` |
| **Waffenkern** | Fundstück: +1 Stern für die gewählte Waffe | `PickKind 'star'` |
| **Waffenfund** | Waffe für diesen Lauf, liegt am Boden, tauscht gegen die Waffe ihrer Klasse | `PickKind 'gun'`, `loan` |
| **Verschmelzung** | Waffe mit 5 Sternen und Zutat mit 2 Sternen wird beim Räumen zu einer neuen Waffe, nur für diesen Lauf | `EVOS`, `save.evos` |
| **Härtegrad**, **Härte-Punkte** | Erschwernis vor dem Lauf, jede Stufe zählt Punkte, jeder Punkt gibt mehr Credits und EXP | `heat.ts`, `HEAT` |
| **Ereignis** | Ding im Raum, das du durch kurzes Hineinstellen auslöst: Kraftschrein, Fluch-Altar, Händler-Drohne, Zeitschloss | `events.ts` |
| **Segen** | Wirkung des Kraftschreins für diesen Lauf | `BLESS` |
| **Meisterschaft** | Stufe 1 bis 20 je Mech aus eigener Erfahrung, mit Meisterlack (5), Titel (10) und Fähigkeiten (15, 20) | `mastery.ts`, `save.mxp` |
| **Meisterlack** | Lackierung aus Meisterschaft 5 eines Mechs | `meister-<mech>` |
| **Begleiter** | Helfer-Bot neben dem Mech mit Daueraktion und Fähigkeit, kostet Skillpunkte. Platz 1 mit Knopf, Platz 2 löst von selbst aus | `companions.ts`, `save.comp`, `save.compSel` |
| **Sammler**, **Köder**, **Störbot**, **Taktgeber**, **Greifhaken**, **Frostbot** | die sechs Begleiter; ihre Fähigkeiten: Sammelsturm, Trugbild, Störfeld, Taktsprung, Hakenzug, Kälteschock | `collector`, `decoy`, `disrupt`, `pulse`, `hook`, `frostbot` |
| **Trugbild** | flackernde Kopie deines Mechs (Köder), zieht Gegner auf sich und explodiert | `game.lure` |
| **Wächter** | Zwischenboss in Raum 3, 13, 23 …: Rammbock, Haubitze, Schaltknoten | `MINIS`, `FoeDef.mini`, `isMini` |
| **Rivale**, **Duell** | Zwischenboss in Raum 8, 18, 28 …: ein anderer Mech mit eigenen Waffen, Klassenwaffe, Schild, Ausweichen und Verwandlung, 1 gegen 1 in einer Arena. Trägt Rivalen-Lack (rot) | `rivals.ts`, `FOES.rival`, `Foe.rv`, `isDuel`, `duelRoom` |
| **Baupläne** | Währung nur aus Siegen (Boss, Duell, Leitkern). Damit baust du Mechs und Chips | `save.bp`, `BP`, `bpWin` |
| **Kalibrierung** | Skillpunkte ohne Ende, sobald alle Pilot-Skills voll sind: Feinzielung, Panzerguss, Beutescanner, Kühlzyklus, mit abnehmendem Ertrag | `CAL`, `calVal`, `save.cal` |
| **Chip** | Regel für einen ganzen Lauf, vorher im Einsatz-Reiter gewählt: Vorteil mit Haken. Nicht verwechseln mit **Kern** (Beute) | `chips.ts`, `save.chips`, `save.chip`, `game.ck` |
| **Silver** | Der Zauberer, ein Mensch, Geschenk an alle nach dem ersten Boss. Hiess früher Quecksilber (Flüssigmetall-Mech). Keine Waffen, keine Munition, zaubert nur mit Kugeln und Mana | `MECHS.liquid` (`caster`), `game.silver()` |
| **Zauberkugel**, **Wirkweise** | Acht Kugeln von Silver, je drei Wirkweisen: Gegner, Selbst, Fläche | `orbs.ts`, `ORBS`, `save.orbs`, `CastMode` |
| **Mana** | Silvers Vorrat statt Munition, lädt nach | `MANA`, `game.mana` |
| **Ringmenü** | Auswahl von Kugel und Wirkweise (Gegner, Fläche) für Silvers Feuerknopf, die Zeit läuft dabei fast nicht | `#ring`, `game.ringOpen` |
| **Zauberbuch**, **Selbst-Knopf** | Tafel über Schild und Ausweichen: ein Knopf je gefundene Kugel wirkt ihren Selbst-Zauber | `src/selfbar.ts`, `game.castSelf()`, `selfLeft()` |
| **Manakern**, **Kugelsegen** | Silvers Gegenstück zu Waffenkern und Waffensegen: mehr Höchstmana in diesem Lauf, Mana voll | `MANA.core`, `MANA.bless`, `wareName`, `blessOf` |
| **Bannkreis** | Silvers Schild: warmer Runenkreis am Boden, gleiche Werte wie der Schild | `render2.ts` (`WARM_RIM`) |
| **Opus** | Silvers Verwandlung mit allen acht Kugeln: Zaubern ohne Kosten im schnellen Takt, füllt das Werk. Hiess zuerst Sphärensturm | `OPUS`, `game.opus()` |
| **Werk**, **Grosses Werk** | Leiste im Opus (Nigredo, Albedo, Rubedo). Voll treffen alle acht Kugeln rundum, schwache Gegner werden zu Silber | `game.werk`, `magnum()`, `stats.transmute` |
| **Kugel-Zeichen** | Sinnbild einer Zauberkugel (Flamme, Fels, Kreuz, Blitz, Eiswürfel, Tropfen, Stern, Sanduhr), im Ring, in der Anzeige und im Spiel | `src/orbart.ts`, `orbSprite()` |
| **Wirkstufe** | Stufe, auf der Silver eine Kugel wirkt: jede gefundene Stufe ist wählbar, tiefere kosten weniger Mana | `save.orbSel`, `spellLv()`, `magic.lv` |
| **Reaktion**, **Markierung** | Zwei verschiedene Kugeln auf demselben Gegner lösen eine Reaktion aus; die erste Kugel markiert ihn dafür | `REACTS`, `RV`, `foe.mark`, `stats.reacts` |
| **Parade** | Schild kurz vor dem Treffer: Geschoss fliegt zurück, kurze Zeitlupe | `PARRY`, `hero.parry` |
| **Rammstoss** | Ausweichen in einen Gegner stösst ihn weg, am Schacht fällt er hinein | `SHOVE`, `stats.falls` |
| **Sprache**, **Übersetzung** | Deutsch ist der Quelltext, Englisch übersetzt ihn; Schlüssel ist der deutsche Text | `i18n.ts` (`t`), `lang/en.ts` |
| **Kreuzer**, **Kristallherz** | Boss 5 und 6; Kristallsäulen schirmen das Kristallherz ab | `cruiser`, `quartz`, `pylon` |
| **Bohrer**, **Bastion**, **Kryo**, **Prisma** | Mechs aus Erfolgen: gräbt, stapft, schlittert, gleitet | `driller`, `bastion`, `cryo`, `prism` |
| **Eingegraben** | Der Bohrer beim Ausweichen: unter der Erde, unverwundbar, am Ende ein Beben | `burrowed()`, `BURROW` |
| **Stellung** | Die Bastion steht kurz still: mehr Schaden, weniger erlittener Schaden | `braced()`, `BRACE` |
| **Wachturm**, **Schutzwall** | Bauten der Bastion: Turm schiesst selbst, Wall blockt Plasma | `turrets`, `walls` |
| **Kälte**, **Eingefroren**, **Zerspringen** | Kryo-Treffer kühlen, volle Kälte friert ein, Eingefrorene nehmen mehr Schaden und zerspringen beim Tod in Splitter | `chill`, `frz`, `shatter` |
| **Lichtsprung**, **Spiegeldrohne** | Prisma: Ausweichen ist ein Sprung, Spiegel kreisen und lenken Strahlen um | `lightJump`, `mirrors` |
| **Splitterträger**, **Splitterling** | Gegner, der beim Tod in drei kleine, schnelle Splitterlinge zerfällt | `carrier`, `mite` |
| **Schirmdrohne** | Gegner, der anderen eine Barriere gibt | `warden`, `FoeDef.ward` |
| **Kristallgrube** | Welt aus dem Erfolg Meisterhand, Relikt Fokuskristall (+3 % Reichweite je Stufe) | `grube` |
| **Kältespule**, **Gnadenstoss** | Lauf-Module: Treffer kühlen ab; mehr Schaden gegen angeschlagene Gegner | `frost`, `exec` |
