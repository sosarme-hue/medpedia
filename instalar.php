<?php
// Instalador y ajustes de medpedia.net.
// Escribe medpedia-config.php FUERA de public_html y crea las tablas. Ninguna clave se guarda en el repositorio:
// aquí solo está el hash SHA-256 de la clave de instalación.
declare(strict_types=1);
const INSTALL_KEY_SHA256 = '857f4f46847c9db9b23023c0fb38c29facff5a34d244c3433d880a8c5cb01da1';

$cfgFile = getenv('MEDPEDIA_CONFIG') ?: dirname(__DIR__) . '/medpedia-config.php';
// Desde la terminal o una tarea cron: php instalar.php clave=... db_name=... db_user=... db_pass=...
if (PHP_SAPI === 'cli') {
    foreach (array_slice($argv, 1) as $arg) { [$k, $v] = array_pad(explode('=', $arg, 2), 2, ''); $_POST[$k] = $v; }
    $_SERVER['REQUEST_METHOD'] = 'POST'; $_POST['format'] = 'json';
}
if (PHP_SAPI !== 'cli') { header('Cache-Control: no-store'); header('X-Robots-Tag: noindex'); }
$exists = is_file($cfgFile);
$cfg = $exists ? require $cfgFile : null;
$msg = '';

function ok_key(string $k, ?array $cfg): bool {
    if ($k === '') return false;
    if ($cfg && !empty($cfg['admin_hash'])) return password_verify($k, $cfg['admin_hash']);
    return hash_equals(INSTALL_KEY_SHA256, hash('sha256', $k));
}
function write_cfg(string $file, array $c): void {
    $php = "<?php\n// Configuración privada de medpedia.net. NO subir a ningún repositorio.\nreturn " . var_export($c, true) . ";\n";
    if (file_put_contents($file, $php, LOCK_EX) === false) throw new RuntimeException('No se puede escribir ' . $file);
    @chmod($file, 0600);
    if (function_exists('opcache_invalidate')) @opcache_invalidate($file, true);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $key = (string)($_POST['clave'] ?? '');
    if (PHP_SAPI !== 'cli') usleep(400000);
    if (!ok_key($key, $cfg)) { http_response_code(403); $msg = 'Clave incorrecta.'; }
    else try {
        $c = $cfg ?: ['site' => 'https://medpedia.net', 'mail_from' => 'info@medpedia.net', 'mail_name' => 'Medpedia', 'free_emails' => [],
                      'stripe' => ['secret' => '', 'webhook_secret' => '', 'price' => '', 'amount' => 4500]];
        if (!empty($_POST['db_name'])) {
            $c['db'] = ['dsn' => 'mysql:host=localhost;dbname=' . preg_replace('/[^A-Za-z0-9_]/', '', $_POST['db_name']) . ';charset=utf8mb4',
                        'user' => (string)$_POST['db_user'], 'pass' => (string)$_POST['db_pass']];
        }
        foreach (['secret', 'webhook_secret', 'price'] as $k)
            if (isset($_POST['stripe_' . $k]) && trim($_POST['stripe_' . $k]) !== '') $c['stripe'][$k] = trim($_POST['stripe_' . $k]);
        if (isset($_POST['free_emails']) && trim($_POST['free_emails']) !== '')
            $c['free_emails'] = array_values(array_filter(array_map('trim', preg_split('/[\s,;]+/', strtolower($_POST['free_emails'])))));
        if (isset($_POST['mail_from']) && filter_var($_POST['mail_from'], FILTER_VALIDATE_EMAIL)) $c['mail_from'] = $_POST['mail_from'];
        if (isset($_POST['smtp_pass']) && $_POST['smtp_pass'] !== '')
            $c['smtp'] = ['host' => 'smtp.hostinger.com', 'port' => 465, 'user' => $c['mail_from'], 'pass' => (string)$_POST['smtp_pass']];
        if (empty($c['admin_hash'])) $c['admin_hash'] = password_hash($key, PASSWORD_DEFAULT);
        if (empty($c['db'])) throw new RuntimeException('Faltan los datos de la base de datos.');
        $pdo = new PDO($c['db']['dsn'], $c['db']['user'], $c['db']['pass'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
        foreach (array_filter(array_map('trim', explode(';', file_get_contents(__DIR__ . '/privado/schema-mysql.sql')))) as $sql)
            if (stripos($sql, 'CREATE TABLE') !== false) $pdo->exec(preg_replace('/^--.*$/m', '', $sql));
        write_cfg($cfgFile, $c);
        $cfg = $c; $exists = true;
        $msg = 'Guardado. Base de datos lista. Correo: ' . (!empty($c['smtp']['pass']) ? 'SMTP con ' . $c['mail_from'] : 'sin contraseña de buzón (mail() de PHP)') . '. Pago con Stripe: ' . (!empty($c['stripe']['secret']) && !empty($c['stripe']['price']) && !empty($c['stripe']['webhook_secret']) ? 'ACTIVO.' : 'todavía sin activar.');
        $test = trim((string)($_POST['test_to'] ?? ''));
        if ($test !== '' && filter_var($test, FILTER_VALIDATE_EMAIL)) {
            putenv('MEDPEDIA_CONFIG=' . $cfgFile);
            require_once __DIR__ . '/privado/lib.php';
            $ok = send_mail($test, 'Medpedia · Correo de prueba', mail_layout('Correo de prueba', '<p>Si lees esto, el envío de correos de medpedia.net funciona.</p>'), 'Si lees esto, el envío de correos de medpedia.net funciona.');
            $msg .= $ok ? ' Correo de prueba enviado a ' . $test . '.' : ' ERROR al enviar el correo de prueba: revisa la contraseña del buzón.';
        }
    } catch (Throwable $e) { http_response_code(500); $msg = 'Error: ' . $e->getMessage(); }
    if (($_POST['format'] ?? '') === 'json') { if (PHP_SAPI !== 'cli') header('Content-Type: application/json'); echo json_encode(['msg' => $msg]), "\n"; exit; }
}
$st = $cfg['stripe'] ?? [];
$mask = fn($v) => $v ? substr($v, 0, 8) . '…' : '—';
?><!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Ajustes · Medpedia</title><link rel="stylesheet" href="/assets/medpedia.css"><link rel="stylesheet" href="/assets/cuenta.css"></head>
<body><main class="acc-main"><div class="wrap" style="max-width:720px">
<p class="eyebrow">MEDPEDIA.NET</p><h1>Ajustes del servidor</h1>
<?php if ($msg): ?><div class="msg <?= http_response_code() === 200 ? 'ok' : 'err' ?>"><?= htmlspecialchars($msg) ?></div><?php endif; ?>
<div class="card"><div class="status-line"><span>Configuración</span><b><?= $exists ? 'instalada' : 'sin instalar' ?></b></div>
<div class="status-line"><span>Stripe secret</span><b><?= htmlspecialchars($mask($st['secret'] ?? '')) ?></b></div>
<div class="status-line"><span>Stripe webhook</span><b><?= htmlspecialchars($mask($st['webhook_secret'] ?? '')) ?></b></div>
<div class="status-line"><span>Correo (SMTP)</span><b><?= !empty($cfg['smtp']['pass']) ? htmlspecialchars($cfg['smtp']['user']) : '—' ?></b></div>
<div class="status-line"><span>Acceso gratis</span><b><?= htmlspecialchars(implode(', ', $cfg['free_emails'] ?? []) ?: '—') ?></b></div>
<div class="status-line"><span>Precio (price_…)</span><b><?= htmlspecialchars($st['price'] ?? '—') ?: '—' ?></b></div></div>
<form method="post" class="card" autocomplete="off">
<label class="field">Clave de ajustes<input type="password" name="clave" required></label>
<?php if (!$exists): ?>
<label class="field">Base de datos<input name="db_name"></label><label class="field">Usuario<input name="db_user"></label><label class="field">Contraseña<input type="password" name="db_pass"></label>
<?php endif; ?>
<label class="field">Stripe · clave secreta (sk_live_… o rk_live_…)<input name="stripe_secret" placeholder="dejar vacío para no cambiar"></label>
<label class="field">Stripe · secreto del webhook (whsec_…)<input name="stripe_webhook_secret" placeholder="dejar vacío para no cambiar"></label>
<label class="field">Stripe · ID del precio de 45 € (price_…)<input name="stripe_price" placeholder="dejar vacío para no cambiar"></label>
<label class="field">Contraseña del buzón info@medpedia.net (para enviar los correos)<input type="password" name="smtp_pass" placeholder="dejar vacío para no cambiar"></label>
<label class="field">Enviar un correo de prueba a<input type="email" name="test_to" placeholder="opcional"></label>
<label class="field">Correos con acceso gratis (pruebas), separados por comas<input name="free_emails" placeholder="dejar vacío para no cambiar"></label>
<button class="btn primary">Guardar</button>
<p class="minor">Webhook de Stripe: <b>https://medpedia.net/api/webhook.php</b> · eventos <b>checkout.session.completed</b> y <b>checkout.session.async_payment_succeeded</b>.</p>
</form></div></main></body></html>
