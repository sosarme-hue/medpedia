#!/usr/bin/env python3
"""Genera los PDF descargables de un banco de medpedia (solo para suscriptores).

Uso: python3 build_pdf.py privado/banco/<id>.json privado/pdf/
Crea, para ES y EN:
  <id>-examen-<lang>.pdf      todas las preguntas del lote, con 4 opciones (A-D) y hoja de respuestas
  <id>-respuestas-<lang>.pdf  la letra correcta de cada pregunta, la explicación y la ficha para repasar
El orden de las opciones es fijo (depende del id de la pregunta), así que examen y respuestas siempre coinciden.
"""
import json, os, random, sys
from xml.sax.saxutils import escape
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, KeepTogether, Table, TableStyle, PageBreak

FD = "/usr/share/fonts/truetype/dejavu/"
pdfmetrics.registerFont(TTFont("DV", FD + "DejaVuSans.ttf"))
pdfmetrics.registerFont(TTFont("DVB", FD + "DejaVuSans-Bold.ttf"))
pdfmetrics.registerFont(TTFont("DVS", FD + "DejaVuSerif.ttf"))
pdfmetrics.registerFontFamily("DV", normal="DV", bold="DVB", italic="DV", boldItalic="DVB")
INK, TEAL, MUTED = HexColor("#173b44"), HexColor("#006f70"), HexColor("#506970")
st = lambda name, **k: ParagraphStyle(name, fontName=k.pop("font", "DV"), textColor=k.pop("color", INK), **k)
H1 = st("h1", font="DVS", fontSize=20, leading=24, spaceAfter=4)
SUB = st("sub", fontSize=9, leading=12, color=MUTED, spaceAfter=10)
H2 = st("h2", font="DVB", fontSize=11.5, leading=15, color=TEAL, spaceBefore=10, spaceAfter=6)
Q = st("q", font="DVB", fontSize=9.5, leading=12.5, spaceAfter=2)
O = st("o", fontSize=9, leading=11.8, leftIndent=14)
X = st("x", fontSize=8.5, leading=11.5, color=MUTED, leftIndent=14, spaceAfter=7)
SM = st("sm", fontSize=8, leading=10, color=MUTED)

TX = {
    "es": {"exam": "Preguntas", "answers": "Respuestas", "lot": "Examen", "q": "preguntas", "ver": "Versión", "rev": "Revisión",
           "sheet": "Hoja de respuestas", "key": "Respuestas correctas", "expl": "Explicaciones", "review": "Repasa",
           "foot": "Medpedia.net · Autoevaluación educativa para suscriptores. No sustituye el juicio clínico. Uso personal; no redistribuir.",
           "how": "Cada pregunta tiene una sola respuesta correcta. Anota tu letra en la hoja de respuestas del final y corrígela con el PDF de respuestas."},
    "en": {"exam": "Questions", "answers": "Answers", "lot": "Exam", "q": "questions", "ver": "Version", "rev": "Reviewed by",
           "sheet": "Answer sheet", "key": "Answer key", "expl": "Explanations", "review": "Review",
           "foot": "Medpedia.net · Educational self-assessment for subscribers. It does not replace clinical judgement. Personal use only; do not redistribute.",
           "how": "Each question has a single correct answer. Write your letter on the answer sheet at the end and check it with the answers PDF."},
}

def order(qid):
    o = [0, 1, 2, 3]; random.Random(qid).shuffle(o); return o  # o[0] del banco es la correcta

def build(bank_f, out_dir):
    B = json.load(open(bank_f, encoding="utf-8"))
    qs = [q for q in B["questions"] if not q.get("retired")]
    lot = B.get("lot", 1)
    os.makedirs(out_dir, exist_ok=True)
    for L, li in (("es", 0), ("en", 1)):
        T = TX[L]
        cats = [k for k in B["cats"] if any(q["cat"] == k for q in qs)]
        title = "%s · %s %d" % (B["name"][li], T["lot"], lot)
        sub = "%d %s · %s %s%s" % (len(qs), T["q"], T["ver"], B.get("version", ""), (" · %s: %s" % (T["rev"], B["reviewer"])) if B.get("reviewer") else "")

        def footer(c, d):
            c.saveState(); c.setFont("DV", 7); c.setFillColor(MUTED)
            c.drawString(18 * mm, 10 * mm, T["foot"]); c.drawRightString(A4[0] - 18 * mm, 10 * mm, str(d.page)); c.restoreState()

        def doc(kind):
            p = os.path.join(out_dir, "%s-%s-%s.pdf" % (B["id"], "examen" if kind == "exam" else "respuestas", L))
            return p, SimpleDocTemplate(p, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=16 * mm, bottomMargin=18 * mm,
                                        title="%s · %s" % (title, T[kind]), author="Medpedia.net")

        # Examen
        p, d = doc("exam"); s = [Paragraph(escape(title), H1), Paragraph(escape(T["exam"]) + " · " + escape(sub), SUB), Paragraph(escape(T["how"]), SM)]
        n = 0
        for k in cats:
            s.append(Paragraph(escape(B["cats"][k][li]), H2))
            for q in (q for q in qs if q["cat"] == k):
                n += 1; lq = q[L]
                s.append(KeepTogether([Paragraph("%d. %s" % (n, escape(lq["q"])), Q)] +
                                      [Paragraph("%s) %s" % ("ABCD"[i], escape(lq["o"][j])), O) for i, j in enumerate(order(q["id"]))] + [Spacer(1, 6)]))
        s += [PageBreak(), Paragraph(escape(T["sheet"]), H2)]
        cells = ["%d.  A  B  C  D" % (i + 1) for i in range(n)]
        cols = 4; per = -(-n // cols)
        grid = [[cells[c * per + r] if c * per + r < n else "" for c in range(cols)] for r in range(per)]
        t = Table(grid, colWidths=[43 * mm] * cols); t.setStyle(TableStyle([("FONT", (0, 0), (-1, -1), "DV", 8), ("TEXTCOLOR", (0, 0), (-1, -1), INK), ("BOTTOMPADDING", (0, 0), (-1, -1), 1.5), ("TOPPADDING", (0, 0), (-1, -1), 1.5)]))
        s.append(t); d.build(s, onFirstPage=footer, onLaterPages=footer)

        # Respuestas
        p, d = doc("answers"); s = [Paragraph(escape(title), H1), Paragraph(escape(T["answers"]) + " · " + escape(sub), SUB), Paragraph(escape(T["key"]), H2)]
        letters, n = [], 0
        for k in cats:
            for q in (q for q in qs if q["cat"] == k):
                n += 1; letters.append("%d. %s" % (n, "ABCD"[order(q["id"]).index(0)]))
        cols = 8; per = -(-n // cols)
        grid = [[letters[c * per + r] if c * per + r < n else "" for c in range(cols)] for r in range(per)]
        t = Table(grid, colWidths=[21.5 * mm] * cols); t.setStyle(TableStyle([("FONT", (0, 0), (-1, -1), "DVB", 8.5), ("TEXTCOLOR", (0, 0), (-1, -1), INK), ("BOTTOMPADDING", (0, 0), (-1, -1), 1.5), ("TOPPADDING", (0, 0), (-1, -1), 1.5)]))
        s += [t, PageBreak(), Paragraph(escape(T["expl"]), H2)]
        n = 0
        for k in cats:
            s.append(Paragraph(escape(B["cats"][k][li]), H2))
            for q in (q for q in qs if q["cat"] == k):
                n += 1; lq = q[L]; c = order(q["id"]).index(0)
                s.append(KeepTogether([Paragraph("%d. %s" % (n, escape(lq["q"])), Q),
                                       Paragraph("<b>%s) %s</b>" % ("ABCD"[c], escape(lq["o"][0])), O),
                                       Paragraph("%s %s: <link href=\"%s\" color=\"#006f70\">%s</link>" % (escape(lq["x"]), T["review"], escape(lq["url"]), escape(lq["t"])), X)]))
        d.build(s, onFirstPage=footer, onLaterPages=footer)
    print(B["id"], len(qs), "preguntas → PDF ES/EN")

if __name__ == "__main__":
    build(sys.argv[1], sys.argv[2])
