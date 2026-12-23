# Changelog

Alle nennenswerten Änderungen. Das Format folgt [Keep a Changelog](https://keepachangelog.com/de/1.1.0/),
die Versionen folgen [Semantic Versioning](https://semver.org/lang/de/).

## [Unveröffentlicht]

## [1.2.0]

### Geändert
- **Dashboard:** Die Akzentfarbe lässt sich jetzt in der Kopfleiste wählen, und die Gruppen der Seitenleiste sind einklappbar.
- **Neues Ticket:** Der Knopf auf der Übersicht öffnet direkt den Dialog.
- **Dialoge:** Dialoge im Dashboard werden wieder mittig angezeigt.

## [1.1.0]

### Hinzugefügt
- **Konfiguration:** Firmenname, Anschrift, Kontakt und Adresse der Website werden jetzt einmal in `site.config.json` eingetragen.
- **SEO:** Die Seiten haben jetzt Link-Vorschau, Canonical und strukturierte Daten, und der Build schreibt `sitemap.xml` und `robots.txt`.
- **Cookie-Banner:** Ein zuschaltbarer Hinweis startet Analyse-Skripte erst nach Zustimmung. Er ist standardmäßig aus.
- **Zeiterfassung:** Das Dashboard hat eine neue Seite mit Timer und Eintragsformular. Einträge werden nicht gespeichert.
- **Angebote:** Das Dashboard hat eine neue Angebotsliste mit Detailansicht.
- **Drucken:** Rechnungen und Angebote lassen sich drucken oder als PDF speichern.
- **Seitenprüfung:** `npm run check` findet tote Links, doppelte IDs, offene Platzhalter und häufige Fehler bei der Barrierefreiheit.

### Geändert
- **Rechnung:** Der Knopf *Drucken / PDF* ersetzt den inaktiven Knopf zum Herunterladen.
- **Umstieg von 1.0.0:** `site.config.json` ausfüllen, vor allem `url`. Das Vorschaubild `src/assets/img/og-image.png` und das Logo selbst ersetzen, denn diese Grafiken folgen dem konfigurierten Namen nicht.

## [1.0.0]

Erste Ausgabe.

### Hinzugefügt
- **Vorlage:** Website für IT-Unternehmen mit Dashboard-Design, Komponenten, Animationen und Logo.
