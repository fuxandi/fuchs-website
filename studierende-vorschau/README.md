# professor.futureofmarketing.de

Studierenden-Seite von Prof. Dr. Andreas Fuchs (THWS Business School): Abschlussarbeiten, Sprechstunde (Calendly), Lehrveranstaltungen, Schwerpunkt Marketing, Über mich, FAQ. Statisches HTML, DE/EN-Umschalter, gleiche Marke wie speaking.futureofmarketing.de.

## Aufbau
- `index.html` – Startseite
- `lehre/index.html` – Lehrveranstaltungen WS/SoSe als Kacheln, Klick öffnet Beschreibung
- `css/site.css`, `js/site.js` – gemeinsames Design und Skripte
- `CNAME` – Domain für GitHub Pages

## Pflege
- **Bewerbungsstatus Abschlussarbeiten:** Block `<!-- STATUS -->` in `index.html`. Bei offener Runde Klasse `notice--open` ergänzen.
- **Bewerbungsformular:** Link bei `<!-- BEWERBUNGSLINK -->` in `index.html`.
- **Cover-Slides:** als `img/covers/<id>.webp` (16:9) ablegen und im Kommentar über dem Platzhalter in `lehre/index.html` einsetzen.
- **Calendly:** wird erst nach Klick geladen (Datenschutz), daneben immer ein direkter Link.

## Veröffentlichen
GitHub Pages: Settings → Pages → Branch `main` / root. DNS: CNAME-Eintrag `professor` → `fuxandi.github.io`.
