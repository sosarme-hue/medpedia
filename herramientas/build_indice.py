# Genera el índice del buscador global de la portada de medpedia.net:
#   assets/buscar-es.txt y assets/buscar-en.txt  (.txt porque .htaccess bloquea .json)
# Cada entrada: [web, ruta, título, descripción, apartados (h2/h3), términos clave del texto, sección]
# Los términos clave son las ~24 palabras más características del cuerpo de cada página (TF-IDF),
# así se encuentra una página aunque la palabra buscada no esté en el título.
#
# Uso: python3 herramientas/build_indice.py DIR_SALIDA
#   Lee las webs desde los clones locales indicados en WEBS (carpeta, rama o ref desplegada).
#   Cambia BASE si los clones están en otra carpeta.
import subprocess, re, json, html, sys, math, os, unicodedata, datetime
from collections import Counter

BASE = os.environ.get("PEDIAS", "/home/user")
# (nombre visible, dominio, carpeta del clon, ref desplegada)
WEBS = [
    ("Atención Primaria", "atencionprimaria.org", "atencionprimaria", "origin/main"),
    ("Cardiolopedia", "cardiolopedia.com", "cardiolopedia", "origin/claude/project-thread-tmzlkx"),
    ("Dermatolopedia", "dermatolopedia.org", "sosarme-hue/dermatolopedia", "origin/main"),
    ("Enfermería SI", "enfermeria.si", "enfermeria-si", "origin/main"),
    ("Epidemiopedia", "epidemiopedia.com", "epidemiopedia", "origin/main"),
    ("Farmacos.ai", "farmacos.ai", "fe-farmacos", "HEAD"),
    ("Gastroenteropedia", "gastroenteropedia.com", "gastroenteropedia", "origin/main"),
    ("Geneticapedia", "geneticapedia.com", "geneticapedia", "origin/main"),
    ("Gynecolopedia", "gynecolopedia.com", "gynecolopedia", "origin/main"),
    ("Hematopedia", "hematopedia.com", "hematopedia", "origin/main"),
    ("Hormonapedia", "hormonapedia.com", "hormonapedia", "origin/main"),
    ("Microbiolopedia", "microbiolopedia.com", "microbiolopedia", "origin/main"),
    ("Neurolopedia", "neurolopedia.com", "neurolopedia", "origin/main"),
    ("Oculopedia", "oculopedia.com", "oculopedia", "origin/main"),
    ("Oncolopedia", "oncolopedia.com", "oncolopedia", "origin/main"),
    ("Oralpedia", "oralpedia.org", "oralpedia", "origin/main"),
    ("Orlpedia", "orlpedia.com", "orlpedia", "origin/main"),
    ("Pediatripedia", "pediatripedia.com", "pediatripedia", "origin/main"),
    ("Psycholopedia", "psycholopedia.com", "psycholopedia", "origin/main"),
    ("Pulmonopedia", "pulmonopedia.com", "pulmonopedia", "origin/main"),
    ("Rheumatopedia", "rheumatopedia.com", "rheumatopedia", "origin/main"),
    ("Traumatolopedia", "traumatolopedia.com", "traumatolopedia", "origin/main"),
    ("Uronephropedia", "uronephropedia.com", "uronephropedia", "origin/main"),
]

SKIP = re.compile(r'^(404|aviso-legal|legal|legal-notice|cookies|privacidad|privacy|politica|policy|condiciones|terms|'
                  r'examenes|exams|quiz|test|buscar|search|quien-esta-detras|about|acerca-de|enfoque-editorial|editorial|'
                  r'contacto|contact|google|assets|_|api|cuenta|account|gracias|thanks)')
PAGINATION = re.compile(r'/(page|pagina|p)/\d+/$')
GENERIC_HEADS = set("""en resumen|claves|puntos clave|fuentes|referencias|bibliografia|mas informacion|enlaces|relacionados|
articulos relacionados|tambien te puede interesar|lee tambien|comparte|indice|contenido|in short|key points|keys|sources|
references|further reading|related|related articles|see also|share|contents|summary|resumen|mas en|more in|preguntas frecuentes|
faq|faqs|navegacion|navigation|menu|suscribete|subscribe|aviso|disclaimer|cuando consultar|when to see a doctor""".replace("\n", "").split("|"))
STOP = set("""
a al algo algun alguna algunas alguno algunos ante antes aqui asi aun aunque bajo bien cada casi como con contra cual cuales
cuando cuanto de del desde donde dos el ella ellas ello ellos en entre era eran es esa esas ese eso esos esta estan estas este
esto estos fue fueron ha han hace hacen hacer hasta hay la las le les lo los mas me mientras muy mucho mucha muchos muchas nada ni
no nos o otra otras otro otros para pero poco por porque puede pueden que quien se sea segun ser si sido sin sobre solo son su sus
tambien tan tanto te tiene tienen todo toda todos todas tras tu un una unas uno unos y ya cuya cuyo mismo misma suele suelen
ademas despues durante hacia mediante luego tipo tipos forma parte veces vez caso casos personas persona puede pueden debe deben
the and for are but not you all any can had her was one our out has have been from this that with they will would there their
what which when where who why how into more most other some such than then them these those very also may might much many
each only over under about after before between both during while being because could should does done its it's itself
""".split())

def strip_acc(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")

def norm(s):
    return re.sub(r"[^a-z0-9ñ]+", " ", strip_acc(s.lower()).replace("ñ", "n")).strip()

def text(fragment):
    s = re.sub(r"<[^>]+>", " ", fragment)
    s = html.unescape(s)
    return re.sub(r"\s+", " ", s).strip()

def title_of(t):
    m = re.search(r"<h1[^>]*>(.*?)</h1>", t, re.S) or re.search(r"<title>(.*?)</title>", t, re.S)
    if not m:
        return ""
    s = text(m.group(1))
    return re.split(r"\s[|·–—]\s", s)[0].strip()

def meta_desc(t):
    m = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', t) or \
        re.search(r'<meta\s+content="([^"]*)"\s+name="description"', t)
    return html.unescape(m.group(1)).strip() if m else ""

def body_of(t):
    t = re.sub(r"<(script|style|noscript|svg|template)[^>]*>.*?</\1>", " ", t, flags=re.S | re.I)
    m = re.search(r"<main[^>]*>(.*)</main>", t, re.S | re.I) or re.search(r"<article[^>]*>(.*)</article>", t, re.S | re.I)
    b = m.group(1) if m else t
    b = re.sub(r"<(nav|footer|aside|header|form|dialog)[^>]*>.*?</\1>", " ", b, flags=re.S | re.I)
    return b

def heads_of(b):
    out = []
    for h in re.findall(r"<h[23][^>]*>(.*?)</h[23]>", b, re.S | re.I):
        s = text(h)
        if not s or len(s) > 90 or norm(s) in GENERIC_HEADS:
            continue
        if s not in out:
            out.append(s)
    return out

def batch_read(repo, ref, paths):
    """Lee muchos archivos de git de una vez."""
    p = subprocess.Popen(["git", "-C", repo, "cat-file", "--batch"], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    data, _ = p.communicate("".join(f"{ref}:{x}\n" for x in paths).encode())
    res, i = {}, 0
    for x in paths:
        nl = data.index(b"\n", i)
        head = data[i:nl].split()
        if len(head) < 3 or head[1] == b"missing":
            i = nl + 1
            continue
        size = int(head[2])
        res[x] = data[nl + 1:nl + 1 + size].decode("utf-8", "replace")
        i = nl + 1 + size + 1
    return res

def lang_and_rel(path):
    """Devuelve (idioma, ruta sin prefijo de idioma)."""
    if path.startswith("en/"):
        return "en", path[3:]
    if path.startswith("es/"):
        return "es", path[3:]
    return "es", path

def main(outdir):
    os.makedirs(outdir, exist_ok=True)
    docs = {"es": [], "en": []}
    for wi, (name, dom, folder, ref) in enumerate(WEBS):
        repo = os.path.join(BASE, folder)
        files = subprocess.run(["git", "-C", repo, "ls-tree", "-r", "--name-only", ref],
                               capture_output=True, text=True).stdout.split("\n")
        pages = [f for f in files if f.endswith("index.html")]
        src = batch_read(repo, ref, pages)
        titles = {}
        for f in pages:
            lang, rel = lang_and_rel(f)
            titles[(lang, rel)] = title_of(src.get(f, ""))
        n = Counter()
        for f in pages:
            lang, rel = lang_and_rel(f)
            path = rel[:-len("index.html")]
            if not path or SKIP.match(path) or PAGINATION.search("/" + path):
                continue
            t = src.get(f, "")
            if 'name="robots" content="noindex' in t:
                continue
            ti = title_of(t)
            if not ti or len(ti) > 140:
                continue
            body = body_of(t)
            sec = path.split("/")[0]
            sec_t = titles.get((lang, sec + "/index.html"), "") if path != sec + "/" else ""
            if not sec_t or len(sec_t) > 34:
                sec_t = sec.replace("-", " ").capitalize()
            docs[lang].append({
                "w": wi, "p": "/" + f[:-len("index.html")], "t": ti, "d": meta_desc(t)[:200],
                "h": heads_of(body)[:14], "sec": sec_t, "body": norm(text(body)),
            })
            n[lang] += 1
        print(f"{name}: {n['es']} ES · {n['en']} EN", file=sys.stderr)

    for lang, ds in docs.items():
        # Términos característicos (TF-IDF) del cuerpo de cada página
        df = Counter()
        toks = []
        for d in ds:
            w = [x for x in d["body"].split() if len(x) >= 4 and x not in STOP and not x.isdigit()]
            toks.append(w)
            df.update(set(w))
        N = len(ds) or 1
        # Apartados de plantilla (los que se repiten en muchas páginas) no aportan: fuera
        hf = Counter(norm(h) for d in ds for h in set(d["h"]))
        common = {h for h, c in hf.items() if c > max(25, N * 0.01)}
        secs, out = [], []
        for d, w in zip(ds, toks):
            d["h"] = [h for h in d["h"] if norm(h) not in common]
            seen = set(norm(d["t"] + " " + d["d"] + " " + " ".join(d["h"])).split())
            tf = Counter(w)
            score = {k: (1 + math.log(v)) * math.log(N / df[k]) for k, v in tf.items()
                     if k not in seen and df[k] < N * 0.25 and len(k) <= 18 and not re.search(r"\d", k)}
            terms = " ".join(k for k, _ in sorted(score.items(), key=lambda kv: -kv[1])[:18])
            if d["sec"] not in secs:
                secs.append(d["sec"])
            out.append([d["w"], d["p"], d["t"], d["d"], " · ".join(d["h"])[:220], terms, secs.index(d["sec"])])
        data = {"v": datetime.date.today().isoformat(), "s": [[n, dom] for n, dom, _, _ in WEBS], "c": secs, "e": out}
        fn = os.path.join(outdir, f"buscar-{lang}.txt")
        with open(fn, "w") as fh:
            json.dump(data, fh, ensure_ascii=False, separators=(",", ":"))
        print(f"{fn}: {len(out)} páginas, {os.path.getsize(fn)//1024} KB", file=sys.stderr)

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "assets")
