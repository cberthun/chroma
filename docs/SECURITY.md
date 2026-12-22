# Sicherheitsmodell

Chroma ist eine statische Website-Vorlage ohne Servercode, Datenbank und Benutzerkonten.

- **Dashboard:** nur Design. Jede Seite lässt sich direkt aufrufen. Anmeldung, Zwei-Faktor-Anmeldung und Berechtigungen müssen
  vor einem echten Einsatz serverseitig gebaut werden. QR-Code und Backup-Codes sind Platzhalter.
- **Formulare:** Es wird nichts gesendet oder gespeichert. Ein eigenes Backend muss Eingaben prüfen und vor Spam schützen.
- **Browserspeicher:** Farbschema, Akzentfarbe und die Cookie-Entscheidung liegen in `localStorage`.
- **Dritte:** Die Vorlage stellt keine externen Anfragen; die Schriften sind selbst gehostet.
- **Analyse:** Skripte mit `data-consent` bleiben bis zur Zustimmung blockiert. Skripte ohne diese Markierung laufen immer.
