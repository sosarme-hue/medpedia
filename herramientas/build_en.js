// Genera en/index.html: la portada en inglés con URL propia (/en/), con el texto estático ya en inglés
// para buscadores y para quien no ejecute JavaScript. El JavaScript es el mismo: detecta /en/ y usa inglés.
// Uso: node herramientas/build_en.js   (desde la raíz del repo, después de cambiar index.html)
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
let s = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const m = s.match(/const TXT=(\{[\s\S]*?\n\});/);
const TXT = vm.runInNewContext('(' + m[1] + ')');
const E = TXT.en;
const esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
let miss = [];
s = s.replace(/(<([a-z0-9]+)\b[^>]*\bdata-t="([a-z0-9]+)"[^>]*>)([^<]*)(<\/\2>)/g, (all, open, tag, k, txt, close) => {
  if (E[k] === undefined) { miss.push(k); return all; }
  return open + esc(E[k]) + close;
});
// títulos con <br> dentro
s = s.replace(/(<(h1|h2|h3)\b[^>]*\bdata-t="([a-z0-9]+)"[^>]*>)([^<]*<br>[^<]*)(<\/\2>)/g, (all, o, tag, k, txt, c) => E[k] ? o + esc(E[k]) + c : all);
const FIX = [['<b id="demoSpec">Cardiología</b>', '<b id="demoSpec">Cardiology</b>'], ['Muestra sin registro · 1 de 26', 'No sign-up sample · 1 of 26'],
  ['26 especialidades · 130 exámenes · 26.000 preguntas', '26 specialties · 130 exams · 26,000 questions'],
  ['alt="Primera página del PDF de un examen de Oncología"', 'alt="First page of an Oncology exam PDF"'], ['alt="Página del PDF de respuestas razonadas"', 'alt="Page of the reasoned answers PDF"'],
  ['alt="Historial de resultados en Mi cuenta"', 'alt="Results history in My account"'], ['oncologia-examen-es.png', 'oncologia-examen-en.png'], ['oncologia-respuestas-es.png', 'oncologia-respuestas-en.png'],
  ['historial-es.png', 'historial-en.png'], [/oncologia-es\.pdf/g, 'oncologia-en.pdf'], ['<noscript><p class="noscript">Activa JavaScript para cambiar de idioma, filtrar el directorio y realizar la muestra. / Enable JavaScript', '<noscript><p class="noscript">Enable JavaScript']];
for (const [x, y] of FIX) { if (typeof x === 'string' && !s.includes(x)) miss.push(x.slice(0, 30)); s = s.replace(x, y); }
s = s.replace('<html lang="es">', '<html lang="en">');
s = s.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Test your knowledge with 26,000 multiple-choice questions across 26 medical specialties, with explanations and linked encyclopedias. Free practice test, no sign-up.">');
s = s.replace(/<title>[^<]*<\/title>/, '<title>Medicine quiz: 26,000 questions across 26 specialties · Medpedia</title>');
s = s.replace('<link rel="canonical" href="https://medpedia.net/">', '<link rel="canonical" href="https://medpedia.net/en/">');
s = s.replace('<button id="es" aria-pressed="true">ES</button><button id="en" aria-pressed="false">EN</button>', '<button id="es" aria-pressed="false">ES</button><button id="en" aria-pressed="true">EN</button>');
s = s.replace('placeholder="Busca una enfermedad, prueba, fármaco o especialidad…"', 'placeholder="Search a condition, test, drug or specialty…"');
s = s.replace('<option value="all">Todas las webs', '<option value="all">' + E.all).replace('<option value="linked">Webs publicadas', '<option value="linked">' + E.linked).replace('<option value="planned">En preparación', '<option value="planned">' + E.planned);
s = s.replace(/href="\/especialidades\/"/g, 'href="/en/specialties/"');
s = s.replace('aria-label="Webs de la red Medpedia"', 'aria-label="Medpedia network websites"');
fs.mkdirSync(path.join(root, 'en'), {recursive: true});
fs.writeFileSync(path.join(root, 'en', 'index.html'), s);
console.log('en/index.html', s.length, 'bytes', miss.length ? 'sin traducción: ' + [...new Set(miss)].join(',') : '');
