"""Convierte las preguntas q*.txt de una pedia en el banco privado de medpedia.

Uso: python3 build_banco.py <carpeta-preguntas> <web-clonada> <dominio> <id> <nombre> <cats.json> <salida.json> [versión] [revisor]
cats.json: {"clave": ["Nombre ES", "Name EN"], ...}
Las respuestas correctas solo viven en privado/banco/, que el servidor no deja descargar.
"""
import sys, os, re, json, html, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(sys.argv[0])))
from parse import load

src, site, dom, sid, name, cats_f, out = sys.argv[1:8]
version = sys.argv[8] if len(sys.argv) > 8 else __import__("datetime").date.today().isoformat()
reviewer = sys.argv[9] if len(sys.argv) > 9 else ""   # revisión editorial: nombre de quien revisa; la fecha es la versión
# Las preguntas marcadas "retired": true en el banco anterior siguen retiradas (no salen en intentos nuevos,
# pero se conservan para poder reproducir la corrección de intentos antiguos).
old = json.load(open(out, encoding="utf-8")) if os.path.exists(out) else {"questions": []}
retired = {q["id"] for q in old["questions"] if q.get("retired")}
kept = {q["id"]: q for q in old["questions"]}
cats = json.load(open(cats_f, encoding="utf-8"))

# <web-clonada> puede ser también un .json {ref: ["Título ES", "Title EN"]} para webs de una sola página
# (p. ej. Anatomypedia, cuyas láminas son anclas #lamina-<id> con la misma URL en los dos idiomas).
titles = json.load(open(site, encoding="utf-8")) if site.endswith(".json") else None

def page(rel):
    if titles is not None: return None, None
    p = os.path.join(site, rel, "index.html")
    if not os.path.exists(p): return None, None
    s = open(p, encoding="utf-8").read()
    t = re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S)
    en = re.search(r'hreflang="en" href="' + re.escape(dom) + r'/([^"]*)"', s)
    return (re.sub(r"<[^>]+>", "", html.unescape(t.group(1))).strip() if t else rel), (en.group(1) if en else None)

qs = []
for q in load(src):
    t_es, en = page(q["ref"])
    t_en = page(en)[0] if en else None
    if titles is not None:
        t_es, t_en = titles[q["ref"]]
    qid = hashlib.sha1((sid + q["es"]["q"]).encode()).hexdigest()[:10]
    item = {"id": qid, "cat": q["cat"], "lvl": q["lvl"]}
    for L in ("es", "en"):
        item[L] = {"q": q[L]["q"], "o": q[L]["o"], "x": q[L]["x"]}  # o[0] es la correcta
    item["es"]["url"] = dom + "/" + q["ref"]; item["es"]["t"] = t_es or q["ref"]
    item["en"]["url"] = dom + "/" + (en or q["ref"]); item["en"]["t"] = t_en or t_es or q["ref"]
    qs.append(item)
assert len({q["id"] for q in qs}) == len(qs), "ids repetidos"
ids = {q["id"] for q in qs}
for q in qs:
    if q["id"] in retired: q["retired"] = True
for qid, q in kept.items():  # una pregunta que desaparece del origen queda retirada, no borrada
    if qid not in ids: q["retired"] = True; qs.append(q)
lotm = re.match(r"^(.+)-l(\d+)$", sid)  # examen N de la especialidad: <esp>-lN (el examen 1 es <esp>)
extra = {"spec": lotm.group(1), "lot": int(lotm.group(2))} if lotm else {"spec": sid, "lot": 1}
# Ninguna pregunta puede repetirse entre los exámenes de una misma especialidad.
import glob
for f in glob.glob(os.path.join(os.path.dirname(os.path.abspath(out)), "*.json")):
    if os.path.abspath(f) == os.path.abspath(out): continue
    o = json.load(open(f, encoding="utf-8"))
    if not isinstance(o, dict) or "questions" not in o or "id" not in o: continue  # p. ej. cats-*.json
    if o.get("spec", re.sub(r"-l\d+$", "", o["id"])) != extra["spec"]: continue
    seen = {re.sub(r"\W+", " ", q["es"]["q"].lower()).strip() for q in o["questions"]}
    dup = [q["es"]["q"] for q in qs if re.sub(r"\W+", " ", q["es"]["q"].lower()).strip() in seen]
    assert not dup, "preguntas repetidas con %s: %s" % (o["id"], dup[:5])
json.dump({"id": sid, **extra, "version": version, "reviewer": reviewer, "name": name.split("|"), "site": dom, "cats": cats, "questions": qs},
          open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(out, len(qs))
