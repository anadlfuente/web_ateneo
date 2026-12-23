<?php
require __DIR__ . '/vendor/autoload.php';
require __DIR__ . '/acuse.php';
require __DIR__ . '/_formularios.php'; // temas y campos editables desde el panel

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// 1. CARGAR LA CONFIGURACIÓN
// En el hosting estará fuera de la carpeta pública (/config/config.php).
// En local usamos el config.php de esta misma carpeta.
$configServidor = __DIR__ . '/../../config/config.php';
$config = require (file_exists($configServidor) ? $configServidor : __DIR__ . '/config.php');

// 2. CABECERAS
header('Content-Type: application/json; charset=utf-8');

// Permite que la web en local (localhost:3000) hable con este PHP
if (!empty($config['allowed_origin'])) {
    header('Access-Control-Allow-Origin: ' . $config['allowed_origin']);
    header('Access-Control-Allow-Headers: Content-Type');
    header('Access-Control-Allow-Methods: POST, OPTIONS');
}
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

// Función para contestar a la web y terminar
function responder($codigo, $datos) {
    http_response_code($codigo);
    echo json_encode($datos);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(405, ['ok' => false, 'error' => 'Método no permitido']);
}

// 3. LEER LOS DATOS DEL FORMULARIO
$datos   = json_decode(file_get_contents('php://input'), true) ?? [];
$nombre  = trim($datos['nombre']  ?? '');
$email   = trim($datos['email']   ?? '');
$asunto  = trim($datos['asunto']  ?? '');
$mensaje = trim($datos['mensaje'] ?? '');
$asuntoOtro = trim($datos['asuntoOtro'] ?? ''); // asunto escrito a mano si se elige "Otro"
$trampa  = trim($datos['web']     ?? ''); // campo oculto antispam

// 4. ANTISPAM
// Si el campo oculto viene relleno, es un robot: fingimos que todo va bien pero no enviamos nada.
if ($trampa !== '') {
    responder(200, ['ok' => true]);
}

// 5. COMPROBAR QUE LOS DATOS SON CORRECTOS
if ($nombre === '' || $mensaje === '') {
    responder(422, ['ok' => false, 'error' => 'Faltan el nombre o el mensaje.']);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    responder(422, ['ok' => false, 'error' => 'El email no es válido.']);
}
if ($asunto === 'otro' && $asuntoOtro === '') {
    responder(422, ['ok' => false, 'error' => 'Escribe el asunto del mensaje.']);
}
if (mb_strlen($nombre) > 100 || mb_strlen($mensaje) > 5000 || mb_strlen($asuntoOtro) > 150) {
    responder(422, ['ok' => false, 'error' => 'El texto es demasiado largo.']);
}

// Traducir el asunto elegido a un texto legible.
// Si en el panel se añaden temas, también valen (Formularios › Formulario de contacto).
$definicion = formularioGuardado('formulario/contacto');
$asuntos = [
    'banda'      => 'Quiero unirme a la banda',
    'coral'      => 'Quiero unirme a la coral',
    'contratar'  => 'Contratar servicios',
    'patrocinio' => 'Información sobre patrocinio',
    'socio'      => 'Dudas sobre ser socio', // consulta, NO es una solicitud de alta (el alta va por socios.php)
    'otro'       => 'Otro',
];
if (is_array($definicion['asuntos'] ?? null)) {
    foreach ($definicion['asuntos'] as $tema) {
        $valor = is_array($tema) ? trim((string)($tema['valor'] ?? '')) : '';
        if ($valor !== '' && !isset($asuntos[$valor])) {
            $asuntos[$valor] = mb_substr(trim((string)($tema['texto'] ?? $valor)), 0, 120);
        }
    }
}
$asuntoTexto = $asuntos[$asunto] ?? 'Mensaje de contacto';

// Campos añadidos en el panel
$camposExtra = formularioCamposExtra($definicion, $datos['extra'] ?? [], $asunto);
if ($camposExtra['error'] !== null) {
    responder(422, ['ok' => false, 'error' => $camposExtra['error']]);
}
// Si eligió "Otro", se usa el asunto que haya escrito (sin saltos de línea)
if ($asunto === 'otro') {
    $asuntoTexto = str_replace(["\r", "\n"], ' ', $asuntoOtro);
}

// 6. ENVIAR EL CORREO
$mail = new PHPMailer(true);
try {
    $mail->isSMTP();
    $mail->Host = $config['smtp_host'];
    $mail->Port = $config['smtp_port'];

    if ($config['smtp_user'] !== '') {
        // Hosting real: con usuario y contraseña
        $mail->SMTPAuth   = true;
        $mail->Username   = $config['smtp_user'];
        $mail->Password   = $config['smtp_pass'];
        $mail->SMTPSecure = $config['smtp_secure'];
    } else {
        // Local con Mailpit: sin contraseña ni cifrado
        $mail->SMTPAuth    = false;
        $mail->SMTPAutoTLS = false;
    }

    $mail->CharSet = 'UTF-8';

    // Remitente: la dirección de la web, pero con el nombre de quien escribe
    $mail->setFrom($config['from_email'], "$nombre (vía web)");
    // Destinatario: el correo del Ateneo
    $mail->addAddress($config['to_email']);
    // Al pulsar "Responder", se contesta a la persona que escribió
    $mail->addReplyTo($email, $nombre);

    $mail->Subject = "[Web] $asuntoTexto - $nombre";
    $mail->Body =
        "Nuevo mensaje desde el formulario de contacto de la web\n\n" .
        "Nombre: $nombre\n" .
        "Email: $email\n" .
        "Asunto: $asuntoTexto\n\n" .
        ($asunto === 'socio' ? "(Es una CONSULTA sobre ser socio, no una solicitud de alta.)\n\n" : '') .
        "Mensaje:\n$mensaje\n" .
        ($camposExtra['lineas'] ? "\nOtros datos:\n" . implode("\n", $camposExtra['lineas']) . "\n" : '');

    $mail->send();

    // Acuse de recibo a quien ha escrito (si falla, no afecta al envío)
    enviarAcuse($config, $email, $nombre, 'contacto', $asunto === 'otro' ? '' : $asuntoTexto, $asunto);

    responder(200, ['ok' => true]);

} catch (Exception $e) {
    error_log('Error al enviar correo: ' . $mail->ErrorInfo);
    responder(500, ['ok' => false, 'error' => 'No se ha podido enviar el mensaje. Inténtalo más tarde.']);
}