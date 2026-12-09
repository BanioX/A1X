---
name: veroeffentlichen
description: Die PWA von Space Explorer X (A1X) als neue Version des Artifacts veröffentlichen. Nutzen, wenn der Nutzer eine neue Testversion spielen will oder „veröffentlichen“ oder „hochladen“ sagt.
---

# Veröffentlichen

1. In `public/sw.js` die Cache-Version hochzählen (`a1x-vN`), sonst sehen installierte PWAs die alte Version.
2. `npx tsc --noEmit && npm run build`. Nur weiter, wenn beides fehlerfrei durchläuft.
3. `get_artifact` und `list_files` für `0b6f08a8-e010-47a8-8c5b-22edfe079fe7`: aktuelle Version und alte Dateinamen holen.
4. `publish_files` mit allen Dateien aus `dist/` ausser `*.map`, `base_version` = aktuelle Version, `as` = Pfad relativ zu `dist/`. Alte Asset-Namen, die es nicht mehr gibt, in `remove` aufführen.
5. `list_files` erneut: Stimmen die Dateien? Danach Commit und Push.

Fertig ist der Schritt, wenn die neue Version live ist und keine alten Assets mehr ausgeliefert werden.
