<?php
// Webhook de Stripe. Configurar en Stripe: https://medpedia.net/api/webhook.php
// Eventos: checkout.session.completed y checkout.session.async_payment_succeeded.
// Solo aquí se concede el acceso (nunca por la success_url).
declare(strict_types=1);
require __DIR__ . '/../privado/lib.php';

$payload = file_get_contents('php://input') ?: '';
$sig = $_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '';
$secret = cfg('stripe')['webhook_secret'] ?? '';
if (!$secret || !verify_signature($payload, $sig, $secret)) { http_response_code(400); exit('bad signature'); }

$ev = json_decode($payload, true);
$type = $ev['type'] ?? '';
$s = $ev['data']['object'] ?? [];

if (in_array($type, ['checkout.session.completed', 'checkout.session.async_payment_succeeded'], true)
    && ($s['object'] ?? '') === 'checkout.session' && ($s['mode'] ?? '') === 'payment' && ($s['payment_status'] ?? '') === 'paid') {
    $conf = cfg('stripe');
    $uid = (int)($s['metadata']['user_id'] ?? $s['client_reference_id'] ?? 0);
    $amount = (int)($s['amount_total'] ?? 0);
    $cur = strtolower((string)($s['currency'] ?? ''));
    $u = $uid ? one('SELECT * FROM users WHERE id = ?', [$uid]) : null;
    if (!$u || $amount < (int)($conf['amount'] ?? 4500) || $cur !== 'eur') {
        error_log('Medpedia webhook: pago no asignado ' . ($s['id'] ?? '?'));
        http_response_code(200); exit('ignored');
    }
    $pdo = db();
    $pdo->beginTransaction();
    try {
        if (one('SELECT id FROM payments WHERE stripe_session = ?', [$s['id']])) { $pdo->commit(); exit('duplicate'); }
        $u = one('SELECT * FROM users WHERE id = ?' . ($pdo->getAttribute(PDO::ATTR_DRIVER_NAME) === 'mysql' ? ' FOR UPDATE' : ''), [$uid]);
        $base = ($u['access_until'] && $u['access_until'] > now()) ? strtotime($u['access_until'] . ' UTC') : time();
        $until = gmdate('Y-m-d H:i:s', strtotime('+' . ACCESS_MONTHS . ' months', $base));
        q('INSERT INTO payments (stripe_session, user_id, amount, currency, granted_until, created_at) VALUES (?,?,?,?,?,?)',
            [$s['id'], $uid, $amount, $cur, $until, now()]);
        q('UPDATE users SET access_until = ? WHERE id = ?', [$until, $uid]);
        $pdo->commit();
        track('paid', '', '', (string)$u['lang']);
    } catch (Throwable $e) {
        $pdo->rollBack();
        if (one('SELECT id FROM payments WHERE stripe_session = ?', [$s['id']])) exit('duplicate'); // carrera entre reintentos
        error_log('Medpedia webhook: ' . $e->getMessage()); http_response_code(500); exit('error');
    }
    $es = $u['lang'] !== 'en';
    $d = date($es ? 'd/m/Y' : 'j M Y', strtotime($until . ' UTC'));
    $title = $es ? 'Tu acceso a Medpedia está activo' : 'Your Medpedia access is active';
    $p = $es ? "Gracias. Tu acceso a los exámenes y recursos reservados está activo hasta el $d. La renovación es manual: no haremos ningún otro cobro."
             : "Thank you. Your access to exams and subscriber resources is active until $d. Renewal is manual: there will be no further charges.";
    $link = site_url('cuenta/');
    send_mail($u['email'], 'Medpedia · ' . $title, mail_layout($title, '<p>' . h($p) . '</p><p><a href="' . h($link) . '">' . ($es ? 'Ir a mi cuenta' : 'Go to my account') . '</a></p>'), "$title\n\n$p\n\n$link\n");
}
http_response_code(200);
echo 'ok';

function verify_signature(string $payload, string $header, string $secret, int $tolerance = 300): bool {
    $t = null; $sigs = [];
    foreach (explode(',', $header) as $part) {
        [$k, $v] = array_pad(explode('=', trim($part), 2), 2, '');
        if ($k === 't') $t = (int)$v;
        if ($k === 'v1') $sigs[] = $v;
    }
    if (!$t || !$sigs || abs(time() - $t) > $tolerance) return false;
    $expected = hash_hmac('sha256', $t . '.' . $payload, $secret);
    foreach ($sigs as $s) if (hash_equals($expected, $s)) return true;
    return false;
}
