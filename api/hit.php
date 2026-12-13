<?php
// Analítica propia sin cookies: registra visitas y pasos del examen gratuito. No abre sesión ni guarda IP o navegador.
declare(strict_types=1);
require __DIR__ . '/../privado/lib.php';
header('Cache-Control: no-store');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
$ua = (string)($_SERVER['HTTP_USER_AGENT'] ?? '');
if ($ua === '' || preg_match('/bot|crawl|spider|slurp|preview|headless|facebookexternalhit|whatsapp|lighthouse|curl|wget|python/i', $ua)) { http_response_code(204); exit; }
$in = json_decode(file_get_contents('php://input') ?: '', true);
if (!is_array($in)) { http_response_code(400); exit; }
$ev = (string)($in['e'] ?? 'view');
if (!in_array($ev, ['view', 'free_start', 'free_end', 'lead_form', 'cta_sub'], true)) { http_response_code(400); exit; }
$path = (string)($in['p'] ?? '');
if ($ev === 'view' && !preg_match('#^/[a-z0-9/_-]{0,118}$#', $path)) { http_response_code(400); exit; }
if ($ev !== 'view') $path = preg_replace('/[^a-z0-9-]/', '', strtolower($path)); // especialidad del examen gratuito
// Origen: utm_source si lo trae el enlace de la campaña; si no, el dominio que envía la visita (sin la ruta).
$src = strtolower(preg_replace('/[^a-z0-9._-]/i', '', (string)($in['u'] ?? '')));
if ($src === '') {
    $host = strtolower((string)(parse_url((string)($in['r'] ?? ''), PHP_URL_HOST) ?? ''));
    $host = preg_replace('/^(www\.|m\.|l\.|lm\.)/', '', $host);
    if ($host !== '' && !preg_match('/(^|\.)medpedia\.net$/', $host)) $src = $host;
}
ensure_table('stats');
if ((int)one('SELECT COUNT(*) AS n FROM stats WHERE day = ? AND vh = ?', [gmdate('Y-m-d'), visitor_hash()])['n'] >= 300) { http_response_code(204); exit; } // tope antiabuso
track($ev, $path, $src, lang_of($in['l'] ?? 'es'));
http_response_code(204);
