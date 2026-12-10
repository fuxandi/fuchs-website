"""Erzeugt die Startseite und echte Unterseiten (/keynotes/, /workshops/ ...) aus site.html.

Inhalte NUR in site.html bearbeiten, dann: python3 scripts/build_pages.py
(läuft auch automatisch per GitHub Action bei jedem Push auf main).
Jede erzeugte Seite enthält nur ihren eigenen Bereich (kein doppelter Inhalt für Google).
"""
import re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = 'https://speaking.futureofmarketing.de'
PAGES = {
    'ueber-mich': ('Über mich: Prof. Dr. Andreas Fuchs | Keynote Speaker, Professor und Autor',
                   'Prof. Dr. Andreas Fuchs: Professor für Marketing und Digitales Business an der THWS, Unternehmer und Autor. Vita, Bücher und Speaker-Kit mit Bio und Pressefotos.'),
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

PAGES_EN = {
    'ueber-mich': ('About Prof. Dr. Andreas Fuchs | Keynote Speaker, Professor and Author',
                   'Prof. Dr. Andreas Fuchs: Professor of Marketing and Digital Business at THWS, entrepreneur and author. Bio, books and speaker kit with press photos.'),
    'home': ('Prof. Dr. Andreas Fuchs | Keynote Speaker on AI and the Future of Marketing',
             'Prof. Dr. Andreas Fuchs: keynote speaker, entrepreneur and author. Clear orientation on AI, MarTech, automation and changing customer behavior: keynotes, workshops and coaching.'),
    'keynotes': ('Keynotes on AI, MarTech and the Future of Marketing | Prof. Dr. Andreas Fuchs',
                 'Keynotes by Prof. Dr. Andreas Fuchs: Rewriting the Game, Agentic Marketing, the Future-Proof Marketing Organization and more. 30 to 90 minutes, in English or German.'),
    'workshops': ('Workshops on AI in Marketing, MarTech and Automation | Prof. Dr. Andreas Fuchs',
                  'Hands-on workshops for marketing teams: AI use cases, MarTech stack, data strategy, agent systems and Generative Engine Optimization. With Prof. Dr. Andreas Fuchs.'),
    'coaching': ('1:1 Coaching and Sparring for Marketing Leaders | Prof. Dr. Andreas Fuchs',
                 'Independent sparring for CMOs, marketing leaders and founders: a Power Hour for the one concrete question, ongoing coaching for the transformation. AI strategy, MarTech stack, organization.'),
    'buecher': ('Books: MarTech, AI and Automation | Prof. Dr. Andreas Fuchs',
                'The book "MarTech, AI and Automation" (Springer Gabler) and the German edition "MarTech, KI und Automatisierung" with more than 20,000 downloads.'),
    'impressum': ('Legal notice | Prof. Dr. Andreas Fuchs', 'Legal notice of speaking.futureofmarketing.de.'),
    'datenschutz': ('Privacy policy | Prof. Dr. Andreas Fuchs', 'Privacy policy of speaking.futureofmarketing.de.'),
}
INDEXED = ('home', 'ueber-mich', 'keynotes', 'workshops', 'coaching', 'buecher')

src = (ROOT / 'site.html').read_text(encoding='utf-8')
ROUTES = ['home'] + list(PAGES)


def keep_only(html, keep):
    for r in ROUTES:
        if r == keep:
            continue
        start = html.find(f'<div data-route="{r}"')
        if start < 0:
            continue
        depth, i = 0, start
        tag = re.compile(r'<div\b|</div>')
        for m in tag.finditer(html, start):
            depth += 1 if m.group(0) == '<div' else -1
            if depth == 0:
                i = m.end()
                break
        html = html[:start] + html[i:].lstrip('\n')
    return html


def path(route, en):
    return ('/en' if en else '') + ('/' if route == 'home' else f'/{route}/')


def hreflang(html, route):
    if route not in INDEXED:
        return html
    links = (f'<link rel="alternate" hreflang="de" href="{BASE}{path(route, False)}">\n'
             f'<link rel="alternate" hreflang="en" href="{BASE}{path(route, True)}">\n'
             f'<link rel="alternate" hreflang="x-default" href="{BASE}{path(route, False)}">\n')
    return html.replace('<link rel="canonical"', links + '<link rel="canonical"', 1)


def to_en(html, route):
    title, desc = PAGES_EN[route]
    url = BASE + path(route, True)
    html = html.replace('<html lang="de">', '<html lang="en">', 1).replace('<body data-lang="de">', '<body data-lang="en">', 1)
    html = re.sub(r'<title>.*?</title>', lambda m: f'<title>{title}</title>', html, count=1)
    html = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + desc, html, count=1)
    html = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + title, html, count=1)
    html = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + desc, html, count=1)
    html = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m.group(1) + url, html, count=1)
    html = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1) + url, html, count=1)
    html = html.replace('<meta property="og:locale" content="de_DE">\n<meta property="og:locale:alternate" content="en_US">',
                        '<meta property="og:locale" content="en_US">\n<meta property="og:locale:alternate" content="de_DE">', 1)
    html = re.sub(r'href="/(#[^"]*)?"', lambda m: f'href="/en/{m.group(1) or ""}"', html)
    html = re.sub(r'href="/(ueber-mich|keynotes|workshops|coaching|buecher|impressum|datenschutz)/"', r'href="/en/\1/"', html)
    return html


def write(rel, html):
    out = ROOT / rel / 'index.html' if rel else ROOT / 'index.html'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding='utf-8')


home = keep_only(src, 'home')
write('', hreflang(home, 'home'))
write('en', hreflang(to_en(home, 'home'), 'home'))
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
    s = keep_only(s, route)
    write(route, hreflang(s, route))
    write(f'en/{route}', hreflang(to_en(s, route), route))

urls = [BASE + path(r, en) for en in (False, True) for r in INDEXED]
(ROOT / 'sitemap.xml').write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{u}</loc></url>\n' for u in urls) + '</urlset>\n', encoding='utf-8')
print('ok', 2 * (len(PAGES) + 1), 'Seiten (DE + EN)')
