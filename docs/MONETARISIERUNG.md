# Monetarisierung

Vorbild ist Vampire Survivors: ein billiges Grundspiel, kleine DLCs mit mehr Spiel und kein Kauf, der stärker macht. Fortschritt gibt es nur durch Spielen.

## Regeln

1. Nichts Kaufbares macht im Kampf stärker. Werkstatt, Waffenstufen, Module und Übertaktung sind nur erspielbar.
2. Keine Spielwährung für Echtgeld. Credits und Fragmente kommen nur aus dem Spiel.
3. Keine bezahlten Zufallsboxen. Zufall gibt es nur bei Beute aus dem Spiel.
4. Keine Zeitsperren, keine Energie, keine Pflichtwerbung.
5. DLCs kosten weniger als das Grundspiel und richten sich nach ihrem Umfang. Gratis-Updates gibt es weiter.
6. Keine Season-Pässe auf Inhalte, die es noch nicht gibt.

Damit ist das Spiel auch für den Entwurf des EU Digital Fairness Act (11.11.2026) sicher. Der Entwurf zielt auf bezahlte Lootboxen, Pay-to-win für Minderjährige und bezahlte Spielwährung.

## Produkte (`src/store.ts`)

| ID | Was | Preis | Hinweis |
|---|---|---|---|
| `a1x.game` | Grundspiel | 4,99 bis 5,99 $ | Auf dem Handy: Demo bis Sektor 15, dann einmal freischalten |
| `a1x.supporter` | Unterstützer-Paket: 2 Lackierungen und der Soundtrack | 1,99 $ | reine Optik |
| `a1x.dlc.mechs1` | Erweiterung „Prototypen“: 2 Schiffe mit eigenen Waffen, 1 Reiseziel, 1 Boss | 2,99 $ | erst, wenn der Inhalt fertig ist |

Alle Produkte stehen auf `live: false`. Sie erscheinen nirgends im Spiel, bis eine Plattform echte Käufe abwickelt.

## Was schon im Code steht

- **Produktkatalog als Daten:** `src/store.ts`. Ein Produkt schaltet `grants` frei, etwa `paint:chrom` oder `mech:dlc1a`. Spielsysteme fragen `has('paint:chrom')`, nie die Plattform.
- **Besitz liegt nicht im Spielstand.** Wer was gekauft hat, meldet die Plattform bei jedem Start neu (`initPlatform()`). Sonst könnte man Käufe durch Ändern des Spielstands erschummeln oder auf einem neuen Gerät verlieren.
- **Plattform-Schicht:** `src/platform.ts`. Eine Hülle (Electron, Capacitor) stellt `window.a1xHost` bereit und meldet Käufe, Achievements und Cloud-Speicher. Ohne Hülle läuft die Web-Variante, die nichts verkauft.
- **Lackierungen:** `src/paints.ts`. Fünfzehn gibt es über Erfolge, eine ist frei, zwei gehören zum Unterstützer-Paket. Sie tauschen nur Farben (Materialien P1, P2, P3).
- **Erfolge:** `src/feats.ts`. Sie werden später 1:1 zu Steam-Achievements.

## Plattformen

| Plattform | Wie bezahlt wird | Server nötig |
|---|---|---|
| Steam | DLC. Die Hülle prüft den Besitz mit `isDlcInstalled`. | nein |
| itch.io | Kauf auf der itch-Seite, Download der Vollversion | nein |
| Android, iOS | Capacitor plus RevenueCat (gratis bis 2.500 $ Umsatz im Monat) oder `cordova-plugin-purchase` | nein mit RevenueCat |
| Web/PWA | Paddle oder Stripe als Händler (Merchant of Record), braucht ein Konto | ja |

Steam-Mikrotransaktionen brauchen einen eigenen Server mit Publisher-Schlüssel. Sie lohnen sich erst mit Konten (Phase 3 in `ROADMAP.md`).

## Handy-Modell

Empfehlung: gratis laden, Demo bis Sektor 15, dann ein Einmalkauf für das ganze Spiel. Keine Werbung. Vampire Survivors und Brotato zeigen, dass auch „gratis mit freiwilliger Werbung“ geht. Auf Steam ist Werbung aber verboten, und A1X wäre dann auf zwei Plattformen verschieden.

## Steuern

Steam, Apple, Google, itch.io (Payout-Modus) und Paddle führen die Mehrwertsteuer selbst ab. Nur wer selbst über Stripe ohne Händler verkauft, muss sich darum kümmern. Ob du als Privatperson oder als Firma verkaufst, ist eine offene Frage (`OFFENE-FRAGEN.md`).
