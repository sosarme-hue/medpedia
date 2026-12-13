# medpedia.net

Portal de las enciclopedias médicas «pedia» con suscripción anual (45 €, pago único con Stripe, renovación manual) y exámenes tipo test por especialidad. El resultado de cada examen se envía al correo confirmado del suscriptor.

## Estructura
- `index.html` y `assets/medpedia.css`: portada (diseño de Alex, ES/EN).
- `cuenta/` y `assets/cuenta.js|css`: registro, confirmación de correo, contraseña, pago, exámenes, corrección e historial.
- `api/index.php`: API JSON (`/api/?a=me|register|verify|resend|login|logout|forgot|reset|checkout|catalog|start|submit|attempt|history`).
- `api/webhook.php`: webhook de Stripe. Único sitio donde se concede el acceso (12 meses, idempotente por sesión de pago).
- `privado/`: biblioteca común, esquema SQL y bancos de preguntas con las respuestas. Bloqueado por `.htaccess`.
- `herramientas/build_banco.py`: convierte los `q*.txt` de una pedia en `privado/banco/<id>.json`.

## Configuración (fuera del repo)
`medpedia-config.php` va en la carpeta del dominio, **fuera de `public_html`** (`dirname(public_html)/medpedia-config.php`):
```php
<?php return [
  'site' => 'https://medpedia.net',
  'db' => ['dsn' => 'mysql:host=localhost;dbname=...;charset=utf8mb4', 'user' => '...', 'pass' => '...'],
  'stripe' => ['secret' => 'sk_live_...', 'webhook_secret' => 'whsec_...', 'price' => 'price_...', 'amount' => 4500],
  'mail_from' => 'info@medpedia.net', 'mail_name' => 'Medpedia',
  'free_emails' => [],   // correos con acceso sin pago (pruebas)
];
```
Sin `stripe.secret` el botón de pago queda desactivado y la web funciona igual.

## Añadir otra especialidad
```
python3 herramientas/build_banco.py <carpeta-q> <web-clonada> https://cardiolopedia.com cardiologia "Cardiología|Cardiology" cats.json privado/banco/cardiologia.json
```
y añadir el dominio a `EXAMS` en `index.html`.

Vista previa al compartir y datos estructurados: después de build_en.js o de regenerar páginas, ejecutar `python3 herramientas/meta_social.py`.
