---
name: befragen
description: Offene Entscheidungen mit dem Nutzer klären, in Runden mit Empfehlung je Frage. Nutzen, wenn ein Feature, ein Release-Schritt oder eine Design-Frage unklar ist, oder wenn der Nutzer „frag mich“ oder „grill mich“ sagt.
---

# Befragen

Nach dem Grilling-Muster von Matt Pocock (MIT), angepasst an dieses Repo.

1. Fakten suchst du selbst: im Repo, in `docs/`, im Web. Den Nutzer fragst du nur nach Entscheidungen.
2. Ordne die Entscheidungen als Baum: Welche hängt von welcher ab?
3. Eine Runde enthält alle Fragen, deren Voraussetzungen geklärt sind. Fragen, die von einer offenen Frage derselben Runde abhängen, kommen in die nächste Runde.
4. Format je Frage, auf Deutsch, mit „du“:
   `**F1 Titel.** Frage mit Optionen.`
   `Empfehlung: … Grund: …`
   Formuliere so, dass „ja“ die Empfehlung annimmt.
5. Nach jeder Antwort: Entscheidungen in `docs/log.md` anhängen, `docs/OFFENE-FRAGEN.md` nachführen, nächste Runde berechnen.
6. Fertig, wenn keine Frage mehr offen ist und nichts still angenommen wurde. Erst dann umsetzen.

Fertig ist der Schritt, wenn `docs/OFFENE-FRAGEN.md` nur noch unbeantwortete Fragen enthält und jede Antwort im Log steht.
