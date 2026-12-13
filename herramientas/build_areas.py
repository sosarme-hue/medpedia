#!/usr/bin/env python3
"""Genera las páginas públicas por especialidad, en dos versiones con URL propia:
  /especialidades/            y /especialidades/<area>/      (castellano)
  /en/specialties/            y /en/specialties/<area>/      (inglés)
No publica bancos: solo la ficha de revisión, los bloques, una pregunta de muestra y lecturas enlazadas.
Uso: python3 herramientas/build_areas.py <carpeta-bancos>   (desde la raíz del repo)"""
import json, glob, os, re, sys, html, collections, random
src = sys.argv[1]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
idx = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
def jsval(name):
    m = re.search(r'const ' + name + r'=(\[.*?\]|\{.*?\});', idx, re.S)
    return json.loads(m.group(1))
SITES = jsval('SITES'); EXAMS = jsval('EXAMS'); DEMO = jsval('DEMO')
WEBLANG = {"farmacos.ai": "es", "enfermeria.si": "es", "medicapedia.org": "es en ca"}
h = lambda x: html.escape(str(x), quote=True)
fmt = lambda n, es: f'{n:,}'.replace(',', '.' if es else ',')
MES = ('enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(),
       'January February March April May June July August September October November December'.split())
def fdate(v, es):
    m = re.match(r'(\d{4})-(\d\d)-(\d\d)', v or '')
    if not m: return v or ''
    y, mo, d = m.groups()
    return f'{int(d)} de {MES[0][int(mo)-1]} de {y}' if es else f'{int(d)} {MES[1][int(mo)-1]} {y}'

specs = collections.OrderedDict()
for f in sorted(glob.glob(os.path.join(src, '*.json'))):
    b = json.load(open(f, encoding='utf-8'))
    if 'questions' not in b: continue
    specs.setdefault(b.get('spec') or re.sub(r'-l\d+$', '', b['id']), []).append(b)
dom_of = {}
for d, v in EXAMS.items():
    for s in ([v] if isinstance(v, str) else v): dom_of[s] = d
site_of = {s[1]: s for s in SITES}

A = {}  # datos por área
for s, banks in specs.items():
    banks.sort(key=lambda b: b.get('lot', 1)); b0 = banks[0]
    dom = dom_of.get(s) or b0['site'].replace('https://', '').strip('/')
    qs = [q for b in banks for q in b['questions'] if not q.get('retired')]
    per = [min(len([q for q in b['questions'] if not q.get('retired')]), 200) for b in banks]
    cats = collections.Counter(q['cat'] for q in qs)
    urls = collections.Counter(q['es'].get('url') for q in qs if q['es'].get('url'))
    langs = b0.get('langs', ['es', 'en'])
    demo = next((d for d in DEMO if d['n'][0] == b0['name'][0]), None)
    sample = None
    if demo:
        sample = next((q for q in qs if q['es']['q'] == demo['q'][0]), None)
    if not sample: sample = banks[0]['questions'][0]
    A[s] = dict(s=s, b0=b0, banks=banks, dom=dom, site=site_of.get(dom), n=sum(per), nex=len(banks), cats=cats,
                urls=urls, qs=qs, langs=langs, sample=sample,
                reviewer=b0.get('reviewer', ''), version=max(b.get('version', '') for b in banks))
order = sorted(A, key=lambda s: A[s]['b0']['name'][0])
SLUG_EN = {s: re.sub(r'[^a-z]+', '-', re.sub(r'\s*\(.*?\)', '', A[s]['b0']['name'][1]).lower()).strip('-') for s in order}  # «Otolaryngology (ENT)» → otolaryngology

FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400;1,6..72,400&display=swap">'
CSS = '''<style>.area h1{font:400 clamp(34px,5vw,52px)/1.08 var(--serif,Georgia,serif);letter-spacing:-.02em;margin:0 0 12px}.area .lead{max-width:760px}
.crumbs{font:500 12px var(--mono,monospace);letter-spacing:.04em;color:var(--n-subtle,#777);margin:0 0 18px}.crumbs a{color:inherit}
.facts{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:22px 0}.facts div{background:#fff;border:1px solid var(--n-line,#e5e5e5);border-radius:12px;padding:14px 16px}.facts b{display:block;font:400 26px var(--serif,Georgia,serif)}.facts span{font:500 11px var(--mono,monospace);letter-spacing:.05em;text-transform:uppercase;color:var(--n-subtle,#777)}
.box{background:#fff;border:1px solid var(--n-line,#e5e5e5);border-radius:14px;padding:22px;margin:18px 0}.box h2{font:400 26px/1.2 var(--serif,Georgia,serif);margin:0 0 10px}
.blocks{columns:2;padding-left:18px;margin:0}.blocks li{margin:0 0 6px;break-inside:avoid}
.sq ol{list-style:upper-alpha;padding-left:22px}.sq li{margin:4px 0}.sq details{margin-top:10px}.sq summary{cursor:pointer;font-weight:600;color:var(--n-accent-ink,#1f4fc4)}
.cta{display:flex;flex-wrap:wrap;gap:10px;margin:20px 0}.others{display:flex;flex-wrap:wrap;gap:8px;padding:0;list-style:none}.others a{display:inline-block;padding:6px 12px;border:1px solid var(--n-line,#e5e5e5);border-radius:999px;background:#fff;text-decoration:none;color:inherit;font-size:14px}
.agrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px;margin:22px 0;padding:0;list-style:none}.agrid a{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid var(--n-line,#e5e5e5);border-radius:14px;padding:16px;text-decoration:none;color:inherit}.agrid img{width:44px;height:44px;border-radius:50%}.agrid b{display:block;font-size:17px}.agrid small{color:var(--n-muted,#666)}
@media(max-width:760px){.facts{grid-template-columns:1fr 1fr}.blocks{columns:1}.box{padding:16px}}</style>'''

def page(L, path, alt, title, desc, body):
    es = L == 'es'
    other = 'en' if es else 'es'
    return f'''<!doctype html>
<html lang="{L}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#143d46">
<title>{h(title)}</title><meta name="description" content="{h(desc)}">
<link rel="canonical" href="https://medpedia.net{path}"><link rel="alternate" hreflang="{L}" href="https://medpedia.net{path}"><link rel="alternate" hreflang="{other}" href="https://medpedia.net{alt}"><link rel="alternate" hreflang="x-default" href="https://medpedia.net{path if es else alt}">
<link rel="stylesheet" href="/assets/medpedia.css?v=7">{FONTS}<link rel="stylesheet" href="/assets/nucleo.css?v=8"><link rel="icon" href="/assets/favicon.svg?v=3" type="image/svg+xml">{CSS}
</head><body>
<header><div class="wrap bar"><a class="brand" href="{'/' if es else '/en/'}">med<span>pedia</span></a><nav class="acc-nav"><a href="{'/especialidades/' if es else '/en/specialties/'}">{'Especialidades' if es else 'Specialties'}</a> <a href="/cuenta/">{'Mi cuenta' if es else 'My account'}</a></nav>
<div class="lang" aria-label="Idioma / Language"><a role="button" href="{path if es else alt}" data-l="es" aria-pressed="{str(es).lower()}">ES</a><a role="button" href="{alt if es else path}" data-l="en" aria-pressed="{str(not es).lower()}">EN</a></div></div></header>
<main class="acc-main area"><div class="wrap">{body}</div></main>
<footer><div class="wrap"><div class="footer-bar"><a class="brand" href="{'/' if es else '/en/'}">med<span>pedia</span></a><div class="footer-links"><a href="/metodologia/">{'Metodología' if es else 'Methodology'}</a><a href="/aviso-legal/">{'Aviso legal' if es else 'Legal notice'}</a><a href="/condiciones/">{'Condiciones' if es else 'Terms'}</a><a href="/privacidad/">{'Privacidad' if es else 'Privacy'}</a></div></div></div></footer>
<script>try{{localStorage.setItem("mp_lang","{L}")}}catch(e){{}}document.querySelectorAll(".lang a").forEach(function(a){{a.onclick=function(){{try{{localStorage.setItem("mp_lang",a.dataset.l)}}catch(e){{}}}}}});</script>
</body></html>
'''

def url_area(s, L): return f'/especialidades/{s}/' if L == 'es' else f'/en/specialties/{SLUG_EN[s]}/'
def logo(a): return f'/assets/webs/{a["dom"].split(".")[0]}.svg'

def area_page(s, L):
    a = A[s]; es = L == 'es'; i = 0 if es else 1; b0 = a['b0']
    QL = L if L in a['langs'] else 'es'
    name = b0['name'][i]; site = a['site']; sitename = site[0] if site else a['dom']
    wl = (WEBLANG.get(a['dom'], 'es en')).upper().replace(' ', ' · ')
    xl = ' · '.join(x.upper() for x in a['langs'])
    catli = ''.join(f'<li>{h(b0["cats"][k][i])} <span class="minor">({fmt(c, es)})</span></li>' for k, c in a['cats'].most_common() if k in b0['cats'])
    q = a['sample']; qq = q[QL]; rnd = random.Random(q['id']); perm = [0, 1, 2, 3]; rnd.shuffle(perm)
    opts = ''.join(f'<li>{h(qq["o"][p])}</li>' for p in perm); corr = 'ABCD'[perm.index(0)]
    titles = {}
    for x in a['qs']:
        u = x['es'].get('url')
        if u and u not in titles: titles[u] = (x['es'].get('t'), (x.get(QL) or x['es']).get('t'), (x.get('en') or {}).get('url'))
    reads = ''.join(f'<li><a href="{h((titles[u][2] if not es and titles[u][2] else u))}" target="_blank" rel="noopener">{h(titles[u][0 if es else 1] or u)}</a></li>' for u, _ in a['urls'].most_common(8))
    only = '' if L in a['langs'] else '<p class="msg warn">These exams are available in Spanish only.</p>'
    T = (f'{name}: exámenes y enciclopedia · Medpedia', f'{name}: exams and encyclopedia · Medpedia')[i]
    D = (f'Autoevaluación de {name} con {a["nex"]} exámenes de 200 preguntas, respuestas razonadas que enlazan a {sitename} y PDF descargables.',
         f'{name} self-assessment with {a["nex"]} exams of 200 questions, reasoned answers linked to {sitename} and downloadable PDFs.')[i]
    others = ''.join(f'<li><a href="{url_area(o, L)}">{h(A[o]["b0"]["name"][i])}</a></li>' for o in sorted(order, key=lambda o: A[o]['b0']['name'][i]) if o != s)
    body = f'''<p class="crumbs"><a href="{'/' if es else '/en/'}">Medpedia</a> › <a href="{url_area(s, L).rsplit('/', 2)[0]}/">{'Especialidades' if es else 'Specialties'}</a> › {h(name)}</p>
<p class="eyebrow">{h(sitename.upper())} · {'ENCICLOPEDIA Y AUTOEVALUACIÓN' if es else 'ENCYCLOPEDIA AND SELF-ASSESSMENT'}</p>
<h1>{h(name)}</h1>
<p class="lead">{h(D)}</p>{only}
<div class="facts"><div><b>{a["nex"]}</b><span>{'exámenes de 200' if es else 'exams of 200'}</span></div><div><b>{fmt(a["n"], es)}</b><span>{'preguntas' if es else 'questions'}</span></div><div><b>{xl}</b><span>{'idiomas del examen' if es else 'exam languages'}</span></div><div><b>{len(a["urls"])}</b><span>{'fichas enlazadas' if es else 'linked articles'}</span></div></div>
<div class="cta"><a class="btn primary" href="/cuenta/?comprar=1">{'Suscribirme por 45 € al año' if es else 'Subscribe for €45 a year'}</a><a class="btn" href="/cuenta/?banco={h(s)}">{'Ir a los exámenes' if es else 'Go to the exams'} →</a><a class="btn" href="https://{h(a["dom"])}/{'' if es or 'en' not in WEBLANG.get(a['dom'], 'es en') else 'en/'}" target="_blank" rel="noopener">{h(sitename)} ↗</a></div>
<section class="box sq"><h2>{'Pregunta de muestra' if es else 'Sample question'}</h2><p><b>{h(qq["q"])}</b></p><ol>{opts}</ol>
<details><summary>{'Ver la respuesta razonada' if es else 'See the reasoned answer'}</summary><p><b>{'Respuesta' if es else 'Answer'}: {corr}.</b> {h(qq.get("x", ""))}</p><p><a href="{h(qq.get("url") or q["es"].get("url", ""))}" target="_blank" rel="noopener">{'Leer la ficha' if es else 'Read the article'}: {h(qq.get("t", ""))} ↗</a></p></details></section>
<section class="box"><h2>{'Bloques temáticos' if es else 'Topic blocks'}</h2><p class="minor">{'Puedes hacer el examen completo o solo un bloque. Entre paréntesis, preguntas de cada bloque en los ' + str(a["nex"]) + ' exámenes.' if es else 'Take the full exam or a single block. In brackets, questions per block across the ' + str(a["nex"]) + ' exams.'}</p><ul class="blocks">{catli}</ul></section>
<section class="box"><h2>{'Lecturas enlazadas desde las correcciones' if es else 'Reading linked from the answers'}</h2><p class="minor">{'Las fichas de ' + h(sitename) + ' a las que más remiten las respuestas razonadas.' if es else 'The ' + h(sitename) + ' articles most often linked from the reasoned answers.'}</p><ul>{reads}</ul></section>
<section class="box"><h2>{'Revisión' if es else 'Review'}</h2><p>{'Preguntas elaboradas y revisadas con <b>IA (Claude, de Anthropic)</b>, con supervisión editorial del <b>Dr. Alejandro Rosàs Navarro</b>' if es else 'Questions written and reviewed with <b>AI (Claude, by Anthropic)</b>, with editorial oversight by <b>Dr. Alejandro Rosàs Navarro</b>'} · {'versión del' if es else 'version of'} {h(fdate(a["version"], es))}. <a href="/metodologia/#{h(s)}{'' if es else '-en'}">{'Ver la metodología y la ficha de revisión' if es else 'See the methodology and review record'} →</a></p><p class="minor">{'Autoevaluación educativa: no da créditos oficiales ni sustituye la valoración médica individual.' if es else 'Educational self-assessment: no official credits, and no substitute for individual medical judgement.'}</p></section>
<h2 style="margin-top:30px">{'Otras especialidades' if es else 'Other specialties'}</h2><ul class="others">{others}</ul>'''
    return page(L, url_area(s, L), url_area(s, 'en' if es else 'es'), T, D, body)

def index_page(L):
    es = L == 'es'; i = 0 if es else 1
    items = ''.join(f'<li><a href="{url_area(s, L)}"><img src="{logo(A[s])}" alt="" width="44" height="44" loading="lazy"><span><b>{h(A[s]["b0"]["name"][i])}</b><small>{h((A[s]["site"] or [A[s]["dom"]])[0])} · {A[s]["nex"]} {"exámenes" if es else "exams"} · {"/".join(x.upper() for x in A[s]["langs"])}</small></span></a></li>' for s in sorted(order, key=lambda s: A[s]['b0']['name'][i]))
    nq = sum(A[s]['n'] for s in order)
    T = ('Especialidades · Medpedia', 'Specialties · Medpedia')[i]
    D = (f'{len(order)} especialidades con exámenes de autoevaluación y enciclopedias enlazadas: {fmt(nq, True)} preguntas con respuesta razonada.',
         f'{len(order)} specialties with self-assessment exams and linked encyclopedias: {fmt(nq, False)} questions with reasoned answers.')[i]
    body = f'''<p class="crumbs"><a href="{'/' if es else '/en/'}">Medpedia</a> › {'Especialidades' if es else 'Specialties'}</p>
<p class="eyebrow">{'LA RED MEDPEDIA' if es else 'THE MEDPEDIA NETWORK'}</p><h1>{'Especialidades' if es else 'Specialties'}</h1><p class="lead">{h(D)}</p>
<ul class="agrid">{items}</ul><div class="cta"><a class="btn primary" href="/cuenta/?comprar=1">{'Suscribirme por 45 € al año' if es else 'Subscribe for €45 a year'}</a></div>'''
    p = '/especialidades/' if es else '/en/specialties/'
    return page(L, p, '/en/specialties/' if es else '/especialidades/', T, D, body)

def write(rel, txt):
    f = os.path.join(root, rel.strip('/'), 'index.html'); os.makedirs(os.path.dirname(f), exist_ok=True)
    open(f, 'w', encoding='utf-8').write(txt)
urls = []
for L in ('es', 'en'):
    write('/especialidades/' if L == 'es' else '/en/specialties/', index_page(L)); urls.append('/especialidades/' if L == 'es' else '/en/specialties/')
    for s in order:
        write(url_area(s, L), area_page(s, L)); urls.append(url_area(s, L))
json.dump({'urls': urls, 'en': {s: url_area(s, 'en') for s in order}}, open(os.path.join(root, 'herramientas', 'areas.json'), 'w'), indent=1)
print(len(order), 'áreas,', len(urls), 'páginas')
