"""Genera aviso-legal/, condiciones/ y privacidad/ (ES/EN) con la cabecera y el pie de medpedia."""
import os, sys
ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..")
T = {"name": "Alejandro Rosàs Navarro", "nif": "35056148P", "mail": "info@medpedia.net", "addr": "Calle Blaumar nº 19, bajos 1ª, 08812 Sant Pere de Ribes (Barcelona), España", "addr_en": "Calle Blaumar 19, bajos 1ª, 08812 Sant Pere de Ribes (Barcelona), Spain", "date": "29/11/2026", "date_en": "29 November 2026"}

PAGES = {
"aviso-legal": ("Aviso legal", "Legal notice", """
<p><b>Titular:</b> {name} · <b>NIF:</b> {nif} · <b>Domicilio:</b> {addr} · <b>Correo:</b> <a href="mailto:{mail}">{mail}</a></p>
<p>Medpedia.net es un portal que reúne las enciclopedias médicas de la red «pedia» y ofrece, mediante suscripción, exámenes de autoevaluación para médicos, estudiantes de Medicina y otros profesionales sanitarios.</p>
<p>Los contenidos son educativos e informativos. No sustituyen la valoración médica individual ni constituyen acreditación profesional ni créditos oficiales de formación.</p>
<h2>Propiedad intelectual</h2><p>Medpedia y todos sus contenidos (textos, preguntas, explicaciones, fotografías e ilustraciones propias, diseño, estructura, bases de datos y código) son obra de Alejandro Rosàs Navarro, que es su autor y titular de todos los derechos de propiedad intelectual. © 2026 Alejandro Rosàs Navarro. Todos los derechos reservados.</p><p>Queda prohibida la reproducción, distribución, comunicación pública o transformación, total o parcial, de estos contenidos por cualquier medio sin la autorización previa y por escrito del titular, salvo las citas breves con indicación de la fuente y enlace, en los términos del artículo 32 de la Ley de Propiedad Intelectual. Las imágenes o textos de terceros se identifican con su autor y licencia y pertenecen a sus titulares.</p><p>El nombre «Medpedia», su logotipo y el dominio medpedia.net pertenecen a su titular. Las enciclopedias enlazadas tienen sus propias condiciones editoriales.</p>
<p>Ver también: <a href="/condiciones/">Condiciones de contratación</a> · <a href="/privacidad/">Privacidad y cookies</a>.</p>
<p class="minor">Última actualización: {date}.</p>
""", """
<p><b>Owner:</b> {name} · <b>Tax ID (NIF):</b> {nif} · <b>Address:</b> {addr_en} · <b>Email:</b> <a href="mailto:{mail}">{mail}</a></p>
<p>Medpedia.net brings together the medical encyclopedias of the «pedia» network and offers, by membership, self-assessment exams for doctors, medical students and other health professionals.</p>
<p>Content is educational and informative. It does not replace individual medical assessment, nor does it provide professional accreditation or official training credits.</p>
<h2>Intellectual property</h2><p>Medpedia and all its content (texts, questions, explanations, original photographs and illustrations, design, structure, databases and code) are the work of Alejandro Rosàs Navarro, who is their author and owns all intellectual property rights. © 2026 Alejandro Rosàs Navarro. All rights reserved.</p><p>Reproduction, distribution, public communication or transformation of this content, in whole or in part, by any means, is prohibited without the owner's prior written permission, except for short quotations with credit and a link, as allowed by article 32 of the Spanish Intellectual Property Law. Third-party images or texts are credited with their author and licence and belong to their owners.</p><p>The name “Medpedia”, its logo and the medpedia.net domain belong to their owner. The linked encyclopedias have their own editorial terms.</p>
<p>See also: <a href="/condiciones/">Terms of purchase</a> · <a href="/privacidad/">Privacy and cookies</a>.</p>
<p class="minor">Last updated: {date_en}.</p>
"""),
"condiciones": ("Condiciones de contratación", "Terms of purchase", """
<h2>1. Quién vende</h2>
<p>{name}, NIF {nif}, con domicilio en {addr}, correo <a href="mailto:{mail}">{mail}</a> (en adelante, «Medpedia»).</p>
<h2>2. Qué se contrata</h2>
<p>Una suscripción personal que da acceso durante <b>12 meses</b> a los exámenes de autoevaluación y recursos reservados que el catálogo de Medpedia muestre como disponibles en cada momento. Cada examen tiene 200 preguntas tipo test con cuatro opciones (o todas las disponibles si el bloque elegido tiene menos), con corrección explicada, historial en tu cuenta y envío del resultado a tu correo confirmado. Las especialidades marcadas «en preparación» no forman parte de lo contratado hasta que se publiquen.</p>
<h2>3. Precio y pago</h2>
<p><b>45 € por 12 meses</b>, impuestos incluidos, en un único pago. No hay cuotas mensuales ni precios por especialidad. El pago se hace en la página segura de Stripe (Stripe Payments Europe, Ltd.); Medpedia no ve ni guarda los datos de tu tarjeta. Recibirás la confirmación por correo y la fecha de fin aparecerá en tu cuenta.</p>
<h2>4. Duración y renovación</h2>
<p>El acceso empieza cuando Stripe confirma el pago y dura 12 meses. <b>La renovación es manual</b>: no se hará ningún otro cobro sin que vuelvas a contratar. Si renuevas antes de que termine, los 12 meses nuevos se suman a la fecha de fin vigente.</p>
<h2>5. Derecho de desistimiento</h2>
<p>La suscripción es un contenido digital que se presta de inmediato. Antes de pagar te pedimos que solicites expresamente el acceso inmediato y que reconozcas que, una vez iniciado, pierdes el derecho de desistimiento de 14 días (artículo 103.m del Real Decreto Legislativo 1/2007, Ley General para la Defensa de los Consumidores y Usuarios). Si por un fallo técnico de Medpedia no pudieras acceder, escríbenos a {mail} y lo solucionaremos o te devolveremos el importe.</p>
<h2>6. Cuenta y uso</h2>
<p>La cuenta es personal e intransferible. No está permitido compartirla, ni copiar o redistribuir de forma masiva las preguntas y explicaciones. Podemos suspender una cuenta en caso de uso fraudulento. Puedes pedir la baja de tu cuenta cuando quieras escribiendo a {mail}; la baja no da derecho a devolución del periodo ya iniciado.</p>
<h2>7. Naturaleza de los exámenes</h2>
<p>Son herramientas de aprendizaje y autoevaluación. No constituyen habilitación profesional ni otorgan créditos oficiales de formación, salvo que un módulo anuncie expresamente una acreditación real. Cada banco de preguntas indica quién lo ha revisado y su fecha de versión.</p>
<h2>8. Cambios y ley aplicable</h2>
<p>Si cambian estas condiciones, las nuevas se aplican a las contrataciones posteriores. Se rigen por la ley española. Para cualquier reclamación, escríbenos a {mail}; si eres consumidor, puedes acudir a los tribunales de tu domicilio.</p>
<p class="minor">Última actualización: {date}.</p>
""", """
<h2>1. Seller</h2>
<p>{name}, Tax ID (NIF) {nif}, {addr_en}, email <a href="mailto:{mail}">{mail}</a> ("Medpedia").</p>
<h2>2. What you buy</h2>
<p>A personal membership giving access for <b>12 months</b> to the self-assessment exams and subscriber resources that Medpedia's catalogue shows as available at any time. Each exam has 200 multiple-choice questions with four options (or all available questions if the chosen block has fewer), with explained answers, history in your account and your result sent to your confirmed email. Specialties marked "in preparation" are not included until published.</p>
<h2>3. Price and payment</h2>
<p><b>€45 for 12 months</b>, taxes included, in a single payment. No monthly fees or per-specialty prices. Payment is made on Stripe's secure page (Stripe Payments Europe, Ltd.); Medpedia never sees or stores your card details.</p>
<h2>4. Duration and renewal</h2>
<p>Access starts when Stripe confirms payment and lasts 12 months. <b>Renewal is manual</b>: there will be no further charge unless you purchase again. If you renew early, the new 12 months are added to your current end date.</p>
<h2>5. Right of withdrawal</h2>
<p>The membership is digital content supplied immediately. Before paying, you expressly request immediate access and acknowledge that, once it begins, you lose the 14-day right of withdrawal (Article 103(m) of Spanish Royal Legislative Decree 1/2007). If a technical fault on our side prevents access, write to {mail} and we will fix it or refund you.</p>
<h2>6. Account and use</h2>
<p>Accounts are personal and non-transferable. Sharing an account or mass copying or redistributing questions and explanations is not allowed. You can close your account at any time by writing to {mail}; closing it does not entitle you to a refund of a period already started.</p>
<h2>7. Nature of the exams</h2>
<p>They are learning and self-assessment tools. They are not a professional qualification and award no official training credits unless a module expressly announces real accreditation.</p>
<h2>8. Changes and governing law</h2>
<p>Changes apply to later purchases. These terms are governed by Spanish law. For any complaint, write to {mail}; consumers may go to the courts of their place of residence.</p>
<p class="minor">Last updated: {date_en}.</p>
"""),
"privacidad": ("Privacidad y cookies", "Privacy and cookies", """
<h2>Responsable</h2>
<p>{name}, NIF {nif}, {addr}, <a href="mailto:{mail}">{mail}</a>.</p>
<h2>Qué datos tratamos y para qué</h2>
<ul><li><b>Cuenta:</b> correo, nombre (opcional), perfil (médico, estudiante u otro), idioma y contraseña (guardada cifrada, nunca en claro). Para crear y gestionar tu cuenta y confirmar tu correo.</li>
<li><b>Exámenes:</b> preguntas asignadas, tus respuestas, nota y fechas. Para corregir, guardar tu historial y enviarte el resultado a tu correo.</li>
<li><b>Pagos:</b> identificador de la sesión de pago, importe, fecha y periodo de acceso. Los datos de la tarjeta los trata Stripe, no Medpedia.</li>
<li><b>Seguridad:</b> dirección IP de forma temporal (24 horas) para limitar intentos de acceso.</li></ul>
<h2>Base legal</h2>
<p>La ejecución del contrato de suscripción y de la cuenta que solicitas, y el cumplimiento de obligaciones legales (por ejemplo, fiscales sobre los pagos).</p>
<h2>Quién más los trata</h2>
<p>Hostinger International Ltd. (alojamiento web, base de datos y correo, en la UE) y Stripe Payments Europe, Ltd. (pagos). No vendemos ni cedemos tus datos a terceros. No pedimos ni tratamos datos de pacientes: no los introduzcas en Medpedia.</p>
<h2>Cuánto tiempo</h2>
<p>Mientras tengas la cuenta. Si pides la baja, borramos tu cuenta y tu historial; los datos de pagos se conservan el tiempo que exige la ley fiscal.</p>
<h2>Tus derechos</h2>
<p>Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a {mail}. Si no quedas satisfecho, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>
<h2>Cookies y almacenamiento local</h2>
<p>Medpedia solo usa una cookie técnica necesaria (<code>mpsid</code>) para mantener tu sesión iniciada, que se borra al cerrar el navegador. En el almacenamiento local de tu navegador guardamos tu idioma y, mientras haces un examen, tus respuestas, para que no se pierdan si se cierra la página. No usamos cookies de publicidad ni de analítica.</p>
<p class="minor">Última actualización: {date}.</p>
""", """
<h2>Controller</h2>
<p>{name}, Tax ID (NIF) {nif}, {addr_en}, <a href="mailto:{mail}">{mail}</a>.</p>
<h2>What we process and why</h2>
<ul><li><b>Account:</b> email, name (optional), profile, language and password (stored hashed, never in plain text), to create and manage your account and confirm your email.</li>
<li><b>Exams:</b> assigned questions, your answers, score and dates, to mark them, keep your history and email you the result.</li>
<li><b>Payments:</b> payment session ID, amount, date and access period. Card details are handled by Stripe, not Medpedia.</li>
<li><b>Security:</b> IP address, temporarily (24 hours), to limit sign-in attempts.</li></ul>
<h2>Legal basis</h2>
<p>Performance of the membership and account contract you request, and compliance with legal obligations (e.g. tax rules on payments).</p>
<h2>Who else processes them</h2>
<p>Hostinger International Ltd. (hosting, database and email, in the EU) and Stripe Payments Europe, Ltd. (payments). We do not sell or share your data. We do not ask for or process patient data: do not enter it in Medpedia.</p>
<h2>How long</h2>
<p>While you keep your account. If you close it, we delete your account and history; payment records are kept as long as tax law requires.</p>
<h2>Your rights</h2>
<p>You can request access, rectification, erasure, objection, restriction and portability by writing to {mail}. You can also complain to the Spanish Data Protection Agency (aepd.es).</p>
<h2>Cookies and local storage</h2>
<p>Medpedia only uses one necessary technical cookie (<code>mpsid</code>) to keep you signed in, deleted when you close the browser. Your browser's local storage keeps your language and, during an exam, your answers so they are not lost. No advertising or analytics cookies.</p>
<p class="minor">Last updated: {date_en}.</p>
"""),
}

TPL = """<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#143d46">
<title>{t_es} · Medpedia</title><link rel="canonical" href="https://medpedia.net/{slug}/">
<link rel="stylesheet" href="/assets/medpedia.css?v=2"><link rel="stylesheet" href="/assets/cuenta.css?v=2"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<style>.legal h2{{font-size:22px;letter-spacing:0;margin:28px 0 8px}}.legal p,.legal li{{margin:0 0 10px;max-width:760px}}.legal [lang=en]{{display:none}}html[lang=en] .legal [lang=es]{{display:none}}html[lang=en] .legal [lang=en]{{display:block}}</style>
</head><body>
<header><div class="wrap bar"><a class="brand" href="/">med<span>pedia</span></a><nav class="acc-nav"><a href="/cuenta/" id="acc">Mi cuenta</a></nav>
<div class="lang" aria-label="Idioma / Language"><button id="es" aria-pressed="true">ES</button><button id="en" aria-pressed="false">EN</button></div></div></header>
<main class="acc-main legal"><div class="wrap">
<div lang="es"><p class="eyebrow">MEDPEDIA.NET</p><h1>{t_es}</h1>{body_es}</div>
<div lang="en"><p class="eyebrow">MEDPEDIA.NET</p><h1>{t_en}</h1>{body_en}</div>
</div></main>
<footer><div class="wrap"><div class="footer-bar"><a class="brand" href="/">med<span>pedia</span></a><div class="footer-links"><a href="/aviso-legal/">Aviso legal</a><a href="/condiciones/">Condiciones</a><a href="/privacidad/">Privacidad</a></div></div><div class="footer-bottom">© 2026 Alejandro Rosàs Navarro · Todos los derechos reservados</div></div></footer>
<script>(function(){{var l="es";try{{l=localStorage.getItem("mp_lang")||l}}catch(e){{}}
function set(x){{l=x;document.documentElement.lang=x;document.getElementById("es").setAttribute("aria-pressed",x==="es");document.getElementById("en").setAttribute("aria-pressed",x==="en");document.getElementById("acc").textContent=x==="es"?"Mi cuenta":"My account";document.title=(x==="es"?{tj_es}:{tj_en})+" · Medpedia";try{{localStorage.setItem("mp_lang",x)}}catch(e){{}}}}
document.getElementById("es").onclick=function(){{set("es")}};document.getElementById("en").onclick=function(){{set("en")}};set(l);}})();</script>
</body></html>
"""
import json
for slug, (t_es, t_en, es, en) in PAGES.items():
    os.makedirs(os.path.join(ROOT, slug), exist_ok=True)
    open(os.path.join(ROOT, slug, "index.html"), "w", encoding="utf-8").write(TPL.format(
        slug=slug, t_es=t_es, t_en=t_en, tj_es=json.dumps(t_es), tj_en=json.dumps(t_en), body_es=es.format(**T), body_en=en.format(**T)))
    print(slug)
