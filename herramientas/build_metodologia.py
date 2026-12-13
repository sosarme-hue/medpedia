#!/usr/bin/env python3
"""Genera metodologia/index.html: método de elaboración y ficha de revisión de cada banco (sin preguntas ni respuestas).
Uso: python3 herramientas/build_metodologia.py <carpeta-bancos> metodologia/index.html"""
import json, glob, os, re, sys, html, collections, urllib.parse
src, out = sys.argv[1], sys.argv[2]
specs = collections.OrderedDict()
for f in sorted(glob.glob(os.path.join(src, '*.json'))):
    b = json.load(open(f))
    if 'questions' not in b: continue
    s = b.get('spec') or re.sub(r'-l\d+$', '', b['id'])
    specs.setdefault(s, []).append(b)
h = lambda x: html.escape(str(x), quote=True)
def fdate(v, es):
    m = re.match(r'(\d{4})-(\d\d)-(\d\d)', v or '')
    if not m: return v or ''
    y, mo, d = m.groups(); mo = int(mo)
    ES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split()
    EN = 'January February March April May June July August September October November December'.split()
    return f'{int(d)} de {ES[mo-1]} de {y}' if es else f'{int(d)} {EN[mo-1]} {y}'
rows = {'es': [], 'en': []}
tot_q = tot_b = 0
for s, banks in sorted(specs.items(), key=lambda kv: kv[1][0]['name'][0]):
    banks.sort(key=lambda b: b.get('lot', 1))
    b0 = banks[0]
    langs = b0.get('langs', ['es', 'en'])
    for L, i in (('es', 0), ('en', 1)):
        es = L == 'es'
        site = b0['site'].rstrip('/')
        lis = []
        urls = collections.Counter(); titles = {}
        for b in banks:
            qs = [q for q in b['questions'] if not q.get('retired')]
            n = min(len(qs), 200)
            for q in qs:
                urls[q['es'].get('url') or ''] += 1
                titles.setdefault(q['es'].get('url') or '', q[L if L in langs else 'es'].get('t') or '')
            lis.append('<tr><td>' + (f'Examen {b.get("lot",1)}' if es else f'Exam {b.get("lot",1)}') + f'</td><td>{n}</td><td>{'IA (Claude) · supervisión: Dr. Rosàs Navarro' if es else 'AI (Claude) · oversight: Dr. Rosàs Navarro'}</td><td>{h(fdate(b.get("version",""), es))}</td></tr>')
        cats = collections.Counter(q['cat'] for b in banks for q in b['questions'] if not q.get('retired'))
        catli = ', '.join(f'{h(b0["cats"][k][i])} ({c})' for k, c in cats.most_common() if k in b0['cats'])
        ex = [u for u, _ in urls.most_common() if u][:3]
        exli = ' · '.join(f'<a href="{h(u)}" target="_blank" rel="noopener">{h(titles.get(u) or urllib.parse.urlparse(u).path.strip("/").split("/")[-1].replace("-", " "))}</a>' for u in ex)
        lang_note = '' if 'en' in langs else (' · <b>Solo en castellano</b>' if es else ' · <b>Spanish only</b>')
        rows[L].append(f'''<section class="bankcard" id="{h(s)}"><h2>{h(b0["name"][i])}</h2>
<p class="minor">{"Web de referencia" if es else "Reference website"}: <a href="{h(site)}/" target="_blank" rel="noopener">{h(site.replace("https://", ""))}</a>{lang_note} · <a href="/cuenta/?banco={h(s)}">{"Ir a los exámenes" if es else "Go to the exams"} →</a></p>
<table><thead><tr><th>{"Examen" if es else "Exam"}</th><th>{"Preguntas" if es else "Questions"}</th><th>{"Revisión" if es else "Reviewed by"}</th><th>{"Versión" if es else "Version"}</th></tr></thead><tbody>{"".join(lis)}</tbody></table>
<p class="minor"><b>{"Bloques" if es else "Topic blocks"}:</b> {catli}</p>
<p class="minor"><b>{len(urls)} {"fichas distintas enlazadas desde las correcciones. Ejemplos" if es else "distinct articles linked from the answers. Examples"}:</b> {exli}</p></section>''')
    tot_b += len(banks); tot_q += sum(min(len([q for q in b['questions'] if not q.get('retired')]), 200) for b in banks)
nesp = len(specs)
fmt = lambda n: f'{n:,}'.replace(',', '.')
page = f'''<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#143d46">
<title>Metodología y revisión · Medpedia</title><link rel="canonical" href="https://medpedia.net/metodologia/">
<meta name="description" content="Cómo se elaboran y revisan los exámenes de Medpedia, con la ficha de revisión de cada banco de preguntas.">
<link rel="stylesheet" href="/assets/medpedia.css?v=7"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400;1,6..72,400&display=swap"><link rel="stylesheet" href="/assets/nucleo.css?v=8">
<style>.legal h2{{font-size:26px;letter-spacing:-.01em;margin:0 0 6px}}.legal p,.legal li{{margin:0 0 10px;max-width:760px}}.legal [lang=en]{{display:none}}html[lang=en] .legal [lang=es]{{display:none}}html[lang=en] .legal [lang=en]{{display:block}}
.bankcard{{background:#fff;border:1px solid var(--line);border-radius:14px;padding:22px;margin:16px 0}}.bankcard table{{width:100%;border-collapse:collapse;font-size:14px;margin:10px 0 12px}}.bankcard th,.bankcard td{{text-align:left;padding:7px 8px;border-bottom:1px solid var(--line)}}.bankcard th{{font:500 11px var(--mono,monospace);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}}.toc{{columns:3;font-size:14px;padding-left:18px}}@media(max-width:760px){{.toc{{columns:2}}.bankcard{{padding:16px}}.bankcard table{{font-size:13px}}}}</style>
</head><body>
<header><div class="wrap bar"><a class="brand" href="/">med<span>pedia</span></a><nav class="acc-nav"><a href="/cuenta/" id="acc">Mi cuenta</a></nav>
<div class="lang" aria-label="Idioma / Language"><button id="es" aria-pressed="true">ES</button><button id="en" aria-pressed="false">EN</button></div></div></header>
<main class="acc-main legal"><div class="wrap">
<div lang="es"><p class="eyebrow">MEDPEDIA.NET · METODOLOGÍA</p><h1>Cómo se hacen y se revisan los exámenes</h1>
<p>Medpedia tiene ahora {nesp} especialidades con {tot_b} exámenes y {fmt(tot_q)} preguntas. Todas siguen el mismo método:</p>
<ul><li><b>Escritas a partir de la enciclopedia.</b> Cada pregunta se basa en una ficha publicada de la web de su especialidad y la corrección enlaza a esa ficha, para que puedas comprobar la respuesta en la fuente.</li>
<li><b>Cuatro opciones, una correcta.</b> Tres distractores plausibles, sin «todas las anteriores», con una explicación breve de la respuesta correcta.</li>
<li><b>Sin repeticiones.</b> Las 1.000 preguntas de una especialidad son distintas entre sus 5 exámenes; una comprobación automática lo verifica al generar cada banco.</li>
<li><b>Enlaces comprobados.</b> Antes de publicar, se comprueba que cada enlace lleva a una ficha que existe.</li>
<li><b>Uso de inteligencia artificial.</b> Las preguntas, las explicaciones y su revisión se elaboran con IA (Claude, de Anthropic) a partir de las fichas de cada enciclopedia, con comprobaciones automáticas. El Dr. Alejandro Rosàs Navarro, médico de atención primaria, supervisa el proyecto, decide qué se publica y corrige los errores que se comunican. No hay un comité de especialistas revisando cada pregunta.</li>
<li><b>Versión identificable.</b> Cada banco indica cómo se ha revisado y la fecha de su versión, que verás también al hacer el examen.</li>
<li><b>Correcciones.</b> Si encuentras un error, escribe a <a href="mailto:info@medpedia.net">info@medpedia.net</a>; se corrige y se publica una versión nueva del banco.</li></ul>
<p>Es autoevaluación educativa: no da créditos oficiales ni sustituye la valoración médica individual.</p>
<h2 style="margin-top:30px">Ficha de revisión de cada banco</h2>
<ul class="toc">{"".join(f'<li><a href="#{h(s)}">{h(b[0]["name"][0])}</a></li>' for s,b in sorted(specs.items(), key=lambda kv: kv[1][0]["name"][0]))}</ul>
{"".join(rows["es"])}</div>
<div lang="en"><p class="eyebrow">MEDPEDIA.NET · METHODOLOGY</p><h1>How the exams are written and reviewed</h1>
<p>Medpedia now has {nesp} specialties with {tot_b} exams and {tot_q:,} questions. All follow the same method:</p>
<ul><li><b>Written from the encyclopedia.</b> Each question is based on a published article on its specialty's website, and the answer links to that article so you can check it at the source.</li>
<li><b>Four options, one correct.</b> Three plausible distractors, no «all of the above», and a short explanation of the correct answer.</li>
<li><b>No repeats.</b> A specialty's 1,000 questions are all different across its 5 exams; an automatic check verifies this when each bank is built.</li>
<li><b>Checked links.</b> Before publishing, every link is checked to lead to an existing article.</li>
<li><b>Use of artificial intelligence.</b> Questions, explanations and their review are produced with AI (Claude, by Anthropic) from each encyclopedia\'s articles, with automated checks. Dr. Alejandro Rosàs Navarro, a primary care physician, oversees the project, decides what is published and corrects reported errors. There is no panel of specialists reviewing each question.</li>
<li><b>Identifiable version.</b> Each bank states how it was reviewed and its version date, also shown during the exam.</li>
<li><b>Corrections.</b> If you find a mistake, write to <a href="mailto:info@medpedia.net">info@medpedia.net</a>; it is fixed and a new bank version is published.</li></ul>
<p>This is educational self-assessment: it gives no official credits and does not replace individual medical judgement.</p>
<h2 style="margin-top:30px">Review record for each bank</h2>
<ul class="toc">{"".join(f'<li><a href="#{h(s)}-en">{h(b[0]["name"][1])}</a></li>' for s,b in sorted(specs.items(), key=lambda kv: kv[1][0]["name"][0]))}</ul>
{"".join(r.replace('<section class="bankcard" id="', '<section class="bankcard" id="', 1).replace('" ><h2>', '"><h2>') for r in [re.sub(r'id="([^"]+)"', r'id="\1-en"', x, count=1) for x in rows["en"]])}</div>
</div></main>
<footer><div class="wrap"><div class="footer-bar"><a class="brand" href="/">med<span>pedia</span></a><div class="footer-links"><a href="/aviso-legal/">Aviso legal</a><a href="/condiciones/">Condiciones</a><a href="/privacidad/">Privacidad</a></div></div></div></footer>
<script>(function(){{var l="es";try{{l=localStorage.getItem("mp_lang")==="en"?"en":"es"}}catch(e){{}}
function set(x){{l=x;try{{localStorage.setItem("mp_lang",x)}}catch(e){{}}document.documentElement.lang=x;document.getElementById("es").setAttribute("aria-pressed",x==="es");document.getElementById("en").setAttribute("aria-pressed",x==="en");document.getElementById("acc").textContent=x==="es"?"Mi cuenta":"My account";document.title=(x==="es"?"Metodología y revisión":"Methodology and review")+" · Medpedia";}}
document.getElementById("es").onclick=function(){{set("es")}};document.getElementById("en").onclick=function(){{set("en")}};set(l);}})();</script>
</body></html>
'''
open(out, 'w').write(page)
print(nesp, 'especialidades', tot_b, 'bancos', tot_q, 'preguntas')
