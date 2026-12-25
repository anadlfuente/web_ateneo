<?php
// Panel: subir un PDF para una noticia.
//
// Comprueba que es un PDF de verdad y lo guarda, sin tocarlo, en
// uploads/documentos/AAAA/MM/ con un nombre al azar.
// Devuelve la ruta para guardarla en la noticia.

require __DIR__ . '/_sesion.php';
require __DIR__ . '/_utilidades.php';

const MAX_MB = 20;

exigirMetodo('POST');
exigirSesion();
exigirCsrf();

$demasiado = 'El PDF pesa demasiado (máximo ' . MAX_MB . ' MB, o menos si el servidor tiene un límite más bajo).';

// ── 1. Recibir el archivo ──
$f = $_FILES['pdf'] ?? null;
if (!$f && !$_POST && (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    // PHP descarta la petición entera si pasa de post_max_size
    responder(413, ['error' => $demasiado]);
}
if (!is_array($f) || is_array($f['error'] ?? null)) {
    responder(400, ['error' => 'No ha llegado ningún PDF.']);
}
if (in_array($f['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) || $f['size'] > MAX_MB * 1024 * 1024) {
    responder(413, ['error' => $demasiado]);
}
if ($f['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) {
    responder(400, ['error' => 'No se ha podido recibir el PDF. Inténtalo de nuevo.']);
}

// ── 2. Comprobar que es un PDF de verdad (por su contenido, no por el nombre) ──
if (!esPdf($f['tmp_name'])) {
    responder(415, ['error' => 'El archivo no es un PDF válido.']);
}

// ── 3. Guardarlo ──
$raizUploads = __DIR__ . '/../../uploads';
$sub         = date('Y') . '/' . date('m');
$carpeta     = "$raizUploads/documentos/$sub";

if (!is_dir($carpeta) && !mkdir($carpeta, 0755, true)) {
    responder(500, ['error' => 'No se ha podido guardar el PDF.']);
}
protegerUploads($raizUploads);

$nombre = bin2hex(random_bytes(8)) . '.pdf';
if (!move_uploaded_file($f['tmp_name'], "$carpeta/$nombre")) {
    responder(500, ['error' => 'No se ha podido guardar el PDF.']);
}
@chmod("$carpeta/$nombre", 0644);

responder(200, ['ruta' => "/uploads/documentos/$sub/$nombre"]);
