<?php
declare(strict_types=1);

header('Cache-Control: no-store');

function terminar(int $status): void
{
    http_response_code($status);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    terminar(405);
}

$token = $_SERVER['HTTP_X_MAELSTROM_COTIZACIONES'] ?? '';
if (!hash_equals('__COTIZACIONES_TOKEN_SHA256__', hash('sha256', $token))) {
    terminar(403);
}

$body = file_get_contents('php://input', false, null, 0, 35001);
if ($body === false || strlen($body) > 35000) {
    terminar(400);
}
$datos = json_decode($body, true, 8);
$campos = ['folio', 'nombre', 'email', 'telefono', 'comuna', 'tipo', 'servicio', 'descripcion', 'especialidad'];
foreach ($campos as $campo) {
    if (!is_string($datos[$campo] ?? null)) {
        terminar(400);
    }
}
$folio = $datos['folio'];
$areas = ['gas' => 'Gas', 'hidraulica' => 'Agua potable'];
$area = $areas[$datos['especialidad']] ?? null;
if (!preg_match('/\A[A-F0-9]{12}\z/', $folio) || $area === null) {
    terminar(400);
}

$registro = dirname(__DIR__) . '/.maelstrom-cotizaciones';
if (!is_dir($registro) && !@mkdir($registro, 0700) && !is_dir($registro)) {
    terminar(503);
}
$recibo = @fopen($registro . '/' . $folio, 'c+');
if ($recibo === false || !flock($recibo, LOCK_EX)) {
    terminar(503);
}
if (fgetc($recibo) === '1') {
    terminar(204);
}

$destino = 'contacto@maelstrom.cl';
$asunto = '=?UTF-8?B?' . base64_encode("Cotización de $area · $folio") . '?=';
$contenido = implode("\r\n", [
    "Nueva solicitud de cotización de $area",
    "Folio: $folio",
    'Nombre o empresa: ' . $datos['nombre'],
    'Correo: ' . $datos['email'],
    'Teléfono: ' . ($datos['telefono'] ?: 'Sin teléfono'),
    'Comuna: ' . $datos['comuna'],
    'Tipo de instalación: ' . $datos['tipo'],
    'Servicio: ' . $datos['servicio'],
    '',
    'Descripción del proyecto:',
    $datos['descripcion']
]);
$headers = [
    'From' => 'MAELSTROM <' . $destino . '>',
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=UTF-8',
    'Content-Transfer-Encoding' => 'quoted-printable'
];
if (filter_var($datos['email'], FILTER_VALIDATE_EMAIL) && strpbrk($datos['email'], "\r\n") === false) {
    $headers['Reply-To'] = $datos['email'];
}
if (!function_exists('mail') || !mail($destino, $asunto, quoted_printable_encode($contenido), $headers)) {
    terminar(502);
}

rewind($recibo);
if (fwrite($recibo, '1') !== 1 || !fflush($recibo)) {
    error_log('MAELSTROM: no se pudo registrar el envío del folio ' . $folio);
}
terminar(204);
