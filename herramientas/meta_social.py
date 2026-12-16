#!/usr/bin/env python3
"""Añade a cada página pública la vista previa al compartir (Open Graph y Twitter) y los datos estructurados (JSON-LD).
Se puede repetir: sustituye el bloque entre <!--social--> y <!--/social-->.
Uso (después de build_en.js y de los demás generadores): python3 herramientas/meta_social.py"""
import glob, html, json, re

SITE = 'https://medpedia.net'
IMG = {'es': SITE + '/assets/og/medpedia-es.jpg', 'en': SITE + '/assets/og/medpedia-en.jpg'}
ALT = {'es': 'Medpedia: ¿Cuánto sabes de Medicina? 25.000 preguntas de 25 especialidades',
       'en': 'Medpedia: how much medicine do you really know? 25,000 questions across 25 specialties'}
ORG = {'@type': 'Organization', '@id': SITE + '/#org', 'name': 'Medpedia', 'url': SITE + '/', 'logo': SITE + '/assets/favicon.svg',
       'email': 'info@medpedia.net', 'founder': {'@type': 'Person', 'name': 'Alejandro Rosàs Navarro', 'jobTitle': 'Médico de Atención Primaria',
       'sameAs': ['https://www.linkedin.com/in/ros%C3%A1s-navarro-alejandro-645ab9b5/']}}
SKIP = ('herramientas/',)  # Mi cuenta también se cuenta (las páginas sin canonical, como Mi cuenta, solo reciben el contador)

def faq(lang):
    s = open('index.html', encoding='utf-8').read()
    rows = json.loads(re.search(r'const FAQ=(\[.*?\]);', s, re.S).group(1))
    i = 0 if lang == 'es' else 1
    return {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': r[i], 'acceptedAnswer': {'@type': 'Answer', 'text': r[2 + i]}} for r in rows]}

def ld(path, lang, url, title, desc):
    g = [ORG]
    if path in ('index.html', 'en/index.html'):
        g.append({'@type': 'WebSite', '@id': SITE + '/#web', 'name': 'Medpedia', 'url': url, 'inLanguage': lang, 'publisher': {'@id': SITE + '/#org'}})
        g.append(faq(lang))
    m = re.match(r'(especialidades|en/specialties)/([^/]+)/index\.html$', path)
    if m:
        name = title.split(':')[0].strip()
        home, listing = (SITE + '/', SITE + '/especialidades/') if lang == 'es' else (SITE + '/en/', SITE + '/en/specialties/')
        g.append({'@type': 'Course', 'name': (f'{name}: 1.000 preguntas tipo test' if lang == 'es' else f'{name}: 1,000 multiple-choice questions'),
                  'description': desc, 'url': url, 'inLanguage': lang, 'provider': {'@id': SITE + '/#org'},
                  'educationalLevel': 'Medicina' if lang == 'es' else 'Medicine',
                  'offers': {'@type': 'Offer', 'category': 'Subscription', 'price': '45', 'priceCurrency': 'EUR', 'url': SITE + '/cuenta/?comprar=1'},
                  'hasCourseInstance': {'@type': 'CourseInstance', 'courseMode': 'Online', 'courseWorkload': 'PT20H'}})
        g.append({'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Medpedia', 'item': home},
            {'@type': 'ListItem', 'position': 2, 'name': 'Especialidades' if lang == 'es' else 'Specialties', 'item': listing},
            {'@type': 'ListItem', 'position': 3, 'name': name, 'item': url}]})
    return json.dumps({'@context': 'https://schema.org', '@graph': g}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')

n = 0
for path in sorted(glob.glob('**/index.html', recursive=True)):
    if path.startswith(SKIP):
        continue
    s = open(path, encoding='utf-8').read()
    s = re.sub(r'\n?<!--social-->.*?<!--/social-->', '', s, flags=re.S)
    lang = 'en' if re.search(r'<html lang="en"', s) else 'es'
    t = re.search(r'<title>(.*?)</title>', s, re.S)
    c = re.search(r'<link rel="canonical" href="([^"]+)"', s)
    if not t or not c:
        s = s.replace('</head>', '<!--social--><script src="/assets/hit.js?v=1" defer></script><script src="/assets/consent.js?v=1" defer></script><!--/social-->\n</head>', 1)
        open(path, 'w', encoding='utf-8').write(s); n += 1
        continue
    title = html.unescape(t.group(1).strip()); url = c.group(1)
    d = re.search(r'<meta name="description" content="([^"]*)"', s)
    desc = html.unescape(d.group(1)) if d else title
    e = lambda x: html.escape(x, quote=True)
    block = ('<!--social--><meta property="og:type" content="website"><meta property="og:site_name" content="Medpedia">'
             f'<meta property="og:locale" content="{"es_ES" if lang == "es" else "en_GB"}">'
             f'<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">'
             f'<meta property="og:url" content="{e(url)}"><meta property="og:image" content="{IMG[lang]}">'
             '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
             f'<meta property="og:image:alt" content="{e(ALT[lang])}"><meta name="twitter:card" content="summary_large_image">'
             f'<script type="application/ld+json">{ld(path, lang, url, title, desc)}</script><script src="/assets/hit.js?v=1" defer></script><script src="/assets/consent.js?v=1" defer></script><!--/social-->')
    s = s.replace('</head>', block + '\n</head>', 1)
    open(path, 'w', encoding='utf-8').write(s)
    n += 1
print(n, 'páginas')
