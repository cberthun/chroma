<p align="center">
  <img src="src/assets/img/logo-mark.svg" alt="Chroma" width="96">
</p>

<h1 align="center">Chroma</h1>

<p align="center">
  Minimalistische, kostenlose Website-Vorlage für IT-Unternehmen mit Dashboard-Design – HTML, Tailwind CSS 4 und Gulp 5.
</p>

<p align="center">
  <a href="https://github.com/cberthun/chroma/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/cberthun/chroma/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE.md"><img alt="Lizenz" src="https://img.shields.io/badge/Lizenz-MIT-blue"></a>
</p>

<p align="center">made with <span>♥️</span> by <a href="https://github.com/cberthun">cberthun</a></p>

---

**[Vorlage herunterladen](https://cberthun.de/chroma/download/)**

## Screenshots

<p align="center">
  <img src="docs/screenshots/home.png" alt="Startseite" width="900">
</p>
<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="Übersicht im Dashboard" width="900">
</p>

## Funktionen

* **101 Seiten:** 65 für die Website und 36 für das Dashboard (Übersicht in `sitemap.html`)
* **Komponenten-Bibliothek** mit kopierbarem Code, sechs Startseiten-Vorlagen und sechs Branchenseiten
* **Dashboard „Chroma Desk“:** Tickets, Projekte, Zeiterfassung, Angebote, Rechnungen, Monitoring, Benutzer, Rollen u. a.
* **Hell- und Dunkelmodus**, vier Akzentfarben, responsiv, per Tastatur bedienbar, berücksichtigt „reduzierte Bewegung“
* **SEO:** Open Graph, strukturierte Daten, `sitemap.xml`, `robots.txt`
* **Eine Konfigurationsdatei** für Firmenname, Anschrift und Kontakt
* **Cookie-Banner** (standardmäßig aus) und Druckansicht für Rechnungen und Angebote
* **Keine externen Anfragen:** selbst gehostete Schriften (Geist)

Das Dashboard ist **nur Design**: Es gibt keine Anmeldung, keine Rechteprüfung und keine Speicherung.

## Installation

Voraussetzung: [Node.js](https://nodejs.org) ab Version 20.

```bash
git clone https://github.com/cberthun/chroma.git
cd chroma
npm ci
npm run dev
```

Der Entwicklungsserver läuft auf <http://localhost:3000>. `npm run build` schreibt die fertige Website nach `dist/`; diesen
Inhalt auf einen Webserver laden. Konfiguration und Anpassung beschreibt das **[Handbuch](docs/MANUAL.md)**.

## Entwicklung

```bash
npm test          # Tests der Build-Werkzeuge
npm run check     # baut und prüft Links, IDs und Barrierefreiheit
npm run release   # ZIP der Vorlage in release/
```

Aufbau: `src/pages/` (eine Datei pro Seite), `src/partials/`, `src/styles/`, `src/scripts/`, `tools/` (Konfiguration, SEO,
Seitenprüfung), `tests/`. Siehe [CONTRIBUTING.md](CONTRIBUTING.md) und [Changelog](CHANGELOG.md).

## Sicherheit

Was die Vorlage schützt und was nicht, steht in [docs/SECURITY.md](docs/SECURITY.md). Schwachstellen bitte **nicht** öffentlich
melden, sondern wie in [.github/SECURITY.md](.github/SECURITY.md) beschrieben.

## Lizenz

Chroma steht unter der [MIT-Lizenz](LICENSE.md). Die Schriften Geist und Geist Mono stehen unter der SIL Open Font License 1.1
(siehe [NOTICE](NOTICE.md)).

---

<p align="center">made with ♥️ by <a href="https://github.com/cberthun">cberthun</a></p>
