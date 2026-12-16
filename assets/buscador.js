/* Buscador global de la red Medpedia.
   Busca en todas las páginas de todas las webs (índice en /assets/buscar-es.txt y buscar-en.txt,
   generado por herramientas/build_indice.py). Todo se ejecuta en el navegador.
   Qué hace:
   - Título, descripción, apartados y palabras clave del texto de cada página, con pesos distintos.
   - Prefijos («diabet» encuentra diabetes), plurales, sin tildes ni mayúsculas.
   - Tolera erratas («alzeimer», «metformia») y propone «¿Quisiste decir…?».
   - Sinónimos médicos frecuentes (infarto / ataque al corazón, ictus / derrame cerebral…).
   - Frases exactas entre comillas y exclusiones con un guion delante (-niños).
   - Sugerencias al escribir y página de resultados con filtros por web y por sección. */
(function () {
  "use strict";
  const V = "20261216";
  const TX = {
    es: {
      ph: "Busca en toda la red: enfermedades, fármacos, pruebas, síntomas…",
      label: "Buscar en toda la red Medpedia",
      btn: "Buscar",
      hint: (n, w) => n ? `${fmt(n, "es")} artículos de ${w} enciclopedias médicas` : "Todas las enciclopedias médicas de la red",
      loading: "Cargando el índice de búsqueda…",
      err: "No se ha podido cargar la búsqueda. Inténtalo de nuevo en unos segundos.",
      none: q => `No hemos encontrado nada para «${q}».`,
      noneTip: "Prueba con menos palabras, con otra forma de decirlo o revisa la ortografía.",
      count: (n, q) => `${fmt(n, "es")} ${n === 1 ? "resultado" : "resultados"} para «${q}»`,
      partial: "No hay páginas con todas las palabras. Te mostramos las que contienen alguna.",
      dym: "¿Quisiste decir",
      corrected: (a, b) => `Mostramos resultados para «${b}» en lugar de «${a}».`,
      all: "Todas",
      webs: "Webs",
      secs: "Secciones",
      more: "Ver más resultados",
      seeAll: n => `Ver los ${fmt(n, "es")} resultados →`,
      close: "Cerrar la búsqueda",
      heads: "En la página:",
      specialty: "Enciclopedia",
      tips: "Consejos: usa comillas para una frase exacta (\"dolor torácico\") y un guion para excluir una palabra (asma -niños).",
      examples: "Por ejemplo:",
      ex: ["infarto", "metformina", "alzheimer", "otitis", "anemia ferropénica", "ictus"],
      title: "Buscar en la red Medpedia",
    },
    en: {
      ph: "Search the whole network: diseases, drugs, tests, symptoms…",
      label: "Search the whole Medpedia network",
      btn: "Search",
      hint: (n, w) => n ? `${fmt(n, "en")} articles from ${w} medical encyclopaedias` : "All the medical encyclopaedias in the network",
      loading: "Loading the search index…",
      err: "Search could not be loaded. Please try again in a few seconds.",
      none: q => `Nothing found for “${q}”.`,
      noneTip: "Try fewer words, another way of saying it, or check the spelling.",
      count: (n, q) => `${fmt(n, "en")} ${n === 1 ? "result" : "results"} for “${q}”`,
      partial: "No page has every word. Showing pages that contain some of them.",
      dym: "Did you mean",
      corrected: (a, b) => `Showing results for “${b}” instead of “${a}”.`,
      all: "All",
      webs: "Websites",
      secs: "Sections",
      more: "Show more results",
      seeAll: n => `See all ${fmt(n, "en")} results →`,
      close: "Close search",
      heads: "On the page:",
      specialty: "Encyclopaedia",
      tips: "Tips: use quotes for an exact phrase (\"chest pain\") and a minus sign to exclude a word (asthma -children).",
      examples: "For example:",
      ex: ["heart attack", "metformin", "alzheimer", "otitis", "iron deficiency anaemia", "stroke"],
      title: "Search the Medpedia network",
    },
  };

  /* Sinónimos: cada grupo son formas equivalentes (ya normalizadas: sin tildes, minúsculas). */
  const SYN = [
    ["infarto", "ataque al corazon", "ataque cardiaco", "iam", "infarto de miocardio"],
    ["heart attack", "myocardial infarction", "mi", "infarction"],
    ["ictus", "derrame cerebral", "accidente cerebrovascular", "acv", "embolia cerebral", "apoplejia"],
    ["stroke", "cerebrovascular accident", "cva", "brain attack"],
    ["hipertension", "tension alta", "presion alta", "hta", "presion arterial alta"],
    ["hypertension", "high blood pressure"],
    ["hipotension", "tension baja", "presion baja"],
    ["diabetes", "azucar alto", "azucar en sangre", "glucosa alta", "hiperglucemia"],
    ["cancer", "tumor", "tumor maligno", "neoplasia", "oncologia"],
    ["cancer", "tumour", "tumor", "neoplasm", "malignancy"],
    ["rinon", "renal", "nefro"], ["kidney", "renal"],
    ["corazon", "cardiaco", "cardio"], ["heart", "cardiac"],
    ["pulmon", "pulmonar"], ["lung", "pulmonary"],
    ["higado", "hepatico", "hepatitis"], ["liver", "hepatic"],
    ["cerebro", "cerebral", "encefalo"], ["brain", "cerebral"],
    ["estomago", "gastrico"], ["stomach", "gastric"],
    ["piel", "cutaneo", "dermatologico"], ["skin", "cutaneous", "dermatological"],
    ["ojo", "ocular", "oftalmologico", "vista"], ["eye", "ocular", "eyesight", "vision"],
    ["oido", "otico", "auditivo"], ["ear", "otic", "hearing"],
    ["hueso", "oseo"], ["bone", "osseous"],
    ["sangre", "hematico", "hemato"], ["blood", "haematological", "hematological"],
    ["dientes", "dental", "diente", "muela", "muelas"], ["teeth", "tooth", "dental"],
    ["embarazo", "gestacion", "embarazada", "gestante"], ["pregnancy", "pregnant", "gestation"],
    ["nino", "ninos", "infantil", "pediatrico", "bebe", "lactante"], ["child", "children", "paediatric", "pediatric", "infant", "baby"],
    ["anciano", "mayores", "personas mayores", "geriatrico", "vejez"], ["elderly", "older adults", "geriatric"],
    ["dolor de cabeza", "cefalea", "jaqueca", "migrana"], ["headache", "migraine", "cephalalgia"],
    ["fiebre", "temperatura alta", "febril"], ["fever", "pyrexia", "high temperature"],
    ["tos", "toser"], ["cough"],
    ["gripe", "influenza", "gripal"], ["flu", "influenza"],
    ["resfriado", "catarro", "constipado"], ["cold", "common cold"],
    ["alzheimer", "demencia"], ["dementia", "alzheimer"],
    ["depresion", "depresivo", "tristeza"], ["depression", "depressive"],
    ["ansiedad", "angustia", "nervios"], ["anxiety", "panic"],
    ["colesterol", "hipercolesterolemia", "dislipemia", "lipidos"], ["cholesterol", "hypercholesterolaemia", "dyslipidaemia", "lipids"],
    ["anemia", "anaemia"], ["anaemia", "anemia"],
    ["vih", "sida", "hiv", "aids"], ["hiv", "aids"],
    ["tuberculosis", "tb", "tisis"],
    ["epoc", "enfermedad pulmonar obstructiva cronica", "bronquitis cronica", "enfisema"], ["copd", "chronic obstructive pulmonary disease", "emphysema"],
    ["asma", "asmatico"], ["asthma", "asthmatic"],
    ["artrosis", "osteoartritis", "desgaste articular"], ["osteoarthritis", "arthrosis"],
    ["artritis", "reuma", "reumatismo"], ["arthritis", "rheumatism"],
    ["osteoporosis", "huesos fragiles"],
    ["obesidad", "sobrepeso"], ["obesity", "overweight"],
    ["tiroides", "tiroideo", "hipotiroidismo", "hipertiroidismo"], ["thyroid", "hypothyroidism", "hyperthyroidism"],
    ["vacuna", "vacunas", "vacunacion", "inmunizacion"], ["vaccine", "vaccines", "vaccination", "immunisation", "immunization"],
    ["antibiotico", "antibioticos", "antimicrobiano"], ["antibiotic", "antibiotics", "antimicrobial"],
    ["efectos secundarios", "efectos adversos", "reacciones adversas"], ["side effects", "adverse effects", "adverse reactions"],
    ["analgesico", "calmante", "para el dolor"], ["painkiller", "analgesic"],
    ["paracetamol", "acetaminofen", "acetaminofeno"], ["paracetamol", "acetaminophen"],
    ["ibuprofeno", "aine", "antiinflamatorio"], ["ibuprofen", "nsaid", "anti inflammatory"],
    ["aspirina", "acido acetilsalicilico", "aas"], ["aspirin", "acetylsalicylic acid"],
    ["sintrom", "acenocumarol", "anticoagulante"], ["warfarin", "anticoagulant"],
    ["analisis de sangre", "analitica", "hemograma"], ["blood test", "full blood count", "blood count"],
    ["electrocardiograma", "ecg", "electro"], ["electrocardiogram", "ecg", "ekg"],
    ["resonancia", "resonancia magnetica", "rm", "rmn"], ["mri", "magnetic resonance"],
    ["tac", "tc", "escaner", "tomografia"], ["ct", "ct scan", "computed tomography"],
    ["ecografia", "eco", "ultrasonido"], ["ultrasound", "sonography", "scan"],
    ["radiografia", "rayos x", "rx", "placa"], ["x ray", "xray", "radiograph"],
    ["mareo", "vertigo", "desequilibrio"], ["dizziness", "vertigo"],
    ["diarrea", "gastroenteritis"], ["diarrhoea", "diarrhea", "gastroenteritis"],
    ["estrenimiento", "estrenido"], ["constipation"],
    ["acidez", "ardor", "reflujo", "erge"], ["heartburn", "reflux", "gord", "gerd"],
    ["insomnio", "no puedo dormir", "dormir mal"], ["insomnia", "sleeplessness"],
    ["convulsion", "convulsiones", "epilepsia", "crisis epileptica"], ["seizure", "seizures", "epilepsy", "fit"],
    ["infeccion de orina", "infeccion urinaria", "cistitis", "itu"], ["urinary tract infection", "uti", "cystitis"],
    ["sarampion"], ["measles"], ["varicela"], ["chickenpox", "varicella"],
    ["covid", "covid 19", "coronavirus", "sars cov 2"],
    ["parkinson", "parkinsonismo"], ["esclerosis multiple", "em"], ["multiple sclerosis", "ms"],
    ["sindrome de down", "trisomia 21"], ["down syndrome", "trisomy 21"],
    ["autismo", "tea", "trastorno del espectro autista"], ["autism", "asd", "autism spectrum disorder"],
    ["tdah", "hiperactividad", "deficit de atencion"], ["adhd", "attention deficit", "hyperactivity"],
  ];

  const STOP = new Set(("a al ante con contra de del desde el en entre hacia hasta la las lo los para por que se sin sobre su sus un una unos unas y o e u mi me te tu es son como cual cuales cuando donde porque the of and or in on for to with by from an is are what how why which my").split(" "));

  /* Palabras de intención («tratamiento», «síntomas»…): suman si aparecen, pero no son obligatorias,
     porque casi todas las fichas tienen esos apartados aunque el índice no los guarde. */
  const SOFT = new Set(("tratamiento tratamientos tratar sintomas sintoma signos causas causa diagnostico diagnosticar prevencion prevenir " +
    "pronostico efectos efecto secundarios secundario adversos adverso dosis cura curar definicion tipos complicaciones riesgo riesgos factores " +
    "informacion guia todo sobre " +
    "treatment treatments treat symptoms symptom signs causes cause diagnosis diagnose prevention prevent prognosis side effects effect " +
    "adverse dose dosage cure definition types complications risk risks factors information guide about everything").split(" "));

  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]+/g, " ").replace(/ñ/g, "n").trim();
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  const fmt = (n, lang) => lang === "es" ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".") : Number(n).toLocaleString("en-GB");
  const curLang = () => (document.documentElement.lang || "es").slice(0, 2) === "en" ? "en" : "es";
  const T = () => TX[curLang()];

  /* ---------- Índice ---------- */
  const IDX = {};      // lang -> {docs, sites, secs, vocab, n}
  const LOADING = {};
  let SITES_EXTRA = [];   // [nombre, dominio, especialidad ES, especialidad EN] de la portada

  function load(lang) {
    if (IDX[lang]) return Promise.resolve(IDX[lang]);
    if (LOADING[lang]) return LOADING[lang];
    LOADING[lang] = fetch("/assets/buscar-" + lang + ".txt?v=" + V).then(r => {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(d => {
      const vocab = new Map();
      const add = (s, w) => { for (const x of s.split(" ")) if (x.length > 2) vocab.set(x, (vocab.get(x) || 0) + w); };
      const docs = d.e.map((e, i) => {
        const site = d.s[e[0]];
        const doc = {
          i, w: e[0], site: site[0], dom: site[1], p: e[1], t: e[2], d: e[3], h: e[4], sec: d.c[e[6]] || "",
          nt: " " + norm(e[2]) + " ", nd: " " + norm(e[3]) + " ", nh: " " + norm(e[4]) + " ", nk: " " + e[5] + " ",
          ns: " " + norm(site[0] + " " + (d.c[e[6]] || "")) + " ",
        };
        add(doc.nt, 5); add(doc.nh, 2); add(doc.nd, 1); add(doc.nk, 1);
        return doc;
      });
      const vlist = [...vocab.keys()];
      IDX[lang] = { docs, sites: d.s, secs: d.c, vocab, vlist, n: docs.length };
      return IDX[lang];
    }).catch(err => { delete LOADING[lang]; throw err; });
    return LOADING[lang];
  }

  /* ---------- Erratas ---------- */
  function dist(a, b, max) {
    // Damerau-Levenshtein (transposiciones) con corte temprano
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > max) return max + 1;
    let prev2 = null, prev = Array.from({ length: lb + 1 }, (_, j) => j);
    for (let i = 1; i <= la; i++) {
      const cur = [i];
      let rowMin = i;
      for (let j = 1; j <= lb; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
        cur[j] = v;
        if (v < rowMin) rowMin = v;
      }
      if (rowMin > max) return max + 1;
      prev2 = prev; prev = cur;
    }
    return prev[lb];
  }
  function hasPrefix(ix, tok) {
    for (const w of ix.vlist) if (w.startsWith(tok)) return true;
    return false;
  }
  function fuzzy(ix, tok) {
    const max = tok.length >= 8 ? 2 : 1;
    let best = [], bd = max + 1;
    for (const w of ix.vlist) {
      if (Math.abs(w.length - tok.length) > max) continue;
      const dd = dist(tok, w, max);
      if (dd > max) continue;
      if (dd < bd) { bd = dd; best = [w]; } else if (dd === bd) best.push(w);
    }
    best.sort((a, b) => ix.vocab.get(b) - ix.vocab.get(a));
    return best.slice(0, 3);
  }

  /* ---------- Consulta ---------- */
  function synonymsOf(tok, phraseQ) {
    const out = new Set();
    for (const g of SYN) {
      if (g.includes(tok) || (phraseQ && g.includes(phraseQ))) g.forEach(x => out.add(x));
    }
    out.delete(tok);
    return [...out];
  }
  function stemVariants(t) {
    const v = [t];
    if (t.length > 4 && t.endsWith("es")) v.push(t.slice(0, -2));
    if (t.length > 3 && t.endsWith("s")) v.push(t.slice(0, -1));
    return v;
  }

  function parse(raw, ix) {
    const phrases = [], excl = [];
    let rest = raw.replace(/"([^"]+)"|“([^”]+)”|«([^»]+)»/g, (_, a, b, c) => { const p = norm(a || b || c); if (p) phrases.push(p); return " "; });
    rest = rest.replace(/(^|\s)-(\S+)/g, (_, s, w) => { const n = norm(w); if (n) excl.push(n); return " "; });
    const qn = norm(rest);
    let toks = qn.split(" ").filter(Boolean);
    const content = toks.filter(t => !STOP.has(t));
    if (content.length) toks = content;
    const corrections = [];
    const groups = toks.map(t => {
      const alts = new Set(stemVariants(t));
      let fuzzyAlts = [];
      if (ix && t.length >= 4 && !/^\d+$/.test(t) && !hasPrefix(ix, t) && !(t.endsWith("s") && hasPrefix(ix, t.slice(0, -1)))) {
        fuzzyAlts = fuzzy(ix, t);
        if (fuzzyAlts.length) corrections.push([t, fuzzyAlts[0]]);
      }
      return { t, alts: [...alts], fz: fuzzyAlts, syn: synonymsOf(t, qn), soft: SOFT.has(t) };
    });
    if (groups.every(g => g.soft)) groups.forEach(g => { g.soft = false; });
    // Sinónimos de la consulta completa (p. ej. «ataque al corazon» -> infarto)
    const whole = toks.length > 1 ? synonymsOf("\u0000", toks.join(" ")) : [];
    const core = groups.filter(g => !g.soft).map(g => g.t).join(" ");
    return { qn: core || toks.join(" "), raw: raw.trim(), groups, phrases, excl, corrections, whole };
  }

  function fieldScore(doc, w, exactOnly) {
    // Puntos del mejor campo donde aparece la palabra w (palabra completa o comienzo de palabra)
    const full = " " + w + " ", pre = " " + w;
    let s = 0;
    if (doc.nt.includes(full)) s = 30; else if (!exactOnly && w.length >= 2 && doc.nt.includes(pre)) s = 20;
    if (s < 10) { if (doc.nh.includes(full)) s = Math.max(s, 10); else if (!exactOnly && w.length >= 3 && doc.nh.includes(pre)) s = Math.max(s, 7); }
    if (s < 6) { if (doc.ns.includes(full)) s = Math.max(s, 6); else if (!exactOnly && w.length >= 3 && doc.ns.includes(pre)) s = Math.max(s, 4); }
    if (s < 6) { if (doc.nd.includes(full)) s = Math.max(s, 6); else if (!exactOnly && w.length >= 3 && doc.nd.includes(pre)) s = Math.max(s, 4); }
    if (s < 5) { if (doc.nk.includes(full)) s = Math.max(s, 5); else if (!exactOnly && w.length >= 4 && doc.nk.includes(pre)) s = Math.max(s, 3); }
    if (!s && !exactOnly && w.length >= 5 && doc.nt.includes(w)) s = 8; // dentro de una palabra compuesta
    return s;
  }
  function phraseScore(doc, p) {
    const pp = " " + p;
    if (doc.nt.includes(pp)) return 40;
    if (doc.nh.includes(pp)) return 16;
    if (doc.nd.includes(pp)) return 12;
    if (doc.nk.includes(pp)) return 6;
    return 0;
  }

  function run(ix, q) {
    const res = [];
    let mode = "and";
    const total = q.groups.length;
    const scoreDoc = (doc, needAll, idf) => {
      for (const e of q.excl) if ((doc.nt + doc.nd + doc.nh + doc.nk).includes(" " + e)) return null;
      for (const p of q.phrases) if (!phraseScore(doc, p)) return null;
      let sc = 0, hit = 0;
      const bests = [];
      for (let gi = 0; gi < q.groups.length; gi++) {
        const g = q.groups[gi];
        let best = 0;
        for (const a of g.alts) best = Math.max(best, fieldScore(doc, a, false));
        for (const s of g.syn) best = Math.max(best, (s.includes(" ") ? phraseScore(doc, s) * 0.6 : fieldScore(doc, s, true) * 0.75));
        if (!best) for (const f of g.fz) best = Math.max(best, fieldScore(doc, f, false) * 0.7);
        bests.push(best);
        if (best) { hit++; sc += idf ? best * idf[gi] : best; } else if (needAll && !g.soft) return null;
      }
      for (const p of q.phrases) sc += phraseScore(doc, p);
      if (!hit && !q.phrases.length) return null;
      const qn = q.qn;
      if (qn) {
        const tt = doc.nt.trim();
        if (tt === qn) sc += 120; else if (tt.startsWith(qn + " ") || tt.startsWith(qn)) sc += 45;
        else if (doc.nt.includes(" " + qn)) sc += 25;
        if (doc.nh.includes(" " + qn)) sc += 6;
        if (doc.nd.includes(" " + qn)) sc += 8;
      }
      sc += 12 / (1 + doc.t.length / 25);   // títulos cortos y concretos primero
      if (/^\/(es\/|en\/)?(blog|novedades|news|actualidad|congresos|congresses|breves)\//.test(doc.p)) sc -= 4;
      if (/\/(enfermedades|conditions|diseases|tipos-de-cancer|cancer-types|temas)\//.test(doc.p)) sc += 4;
      if (/\/(personajes|people|figuras|figures|historia|history)\//.test(doc.p)) sc -= 3;
      return { doc, sc, hit, bests };
    };
    // Sinónimos de la consulta entera
    const wholeHits = new Map();
    if (q.whole.length) for (const doc of ix.docs) {
      let b = 0;
      for (const s of q.whole) b = Math.max(b, s.includes(" ") ? phraseScore(doc, s) : fieldScore(doc, s, true) * 1.2);
      if (b) wholeHits.set(doc.i, b * 0.8);
    }
    for (const doc of ix.docs) {
      const r = scoreDoc(doc, true);
      const wb = wholeHits.get(doc.i);
      if (r) { if (wb) r.sc += wb * 0.3; res.push(r); }
      else if (wb) res.push({ doc, sc: wb + 12 / (1 + doc.t.length / 25), hit: total });
    }
    if (!res.length && total > 1) {
      // Ninguna página tiene todas las palabras: pesamos cada palabra por lo rara que es (IDF)
      mode = "or";
      const df = new Array(total).fill(0), all = [];
      for (const doc of ix.docs) { const r = scoreDoc(doc, false); if (r && r.hit) { all.push(r); r.bests.forEach((b, i) => { if (b) df[i]++; }); } }
      const idf = df.map(n => Math.log(1 + ix.n / (1 + n)));
      const mx = Math.max(...idf);
      for (const r of all) {
        let sc = 0, hw = 0;
        r.bests.forEach((b, i) => { if (b) { sc += b * idf[i]; hw += idf[i]; } });
        r.sc = sc + 60 * hw / (mx || 1) + (r.sc - r.bests.reduce((a, b) => a + b, 0)) * 0.5;
        res.push(r);
      }
    }
    res.sort((a, b) => b.sc - a.sc || a.doc.t.length - b.doc.t.length);
    return { res, mode };
  }

  function siteMatches(q) {
    if (!q.groups.length) return [];
    const L = curLang() === "en" ? 3 : 2;
    return SITES_EXTRA.filter(s => {
      const n = " " + norm(s[0] + " " + s[1] + " " + s[2] + " " + s[3]) + " ";
      return q.groups.every(g => g.alts.some(a => n.includes(" " + a)) || g.syn.some(a => n.includes(" " + a)));
    }).map(s => ({ site: s, spec: s[L] }));
  }

  /* ---------- Resaltado ---------- */
  function hl(text, q) {
    const words = [];
    q.groups.forEach(g => { g.alts.forEach(a => words.push(a)); g.fz.forEach(a => words.push(a)); g.syn.forEach(a => { if (!a.includes(" ")) words.push(a); }); });
    q.phrases.forEach(p => words.push(p));
    if (!words.length) return esc(text);
    const base = text.toLowerCase().normalize("NFD");
    let flat = "";
    for (const c of base) {
      if (/[\u0300-\u036f]/.test(c)) continue;
      flat += /[a-z0-9]/.test(c) ? c : " ";
    }
    const orig = [...text.normalize("NFD").replace(/[̀-ͯ]/g, "")];
    const marks = new Array(orig.length).fill(false);
    words.sort((a, b) => b.length - a.length).forEach(w => {
      let from = 0, idx;
      while ((idx = flat.indexOf(w, from)) >= 0) {
        if (idx === 0 || flat[idx - 1] === " ") {
          let end = idx + w.length;
          while (end < flat.length && flat[end] !== " ") end++; // hasta el final de la palabra
          for (let j = idx; j < end; j++) marks[j] = true;
        }
        from = idx + w.length;
      }
    });
    const pretty = [...text.normalize("NFC")];
    // Si la longitud no coincide (caracteres raros), no resaltamos
    if (pretty.length !== orig.length) return esc(text);
    let out = "", open = false;
    for (let i = 0; i < pretty.length; i++) {
      if (marks[i] && !open) { out += "<mark>"; open = true; }
      if (!marks[i] && open) { out += "</mark>"; open = false; }
      out += esc(pretty[i]);
    }
    if (open) out += "</mark>";
    return out;
  }
  function matchedHeads(doc, q) {
    if (!doc.h) return "";
    const parts = doc.h.split(" · ");
    const got = parts.filter(p => { const n = " " + norm(p); return q.groups.some(g => g.alts.some(a => n.includes(" " + a)) || g.fz.some(a => n.includes(" " + a))); });
    return got.slice(0, 3).join(" · ");
  }
  const url = doc => "https://" + doc.dom + doc.p;

  /* ---------- Interfaz ---------- */
  const S = { q: null, res: [], mode: "and", fWeb: -1, fSec: "", shown: 0, last: "" };

  function el(tag, attrs, html) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* Desplegable de sugerencias para cualquier caja de búsqueda */
  function attach(input, box, opts) {
    opts = opts || {};
    let rows = [], sel = -1, timer = 0;
    const closeBox = () => { box.classList.add("hidden"); box.replaceChildren(); rows = []; sel = -1; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); };
    const move = d => {
      const items = [...box.querySelectorAll("a")];
      if (!items.length) return;
      sel = (sel + d + items.length) % items.length;
      items.forEach((a, i) => a.classList.toggle("on", i === sel));
      items[sel].scrollIntoView({ block: "nearest" });
      input.setAttribute("aria-activedescendant", items[sel].id);
    };
    let done = null;   // consulta ya enviada con Intro: no volver a abrir el desplegable
    const submit = raw => { clearTimeout(timer); done = raw; closeBox(); showResults(raw); };
    const render = () => {
      const raw = input.value.trim();
      if (raw === done) return;
      if (norm(raw).length < 2) { closeBox(); return; }
      const lang = curLang();
      load(lang).then(ix => {
        if (input.value.trim() !== raw) return;
        const q = parse(raw, ix);
        const { res } = run(ix, q);
        const sm = siteMatches(q);
        box.replaceChildren();
        let n = 0;
        sm.slice(0, 2).forEach(m => {
          const a = el("a", { id: input.id + "-s" + n++, role: "option", href: "https://" + m.site[1] + "/", target: "_blank", rel: "noopener" },
            hl(m.site[0], q) + "<small>" + esc(T().specialty) + " · " + esc(m.spec) + " · " + esc(m.site[1]) + "</small>");
          a.onmousedown = e => e.preventDefault();
          box.append(a);
        });
        res.slice(0, 8 - Math.min(2, sm.length)).forEach(r => {
          const d = r.doc;
          const a = el("a", { id: input.id + "-s" + n++, role: "option", href: url(d), target: "_blank", rel: "noopener" },
            hl(d.t, q) + "<small>" + esc(d.site) + " · " + esc(d.sec) + "</small>");
          a.onmousedown = e => e.preventDefault();
          box.append(a);
        });
        if (!res.length && !sm.length) {
          box.append(el("p", { class: "more" }, esc(T().none(raw))));
        }
        if (res.length) {
          const a = el("a", { id: input.id + "-s" + n++, role: "option", href: "#resultados", class: "all" }, esc(T().seeAll(res.length)));
          a.onmousedown = e => e.preventDefault();
          a.onclick = e => { e.preventDefault(); submit(raw); };
          box.append(a);
        }
        sel = -1;
        box.classList.remove("hidden");
        input.setAttribute("aria-expanded", "true");
      }).catch(() => {
        box.replaceChildren(el("p", { class: "more err", role: "alert" }, esc(T().err)));
        box.classList.remove("hidden");
      });
    };
    input.addEventListener("input", () => { done = null; clearTimeout(timer); timer = setTimeout(render, 60); });
    input.addEventListener("focus", () => { load(curLang()).catch(() => {}); if (input.value.trim() && input.value.trim() !== done) render(); });
    input.addEventListener("pointerdown", () => load(curLang()).catch(() => {}), { once: true });
    input.addEventListener("keydown", ev => {
      if (ev.key === "ArrowDown") { ev.preventDefault(); move(1); }
      else if (ev.key === "ArrowUp") { ev.preventDefault(); move(-1); }
      else if (ev.key === "Escape") closeBox();
      else if (ev.key === "Enter") {
        ev.preventDefault();
        const items = [...box.querySelectorAll("a")];
        if (sel >= 0 && items[sel]) { items[sel].click(); return; }
        if (input.value.trim()) submit(input.value.trim());
      }
    });
    input.addEventListener("blur", () => setTimeout(closeBox, 150));
    return { close: closeBox };
  }

  /* Página de resultados */
  let panel = null;
  function ensurePanel() {
    panel = document.getElementById("resultados");
    return panel;
  }
  function showResults(raw, keepFilters) {
    if (!ensurePanel()) return;
    const wasHidden = panel.hidden;
    const lang = curLang();
    panel.hidden = false;
    ["gsearch", "rsearch"].forEach(id => { const x = document.getElementById(id); if (x && x.value.trim() !== raw) x.value = raw; });
    const head = panel.querySelector(".r-head"), list = panel.querySelector(".r-list");
    head.innerHTML = '<p class="r-count">' + esc(T().loading) + "</p>";
    list.replaceChildren();
    try { const u = new URL(location.href); u.searchParams.set("q", raw); u.hash = "resultados"; history.replaceState(null, "", u); } catch (e) {}
    if (!keepFilters || wasHidden) panel.scrollIntoView({ behavior: "smooth", block: "start" });
    load(lang).then(ix => {
      const q = parse(raw, ix);
      const { res, mode } = run(ix, q);
      if (!keepFilters || S.last !== raw) { S.fWeb = -1; S.fSec = ""; }
      Object.assign(S, { q, res, mode, shown: 0, last: raw, ix, sm: siteMatches(q) });
      drawResults();
    }).catch(err => { console.error("MPBuscador", err); head.innerHTML = '<p class="r-count err" role="alert">' + esc(T().err) + "</p>"; });
  }

  function drawResults() {
    const tx = T(), q = S.q, ix = S.ix;
    const head = panel.querySelector(".r-head"), list = panel.querySelector(".r-list"), side = panel.querySelector(".r-filters");
    const byWeb = new Map(), bySec = new Map();
    S.res.forEach(r => {
      byWeb.set(r.doc.w, (byWeb.get(r.doc.w) || 0) + 1);
      if (S.fWeb < 0 || r.doc.w === S.fWeb) bySec.set(r.doc.sec, (bySec.get(r.doc.sec) || 0) + 1);
    });
    const filtered = S.res.filter(r => (S.fWeb < 0 || r.doc.w === S.fWeb) && (!S.fSec || r.doc.sec === S.fSec));
    // Cabecera
    let h = '<p class="r-count" role="status">' + esc(tx.count(filtered.length, q.raw)) + "</p>";
    if (q.corrections.length) {
      const fixed = q.raw.split(/\s+/).map(w => { const c = q.corrections.find(x => x[0] === norm(w)); return c ? c[1] : w; }).join(" ");
      h += '<p class="r-note">' + esc(tx.dym) + ' <a href="#resultados" data-q="' + esc(fixed) + '">' + esc(fixed) + "</a>?</p>";
    }
    if (S.mode === "or") h += '<p class="r-note">' + esc(tx.partial) + "</p>";
    head.innerHTML = h;
    head.querySelectorAll("a[data-q]").forEach(a => a.onclick = e => { e.preventDefault(); showResults(a.dataset.q); });
    // Filtros
    side.replaceChildren();
    if (S.res.length) {
      const mk = (title, items, cur, onPick) => {
        const g = el("div", { class: "r-group" }, "<h3>" + esc(title) + "</h3>");
        const ul = el("div", { class: "chips" });
        items.forEach(([key, label, n]) => {
          const b = el("button", { type: "button", class: "chip" + (key === cur ? " on" : ""), "aria-pressed": String(key === cur) }, esc(label) + (n != null ? " <span>" + n + "</span>" : ""));
          b.onclick = () => onPick(key);
          ul.append(b);
        });
        g.append(ul);
        return g;
      };
      const webs = [[-1, tx.all, S.res.length], ...[...byWeb.entries()].sort((a, b) => b[1] - a[1]).map(([w, n]) => [w, ix.sites[w][0], n])];
      side.append(mk(tx.webs, webs, S.fWeb, k => { S.fWeb = k; S.fSec = ""; S.shown = 0; drawResults(); }));
      const secs = [...bySec.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14);
      if (secs.length > 1) side.append(mk(tx.secs, [["", tx.all, null], ...secs.map(([s, n]) => [s, s, n])], S.fSec, k => { S.fSec = k; S.shown = 0; drawResults(); }));
    }
    // Lista
    list.replaceChildren();
    if (!S.shown && S.fWeb < 0 && !S.fSec && S.sm && S.sm.length) {
      S.sm.slice(0, 3).forEach(m => {
        const li = el("article", { class: "r-item r-site" });
        li.innerHTML = '<p class="r-url">' + esc(m.site[1]) + '</p><h3><a href="https://' + esc(m.site[1]) + '/" target="_blank" rel="noopener">' + hl(m.site[0], q) + "</a></h3><p>" + esc(tx.specialty) + " · " + esc(m.spec) + "</p>";
        list.append(li);
      });
    }
    if (!filtered.length) {
      list.append(el("div", { class: "r-empty" }, "<p><b>" + esc(tx.none(q.raw)) + "</b></p><p>" + esc(tx.noneTip) + "</p>"));
    }
    S.shown = Math.min(filtered.length, Math.max(S.shown, 20));
    filtered.slice(0, S.shown).forEach(r => list.append(item(r.doc, q)));
    if (filtered.length > S.shown) {
      const b = el("button", { type: "button", class: "btn r-more" }, esc(tx.more) + " (" + fmt(filtered.length - S.shown, curLang()) + ")");
      b.onclick = () => { S.shown += 20; drawResults(); };
      list.append(b);
    }
  }
  function item(d, q) {
    const a = el("article", { class: "r-item" });
    const mh = matchedHeads(d, q);
    a.innerHTML = '<p class="r-url"><span class="r-site-name">' + esc(d.site) + "</span> › " + esc(d.sec) + "</p>" +
      '<h3><a href="' + esc(url(d)) + '" target="_blank" rel="noopener">' + hl(d.t, q) + "</a></h3>" +
      (d.d ? '<p class="r-desc">' + hl(d.d, q) + "</p>" : "") +
      (mh ? '<p class="r-heads"><span>' + esc(T().heads) + "</span> " + hl(mh, q) + "</p>" : "");
    return a;
  }

  /* Textos y cifras de la caja de la portada */
  function paint() {
    const tx = T();
    ["gsearch", "rsearch"].forEach(id => {
      const inp = document.getElementById(id);
      if (inp) inp.placeholder = tx.ph;
      const lab = document.querySelector('label[for="' + id + '"]');
      if (lab) lab.textContent = tx.label;
      const btn = document.getElementById(id + "Btn");
      if (btn) btn.textContent = tx.btn;
    });
    const hint = document.getElementById("gsearchHint");
    if (hint) {
      const ix = IDX[curLang()];
      hint.innerHTML = esc(ix ? tx.hint(ix.n, ix.sites.length) : tx.hint(0)) + ' · <span class="ex">' + esc(tx.examples) + " " +
        tx.ex.map(x => '<a href="#resultados" data-q="' + esc(x) + '">' + esc(x) + "</a>").join(", ") + "</span>";
      hint.querySelectorAll("a[data-q]").forEach(a => a.onclick = e => { e.preventDefault(); showResults(a.dataset.q); });
    }
    if (ensurePanel()) {
      const c = panel.querySelector(".r-close");
      if (c) { c.textContent = "✕"; c.setAttribute("aria-label", tx.close); c.title = tx.close; }
      const ti = panel.querySelector(".r-title");
      if (ti) ti.textContent = tx.title;
      const tp = panel.querySelector(".r-tips");
      if (tp) tp.textContent = tx.tips;
      if (!panel.hidden && S.last) showResults(S.last, true);
    }
  }

  function init(opts) {
    SITES_EXTRA = (opts && opts.sites) || [];
    const inp = document.getElementById("gsearch"), box = document.getElementById("gsuggest");
    if (inp && box) attach(inp, box);
    const form = document.getElementById("gsearchForm");
    if (form) form.addEventListener("submit", e => { e.preventDefault(); if (inp.value.trim()) showResults(inp.value.trim()); });
    const ri = document.getElementById("rsearch"), rb = document.getElementById("rsuggest"), rf = document.getElementById("rsearchForm");
    if (ri && rb) attach(ri, rb);
    if (rf) rf.addEventListener("submit", e => { e.preventDefault(); if (ri.value.trim()) showResults(ri.value.trim()); });
    if (opts && opts.extra) opts.extra.forEach(([i, b]) => { if (i && b) attach(i, b); });
    if (ensurePanel()) {
      const c = panel.querySelector(".r-close");
      if (c) c.onclick = () => {
        panel.hidden = true;
        try { const u = new URL(location.href); u.searchParams.delete("q"); u.hash = ""; history.replaceState(null, "", u); } catch (e) {}
        if (inp) inp.focus();
      };
    }
    paint();
    // Cifras reales en cuanto se pueda, sin bloquear la carga
    const warm = () => load(curLang()).then(paint).catch(() => {});
    if ("requestIdleCallback" in window) requestIdleCallback(warm, { timeout: 4000 }); else setTimeout(warm, 2500);
    // Enlace directo: ?q=...
    try { const q = new URLSearchParams(location.search).get("q"); if (q) showResults(q); } catch (e) {}
    // Cambio de idioma sin recargar
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  window.MPBuscador = { init, attach, showResults, _parse: parse, _run: run, _load: load, _norm: norm };
})();
