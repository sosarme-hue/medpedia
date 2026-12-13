<?php
// Medpedia API: /api/?a=accion. Respuestas JSON. Las POST necesitan la cabecera X-CSRF-Token de /api/?a=me.
declare(strict_types=1);
require __DIR__ . '/../privado/lib.php';
start_session();

$a = $_GET['a'] ?? '';
$post = $_SERVER['REQUEST_METHOD'] === 'POST';
if ($post) check_csrf();
$in = $post ? body() : [];

function valid_password($p): bool { return is_string($p) && mb_strlen($p) >= 8 && mb_strlen($p) <= 200; }
function clean_email($e): string {
    $e = strtolower(trim((string)$e));
    if (strlen($e) > 190 || !filter_var($e, FILTER_VALIDATE_EMAIL)) fail('email');
    return $e;
}

function send_verify(array $u): void {
    [$t, $hash] = new_token();
    q('UPDATE users SET verify_hash = ? WHERE id = ?', [$hash, $u['id']]);
    $es = $u['lang'] !== 'en';
    $link = site_url('cuenta/?verificar=' . $t);
    $title = $es ? 'Confirma tu correo' : 'Confirm your email';
    $p = $es ? 'Pulsa el botón para confirmar que este es tu correo. A esta dirección enviaremos los resultados de tus exámenes.'
             : 'Press the button to confirm this is your email. Your exam results will be sent to this address.';
    $btn = $es ? 'Confirmar correo' : 'Confirm email';
    send_mail($u['email'], 'Medpedia · ' . $title,
        mail_layout($title, '<p>' . h($p) . '</p><p><a href="' . h($link) . '" style="display:inline-block;background:#006f70;color:#fff;padding:12px 18px;border-radius:6px;text-decoration:none;font-family:system-ui,sans-serif">' . h($btn) . '</a></p><p style="font:13px system-ui,sans-serif;color:#5b6b69">' . h($link) . '</p>'),
        "$title\n\n$p\n\n$link\n");
}

switch ($a) {

case 'me':
    $u = current_user();
    $pub = $u ? public_user($u) : null;
    if ($u) $pub['payments'] = q('SELECT amount, currency, granted_until, created_at FROM payments WHERE user_id = ? ORDER BY id DESC', [$u['id']])->fetchAll();
    out(['csrf' => $_SESSION['csrf'], 'user' => $pub,
         'price' => cfg('stripe')['amount'] ?? 4500, 'checkout' => !empty(cfg('stripe')['secret'])]);

case 'register':
    if (!$post) fail('method', 405);
    throttle('reg:' . ip(), 6, 3600); hit('reg:' . ip());
    $email = clean_email($in['email'] ?? '');
    if (!valid_password($in['password'] ?? null)) fail('password');
    $name = mb_substr(trim((string)($in['name'] ?? '')), 0, 120);
    $profile = in_array($in['profile'] ?? '', ['medico', 'estudiante', 'otro'], true) ? $in['profile'] : 'otro';
    if (empty($in['terms'])) fail('terms');
    if (one('SELECT id FROM users WHERE email = ?', [$email])) fail('exists', 409);
    q('INSERT INTO users (email, pass_hash, name, profile, lang, created_at) VALUES (?,?,?,?,?,?)',
        [$email, password_hash($in['password'], PASSWORD_DEFAULT), $name, $profile, lang_of($in['lang'] ?? 'es'), now()]);
    $u = one('SELECT * FROM users WHERE email = ?', [$email]);
    session_regenerate_id(true); $_SESSION['uid'] = (int)$u['id'];
    send_verify($u);
    track('signup', '', '', $u['lang']);
    out(['ok' => true, 'user' => public_user($u)]);

case 'resend':
    if (!$post) fail('method', 405);
    $u = require_user();
    if ($u['verified_at']) out(['ok' => true]);
    throttle('resend:' . $u['id'], 4, 3600); hit('resend:' . $u['id']);
    send_verify($u);
    out(['ok' => true]);

case 'verify':
    if (!$post) fail('method', 405);
    $t = (string)($in['token'] ?? '');
    if (!preg_match('/^[a-f0-9]{48}$/', $t)) fail('token');
    $u = one('SELECT * FROM users WHERE verify_hash = ?', [hash('sha256', $t)]);
    if (!$u) fail('token');
    q('UPDATE users SET verified_at = ?, verify_hash = NULL WHERE id = ?', [now(), $u['id']]);
    session_regenerate_id(true); $_SESSION['uid'] = (int)$u['id'];
    out(['ok' => true, 'user' => public_user(one('SELECT * FROM users WHERE id = ?', [$u['id']]))]);

case 'login':
    if (!$post) fail('method', 405);
    $email = strtolower(trim((string)($in['email'] ?? '')));
    throttle('login:' . ip(), 20, 900); throttle('login:' . $email, 8, 900);
    $u = one('SELECT * FROM users WHERE email = ?', [$email]);
    if (!$u || !password_verify((string)($in['password'] ?? ''), $u['pass_hash'])) {
        hit('login:' . ip()); hit('login:' . $email); fail('credentials', 401);
    }
    if (password_needs_rehash($u['pass_hash'], PASSWORD_DEFAULT))
        q('UPDATE users SET pass_hash = ? WHERE id = ?', [password_hash($in['password'], PASSWORD_DEFAULT), $u['id']]);
    session_regenerate_id(true); $_SESSION['uid'] = (int)$u['id'];
    out(['ok' => true, 'user' => public_user($u)]);

case 'logout':
    if (!$post) fail('method', 405);
    $_SESSION = []; session_regenerate_id(true); $_SESSION['csrf'] = bin2hex(random_bytes(24));
    out(['ok' => true, 'csrf' => $_SESSION['csrf']]);

case 'forgot':
    if (!$post) fail('method', 405);
    throttle('forgot:' . ip(), 5, 3600); hit('forgot:' . ip());
    $email = strtolower(trim((string)($in['email'] ?? '')));
    $u = one('SELECT * FROM users WHERE email = ?', [$email]);
    if ($u) {
        [$t, $hash] = new_token();
        q('UPDATE users SET reset_hash = ?, reset_expires = ? WHERE id = ?', [$hash, gmdate('Y-m-d H:i:s', time() + 3600), $u['id']]);
        $es = lang_of($in['lang'] ?? $u['lang']) === 'es';
        $link = site_url('cuenta/?clave=' . $t);
        $title = $es ? 'Nueva contraseña' : 'New password';
        $p = $es ? 'Has pedido cambiar la contraseña de Medpedia. El enlace caduca en una hora. Si no lo has pedido tú, ignora este correo.'
                 : 'You asked to change your Medpedia password. The link expires in one hour. If you did not ask for it, ignore this email.';
        send_mail($u['email'], 'Medpedia · ' . $title,
            mail_layout($title, '<p>' . h($p) . '</p><p><a href="' . h($link) . '">' . h($link) . '</a></p>'), "$title\n\n$p\n\n$link\n");
    }
    out(['ok' => true]); // misma respuesta exista o no la cuenta

case 'reset':
    if (!$post) fail('method', 405);
    $t = (string)($in['token'] ?? '');
    if (!preg_match('/^[a-f0-9]{48}$/', $t)) fail('token');
    if (!valid_password($in['password'] ?? null)) fail('password');
    $u = one('SELECT * FROM users WHERE reset_hash = ? AND reset_expires > ?', [hash('sha256', $t), now()]);
    if (!$u) fail('token');
    // Quien recibe el enlace en su correo también lo confirma.
    q('UPDATE users SET pass_hash = ?, reset_hash = NULL, reset_expires = NULL, verified_at = COALESCE(verified_at, ?) WHERE id = ?',
        [password_hash($in['password'], PASSWORD_DEFAULT), now(), $u['id']]);
    session_regenerate_id(true); $_SESSION['uid'] = (int)$u['id'];
    out(['ok' => true]);

case 'checkout':
    if (!$post) fail('method', 405);
    $u = require_user();
    if (!$u['verified_at']) fail('verify', 403);
    if (empty($in['terms']) || empty($in['immediate'])) fail('terms');
    $s = cfg('stripe');
    if (empty($s['secret']) || empty($s['price'])) fail('checkout_off', 503);
    throttle('checkout:' . $u['id'], 10, 3600); hit('checkout:' . $u['id']);
    $lang = lang_of($in['locale'] ?? $u['lang']);
    $ch = curl_init('https://api.stripe.com/v1/checkout/sessions');
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_USERPWD => $s['secret'] . ':', CURLOPT_TIMEOUT => 20,
        CURLOPT_POSTFIELDS => http_build_query([
            'mode' => 'payment',
            'line_items' => [['price' => $s['price'], 'quantity' => 1]],
            'customer_email' => $u['email'],
            'client_reference_id' => (string)$u['id'],
            'metadata' => ['user_id' => (string)$u['id'], 'plan' => 'annual_45', 'terms_accepted_at' => now(), 'immediate_access_consent' => 'yes'],
            'payment_intent_data' => ['metadata' => ['user_id' => (string)$u['id']], 'description' => 'Medpedia · 12 meses'],
            'locale' => $lang,
            'success_url' => site_url('cuenta/?pago=ok'),
            'cancel_url' => site_url('cuenta/?pago=cancelado'),
        ])]);
    $res = json_decode((string)curl_exec($ch), true);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    if ($code !== 200 || empty($res['url'])) { error_log('Medpedia checkout: ' . json_encode($res)); fail('stripe', 502); }
    track('checkout', '', '', $u['lang']);
    out(['url' => $res['url']]);

case 'catalog':
    $list = [];
    foreach (banks() as $b) {
        $cats = [];
        foreach ($b['cats'] as $k => $names) $cats[$k] = ['name' => $names, 'est' => 0, 'pro' => 0]; // + 'enf' (Pediatría), 'opt' (Oftalmología), 'hig' (Odontología), 'aud' (Otorrinolaringología), 'lab' (Hematología) o 'fis' (Traumatología) si el banco los usa
        foreach ($b['questions'] as $qq) if (empty($qq['retired']) && !isset($cats[$qq['cat']][$qq['lvl']])) $cats[$qq['cat']][$qq['lvl']] = 0;
        foreach ($b['questions'] as $qq) if (empty($qq['retired'])) $cats[$qq['cat']][$qq['lvl']]++;
        $list[] = ['id' => $b['id'], 'spec' => $b['spec'], 'lot' => $b['lot'], 'pdf' => is_file(pdf_path($b['id'], 'examen', 'es')), 'name' => $b['name'], 'site' => $b['site'], 'total' => count(array_filter($b['questions'], fn($x) => empty($x['retired']))),
            'cats' => $cats, 'langs' => $b['langs'] ?? ['es', 'en'], 'version' => $b['version'] ?? '', 'reviewer' => $b['reviewer'] ?? ''];
    }
    out(['banks' => $list]);

case 'pdf': // descarga del examen completo o de sus respuestas en PDF (solo suscriptores)
    $u = require_user();
    if (!has_access($u)) fail('access', 402);
    $b = banks()[$_GET['bank'] ?? ''] ?? null;
    $kind = $_GET['kind'] ?? '';
    if (!$b || !in_array($kind, ['examen', 'respuestas'], true)) fail('bank');
    $lang = bank_lang($b, $_GET['lang'] ?? $u['lang']);
    $f = pdf_path($b['id'], $kind, $lang);
    if (!is_file($f)) fail('pdf', 404);
    $name = 'medpedia-' . $b['spec'] . '-' . ($lang === 'en' ? 'exam' : 'examen') . $b['lot'] . ($kind === 'respuestas' ? ($lang === 'en' ? '-answers' : '-respuestas') : '') . '-' . $lang . '.pdf';
    header('Content-Type: application/pdf');
    header('Content-Disposition: attachment; filename="' . $name . '"');
    header('Content-Length: ' . filesize($f));
    header('Cache-Control: private, no-store');
    header('X-Content-Type-Options: nosniff');
    readfile($f);
    exit;

case 'muestra': // muestra pública: unas páginas reales de examen y respuestas (sin cuenta)
    $f = (string)($_GET['f'] ?? '');
    if (!preg_match('/^[a-z]+-(?:examen-|respuestas-)?(?:es|en)\.(pdf|png)$/', $f, $m)) fail('muestra', 404);
    $path = data_dir() . '/muestras/' . $f;
    if (!is_file($path)) fail('muestra', 404);
    header('Content-Type: ' . ($m[1] === 'pdf' ? 'application/pdf' : 'image/png'));
    if ($m[1] === 'pdf') header('Content-Disposition: inline; filename="medpedia-muestra-' . $f . '"');
    header('Content-Length: ' . filesize($path));
    header('Cache-Control: public, max-age=86400');
    header('X-Content-Type-Options: nosniff');
    readfile($path);
    exit;

case 'start':
    if (!$post) fail('method', 405);
    $u = require_user();
    if (!has_access($u)) fail('access', 402);
    $lvl = (string)($in['lvl'] ?? 'all'); // nivel elegido por el suscriptor ('all' = todos)
    if (!in_array($lvl, ['all', 'est', 'pro', 'enf', 'opt', 'hig', 'aud', 'lab', 'fis'], true)) fail('lvl');
    $n = (int)($in['n'] ?? EXAM_SIZE); // tamaño elegido: examen rápido de 10, 25 o 50, o completo
    if (!in_array($n, EXAM_SIZES, true)) fail('n');
    $items = [];
    if (($in['bank'] ?? '') === MIX) { // examen aleatorio multidisciplinar: preguntas de varias especialidades
        $lang = lang_of($in['lang'] ?? $u['lang']);
        $want = is_array($in['specs'] ?? null) ? array_map('strval', $in['specs']) : [];
        $by = []; // especialidad => [[banco, pregunta], ...]
        foreach (banks() as $b) {
            if (($want && !in_array($b['spec'], $want, true)) || !in_array($lang, $b['langs'] ?? ['es', 'en'], true)) continue;
            foreach ($b['questions'] as $x) if (empty($x['retired']) && ($lvl === 'all' || $x['lvl'] === $lvl)) $by[$b['spec']][] = [$b['id'], $x['id']];
        }
        if (!$by) fail('empty');
        foreach ($by as &$l) shuffle($l); unset($l);
        // Reparto equilibrado: una pregunta de cada especialidad por vuelta, en orden aleatorio.
        while (count($items) < $n && $by) {
            $keys = array_keys($by); shuffle($keys);
            foreach ($keys as $k) {
                if (count($items) >= $n) break;
                [$bid, $qid] = array_pop($by[$k]);
                if (!$by[$k]) unset($by[$k]);
                $perm = [0, 1, 2, 3]; shuffle($perm); $items[] = [$qid, $perm, $bid];
            }
        }
        shuffle($items);
        $bankId = MIX; $cat = 'all'; $ver = '';
    } else {
        $b = banks()[$in['bank'] ?? ''] ?? null;
        if (!$b) fail('bank');
        $cat = (string)($in['cat'] ?? 'all');
        if ($cat !== 'all' && !isset($b['cats'][$cat])) fail('cat');
        $lang = bank_lang($b, $in['lang'] ?? $u['lang']);
        $pool = array_values(array_filter($b['questions'], fn($x) => empty($x['retired']) && ($cat === 'all' || $x['cat'] === $cat) && ($lvl === 'all' || $x['lvl'] === $lvl)));
        if (!$pool) fail('empty');
        shuffle($pool);
        foreach (array_slice($pool, 0, $n) as $x) { $perm = [0, 1, 2, 3]; shuffle($perm); $items[] = [$x['id'], $perm]; }
        $bankId = $b['id']; $ver = (string)($b['version'] ?? '');
    }
    q('INSERT INTO attempts (user_id, bank, version, cat, lvl, lang, items, total, started_at) VALUES (?,?,?,?,?,?,?,?,?)',
        [$u['id'], $bankId, $ver, $cat, $lvl, $lang, json_encode($items), count($items), now()]);
    $at = one('SELECT * FROM attempts WHERE id = ?', [(int)db()->lastInsertId()]);
    out(open_exam($at));

case 'open': // examen empezado y sin terminar (últimos 7 días), para continuarlo
    $u = require_user();
    $at = one('SELECT * FROM attempts WHERE user_id = ? AND finished_at IS NULL AND started_at > ? ORDER BY id DESC LIMIT 1',
        [$u['id'], gmdate('Y-m-d H:i:s', time() - 7 * 86400)]);
    out(['exam' => ($at && has_access($u)) ? open_exam($at) : null]);

case 'submit':
    if (!$post) fail('method', 405);
    $u = require_user();
    $at = one('SELECT * FROM attempts WHERE id = ? AND user_id = ?', [(int)($in['attempt'] ?? 0), $u['id']]);
    if (!$at) fail('attempt', 404);
    if ($at['finished_at']) out(review($at, $u)); // reenvío: no se vuelve a corregir
    $items = json_decode($at['items'], true);
    $ans = is_array($in['answers'] ?? null) ? array_values($in['answers']) : [];
    $clean = []; $score = 0;
    foreach ($items as $i => [$qid, $perm]) {
        $v = $ans[$i] ?? null;
        $v = (is_int($v) && $v >= 0 && $v <= 3) ? $v : null;
        $clean[] = $v;
        if ($v !== null && $perm[$v] === 0) $score++;
    }
    $fin = now();
    $up = q('UPDATE attempts SET answers = ?, score = ?, finished_at = ? WHERE id = ? AND finished_at IS NULL', [json_encode($clean), $score, $fin, $at['id']]);
    $at = one('SELECT * FROM attempts WHERE id = ?', [$at['id']]);
    $r = review($at, $u);
    if ($up->rowCount() === 1 && $u['verified_at']) {
        if (mail_result($r, $u)) q('UPDATE attempts SET mailed_at = ? WHERE id = ?', [now(), $at['id']]);
        $r['mailed'] = true;
    }
    out($r);

case 'attempt':
    $u = require_user();
    $at = one('SELECT * FROM attempts WHERE id = ? AND user_id = ? AND finished_at IS NOT NULL', [(int)($_GET['id'] ?? 0), $u['id']]);
    if (!$at) fail('attempt', 404);
    $r = review($at, $u);
    if (!has_access($u)) { $r['questions'] = []; $r['locked'] = true; } // al caducar: solo la nota
    out($r);

case 'history':
    $u = require_user();
    $rows = q('SELECT id, bank, version, cat, lvl, lang, score, total, finished_at FROM attempts WHERE user_id = ? AND finished_at IS NOT NULL ORDER BY id DESC LIMIT 100', [$u['id']])->fetchAll();
    $bk = banks();
    foreach ($rows as &$r) {
        $b = $bk[$r['bank']] ?? null;
        $li = $r['lang'] === 'en' ? 1 : 0;
        $r['bank_name'] = $r['bank'] === MIX ? MIX_NAME[$li] : ($b['name'][$li] ?? $r['bank']);
        $r['cat_name'] = $r['cat'] === 'all' ? null : ($b['cats'][$r['cat']][$li] ?? $r['cat']);
    }
    out(['attempts' => $rows]);

default:
    fail('unknown', 404);
}

// Preguntas de un intento sin las respuestas correctas (las opciones van en el orden barajado del intento).
function open_exam(array $at): array {
    $L = $at['lang']; $li = $L === 'en' ? 1 : 0; $mix = $at['bank'] === MIX;
    $qs = [];
    foreach (json_decode($at['items'], true) as $it) {
        [$b, $x] = item_src($at, $it); if (!$x) continue;
        $qs[] = ['q' => $x[$L]['q'], 'o' => array_map(fn($i) => $x[$L]['o'][$i], $it[1]), 'cat' => ($mix ? $b['name'][$li] . ' · ' : '') . $b['cats'][$x['cat']][$li]];
    }
    $b0 = $mix ? null : banks()[$at['bank']];
    return ['attempt' => (int)$at['id'], 'bank' => $mix ? MIX_NAME[$li] : $b0['name'][$li], 'cat' => ($mix || $at['cat'] === 'all') ? null : $b0['cats'][$at['cat']][$li],
        'started_at' => $at['started_at'], 'questions' => $qs];
}
// Banco y pregunta de un elemento del intento: [id, permutación] o, en el multidisciplinar, [id, permutación, banco].
function item_src(array $at, array $it): array {
    $b = banks()[$it[2] ?? $at['bank']] ?? null;
    return [$b, $b ? ($b['byId'][$it[0]] ?? null) : null];
}

// Corrección completa de un intento terminado (solo para su dueño).
// Idioma del examen: el pedido, si el banco lo tiene; si no, el primero del banco (p. ej. Enfermería solo en castellano).
function bank_lang(array $b, $want): string {
    $l = lang_of($want); $have = $b['langs'] ?? ['es', 'en'];
    return in_array($l, $have, true) ? $l : $have[0];
}

function review(array $at, array $u): array {
    $mix = $at['bank'] === MIX; $b = $mix ? null : banks()[$at['bank']];
    $L = $at['lang']; $li = $L === 'en' ? 1 : 0;
    $items = json_decode($at['items'], true);
    $ans = json_decode((string)$at['answers'], true) ?: [];
    $qs = [];
    foreach ($items as $i => $it) {
        [$qb, $x] = item_src($at, $it); $perm = $it[1];
        if (!$x) continue;
        $v = $ans[$i] ?? null;
        $qs[] = [
            'spec' => $mix ? $qb['name'][$li] : null,
            'q' => $x[$L]['q'],
            'o' => array_map(fn($k) => $x[$L]['o'][$k], $perm),
            'correct' => array_search(0, $perm, true),
            'answer' => $v,
            'ok' => $v !== null && $perm[$v] === 0,
            'x' => $x[$L]['x'], 'url' => $x[$L]['url'], 't' => $x[$L]['t'],
        ];
    }
    return ['attempt' => (int)$at['id'], 'bank' => $mix ? MIX_NAME[$li] : $b['name'][$li], 'cat' => ($mix || $at['cat'] === 'all') ? null : $b['cats'][$at['cat']][$li],
        'lvl' => $at['lvl'], 'lang' => $L, 'version' => $at['version'] ?? '', 'reviewer' => $mix ? '' : ($b['reviewer'] ?? ''), 'score' => (int)$at['score'], 'total' => (int)$at['total'],
        'finished_at' => $at['finished_at'], 'mailed' => (bool)$at['mailed_at'], 'email' => $u['email'], 'questions' => $qs];
}

function mail_result(array $r, array $u): bool {
    $es = $r['lang'] !== 'en';
    $pct = $r['total'] ? round(100 * $r['score'] / $r['total']) : 0;
    $scope = $r['bank'] . ($r['cat'] ? ' · ' . $r['cat'] : '');
    $title = $es ? "Tu resultado: {$r['score']} de {$r['total']} ($pct %)" : "Your result: {$r['score']} out of {$r['total']} ($pct%)";
    $goal = $es ? ('Objetivo orientativo: ' . TARGET_PCT . ' % de aciertos. ' . ($pct >= TARGET_PCT ? 'Objetivo alcanzado.' : 'Aún por debajo del objetivo.'))
                : ('Learning target: ' . TARGET_PCT . '% correct. ' . ($pct >= TARGET_PCT ? 'Target reached.' : 'Still below target.'));
    $rev = $r['reviewer'] ? ($es ? 'Revisión: ' : 'Review: ') . REVIEWER[$es ? 0 : 1] . ' · ' . $r['version'] : '';
    $html = '<p style="font:15px system-ui,sans-serif">' . h($scope) . ($rev ? '<br><span style="font-size:13px;color:#506970">' . h($rev) . '</span>' : '') . '</p><p style="font:14px system-ui,sans-serif;color:#506970">' . h($goal) . '</p>';
    $text = "$title\n$scope\n$goal\n\n";
    $wrong = array_filter($r['questions'], fn($x) => !$x['ok']);
    if ($wrong) {
        $html .= '<h2 style="font:600 17px Georgia,serif;margin:22px 0 8px">' . ($es ? 'Preguntas para repasar' : 'Questions to review') . '</h2>';
        $text .= ($es ? "Preguntas para repasar" : "Questions to review") . "\n\n";
        foreach ($wrong as $x) {
            $yours = $x['answer'] === null ? ($es ? 'Sin responder' : 'Not answered') : $x['o'][$x['answer']];
            $html .= '<div style="border-top:1px solid #e4ddd0;padding:12px 0;font:14px/1.5 system-ui,sans-serif"><p style="margin:0 0 6px;font-weight:600">' . ($x['spec'] ? '<span style="color:#506970;font-weight:400">' . h($x['spec']) . ' · </span>' : '') . h($x['q']) . '</p>'
                . '<p style="margin:0;color:#9b2c2c">' . ($es ? 'Tu respuesta: ' : 'Your answer: ') . h($yours) . '</p>'
                . '<p style="margin:0;color:#006f70">' . ($es ? 'Correcta: ' : 'Correct: ') . h($x['o'][$x['correct']]) . '</p>'
                . '<p style="margin:6px 0">' . h($x['x']) . '</p><p style="margin:0"><a href="' . h($x['url']) . '">' . h($x['t']) . ' →</a></p></div>';
            $text .= "- {$x['q']}\n  " . ($es ? 'Correcta: ' : 'Correct: ') . $x['o'][$x['correct']] . "\n  {$x['x']}\n  {$x['url']}\n\n";
        }
    } else {
        $html .= '<p>' . ($es ? '¡Todas correctas!' : 'All correct!') . '</p>';
    }
    $link = site_url('cuenta/?intento=' . $r['attempt']);
    $html .= '<p style="margin-top:20px"><a href="' . h($link) . '">' . ($es ? 'Ver la corrección completa en tu cuenta' : 'See the full review in your account') . '</a></p>';
    $text .= "\n$link\n";
    return send_mail($u['email'], 'Medpedia · ' . $title, mail_layout($title, $html), $text);
}
