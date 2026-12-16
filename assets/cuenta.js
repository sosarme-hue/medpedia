/* Medpedia · Mi cuenta: registro, acceso, pago con Stripe, exámenes e historial.
   La corrección se hace en el servidor; este archivo nunca recibe las respuestas antes de enviar el examen. */
(function () {
"use strict";
const T = {
es: {brandline:"MEDICINA CONECTADA",home:"Inicio",specialties:"Especialidades",logout:"Salir",loading:"Cargando…",
 footp:"Autoevaluación educativa para médicos y estudiantes de Medicina. No sustituye el juicio clínico. Los pagos se procesan en Stripe; Medpedia no guarda datos de tarjeta.",
 title:"Mi cuenta",authLead:"Entra o crea tu cuenta para hacer los exámenes por especialidad. El resultado de cada examen llega a tu correo confirmado.",
 tabLogin:"Entrar",tabRegister:"Crear cuenta",tabForgot:"He olvidado la contraseña",
 email:"Correo electrónico",password:"Contraseña",password8:"Contraseña (mínimo 8 caracteres)",name:"Nombre",profile:"Perfil",
 pMedico:"Médico/a",pEst:"Estudiante de Medicina",pOtro:"Otro profesional sanitario",
 terms:"Acepto las <a href=\"/condiciones/\" target=\"_blank\">condiciones</a> y la <a href=\"/privacidad/\" target=\"_blank\">política de privacidad</a> de Medpedia.",
 doLogin:"Entrar",doRegister:"Crear cuenta",doForgot:"Enviarme un enlace",forgotSent:"Si el correo está registrado, te hemos enviado un enlace para elegir una contraseña nueva. Caduca en una hora.",
 newPass:"Elige una contraseña nueva",doReset:"Guardar contraseña",resetOk:"Contraseña cambiada. Ya has entrado en tu cuenta.",
 verified:"Correo confirmado. Gracias.",hello:"Hola",
 notVerified:"Confirma tu correo para activar la cuenta. Te hemos enviado un enlace a",resend:"Reenviar el correo",resent:"Correo reenviado.",
 accTitle:"Tu cuenta",accEmail:"Correo autorizado",accProfile:"Perfil",accStatus:"Acceso",accActive:"Activo hasta el",accNone:"Sin suscripción",
 subTitle:"Suscripción anual",subLead:"Un único pago de 45 € por 12 meses de acceso a todos los exámenes. Renovación manual, sin cobros automáticos.",
 subExtend:"Ampliar 12 meses",subTerms:"Acepto las <a href=\"/condiciones/\" target=\"_blank\" style=\"color:var(--gold)\">condiciones de contratación</a>: pago único de 45 € (impuestos incluidos) por 12 meses de acceso, sin renovación automática.",immediate:"Quiero acceder de inmediato y acepto que, una vez empezado el acceso, pierdo el derecho de desistimiento de 14 días (contenido digital).",receipts:"Pagos",receiptLine:"%1 · 45 € · acceso hasta el %2",target:"Objetivo orientativo: 70 % de aciertos.",examSize:"Elige el tamaño: examen rápido de 10, 25 o 50 preguntas, o completo de 200. Si el bloque o el nivel elegidos tienen menos, entran todas las disponibles.",size:"Preguntas",sizeN:"%1 preguntas",sizeFull:"Completo · 200",mixT:"Examen multidisciplinar",revBy:"IA (Claude, de Anthropic) con supervisión editorial del Dr. Alejandro Rosàs Navarro",mixL:"Preguntas al azar de varias especialidades, repartidas por igual. Ideal para repasar o simular un examen general.",mixSpecs:"Especialidades",mixAll:"Todas",mixNone:"Ninguna",mixPick:"Marca al menos una especialidad.",mixStart:"Empezar examen mixto",resumeT:"Tienes un examen sin terminar:",resumeB:"Continuar examen",nextBlank:"Ir a la siguiente sin responder",autosave:"Tus respuestas se guardan en este navegador mientras haces el examen.",reached:"Objetivo alcanzado.",notReached:"Aún por debajo del objetivo: repasa las fichas de las preguntas falladas.",lockedReview:"Tu suscripción ha caducado. Se conserva tu nota, pero las preguntas y explicaciones son para suscriptores. Renueva para volver a verlas.",version:"Versión del banco",reviewed:"Revisión",
 pay:"Suscribirme por 45 € al año",payVerify:"Confirma tu correo antes de pagar.",payOff:"El pago todavía no está activado en el servidor.",preparing:"Preparando el pago…",
 payOk:"Pago recibido. Estamos activando tu acceso…",payActive:"¡Listo! Tu acceso está activo.",payWait:"Stripe aún no ha confirmado el pago. Si has pagado, se activará en unos minutos; recarga la página.",payCancel:"Has cancelado el pago. No se ha cobrado nada.",
 examsTitle:"Exámenes",lotsLine:"%1 de %2 exámenes completos disponibles",examN:"Examen %1",whichExam:"Examen",soon:"en preparación",pdfT:"Descargar en PDF:",pdfExam:"examen completo",pdfAns:"respuestas",examsLead:"Cada especialidad tiene hasta 5 exámenes completos de 200 preguntas. Elige especialidad, examen y, si quieres, un bloque, un nivel y un examen rápido de 10, 25 o 50 preguntas. También puedes descargar cada examen y sus respuestas en PDF. Al terminar verás la corrección y te llegará el resultado por correo.",
 block:"Bloque",allBlocks:"Todos los bloques",level:"Nivel",allLevels:"Todos los niveles",est:"Estudiantes",pro:"Profesionales",enf:"Enfermería",opt:"Óptica y optometría",hig:"Higiene bucodental",aud:"Audiología",lab:"Laboratorio y enfermería",fis:"Fisioterapia y enfermería",count:"Preguntas",questions:"preguntas",
 start:"Empezar examen",locked:"Los exámenes son para suscriptores.",lockedSub:"Suscríbete por 45 € al año",
 histTitle:"Tus resultados",histNone:"Todavía no has hecho ningún examen.",date:"Fecha",exam:"Examen",result:"Resultado",see:"Ver",
 qOf:"Pregunta %1 de %2",answered:"%1 de %2 respondidas",submit:"Terminar y corregir",confirmBlank:"Hay preguntas sin responder. Pulsa otra vez para corregir igualmente.",
 back:"Volver a mi cuenta",yourScore:"Tu resultado",mailed:"Te hemos enviado el resultado a",notMailed:"El resultado se guarda en tu cuenta. Confirma tu correo para recibirlo por email.",
 correct:"Correcta",yourAnswer:"Tu respuesta",blank:"Sin responder",read:"Leer la ficha:",onlyWrong:"Ver solo las falladas",showAll:"Ver todas",
 err:{email:"Revisa el correo electrónico.",password:"La contraseña debe tener al menos 8 caracteres.",terms:"Tienes que aceptar las condiciones.",exists:"Ya hay una cuenta con ese correo. Entra o recupera la contraseña.",
  credentials:"Correo o contraseña incorrectos.",too_many:"Demasiados intentos. Espera unos minutos.",token:"El enlace no es válido o ha caducado.",verify:"Confirma tu correo antes de pagar.",
  access:"Necesitas una suscripción activa.",login:"Tu sesión ha caducado. Vuelve a entrar.",stripe:"No se ha podido abrir el pago. Inténtalo más tarde.",checkout_off:"El pago todavía no está activado.",
  csrf:"La sesión ha caducado. Recarga la página.",net:"No hay conexión con el servidor. Inténtalo de nuevo.",def:"Algo ha fallado. Inténtalo de nuevo."}},
en: {brandline:"CONNECTED MEDICINE",home:"Home",specialties:"Specialties",logout:"Sign out",loading:"Loading…",
 footp:"Educational self-assessment for doctors and medical students. It does not replace clinical judgement. Payments are processed by Stripe; Medpedia never stores card details.",
 title:"My account",authLead:"Sign in or create your account to take exams by specialty. Each result is sent to your confirmed email.",
 tabLogin:"Sign in",tabRegister:"Create account",tabForgot:"Forgot password",
 email:"Email",password:"Password",password8:"Password (at least 8 characters)",name:"Name",profile:"Profile",
 pMedico:"Doctor",pEst:"Medical student",pOtro:"Other health professional",
 terms:"I accept Medpedia's <a href=\"/condiciones/\" target=\"_blank\">terms</a> and <a href=\"/privacidad/\" target=\"_blank\">privacy policy</a>.",
 doLogin:"Sign in",doRegister:"Create account",doForgot:"Send me a link",forgotSent:"If the email is registered, we have sent you a link to choose a new password. It expires in one hour.",
 newPass:"Choose a new password",doReset:"Save password",resetOk:"Password changed. You are signed in.",
 verified:"Email confirmed. Thank you.",hello:"Hello",
 notVerified:"Confirm your email to activate your account. We sent a link to",resend:"Resend email",resent:"Email sent again.",
 accTitle:"Your account",accEmail:"Authorised email",accProfile:"Profile",accStatus:"Access",accActive:"Active until",accNone:"No membership",
 subTitle:"Annual membership",subLead:"A single €45 payment for 12 months of access to every exam. Manual renewal, no automatic charges.",
 subExtend:"Extend by 12 months",subTerms:"I accept the <a href=\"/condiciones/\" target=\"_blank\" style=\"color:var(--gold)\">purchase terms</a>: a single €45 payment (taxes included) for 12 months of access, with no automatic renewal.",immediate:"I want immediate access and accept that, once access begins, I lose the 14-day right of withdrawal (digital content).",receipts:"Payments",receiptLine:"%1 · €45 · access until %2",target:"Learning target: 70% correct.",examSize:"Choose the length: a quick test of 10, 25 or 50 questions, or the full 200. If the chosen block or level has fewer, all available questions are included.",size:"Questions",sizeN:"%1 questions",sizeFull:"Full · 200",mixT:"Multidisciplinary exam",revBy:"AI (Claude, by Anthropic) with editorial oversight by Dr. Alejandro Rosàs Navarro",mixL:"Random questions from several specialties, evenly mixed. Ideal for revision or a general mock exam.",mixSpecs:"Specialties",mixAll:"All",mixNone:"None",mixPick:"Tick at least one specialty.",mixStart:"Start mixed exam",resumeT:"You have an unfinished exam:",resumeB:"Resume exam",nextBlank:"Go to next unanswered",autosave:"Your answers are saved in this browser while you take the exam.",reached:"Target reached.",notReached:"Still below target: review the articles for the questions you missed.",lockedReview:"Your membership has expired. Your score is kept, but questions and explanations are for members. Renew to see them again.",version:"Question bank version",reviewed:"Review",
 pay:"Subscribe for €45 a year",payVerify:"Confirm your email before paying.",payOff:"Payment is not enabled on the server yet.",preparing:"Preparing payment…",
 payOk:"Payment received. Activating your access…",payActive:"Done! Your access is active.",payWait:"Stripe has not confirmed the payment yet. If you paid, it will activate within minutes; reload the page.",payCancel:"You cancelled the payment. Nothing was charged.",
 examsTitle:"Exams",lotsLine:"%1 of %2 full exams available",examN:"Exam %1",whichExam:"Exam",soon:"coming soon",pdfT:"Download as PDF:",pdfExam:"full exam",pdfAns:"answers",examsLead:"Each specialty has up to 5 full 200-question exams. Choose a specialty, an exam and, if you like, a block, a level and a quick test of 10, 25 or 50 questions. You can also download each exam and its answers as PDF. When you finish you will see the review and receive your result by email.",
 block:"Block",allBlocks:"All blocks",level:"Level",allLevels:"All levels",est:"Students",pro:"Professionals",enf:"Nursing",opt:"Optics and optometry",hig:"Dental hygiene",aud:"Audiology",lab:"Laboratory and nursing",fis:"Physiotherapy and nursing",count:"Questions",questions:"questions",
 start:"Start exam",locked:"Exams are for members.",lockedSub:"Join for €45 a year",
 histTitle:"Your results",histNone:"You have not taken any exams yet.",date:"Date",exam:"Exam",result:"Result",see:"View",
 qOf:"Question %1 of %2",answered:"%1 of %2 answered",submit:"Finish and mark",confirmBlank:"Some questions are unanswered. Press again to mark anyway.",
 back:"Back to my account",yourScore:"Your result",mailed:"We have sent your result to",notMailed:"Your result is saved in your account. Confirm your email to receive it by email.",
 correct:"Correct",yourAnswer:"Your answer",blank:"Not answered",read:"Read the article:",onlyWrong:"Show only mistakes",showAll:"Show all",
 err:{email:"Check the email address.",password:"The password must be at least 8 characters.",terms:"You must accept the terms.",exists:"An account with that email already exists. Sign in or reset your password.",
  credentials:"Wrong email or password.",too_many:"Too many attempts. Please wait a few minutes.",token:"The link is invalid or has expired.",verify:"Confirm your email before paying.",
  access:"You need an active membership.",login:"Your session has expired. Please sign in again.",stripe:"Payment could not be opened. Please try later.",checkout_off:"Payment is not enabled yet.",
  csrf:"Your session expired. Reload the page.",net:"No connection to the server. Please try again.",def:"Something went wrong. Please try again."}}
};
let lang = "es";
try { lang = localStorage.getItem("mp_lang") === "en" ? "en" : "es"; } catch (e) {} // mismo idioma que la portada; por defecto, castellano
const params = new URLSearchParams(location.search);
if (params.get("lang") === "en" || params.get("lang") === "es") lang = params.get("lang");
const LOTS = 5; // exámenes completos previstos por especialidad
let S = {csrf: "", user: null, checkout: false, catalog: null, flash: null, view: "home", exam: null, review: null, tab: params.get("comprar") ? "register" : "login"};

const $ = s => document.querySelector(s);
const t = k => T[lang][k];
const fmt = (s, ...a) => a.reduce((x, v, i) => x.replace("%" + (i + 1), v), s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const errText = c => T[lang].err[c] || T[lang].err.def;
const fdate = s => { if (!s) return ""; const d = new Date((s.length === 10 ? s + "T12:00:00" : s.replace(" ", "T")) + "Z"); return d.toLocaleDateString(lang === "es" ? "es-ES" : "en-GB", {day: "numeric", month: "long", year: "numeric"}); };

async function api(a, data, get) {
  let r;
  try {
    r = await fetch("/api/?a=" + a + (get || ""), data === undefined ? {credentials: "same-origin"} :
      {method: "POST", credentials: "same-origin", headers: {"Content-Type": "application/json", "X-CSRF-Token": S.csrf}, body: JSON.stringify(data)});
  } catch (e) { throw "net"; }
  let j = {};
  try { j = await r.json(); } catch (e) { throw "def"; }
  if (!r.ok) throw j.error || "def";
  return j;
}
async function refresh() { const m = await api("me"); S.csrf = m.csrf; S.user = m.user; S.checkout = m.checkout; return m; }
function clearParams(keep) { const u = new URL(location.href); [...u.searchParams.keys()].forEach(k => { if (!(keep || []).includes(k)) u.searchParams.delete(k); }); history.replaceState(null, "", u.pathname + u.search); }
function flash(kind, text) { S.flash = {kind, text}; }

function setLang(l) { lang = l; try { localStorage.setItem("mp_lang", l); } catch (e) {} render(); }
$("#es").onclick = () => setLang("es");
$("#en").onclick = () => setLang("en");
$("#logout").onclick = async () => { try { const r = await api("logout", {}); S.csrf = r.csrf; } catch (e) {} S.user = null; S.view = "home"; render(); };

function chrome() {
  document.documentElement.lang = lang;
  document.title = t("title") + " · Medpedia";
  document.querySelectorAll("[data-t]").forEach(el => { if (T[lang][el.dataset.t]) el.textContent = t(el.dataset.t); });
  $("#es").setAttribute("aria-pressed", lang === "es"); $("#en").setAttribute("aria-pressed", lang === "en");
  $("#logout").classList.toggle("hidden", !S.user);
}
function flashHTML() { if (!S.flash) return ""; const f = S.flash; S.flash = null; return '<div class="msg ' + f.kind + '" role="status">' + esc(f.text) + "</div>"; }
function app(html) { $("#app").innerHTML = '<div class="wrap">' + html + "</div>"; window.scrollTo(0, 0); }

function render() {
  chrome();
  if (S.view === "exam" && S.exam) return renderExam();
  if (S.view === "review" && S.review) return renderReview();
  if (S.view === "reset") return renderReset();
  if (!S.user) return renderAuth();
  renderHome();
}

// Si se llega con ?banco=<especialidad> (desde una pedia), se recuerda qué exámenes acaba de ver anunciados.
async function bankPromo() {
  const want = params.get("banco"); if (!want) return;
  try { if (!S.catalog) S.catalog = (await api("catalog")).banks; } catch (c) { return; }
  const box = $("#bankPromo"); if (!box) return;
  const base = S.catalog.find(b => b.id === want) || S.catalog.find(b => b.spec === want); if (!base) return;
  const lots = S.catalog.filter(b => b.spec === base.spec), li = lang === "es" ? 0 : 1, n = lots.length, q = base.total;
  const name = base.name[li];
  const nums = lang === "es" ? ["", "un", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"] : ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  const nw = nums[n] || String(n);
  box.innerHTML = '<div class="card bank-promo"><h2>' + (lang === "es" ? "Exámenes de " : "") + esc(name) + (lang === "es" ? "" : " exams") + '</h2><p>' +
    (lang === "es" ? "Accede a " + nw + (n === 1 ? " examen" : " exámenes") + " de " + q + " preguntas, con explicaciones y fichas para repasar. La suscripción anual de 45 € incluye también los exámenes de las demás especialidades de Medpedia."
                   : "Get access to " + nw + (n === 1 ? " exam" : " exams") + " of " + q + " questions, with explanations and articles to revise. The 45 € annual subscription also includes the exams for every other Medpedia specialty.") + "</p></div>";
}

// ---------- Entrar / crear cuenta ----------
function renderAuth() {
  const tab = S.tab;
  let form = "";
  if (tab === "login") form = '<form id="f"><label class="field">' + t("email") + '<input name="email" type="email" autocomplete="email" required></label><label class="field">' + t("password") + '<input name="password" type="password" autocomplete="current-password" required></label><button class="btn primary">' + t("doLogin") + "</button></form>";
  if (tab === "register") form = '<form id="f"><label class="field">' + t("name") + '<input name="name" autocomplete="name" maxlength="120"></label><label class="field">' + t("email") + '<input name="email" type="email" autocomplete="email" required></label><label class="field">' + t("password8") + '<input name="password" type="password" autocomplete="new-password" minlength="8" required></label><label class="field">' + t("profile") + '<select name="profile"><option value="medico">' + t("pMedico") + '</option><option value="estudiante" selected>' + t("pEst") + '</option><option value="otro">' + t("pOtro") + '</option></select></label><label class="check"><input type="checkbox" name="terms" required><span>' + t("terms") + '</span></label><button class="btn primary">' + t("doRegister") + "</button></form>";
  if (tab === "forgot") form = '<form id="f"><label class="field">' + t("email") + '<input name="email" type="email" autocomplete="email" required></label><button class="btn primary">' + t("doForgot") + "</button></form>";
  app('<p class="eyebrow">MEDPEDIA.NET</p><h1>' + t("title") + '</h1><p class="acc-lead">' + t("authLead") + '</p><div id="bankPromo"></div>' + flashHTML() +
    '<div class="acc-grid"><div class="card"><div class="tabs" role="tablist">' +
    ["login", "register", "forgot"].map(k => '<button role="tab" data-tab="' + k + '" aria-selected="' + (k === tab) + '">' + t({login: "tabLogin", register: "tabRegister", forgot: "tabForgot"}[k]) + "</button>").join("") +
    '</div><div id="fmsg"></div>' + form + "</div>" + priceCard(false) + "</div>");
  document.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { S.tab = b.dataset.tab; render(); });
  bankPromo();
  $("#f").onsubmit = async e => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target)); fd.lang = lang; fd.terms = !!fd.terms;
    const btn = e.target.querySelector("button"); btn.disabled = true;
    try {
      if (tab === "forgot") { await api("forgot", fd); $("#fmsg").innerHTML = '<div class="msg ok">' + t("forgotSent") + "</div>"; btn.disabled = false; return; }
      const r = await api(tab, fd); S.user = r.user; await refresh();
      render(); if (params.get("comprar")) setTimeout(() => { const c = $("#sub"); if (c) c.scrollIntoView({behavior: "smooth"}); }, 50);
    } catch (c) { $("#fmsg").innerHTML = '<div class="msg err" role="alert">' + esc(errText(c)) + "</div>"; btn.disabled = false; }
  };
}
function priceCard(withPay) {
  const u = S.user, active = u && u.access;
  let h = '<div class="card dark" id="sub"><p class="eyebrow" style="color:var(--gold)">' + t("subTitle") + '</p><div class="big-price">45 € <small>' + (lang === "es" ? "/ año" : "/ year") + "</small></div><p>" + t("subLead") + "</p>";
  if (withPay) {
    if (!u.verified) h += '<div class="msg warn">' + t("payVerify") + "</div>";
    else if (!S.checkout) h += '<div class="msg warn">' + t("payOff") + "</div>";
    else h += '<label class="check"><input type="checkbox" id="accept"><span>' + t("subTerms") + '</span></label><label class="check"><input type="checkbox" id="accept2"><span>' + t("immediate") + '</span></label><button class="btn primary" id="pay" disabled style="width:100%">' + (active ? t("subExtend") + " · 45 €" : t("pay")) + '</button><p id="paymsg" class="minor" role="status"></p>';
  }
  return h + "</div>";
}

// ---------- Panel ----------
function renderHome() {
  const u = S.user;
  let h = '<p class="eyebrow">MEDPEDIA.NET</p><h1>' + t("hello") + (u.name ? ", " + esc(u.name) : "") + '</h1>' + flashHTML();
  if (!u.verified) h += '<div class="msg warn">' + t("notVerified") + " <b>" + esc(u.email) + '</b>. <button class="linkbtn" id="resend">' + t("resend") + "</button></div>";
  h += '<div class="acc-grid"><div>';
  h += '<div class="card" id="examsCard"><h2>' + t("examsTitle") + '</h2><p class="minor" style="margin:0 0 16px">' + t("examsLead") + '</p><div id="catalog">' + t("loading") + "</div></div>";
  h += '<div class="card"><h2>' + t("histTitle") + '</h2><div id="hist">' + t("loading") + "</div></div>";
  h += '</div><div><div class="card"><h2>' + t("accTitle") + "</h2>" +
    '<div class="status-line"><span>' + t("accEmail") + "</span><b>" + esc(u.email) + "</b></div>" +
    '<div class="status-line"><span>' + t("accProfile") + "</span><b>" + t({medico: "pMedico", estudiante: "pEst", otro: "pOtro"}[u.profile] || "pOtro") + "</b></div>" +
    '<div class="status-line"><span>' + t("accStatus") + "</span><b>" + (u.access ? (u.access_until ? t("accActive") + " " + fdate(u.access_until) : "✓") : t("accNone")) + "</b></div>" +
    ((u.payments || []).length ? '<p class="eyebrow" style="margin:18px 0 6px">' + t("receipts") + "</p>" + u.payments.map(p => '<div class="status-line"><span>' + esc(fmt(t("receiptLine"), fdate(p.created_at), fdate(p.granted_until))) + "</span></div>").join("") : "") +
    "</div>" + priceCard(true) + "</div></div>";
  app(h);
  if ($("#resend")) $("#resend").onclick = async e => { e.target.disabled = true; try { await api("resend", {}); e.target.textContent = t("resent"); } catch (c) { e.target.textContent = errText(c); } };
  const acc = $("#accept"), acc2 = $("#accept2"), pay = $("#pay");
  if (acc) { acc.onchange = acc2.onchange = () => pay.disabled = !(acc.checked && acc2.checked); pay.onclick = checkout; }
  loadCatalog(); loadHistory();
  if (params.get("comprar") && !u.access) setTimeout(() => $("#sub").scrollIntoView({behavior: "smooth"}), 50);
}
async function checkout() {
  const pay = $("#pay"), out = $("#paymsg"); pay.disabled = true; out.textContent = t("preparing");
  try {
    const r = await api("checkout", {terms: true, immediate: true, locale: lang});
    const u = new URL(r.url); if (u.protocol !== "https:" || u.hostname !== "checkout.stripe.com") throw "stripe";
    location.assign(u.href);
  } catch (c) { out.textContent = errText(c); pay.disabled = false; }
}
async function loadCatalog() {
  try { if (!S.catalog) S.catalog = (await api("catalog")).banks; } catch (c) { $("#catalog").textContent = errText(c); return; }
  const li = lang === "es" ? 0 : 1, u = S.user, want = params.get("banco");
  // Una tarjeta por especialidad, con sus exámenes completos (examen 1 = banco base, examen N = <esp>-lN).
  const specs = [];
  S.catalog.forEach(b => { let g = specs.find(x => x.spec === b.spec); if (!g) specs.push(g = {spec: b.spec, lots: []}); g.lots.push(b); });
  specs.forEach(g => g.lots.sort((a, b) => a.lot - b.lot));
  const lotsLine = g => fmt(t("lotsLine"), g.lots.length, Math.max(LOTS, g.lots.length));
  if (!u.access) {
    $("#catalog").innerHTML = specs.map(g => '<div class="bank"><h3>' + esc(g.lots[0].name[li]) + '</h3><p class="minor" style="margin:0">' + lotsLine(g) + "</p></div>").join("") +
      '<div class="msg warn">' + t("locked") + ' <a href="#sub" id="golock">' + t("lockedSub") + "</a></div>";
    return;
  }
  const bl = b => (b.langs || ["es", "en"]).includes(lang) ? lang : (b.langs || ["es"])[0];
  const onlyEs = b => bl(b) !== lang ? (lang === "en" ? " · Spanish only" : "") : "";
  const pdfLinks = b => b.pdf ? '<p class="minor pdfs" style="margin:12px 0 0">' + t("pdfT") + ' <a href="/api/?a=pdf&bank=' + encodeURIComponent(b.id) + '&kind=examen&lang=' + bl(b) + '">' + t("pdfExam") + '</a> · <a href="/api/?a=pdf&bank=' + encodeURIComponent(b.id) + '&kind=respuestas&lang=' + bl(b) + '">' + t("pdfAns") + "</a></p>" : "";
  const meta = b => b.total + " " + t("questions") + onlyEs(b) + (b.reviewer ? " · " + t("reviewed") + ": " + esc(b.reviewer) + " (" + fdate(b.version) + ")" : "");
  const LVLS = ["est", "pro", "enf", "opt", "hig", "aud", "lab", "fis"];
  const lvlCount = (b, cat) => { const n = {}; Object.entries(b.cats).forEach(([k, c]) => { if (cat !== "all" && k !== cat) return; LVLS.forEach(l => { if (c[l]) n[l] = (n[l] || 0) + c[l]; }); }); return n; };
  const lvlOpts = (b, cat, cur) => { const n = lvlCount(b, cat); return '<option value="all">' + t("allLevels") + "</option>" + LVLS.filter(l => n[l]).map(l => '<option value="' + l + '"' + (l === cur ? " selected" : "") + ">" + t(l) + " · " + n[l] + " " + t("questions") + "</option>").join(""); };
  const SIZES = [10, 25, 50, 100, 200];
  const sizeOpts = def => SIZES.map(n => '<option value="' + n + '"' + (n === def ? " selected" : "") + ">" + (n === 200 ? t("sizeFull") : fmt(t("sizeN"), n)) + "</option>").join("");
  const mixLv = ["est", "pro"].map(l => '<option value="' + l + '">' + t(l) + "</option>").join("");
  const mix = '<form class="bank mix" id="mixF"><h3>' + t("mixT") + '</h3><p class="minor" style="margin:0 0 14px">' + t("mixL") + "</p>" +
    '<fieldset class="specs"><legend>' + t("mixSpecs") + ' <button type="button" class="linkbtn" data-all="1">' + t("mixAll") + '</button> · <button type="button" class="linkbtn" data-all="0">' + t("mixNone") + "</button></legend>" +
    specs.map(g => '<label><input type="checkbox" name="spec" value="' + esc(g.spec) + '" checked> ' + esc(g.lots[0].name[li]) + "</label>").join("") + "</fieldset>" +
    '<div class="row"><label class="field">' + t("level") + '<select name="lvl"><option value="all">' + t("allLevels") + "</option>" + mixLv + '</select></label><label class="field">' + t("size") + '<select name="n">' + sizeOpts(25) + "</select></label></div>" +
    '<button class="btn primary">' + t("mixStart") + '</button><p class="minor fmsg" role="alert"></p></form>';
  $("#catalog").innerHTML = '<div id="resume"></div><p class="minor" style="margin:0 0 14px">' + t("examSize") + "</p>" + mix + specs.map(g => {
    const b = g.lots[0], cats = Object.entries(b.cats);
    const lotOpts = Array.from({length: Math.max(LOTS, g.lots.length)}, (_, i) => { const l = g.lots[i]; return '<option value="' + (l ? esc(l.id) : "") + '"' + (l ? "" : " disabled") + ">" + fmt(t("examN"), i + 1) + (l ? " · " + l.total + " " + t("questions") : " · " + t("soon")) + "</option>"; }).join("");
    return '<form class="bank" data-bank="' + esc(b.id) + '"><h3>' + esc(b.name[li]) + '</h3><p class="minor" style="margin:0 0 6px"><b>' + lotsLine(g) + '</b> · <a href="' + esc(b.site) + '" target="_blank" rel="noopener">' + esc(b.site.replace("https://", "")) + '</a></p><p class="minor meta" style="margin:0 0 14px">' + meta(b) + "</p>" +
      '<div class="row r4"><label class="field">' + t("whichExam") + '<select name="lot">' + lotOpts + '</select></label><label class="field">' + t("block") + '<select name="cat"><option value="all">' + t("allBlocks") + "</option>" + cats.map(([k, c]) => '<option value="' + esc(k) + '">' + esc(c.name[li]) + "</option>").join("") + "</select></label>" +
      '<label class="field">' + t("level") + '<select name="lvl">' + lvlOpts(b, "all") + "</select></label>" +
      '<label class="field">' + t("size") + '<select name="n">' + sizeOpts(200) + "</select></label>" +
      "</div>" +
      '<button class="btn primary">' + t("start") + '</button><p class="minor fmsg" role="alert"></p><div class="pdfbox">' + pdfLinks(b) + "</div></form>";
  }).join("");
  document.querySelectorAll("form.bank:not(.mix)").forEach(f => {
    const sel = f.querySelector("select[name=lot]");
    const lv = f.querySelector("select[name=lvl]"), cs = f.querySelector("select[name=cat]");
    const relvl = () => { const b = S.catalog.find(x => x.id === f.dataset.bank); if (b) lv.innerHTML = lvlOpts(b, cs.value, lv.value); };
    cs.onchange = relvl;
    sel.onchange = () => { const b = S.catalog.find(x => x.id === sel.value); if (!b) return; f.dataset.bank = b.id; f.querySelector(".meta").innerHTML = meta(b); f.querySelector(".pdfbox").innerHTML = pdfLinks(b); relvl(); };
    f.onsubmit = async e => {
      e.preventDefault(); const btn = f.querySelector("button"); btn.disabled = true;
      const fd = Object.fromEntries(new FormData(f));
      try { openExam(await api("start", {bank: f.dataset.bank, cat: fd.cat, lvl: fd.lvl || "all", n: +fd.n || 200, lang}));
      } catch (c) { f.querySelector(".fmsg").textContent = errText(c); btn.disabled = false; }
    };
  });
  const mf = $("#mixF");
  mf.querySelectorAll("[data-all]").forEach(b => b.onclick = () => mf.querySelectorAll("input[name=spec]").forEach(c => { c.checked = b.dataset.all === "1"; }));
  mf.onsubmit = async e => {
    e.preventDefault(); const btn = mf.querySelector("button.primary"), msg = mf.querySelector(".fmsg");
    const sp = [...mf.querySelectorAll("input[name=spec]:checked")].map(c => c.value);
    if (!sp.length) { msg.textContent = t("mixPick"); return; }
    btn.disabled = true;
    try { openExam(await api("start", {bank: "mix", specs: sp.length === specs.length ? [] : sp, lvl: mf.lvl.value, n: +mf.n.value, lang}));
    } catch (c) { msg.textContent = errText(c); btn.disabled = false; }
  };
  try { const o = (await api("open")).exam;
    if (o && $("#resume")) { const done = loadAns(o).filter(x => x !== null).length;
      $("#resume").innerHTML = '<div class="msg warn">' + t("resumeT") + " " + esc(o.bank) + (o.cat ? " · " + esc(o.cat) : "") + " (" + fmt(t("answered"), done, o.questions.length) + '). <button class="btn primary" id="resumeB" style="margin-left:8px">' + t("resumeB") + "</button></div>";
      $("#resumeB").onclick = () => openExam(o); } } catch (e) {}
  if (want) { const f = document.querySelector('form.bank[data-bank="' + CSS.escape(want) + '"]'); if (f) f.scrollIntoView({behavior: "smooth"}); }
}
function ansKey(id) { return "mp_ans_" + id; }
function loadAns(o) { let a = null; try { a = JSON.parse(localStorage.getItem(ansKey(o.attempt)) || "null"); } catch (e) {}
  return Array.isArray(a) && a.length === o.questions.length ? a : o.questions.map(() => null); }
function saveAns() { try { localStorage.setItem(ansKey(S.exam.id), JSON.stringify(S.exam.ans)); } catch (e) {} }
function openExam(o) { S.exam = {id: o.attempt, qs: o.questions, ans: loadAns(o), warned: false}; S.view = "exam"; render(); }
async function loadHistory() {
  let rows; try { rows = (await api("history")).attempts; } catch (c) { $("#hist").textContent = errText(c); return; }
  if (!rows.length) { $("#hist").innerHTML = '<p class="minor">' + t("histNone") + "</p>"; return; }
  $("#hist").innerHTML = '<table class="hist"><thead><tr><th>' + t("date") + "</th><th>" + t("exam") + "</th><th>" + t("result") + "</th><th></th></tr></thead><tbody>" +
    rows.map(r => "<tr><td>" + fdate(r.finished_at) + "</td><td>" + esc(r.bank_name) + (r.cat_name ? " · " + esc(r.cat_name) : "") + (r.lvl && r.lvl !== "all" && T[lang][r.lvl] ? " · " + t(r.lvl) : "") + "</td><td><b>" + r.score + "/" + r.total + "</b> (" + Math.round(100 * r.score / r.total) + " %)</td><td><button class='linkbtn' data-att='" + r.id + "'>" + t("see") + "</button></td></tr>").join("") + "</tbody></table>";
  document.querySelectorAll("[data-att]").forEach(b => b.onclick = () => openAttempt(b.dataset.att));
}
async function openAttempt(id) {
  try { S.review = await api("attempt", undefined, "&id=" + encodeURIComponent(id)); S.view = "review"; S.onlyWrong = false; render(); }
  catch (c) { flash("err", errText(c)); S.view = "home"; render(); }
}

// ---------- Examen ----------
function renderExam() {
  const E = S.exam, n = E.qs.length;
  app('<p class="eyebrow">' + esc(t("examsTitle")) + "</p><h2>" + fmt(t("answered"), E.ans.filter(x => x !== null).length, n) + '</h2><p class="minor">' + t("autosave") + '</p><form id="exam">' +
    E.qs.map((q, i) => '<fieldset class="exam-q" id="eq' + i + '" style="border:0;padding:22px 0;margin:0"><p class="qn">' + fmt(t("qOf"), i + 1, n) + " · " + esc(q.cat) + "</p><legend class='sr'>" + esc(q.q) + "</legend><h3>" + esc(q.q) + "</h3>" +
      q.o.map((o, k) => '<label class="answer"><input type="radio" name="q' + i + '" value="' + k + '"' + (E.ans[i] === k ? " checked" : "") + "><span>" + esc(o) + "</span></label>").join("") + "</fieldset>").join("") +
    '<div class="sticky-bar"><span id="cnt" class="minor" style="margin:0"></span><button type="button" class="btn" id="nextBlank">' + t("nextBlank") + '</button><button class="btn primary" id="send">' + t("submit") + '</button></div><p id="emsg" class="msg err hidden" role="alert"></p></form>');
  const upd = () => { $("#cnt").textContent = fmt(t("answered"), E.ans.filter(x => x !== null).length, n); };
  upd();
  $("#exam").onchange = e => { const m = /^q(\d+)$/.exec(e.target.name); if (m) { E.ans[+m[1]] = +e.target.value; upd(); saveAns(); } };
  $("#nextBlank").onclick = () => { const i = E.ans.indexOf(null); if (i >= 0) $("#eq" + i).scrollIntoView({behavior: "smooth", block: "center"}); };
  $("#exam").onsubmit = async e => {
    e.preventDefault();
    if (E.ans.includes(null) && !E.warned) { E.warned = true; $("#emsg").textContent = t("confirmBlank"); $("#emsg").classList.remove("hidden"); return; }
    $("#send").disabled = true;
    try { S.review = await api("submit", {attempt: E.id, answers: E.ans}); try { localStorage.removeItem(ansKey(E.id)); } catch (e) {} S.exam = null; S.view = "review"; S.onlyWrong = false; render(); }
    catch (c) { $("#emsg").textContent = errText(c); $("#emsg").classList.remove("hidden"); $("#send").disabled = false; }
  };
}
window.addEventListener("beforeunload", e => { if (S.view === "exam" && S.exam && S.exam.ans.some(x => x !== null)) { e.preventDefault(); e.returnValue = ""; } });

function renderReview() {
  const R = S.review, pct = R.total ? Math.round(100 * R.score / R.total) : 0;
  const list = R.questions.map((q, i) => [q, i]).filter(([q]) => !S.onlyWrong || !q.ok);
  app('<button class="linkbtn" id="back">← ' + t("back") + '</button><p class="eyebrow" style="margin-top:20px">' + esc(R.bank) + (R.cat ? " · " + esc(R.cat) : "") + (R.lvl && R.lvl !== "all" && T[lang][R.lvl] ? " · " + t(R.lvl) : "") + "</p>" +
    '<div class="card"><p class="minor" style="margin:0">' + t("yourScore") + '</p><div class="score">' + R.score + " / " + R.total + ' <small style="font-size:28px">(' + pct + " %)</small></div>" +
    '<p class="minor">' + t("target") + " <b>" + (pct >= 70 ? t("reached") : t("notReached")) + '</b></p><p class="minor">' + (R.locked ? t("lockedReview") + "</p><p class=\"minor\">" : "") + (R.mailed ? t("mailed") + " <b>" + esc(R.email) + "</b>." : t("notMailed")) + "</p>" + (R.version ? '<p class="minor">' + (R.reviewer ? t("reviewed") + ": " + t("revBy") + " · " : "") + t("version") + ": " + fdate(R.version) + "</p>" : "") + (R.locked ? "" : '<button class="btn" id="filter">' + (S.onlyWrong ? t("showAll") : t("onlyWrong")) + "</button>") + "</div>" +
    list.map(([q, i]) => '<div class="exam-q"><p class="qn">' + fmt(t("qOf"), i + 1, R.total) + (q.spec ? " · " + esc(q.spec) : "") + "</p><h3>" + esc(q.q) + "</h3>" +
      q.o.map((o, k) => '<div class="answer' + (k === q.correct ? " right" : (k === q.answer ? " wrong" : "")) + '"><span>' + (k === q.correct ? "✓ " : (k === q.answer ? "✗ " : "")) + esc(o) + "</span></div>").join("") +
      (q.answer === null ? '<p class="minor">' + t("blank") + "</p>" : "") +
      '<div class="explain">' + esc(q.x) + '<br><a href="' + esc(q.url) + '" target="_blank" rel="noopener">' + t("read") + " " + esc(q.t) + " →</a></div></div>").join(""));
  $("#back").onclick = () => { S.view = "home"; S.review = null; clearParams(); render(); };
  if ($("#filter")) $("#filter").onclick = () => { S.onlyWrong = !S.onlyWrong; render(); };
}

function renderReset() {
  app('<p class="eyebrow">MEDPEDIA.NET</p><h1>' + t("newPass") + '</h1><div class="acc-grid"><div class="card"><div id="fmsg"></div><form id="f"><label class="field">' + t("password8") +
    '<input name="password" type="password" autocomplete="new-password" minlength="8" required></label><button class="btn primary">' + t("doReset") + "</button></form></div></div>");
  $("#f").onsubmit = async e => {
    e.preventDefault(); const btn = e.target.querySelector("button"); btn.disabled = true;
    try { await api("reset", {token: S.resetToken, password: e.target.password.value}); await refresh(); flash("ok", t("resetOk")); S.view = "home"; clearParams(); render(); }
    catch (c) { $("#fmsg").innerHTML = '<div class="msg err">' + esc(errText(c)) + "</div>"; btn.disabled = false; }
  };
}

// ---------- Arranque ----------
(async function init() {
  try { await refresh(); } catch (c) { chrome(); app('<div class="msg err">' + esc(errText(c)) + "</div>"); return; }
  if (params.get("verificar")) {
    try { const r = await api("verify", {token: params.get("verificar")}); S.user = r.user; await refresh(); flash("ok", t("verified")); }
    catch (c) { flash("err", errText(c)); }
    clearParams();
  }
  if (params.get("clave")) { S.resetToken = params.get("clave"); S.view = "reset"; clearParams(); }
  if (params.get("pago") === "cancelado") { flash("warn", t("payCancel")); clearParams(); }
  if (params.get("pago") === "ok" && S.user) {
    clearParams();
    const fresh = () => S.user && S.user.last_payment && (Date.now() - new Date(S.user.last_payment.replace(" ", "T") + "Z")) < 3600e3;
    if (!fresh()) {
      flash("ok", t("payOk")); render();
      for (let i = 0; i < 12 && !fresh(); i++) { await new Promise(r => setTimeout(r, 3000)); try { await refresh(); } catch (e) {} }
    }
    flash(fresh() ? "ok" : "warn", fresh() ? t("payActive") : t("payWait")); S.catalog = null; return render();
  }
  if (params.get("intento") && S.user) { const id = params.get("intento"); clearParams(); return openAttempt(id); }
  render();
})();
})();
