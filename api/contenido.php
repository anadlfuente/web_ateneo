<?php
// Contenidos editables de la web (público, solo lectura).
// GET /api/contenido.php?claves=global/pie,pagina/inicio
//   → { "documentos": { "global/pie": { "datos": {…}, "version": 3 } } }
// Solo devuelve los documentos editados desde el panel; para el resto,
// la web usa el contenido original que lleva en el código.

require __DIR__ . '/_web-contenidos.php';

header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, config()['cors_origins'] ?? [], true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Vary: Origin');
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido']);
    exit;
}

$claves = array_slice(array_unique(explode(',', (string)($_GET['claves'] ?? ''))), 0, 40);

try {
    $docs = webLeer($claves);
    $salida = [];
    foreach ($docs as $clave => $doc) {
        // Las páginas nuevas sin publicar no se sirven (solo se ven en la vista previa del panel)
        if (strpos($clave, 'libre/') === 0 && (($doc['datos']['publicada'] ?? false) !== true)) continue;
        // Versión inglesa de una página nueva: se sirve solo si la española está publicada
        if (strpos($clave, 'en/libre/') === 0 && !webLibrePublicada(substr($clave, 3))) continue;
        $salida[$clave] = ['datos' => $doc['datos'], 'version' => $doc['version']];
    }
    // Sin caché: lo que se publica en el panel se ve al momento
    header('Cache-Control: no-cache');
    echo json_encode(['documentos' => (object)$salida], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
} catch (Throwable $e) {
    error_log('contenido.php: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'No se han podido leer los contenidos.']);
}
