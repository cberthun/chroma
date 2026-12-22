# Handbuch

## Firmendaten

In `site.config.json` eintragen. Seiten und Bausteine verwenden die Werte als `{{site.name}}`, `{{site.email}}` usw.

| Schlüssel | Bedeutung |
|---|---|
| `name`, `legalName` | Markenname und rechtlicher Firmenname |
| `url` | Öffentliche Adresse für Link-Vorschau und Sitemap. Die Umgebungsvariable `SITE_URL` überschreibt sie. |
| `email`, `phone`, `street`, `zip`, `city`, `country` | Kontaktdaten |
| `ogImage` | Vorschaubild für geteilte Links (1200 × 630) |
| `cookieBanner` | `true` zeigt den Cookie-Banner |

## Aussehen

- **Farben:** Variablen am Anfang von `src/styles/main.css`
- **Logo:** `src/partials/logo.html` und `src/assets/img/`
- **Menü und Footer:** `src/partials/`
- **Animationen:** `src/styles/animations.css` und `src/scripts/animations.js`

## Cookie-Banner

`"cookieBanner": true` setzen. Analyse-Skripte als `<script type="text/plain" data-consent="analytics">` einbinden; sie starten
erst nach Zustimmung. Den Text in `src/partials/consent.html` und die Datenschutzerklärung anpassen.

## Vor dem Livegang

- Alle Platzhalter ersetzen (Firmen, Zahlen, Zitate, Preise, Team).
- Impressum und Datenschutzerklärung mit eigenen, geprüften Angaben füllen.
- Kontaktformular an ein Backend anschließen (aktuell wird nichts gesendet) und den Demo-Hinweis in `src/scripts/main.js` entfernen.
