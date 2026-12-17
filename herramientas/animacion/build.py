# Genera assets/anim/{es,en}.html (franja animada de la portada) a partir de tpl.html.
# Uso: python3 herramientas/animacion/build.py   (desde la raíz del repo)
import json, os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TPL = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tpl.html'), encoding='utf-8').read()
idx = open(os.path.join(R, 'index.html'), encoding='utf-8').read()
SITES = json.loads(re.search(r'const SITES=(\[.*?\]\]);', idx).group(1))
ICON = {'enfermeria.si': 'enfermeria', 'farmacos.ai': 'farmacos', 'atencionprimaria.org': 'atencionprimaria'}
CF = ['cardiolopedia.com', 'neurolopedia.com', 'pediatripedia.com', 'gynecolopedia.com', 'oncolopedia.com', 'hematopedia.com']

def mix(h, f):
    c = [int(h[i:i + 2], 16) for i in (1, 3, 5)]
    return '#%02x%02x%02x' % tuple(int(v + (255 - v) * f) for v in c)

def sites(lang):
    out = []
    for name, dom, es, en, *_ in SITES:
        ico = ICON.get(dom, dom.split('.')[0])
        svg = open(os.path.join(R, 'assets/webs', ico + '.svg'), encoding='utf-8').read()
        col = re.search(r'fill="(#[0-9a-fA-F]{6})"', svg).group(1)
        out.append({'name': name, 'domain': dom, 'spec': es if lang == 'es' else en, 'ico': f'../webs/{ico}.svg',
                    'color': col, 'c2': mix(col, .25), 'tint': f'{mix(col, .72)},{mix(col, .85)},#ffffff', 'cf': dom in CF})
    return out

LOGO = '<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="22" fill="#102848"/><path d="M38 14 H62 V38 H86 V62 H62 V86 H38 V62 H14 V38 H38 Z" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M18 50 H36 L42 38 L50 66 L57 32 L63 50 H82" fill="none" stroke="#5f9bff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>'

T = {
 'es': dict(loc='es-ES', s1='Conecta el conocimiento.<br>Comprueba lo que sabes.', s2='¿Cuánto sabes<br>de <em>medicina?</em>',
  s3tag='Preguntas tipo test', s3sub='25 especialidades · 125 exámenes · respuestas razonadas',
  s4tag='Una red · 25 especialidades', s4='Cada especialidad,<br>con su enciclopedia.', cardlab='Enciclopedia',
  s5tag='Cómo funciona', phspec='Cardiología',
  phq='Varón de 64 años con dolor torácico opresivo de 40 minutos. ¿Qué prueba pides primero?',
  pha='Radiografía de tórax', phb='Ecocardiograma', phc='ECG de 12 derivaciones', phd='Troponina a las 6 horas',
  phx='El ECG en los primeros 10 minutos identifica un infarto con elevación del ST.', phlink='Leer en Cardiolopedia →', phbadge='Guardado en tu historial',
  s6='Empieza gratis.<br><em>Sigue con todo el banco.</em>', s6p='Examen de 10 preguntas', s6small='Sin registro · corrección explicada',
  s6note='Suscripción anual: 45 € · 25.000 preguntas · renovación manual, sin cobros automáticos',
  s7='Enciclopedias médicas<br>y autoevaluación.', s7cta='Probar un examen gratis →',
  tick='25 especialidades · Respuestas razonadas · Enciclopedias conectadas', pause='Pausa', play='Seguir', replay='Repetir',
  STEPS=[['Elige','Especialidad, examen y tema'], ['Responde','Casos clínicos tipo test'], ['Corrige','Cada respuesta, razonada'], ['Profundiza','Enlace a la enciclopedia'], ['Repasa','Tu historial y tus errores']],
  CHIPS=['Caso clínico', 'Respuesta razonada', 'Examen en PDF', 'ES · EN']),
 'en': dict(loc='en-GB', s1='Connect knowledge.<br>Test what you know.', s2='How much do you<br>know about <em>medicine?</em>',
  s3tag='Multiple-choice questions', s3sub='25 specialties · 125 exams · reasoned answers',
  s4tag='One network · 25 specialties', s4='Every specialty,<br>with its encyclopedia.', cardlab='Encyclopedia',
  s5tag='How it works', phspec='Cardiology',
  phq='A 64-year-old man with crushing chest pain for 40 minutes. Which test do you order first?',
  pha='Chest X-ray', phb='Echocardiogram', phc='12-lead ECG', phd='Troponin at 6 hours',
  phx='An ECG within 10 minutes identifies an ST-elevation myocardial infarction.', phlink='Read on Cardiolopedia →', phbadge='Saved to your history',
  s6='Start for free.<br><em>Unlock the full bank.</em>', s6p='10-question exam', s6small='No sign-up · explained answers',
  s6note='Annual subscription: €45 · 25,000 questions · manual renewal, no automatic charges',
  s7='Medical encyclopedias<br>and self-assessment.', s7cta='Try a free exam →',
  tick='25 specialties · Reasoned answers · Linked encyclopedias', pause='Pause', play='Play', replay='Replay',
  STEPS=[['Choose','Specialty, exam and topic'], ['Answer','Clinical-case questions'], ['Review','Every answer explained'], ['Go deeper','Link to the encyclopedia'], ['Revise','Your history and mistakes']],
  CHIPS=['Clinical case', 'Reasoned answer', 'PDF exam', 'ES · EN']),
}

os.makedirs(os.path.join(R, 'assets/anim'), exist_ok=True)
for lang, d in T.items():
    s = TPL.replace('{{lang}}', lang).replace('{{LOGO}}', LOGO)
    s = s.replace('{{SITES}}', json.dumps(sites(lang), ensure_ascii=False))
    for k in ('STEPS', 'CHIPS'):
        s = s.replace('{{%s}}' % k, json.dumps(d.pop(k), ensure_ascii=False))
    for k, v in d.items():
        s = s.replace('{{%s}}' % k, v)
    left = re.findall(r'\{\{\w+\}\}', s)
    assert not left, left
    open(os.path.join(R, f'assets/anim/{lang}.html'), 'w', encoding='utf-8').write(s)
    print(lang, len(s))
