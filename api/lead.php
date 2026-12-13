<?php
// Correo opcional al terminar el examen gratuito: consentimiento expreso, confirmación por correo (doble opt-in) y baja con un clic.
declare(strict_types=1);
require __DIR__ . '/../privado/lib.php';
ensure_table('leads');
const LEAD_CONSENT = ['es' => 'Quiero recibir mi resultado y una pregunta semanal de Medpedia por correo. Puedo darme de baja cuando quiera.',
                      'en' => 'Send me my result and a weekly Medpedia question by email. I can unsubscribe at any time.'];

function page(string $lang, string $title, string $text): void {
    header('Content-Type: text/html; charset=utf-8'); header('Cache-Control: no-store'); header('X-Robots-Tag: noindex');
    $home = $lang === 'en' ? '/en/' : '/';
    echo '<!DOCTYPE html><html lang="' . $lang . '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>' . h($title) . ' · Medpedia</title>'
       . '<link rel="stylesheet" href="/assets/fonts/fonts.css"><style>body{font-family:Inter,system-ui,sans-serif;background:#fafaf9;color:#0f0f0f;margin:0;display:grid;place-items:center;min-height:100vh;padding:20px}main{max-width:520px;background:#fff;border:1px solid #ebebe8;border-radius:14px;padding:32px}h1{font-family:Newsreader,serif;font-weight:400;font-size:34px;margin:0 0 12px}a{color:#1f4fc4}</style></head>'
       . '<body><main><h1>' . h($title) . '</h1><p>' . h($text) . '</p><p><a href="' . $home . '#examen-gratis">' . ($lang === 'en' ? 'Back to Medpedia →' : 'Volver a Medpedia →') . '</a></p></main></body></html>';
    exit;
}

// Confirmación desde el correo
if (isset($_GET['c'])) {
    $l = one('SELECT * FROM leads WHERE confirm_hash = ?', [hash('sha256', (string)$_GET['c'])]);
    if (!$l) page('es', 'Enlace no válido', 'Este enlace ya se ha usado o ha caducado.');
    if (!$l['confirmed_at']) { q('UPDATE leads SET confirmed_at = ?, unsubscribed_at = NULL WHERE id = ?', [now(), $l['id']]); track('lead_ok', $l['spec'], $l['src'], $l['lang']); }
    $en = $l['lang'] === 'en';
    page($l['lang'], $en ? 'Subscription confirmed' : 'Suscripción confirmada', $en ? 'Thank you. You will receive one Medpedia question a week. Every email includes a link to unsubscribe.' : 'Gracias. Recibirás una pregunta de Medpedia a la semana. Cada correo lleva un enlace para darte de baja.');
}
// Baja con un clic
if (isset($_GET['baja'])) {
    $t = (string)$_GET['baja'];
    $l = preg_match('/^[a-f0-9]{48}$/', $t) ? one('SELECT * FROM leads WHERE unsub_token = ?', [$t]) : null;
    if (!$l) page('es', 'Enlace no válido', 'No encontramos esta suscripción.');
    q('UPDATE leads SET unsubscribed_at = ? WHERE id = ?', [now(), $l['id']]);
    $en = $l['lang'] === 'en';
    page($l['lang'], $en ? 'Unsubscribed' : 'Baja realizada', $en ? 'You will not receive any more emails from Medpedia.' : 'No recibirás más correos de Medpedia.');
}

// Alta desde el examen gratuito (POST JSON)
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('method', 405);
$in = body();
throttle('lead:' . ip(), 5, 3600);
$email = strtolower(trim((string)($in['email'] ?? '')));
if (strlen($email) > 190 || !filter_var($email, FILTER_VALIDATE_EMAIL)) fail('email');
if (($in['consent'] ?? false) !== true) fail('consent');
$lang = lang_of($in['lang'] ?? 'es');
$spec = preg_replace('/[^a-z0-9-]/', '', strtolower((string)($in['spec'] ?? '')));
$specName = mb_substr(trim((string)($in['specName'] ?? '')), 0, 80);
$score = max(0, min(10, (int)($in['score'] ?? 0))); $total = max(1, min(10, (int)($in['total'] ?? 10)));
$src = strtolower(preg_replace('/[^a-z0-9._-]/i', '', (string)($in['src'] ?? '')));
hit('lead:' . ip());
[$tok, $hash] = new_token();
$old = one('SELECT * FROM leads WHERE email = ?', [$email]);
if ($old && $old['confirmed_at'] && !$old['unsubscribed_at']) out(['ok' => true, 'already' => true]); // ya suscrito: no se reenvía nada
if ($old) q('UPDATE leads SET lang = ?, spec = ?, score = ?, total = ?, consent_text = ?, consent_at = ?, confirm_hash = ?, confirmed_at = NULL WHERE id = ?', [$lang, $spec, $score, $total, LEAD_CONSENT[$lang], now(), $hash, $old['id']]);
else q('INSERT INTO leads (email, lang, spec, score, total, src, consent_text, consent_at, confirm_hash, unsub_token, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
    [$email, $lang, $spec, $score, $total, $src, LEAD_CONSENT[$lang], now(), $hash, bin2hex(random_bytes(24)), now()]);
track('lead', $spec, $src, $lang);
$en = $lang === 'en';
$pct = (int)round(100 * $score / $total);
$link = site_url('api/lead.php?c=' . $tok);
$title = $en ? "Your result: $score/$total ($pct%)" : "Tu resultado: $score/$total ($pct %)";
$p1 = ($en ? 'Free practice test' : 'Examen gratuito') . ($specName ? ' · ' . $specName : '');
$p2 = $en ? 'To receive one Medpedia question a week, confirm your email. If you did not request this, ignore this message and we will not write to you again.'
          : 'Para recibir una pregunta de Medpedia a la semana, confirma tu correo. Si no lo has pedido tú, ignora este mensaje y no volveremos a escribirte.';
$btn = $en ? 'Confirm my email' : 'Confirmar mi correo';
$more = $en ? 'Keep training with 25,000 questions across 25 specialties: ' : 'Sigue entrenando con 25.000 preguntas de 25 especialidades: ';
send_mail($email, 'Medpedia · ' . $title, mail_layout($title, '<p style="font:15px system-ui,sans-serif">' . h($p1) . '</p><p style="font:14px system-ui,sans-serif">' . h($p2) . '</p><p><a href="' . h($link) . '" style="display:inline-block;background:#1f4fc4;color:#fff;padding:12px 18px;border-radius:6px;text-decoration:none;font-family:system-ui,sans-serif">' . h($btn) . '</a></p><p style="font:14px system-ui,sans-serif">' . h($more) . '<a href="' . h(site_url($en ? 'en/' : '')) . '">medpedia.net</a></p>'),
    "$title\n$p1\n\n$p2\n\n$link\n\n$more" . site_url($en ? 'en/' : '') . "\n");
out(['ok' => true]);
