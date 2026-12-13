<?php
// Medpedia: utilidades comunes del servidor (base de datos, sesión, correo, bancos de preguntas).
// Las claves viven en medpedia-config.php, FUERA de public_html y fuera del repositorio.
declare(strict_types=1);

const ACCESS_MONTHS = 12;
const EXAM_SIZES = [10, 25, 50, 100, 200]; // tamaños que puede elegir el suscriptor
const MIX = 'mix'; const MIX_NAME = ['Examen multidisciplinar', 'Multidisciplinary exam']; // examen con preguntas de varias especialidades
const EXAM_SIZE = 200;   // preguntas por examen (o todas las disponibles si el bloque tiene menos)
const REVIEWER = ['IA (Claude, de Anthropic) con supervisión editorial del Dr. Alejandro Rosàs Navarro', 'AI (Claude, by Anthropic) with editorial oversight by Dr. Alejandro Rosàs Navarro']; // cómo se revisan los bancos (se muestra en lugar del campo reviewer de los datos)
const TARGET_PCT = 70;   // objetivo orientativo de aciertos

function cfg(?string $key = null) {
    static $c = null;
    if ($c === null) {
        $file = getenv('MEDPEDIA_CONFIG') ?: dirname(__DIR__, 2) . '/medpedia-config.php';
        if (!is_file($file)) { http_response_code(503); exit('Medpedia: falta la configuración del servidor.'); }
        $c = require $file;
    }
    return $key === null ? $c : ($c[$key] ?? null);
}

function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $d = cfg('db');
        $pdo = new PDO($d['dsn'], $d['user'] ?? null, $d['pass'] ?? null, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    }
    return $pdo;
}

function q(string $sql, array $args = []): PDOStatement { $s = db()->prepare($sql); $s->execute($args); return $s; }
function one(string $sql, array $args = []): ?array { $r = q($sql, $args)->fetch(); return $r ?: null; }
function now(): string { return gmdate('Y-m-d H:i:s'); }

// ---------- Respuestas JSON ----------
function out($data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function fail(string $code, int $http = 400): void { out(['error' => $code], $http); }
function body(): array {
    $j = json_decode(file_get_contents('php://input') ?: '[]', true);
    return is_array($j) ? $j : [];
}

// ---------- Sesión ----------
function start_session(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    session_name('mpsid');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Lax']);
    ini_set('session.use_strict_mode', '1');
    session_start();
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(24));
}
function check_csrf(): void {
    $h = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!is_string($h) || !hash_equals($_SESSION['csrf'] ?? '', $h)) fail('csrf', 403);
}
function current_user(): ?array {
    if (empty($_SESSION['uid'])) return null;
    return one('SELECT * FROM users WHERE id = ?', [$_SESSION['uid']]);
}
function require_user(): array { $u = current_user(); if (!$u) fail('login', 401); return $u; }
function has_access(array $u): bool {
    if (in_array(strtolower($u['email']), array_map('strtolower', cfg('free_emails') ?? []), true) && $u['verified_at']) return true;
    return $u['verified_at'] && $u['access_until'] && $u['access_until'] > now();
}
function public_user(array $u): array {
    return ['email' => $u['email'], 'name' => $u['name'], 'profile' => $u['profile'], 'lang' => $u['lang'],
        'verified' => (bool)$u['verified_at'], 'access_until' => $u['access_until'], 'access' => has_access($u),
        'last_payment' => one('SELECT MAX(created_at) AS m FROM payments WHERE user_id = ?', [$u['id']])['m'] ?? null];
}

// ---------- Límite de intentos ----------
function throttle(string $key, int $max, int $seconds): void {
    $since = gmdate('Y-m-d H:i:s', time() - $seconds);
    $n = (int)one('SELECT COUNT(*) AS n FROM throttle WHERE k = ? AND at > ?', [$key, $since])['n'];
    if ($n >= $max) fail('too_many', 429);
}
function hit(string $key): void {
    q('INSERT INTO throttle (k, at) VALUES (?, ?)', [$key, now()]);
    if (random_int(1, 50) === 1) q('DELETE FROM throttle WHERE at < ?', [gmdate('Y-m-d H:i:s', time() - 86400)]);
}
function ip(): string { return substr($_SERVER['REMOTE_ADDR'] ?? '0', 0, 64); }

// ---------- Analítica propia y correos del examen gratuito ----------
// Las tablas stats y leads se crean solas la primera vez (no hace falta volver a ejecutar instalar.php).
function ensure_table(string $name): void {
    static $done = [];
    if (isset($done[$name])) return;
    $done[$name] = true;
    foreach (explode(';', file_get_contents(__DIR__ . '/schema-mysql.sql')) as $sql) {
        if (!preg_match('/CREATE TABLE IF NOT EXISTS ' . preg_quote($name, '/') . '\b/', $sql)) continue;
        $sql = preg_replace('/^--.*$/m', '', $sql);
        if (db()->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite') { // solo para pruebas locales
            $sql = preg_replace(['/INT UNSIGNED AUTO_INCREMENT PRIMARY KEY/', '/\) ENGINE=.*$/s', '/,\s*INDEX \([^)]*\)/'], ['INTEGER PRIMARY KEY AUTOINCREMENT', ')', ''], $sql);
        }
        db()->exec($sql);
    }
}
function visitor_hash(): string { // cambia cada día; no permite seguir a nadie de un día para otro
    $salt = (string)(cfg('stats_salt') ?? '') . (string)(cfg('db')['pass'] ?? '') . 'medpedia';
    return substr(hash_hmac('sha256', ip() . '|' . ($_SERVER['HTTP_USER_AGENT'] ?? '') . '|' . gmdate('Y-m-d'), $salt), 0, 16);
}
function track(string $ev, string $path = '', string $src = '', string $lang = ''): void {
    try {
        ensure_table('stats');
        $ua = (string)($_SERVER['HTTP_USER_AGENT'] ?? '');
        q('INSERT INTO stats (day, ev, path, src, lang, dev, vh, at) VALUES (?,?,?,?,?,?,?,?)',
            [gmdate('Y-m-d'), substr($ev, 0, 20), mb_substr($path, 0, 120), mb_substr($src, 0, 80), substr($lang, 0, 2), preg_match('/Mobi|Android|iPhone/i', $ua) ? 'm' : 'd', visitor_hash(), now()]);
    } catch (Throwable $e) { error_log('Medpedia stats: ' . $e->getMessage()); }
}
function is_admin(?array $u): bool {
    if (!$u || !$u['verified_at']) return false;
    $list = cfg('admin_emails') ?? cfg('free_emails') ?? [];
    return in_array(strtolower($u['email']), array_map('strtolower', $list), true);
}

// ---------- Tokens ----------
function new_token(): array { $t = bin2hex(random_bytes(24)); return [$t, hash('sha256', $t)]; }

// ---------- Correo ----------
function send_mail(string $to, string $subject, string $html, string $text): bool {
    $from = cfg('mail_from'); $name = cfg('mail_name') ?: 'Medpedia';
    if (cfg('dev')) {
        file_put_contents(sys_get_temp_dir() . '/medpedia-mail.log',
            "=== " . now() . "\nTo: $to\nSubject: $subject\n\n$text\n\n", FILE_APPEND);
        file_put_contents(sys_get_temp_dir() . '/medpedia-mail-last.html', $html);
        return true;
    }
    $b = 'mp' . bin2hex(random_bytes(8));
    $headers = [
        'From: =?UTF-8?B?' . base64_encode($name) . "?= <$from>",
        "Reply-To: $from",
        'MIME-Version: 1.0',
        "Content-Type: multipart/alternative; boundary=\"$b\"",
    ];
    $msg = "--$b\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($text)) . "--$b\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($html)) . "--$b--";
    $subj = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    $smtp = cfg('smtp');
    if (!empty($smtp['pass'])) return smtp_send($smtp, $from, $to, $subj, $headers, $msg);
    return mail($to, $subj, $msg, implode("\r\n", $headers), '-f' . $from);
}

// Envío autenticado por SMTP (buzón del dominio en Hostinger). Sin dependencias externas.
function smtp_send(array $c, string $from, string $to, string $subj, array $headers, string $body): bool {
    $host = $c['host'] ?? 'smtp.hostinger.com'; $port = (int)($c['port'] ?? 465); $user = $c['user'] ?? $from;
    $fp = @stream_socket_client("ssl://$host:$port", $errno, $errstr, 20);
    if (!$fp) { error_log("Medpedia SMTP: $errstr"); return false; }
    stream_set_timeout($fp, 20);
    $read = function () use ($fp) { $r = ''; while (($l = fgets($fp, 1024)) !== false) { $r .= $l; if (isset($l[3]) && $l[3] === ' ') break; } return $r; };
    $cmd = function (string $c, string $ok) use ($fp, $read) { if ($c !== '') fwrite($fp, $c . "\r\n"); $r = $read(); if (strpos($r, $ok) !== 0) throw new RuntimeException(trim($r)); return $r; };
    try {
        $cmd('', '220');
        $cmd('EHLO medpedia.net', '250');
        $cmd('AUTH LOGIN', '334');
        $cmd(base64_encode($user), '334');
        $cmd(base64_encode((string)$c['pass']), '235');
        $cmd("MAIL FROM:<$from>", '250');
        $cmd("RCPT TO:<$to>", '25');
        $cmd('DATA', '354');
        $data = implode("\r\n", array_merge(["To: <$to>", "Subject: $subj", 'Date: ' . date('r'),
            'Message-ID: <' . bin2hex(random_bytes(12)) . '@medpedia.net>'], $headers)) . "\r\n\r\n" . $body;
        $data = preg_replace('/^\./m', '..', str_replace(["\r\n", "\n"], ["\n", "\r\n"], $data));
        $cmd($data . "\r\n.", '250');
        $cmd('QUIT', '221');
        fclose($fp);
        return true;
    } catch (Throwable $e) { error_log('Medpedia SMTP: ' . $e->getMessage()); @fclose($fp); return false; }
}
function h(?string $s): string { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }
function mail_layout(string $title, string $inner): string {
    return '<!doctype html><html><body style="margin:0;background:#f4f1ea;font-family:Georgia,serif;color:#173b44">'
        . '<div style="max-width:620px;margin:0 auto;padding:28px 22px"><p style="font:700 20px Georgia,serif;margin:0 0 18px">med<span style="color:#006f70">pedia</span></p>'
        . '<div style="background:#fff;border:1px solid #ddd6c8;border-radius:10px;padding:24px">'
        . '<h1 style="font:600 22px Georgia,serif;margin:0 0 14px">' . h($title) . '</h1>' . $inner . '</div>'
        . '<p style="font:12px system-ui,sans-serif;color:#5b6b69;margin-top:16px">Medpedia.net · Autoevaluación educativa. No sustituye el juicio clínico. / Educational self-assessment. It does not replace clinical judgement.</p>'
        . '</div></body></html>';
}
function site_url(string $path = ''): string { return rtrim(cfg('site'), '/') . '/' . ltrim($path, '/'); }

// ---------- Bancos de preguntas ----------
// Los bancos (con las respuestas) y los PDF viven en un repositorio privado aparte, clonado en public_html/datos/
// (carpeta con .htaccess que deniega el acceso web). Si no existe, se usan privado/banco y privado/pdf (desarrollo).
function data_dir(): string {
    $d = dirname(__DIR__) . '/datos/medpedia';
    return is_dir($d . '/banco') ? $d : __DIR__;
}
function banks(): array {
    static $b = null;
    if ($b === null) {
        $b = [];
        foreach (glob(data_dir() . '/banco/*.json') as $f) {
            $d = json_decode(file_get_contents($f), true);
            $byId = [];
            foreach ($d['questions'] as $qq) $byId[$qq['id']] = $qq;
            $d['byId'] = $byId;
            // Varios exámenes completos por especialidad: <esp>.json es el examen 1 y <esp>-lN.json el examen N.
            $d['spec'] = $d['spec'] ?? preg_replace('/-l\d+$/', '', $d['id']);
            $d['lot'] = (int)($d['lot'] ?? (preg_match('/-l(\d+)$/', $d['id'], $m) ? $m[1] : 1));
            $b[$d['id']] = $d;
        }
        ksort($b);
    }
    return $b;
}
function pdf_path(string $bank, string $kind, string $lang): string { return data_dir() . '/pdf/' . $bank . '-' . $kind . '-' . $lang . '.pdf'; }
function lang_of($l): string { return $l === 'en' ? 'en' : 'es'; }
