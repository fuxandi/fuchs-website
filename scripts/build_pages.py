"""Erzeugt echte Unterseiten (/keynotes/, /workshops/ ...) aus index.html.

Nach jeder Änderung an index.html ausführen: python3 scripts/build_pages.py
(läuft auch automatisch per GitHub Action bei jedem Push auf main).
"""
import re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = 'https://speaking.futureofmarketing.de'
PAGES = {
    'keynotes': ('Keynotes zu KI, MarTech und der Zukunft des Marketings | Prof. Dr. Andreas Fuchs',
                 'Keynotes von Prof. Dr. Andreas Fuchs: Rewriting the Game, Agentic Marketing, die Future-Proof-Marketing-Organisation und mehr. 30 bis 90 Minuten, auf Deutsch oder Englisch.'),
    'workshops': ('Workshops zu KI im Marketing, MarTech und Automatisierung | Prof. Dr. Andreas Fuchs',
                  'Praxis-Workshops für Marketing-Teams: KI-Use-Cases, MarTech-Stack, Datenstrategie, Agentensysteme und Generative Engine Optimization. Mit Prof. Dr. Andreas Fuchs.'),
    'coaching': ('1:1-Coaching und Sparring für Marketing-Entscheider | Prof. Dr. Andreas Fuchs',
                 'Unabhängiges Sparring für CMOs, Marketing-Leader und Gründer: Power Hour für die konkrete Frage, begleitendes Coaching für den Umbau. KI-Strategie, MarTech-Stack, Organisation.'),
    'buecher': ('Bücher: MarTech, KI und Automatisierung | Prof. Dr. Andreas Fuchs',
                'Das Fachbuch „MarTech, KI und Automatisierung“ (Springer Gabler, über 20.000 Downloads) und die englische Ausgabe „MarTech, AI and Automation“.'),
    'impressum': ('Impressum | Prof. Dr. Andreas Fuchs', 'Impressum von speaking.futureofmarketing.de.'),
    'datenschutz': ('Datenschutzerklärung | Prof. Dr. Andreas Fuchs', 'Datenschutzerklärung von speaking.futureofmarketing.de.'),
}

src = (ROOT / 'index.html').read_text(encoding='utf-8')
for route, (title, desc) in PAGES.items():
    url = f'{BASE}/{route}/'
    s = src
    s = re.sub(r'<title>.*?</title>', lambda m: f'<title>{title}</title>', s, count=1)
    s = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + desc, s, count=1)
    s = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + title, s, count=1)
    s = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + desc, s, count=1)
    s = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m.group(1) + url, s, count=1)
    s = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1) + url, s, count=1)
    s = s.replace('<div data-route="home" class="is-active">', '<div data-route="home">', 1)
    s = s.replace(f'<div data-route="{route}">', f'<div data-route="{route}" class="is-active">', 1)
    if route in ('impressum', 'datenschutz'):
        s = re.sub(r'<meta name="robots" content="[^"]*">', '<meta name="robots" content="noindex, follow">', s, count=1)
    out = ROOT / route / 'index.html'
    out.parent.mkdir(exist_ok=True)
    out.write_text(s, encoding='utf-8')

urls = [f'{BASE}/'] + [f'{BASE}/{r}/' for r in ('keynotes', 'workshops', 'coaching', 'buecher')]
(ROOT / 'sitemap.xml').write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{u}</loc></url>\n' for u in urls) + '</urlset>\n', encoding='utf-8')
print('ok', len(PAGES), 'Seiten')
