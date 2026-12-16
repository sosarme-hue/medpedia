<?php
// Panel privado de estadísticas (solo administradores: admin_emails o, si no existe, free_emails de la configuración).
declare(strict_types=1);
require __DIR__ . '/../privado/lib.php';
start_session();
$u = current_user();
header('Content-Type: text/html; charset=utf-8'); header('Cache-Control: no-store'); header('X-Robots-Tag: noindex');
if (!is_admin($u)) { http_response_code($u ? 403 : 401); echo '<!DOCTYPE html><meta charset="utf-8"><title>Medpedia</title><p style="font-family:system-ui;padding:30px">Inicia sesión en <a href="/cuenta/">Mi cuenta</a> con el correo de administración.</p>'; exit; }
ensure_table('stats'); ensure_table('leads');
$days = (int)($_GET['d'] ?? 30); if (!in_array($days, [7, 30, 90, 365], true)) $days = 30;
$from = gmdate('Y-m-d', time() - ($days - 1) * 86400);
$rows = fn(string $sql, array $a = []) => q($sql, $a)->fetchAll();
$daily = $rows("SELECT day, COUNT(*) AS v, COUNT(DISTINCT vh) AS u FROM stats WHERE ev = 'view' AND day >= ? GROUP BY day ORDER BY day", [$from]);
$tot = one("SELECT COUNT(*) AS v, COUNT(DISTINCT day || vh) AS u FROM stats WHERE ev = 'view' AND day >= ?", [$from]) ?? ['v' => 0, 'u' => 0];
if (db()->getAttribute(PDO::ATTR_DRIVER_NAME) === 'mysql') $tot = one("SELECT COUNT(*) AS v, COUNT(DISTINCT CONCAT(day, vh)) AS u FROM stats WHERE ev = 'view' AND day >= ?", [$from]);
$ev = []; foreach ($rows("SELECT ev, COUNT(*) AS n FROM stats WHERE day >= ? GROUP BY ev", [$from]) as $r) $ev[$r['ev']] = (int)$r['n'];
$pages = $rows("SELECT path, COUNT(*) AS n FROM stats WHERE ev = 'view' AND day >= ? GROUP BY path ORDER BY n DESC LIMIT 15", [$from]);
$srcs = $rows("SELECT src, COUNT(*) AS n FROM stats WHERE ev = 'view' AND day >= ? AND src <> '' GROUP BY src ORDER BY n DESC LIMIT 15", [$from]);
$specs = $rows("SELECT path, SUM(ev = 'free_start') AS s, SUM(ev = 'free_end') AS e FROM stats WHERE ev IN ('free_start','free_end') AND day >= ? GROUP BY path ORDER BY s DESC", [$from]);
$dev = $rows("SELECT dev, COUNT(*) AS n FROM stats WHERE ev = 'view' AND day >= ? GROUP BY dev", [$from]);
$leads = one('SELECT COUNT(*) AS t, SUM(confirmed_at IS NOT NULL AND unsubscribed_at IS NULL) AS c FROM leads') ?? ['t' => 0, 'c' => 0];
$funnel = [['Visitas', (int)$tot['v']], ['Empiezan el examen gratuito', $ev['free_start'] ?? 0], ['Lo terminan', $ev['free_end'] ?? 0], ['Dejan su correo', $ev['lead'] ?? 0],
           ['Crean cuenta', $ev['signup'] ?? 0], ['Van al pago', $ev['checkout'] ?? 0], ['Pagan', $ev['paid'] ?? 0]];
$bar = fn($n, $max) => '<i style="width:' . ($max ? max(1, round(100 * $n / $max)) : 0) . '%"></i>';
$tbl = function (array $data, string $h1, string $h2) use ($bar) {
    if (!$data) return '<p class="m">Sin datos todavía.</p>';
    $max = max(array_column($data, 1));
    return '<table><tr><th>' . h($h1) . '</th><th>' . h($h2) . '</th></tr>' . implode('', array_map(fn($r) => '<tr><td>' . h((string)$r[0]) . '<div class="b">' . $bar($r[1], $max) . '</div></td><td>' . number_format((int)$r[1], 0, ',', '.') . '</td></tr>', $data)) . '</table>';
};
$maxd = $daily ? max(array_column($daily, 'v')) : 0;
?><!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Estadísticas · Medpedia</title>
<link rel="stylesheet" href="/assets/fonts/fonts.css"><style>
body{font-family:Inter,system-ui,sans-serif;background:#fafaf9;color:#0f0f0f;margin:0}.w{max-width:1040px;margin:0 auto;padding:28px 20px 60px}h1{font-family:Newsreader,serif;font-weight:400;font-size:40px;margin:0}h2{font-size:17px;margin:0 0 12px}
.top{display:flex;justify-content:space-between;align-items:end;gap:12px;flex-wrap:wrap;margin-bottom:22px}.top a{margin-left:8px;color:#1f4fc4;text-decoration:none;font-size:14px}.top a.on{font-weight:700;color:#0f0f0f}
.k{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:18px}.k div{background:#fff;border:1px solid #ebebe8;border-radius:12px;padding:16px}.k b{display:block;font-family:Newsreader,serif;font-weight:400;font-size:34px}.k span{font-size:13px;color:#5c5c58}
.g{display:grid;grid-template-columns:1fr 1fr;gap:14px}.c{background:#fff;border:1px solid #ebebe8;border-radius:12px;padding:18px;margin-bottom:14px}
table{width:100%;border-collapse:collapse;font-size:14px}th{text-align:left;color:#5c5c58;font-weight:500;padding:6px 0;border-bottom:1px solid #ebebe8}td{padding:7px 0;border-bottom:1px solid #f3f3f1;vertical-align:top}td:last-child,th:last-child{text-align:right;white-space:nowrap;padding-left:10px}
.b{height:5px;background:#f3f3f1;border-radius:3px;margin-top:5px}.b i{display:block;height:5px;background:#1f4fc4;border-radius:3px}.m{color:#5c5c58;font-size:14px}
.days{display:flex;align-items:flex-end;gap:2px;height:120px;margin-top:6px}.days i{flex:1;max-width:28px;background:#1f4fc4;border-radius:2px 2px 0 0;min-height:1px}
@media(max-width:760px){.k,.g{grid-template-columns:1fr 1fr}.g{grid-template-columns:1fr}}
</style></head><body><div class="w">
<div class="top"><div><p class="m" style="margin:0 0 4px">MEDPEDIA · PRIVADO</p><h1>Estadísticas</h1></div><div><?php foreach ([7, 30, 90, 365] as $d) echo '<a href="?d=' . $d . '"' . ($d === $days ? ' class="on"' : '') . '>' . $d . ' días</a>'; ?></div></div>
<div class="k"><div><b><?= number_format((int)$tot['v'], 0, ',', '.') ?></b><span>Páginas vistas</span></div><div><b><?= number_format((int)$tot['u'], 0, ',', '.') ?></b><span>Visitantes (únicos por día)</span></div>
<div><b><?= (int)($ev['free_end'] ?? 0) ?></b><span>Exámenes gratuitos terminados</span></div><div><b><?= (int)($ev['paid'] ?? 0) ?></b><span>Pagos</span></div></div>
<div class="c"><h2>Visitas por día</h2><?php if ($daily) { echo '<div class="days">'; foreach ($daily as $r) echo '<i title="' . h($r['day']) . ': ' . (int)$r['v'] . ' vistas, ' . (int)$r['u'] . ' visitantes" style="height:' . max(1, round(100 * $r['v'] / $maxd)) . '%"></i>'; echo '</div><p class="m">' . h($daily[0]['day']) . ' → ' . h(end($daily)['day']) . '</p>'; } else echo '<p class="m">Sin datos todavía.</p>'; ?></div>
<div class="g"><div class="c"><h2>Embudo de captación</h2><?= $tbl($funnel, 'Paso', 'Número') ?></div>
<div class="c"><h2>De dónde llegan</h2><?= $tbl(array_map(fn($r) => [$r['src'], (int)$r['n']], $srcs), 'Origen (utm_source o web)', 'Visitas') ?><p class="m">Para medir una campaña, añade <b>?utm_source=nombre</b> al enlace.</p></div>
<div class="c"><h2>Páginas más vistas</h2><?= $tbl(array_map(fn($r) => [$r['path'], (int)$r['n']], $pages), 'Página', 'Vistas') ?></div>
<div class="c"><h2>Examen gratuito por especialidad</h2><?php if ($specs) { echo '<table><tr><th>Especialidad</th><th>Empiezan · terminan</th></tr>'; foreach ($specs as $r) echo '<tr><td>' . h($r['path']) . '</td><td>' . (int)$r['s'] . ' · ' . (int)$r['e'] . '</td></tr>'; echo '</table>'; } else echo '<p class="m">Sin datos todavía.</p>'; ?></div>
<div class="c"><h2>Dispositivo</h2><?= $tbl(array_map(fn($r) => [$r['dev'] === 'm' ? 'Móvil' : 'Ordenador', (int)$r['n']], $dev), 'Tipo', 'Vistas') ?></div>
<div class="c"><h2>Correos del examen gratuito</h2><p><b><?= (int)$leads['c'] ?></b> confirmados y activos, de <?= (int)$leads['t'] ?> recibidos en total.</p><p class="m">Sin cookies: no se guarda la IP ni el navegador. Un visitante se cuenta una vez al día.</p></div></div>
</div></body></html>
