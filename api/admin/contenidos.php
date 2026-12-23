<?php
// Panel: contenidos de la web (páginas, cabecera, pie, formularios…).
//
// GET  ?accion=resumen                 → qué documentos están editados y cuándo
// GET  ?clave=pagina/inicio            → documento guardado (o null) + historial
// GET  ?clave=…&revision=12            → contenido de una revisión del historial
// POST { accion: "guardar", clave, datos, version }
// POST { accion: "restablecer", clave }      → vuelve al contenido original
//
// La forma de cada documento la define el front (lib/cms/registro.ts).
// Aquí se comprueba lo que puede ser peligroso: tamaño, profundidad,
// caracteres raros y enlaces (solo http/https, mailto, tel o rutas de la web).

require __DIR__ . '/_sesion.php';
require __DIR__ . '/../_web-contenidos.php';

exigirSesion();

const MAX_TEXTO       = 20000;   // caracteres por texto
const MAX_PROFUNDIDAD = 12;
// Campos que son enlaces o rutas de fotos (ver lib/cms/documentos): se comprueban
const CLAVES_ENLACE   = ['href', 'url', 'enlace', 'archivo', 'link', 'canal', 'mapa',
                         'imagen', 'foto', 'logo', 'src', 'figura', 'fotoOrdenador', 'fotoMovil', 'miniatura'];

$autor = substr(usuarioSesion(), 0, 60);

try {
    webInstalar();

    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
        if (($_GET['accion'] ?? '') === 'resumen') {
            responder(200, ['documentos' => (object)webResumen()]);
        }

        $clave = (string)($_GET['clave'] ?? '');
        if (!webClaveValida($clave)) responder(400, ['error' => 'Documento no válido.']);

        if (isset($_GET['revision'])) {
            $datos = webRevision($clave, (int)$_GET['revision']);
            if ($datos === null) responder(404, ['error' => 'Esa versión ya no existe.']);
            responder(200, ['datos' => $datos]);
        }

        $doc = webLeerUno($clave);
        responder(200, [
            'datos'          => $doc['datos'] ?? null,
            'version'        => $doc['version'] ?? 0,
            'actualizado_en' => $doc['actualizado_en'] ?? null,
            'revisiones'     => webRevisiones($clave),
        ]);
    }

    exigirMetodo('POST');
    exigirCsrf();
    $p = leerJson();
    $clave = (string)($p['clave'] ?? '');
    if (!webClaveValida($clave)) responder(400, ['error' => 'Documento no válido.']);

    switch ($p['accion'] ?? '') {
        case 'guardar':
            if (!is_array($p['datos'] ?? null)) responder(422, ['error' => 'No ha llegado el contenido.']);
            $errores = [];
            $datos = limpiarContenido($p['datos'], '', 0, $errores);
            if ($errores) {
                responder(422, ['error' => 'Hay datos que no se pueden guardar: ' . implode(' ', array_slice($errores, 0, 3))]);
            }
            $r = webGuardar($clave, $datos, (int)($p['version'] ?? 0), $autor);
            if (!$r['ok']) {
                responder(409, [
                    'error'   => 'Alguien ha guardado cambios en esta parte mientras la editabas. Recarga para ver la última versión.',
                    'version' => $r['version'],
                ]);
            }
            if ($clave === 'global/idiomas') webAplicarIdiomas();
            responder(200, ['ok' => true, 'version' => $r['version'], 'revisiones' => webRevisiones($clave)]);

        case 'restablecer':
            webRestablecer($clave, $autor);
            if ($clave === 'global/idiomas') webAplicarIdiomas();
            responder(200, ['ok' => true, 'version' => 0, 'revisiones' => webRevisiones($clave)]);

        default:
            responder(400, ['error' => 'Acción no válida.']);
    }
} catch (InvalidArgumentException $e) {
    responder(422, ['error' => $e->getMessage()]);
} catch (Throwable $e) {
    error_log('admin/contenidos.php: ' . $e->getMessage());
    responder(500, ['error' => 'No se ha podido completar la acción. Inténtalo de nuevo.']);
}

/**
 * Recorre el contenido y deja solo valores seguros:
 * textos sin caracteres de control y con un máximo de largo,
 * números, sí/no y listas u objetos anidados (sin pasarse de profundidad).
 * Los enlaces solo pueden ser http/https, mailto, tel, #ancla o rutas de la web.
 */
function limpiarContenido($valor, string $clave, int $nivel, array &$errores) {
    if ($nivel > MAX_PROFUNDIDAD) {
        $errores[] = 'El contenido está demasiado anidado.';
        return null;
    }
    if (is_array($valor)) {
        $res = [];
        foreach ($valor as $k => $v) {
            if (is_string($k) && !preg_match('/^[A-Za-z0-9_\-]{1,60}$/', $k)) {
                $errores[] = 'Hay un campo con un nombre no válido.';
                continue;
            }
            $res[$k] = limpiarContenido($v, is_string($k) ? $k : $clave, $nivel + 1, $errores);
        }
        return $res;
    }
    if (is_string($valor)) {
        $texto = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $valor) ?? '';
        if (mb_strlen($texto) > MAX_TEXTO) {
            $errores[] = 'Hay un texto demasiado largo.';
            return '';
        }
        if (in_array($clave, CLAVES_ENLACE, true) && $texto !== '' && !enlaceSeguro($texto)) {
            $errores[] = "El enlace «" . mb_substr($texto, 0, 60) . "» no es válido.";
            return '';
        }
        return $texto;
    }
    if (is_int($valor) || is_float($valor) || is_bool($valor) || $valor === null) {
        return $valor;
    }
    return null;
}

function enlaceSeguro(string $url): bool {
    $url = trim($url);
    if (preg_match('#^(https?://|mailto:|tel:)#i', $url)) {
        return !preg_match('/\s/', $url) || stripos($url, 'mailto:') === 0;
    }
    // Rutas de la propia web: /contacto, /join/#solicitar-alta, #patrocinadores
    // (se admiten espacios: hay fotos como "/sponsors/La nueva España.png")
    return (bool)preg_match('#^(/(?!/)|\#)[^<>"\'\\\\\x00-\x1F]*$#u', $url);
}
