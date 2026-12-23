<?php
// Panel: versión en inglés de las noticias y los eventos. Exige haber iniciado sesión.
//
//   GET  traducciones.php?tipo=noticia&id=5   → { traduccion: {...} | null }
//   POST {"accion":"guardar", "tipo":"evento", "id":5, "datos":{...}}
//   POST {"accion":"borrar",  "tipo":"evento", "id":5}
//
// Qué textos se guardan de cada tipo: api/_traducciones.php (TR_CAMPOS).
// Lo que se deja vacío se ve en español.

require __DIR__ . '/_sesion.php';
require __DIR__ . '/_utilidades.php';
require_once __DIR__ . '/../_traducciones.php';

exigirSesion();

const TR_MAX = ['titulo' => 150, 'resumen' => 600, 'imagenAlt' => 300, 'pieImagen' => 300, 'descripcion' => 5000];
const TR_MAX_BLOQUE = 5000;

function trTabla(string $tipo): string {
    return $tipo === 'noticia' ? 'noticias' : 'eventos';
}

/** Comprueba tipo e id y que la noticia o el evento existe. */
function trReferencia($tipo, $id): array {
    if (!is_string($tipo) || !in_array($tipo, TR_TIPOS, true)) responder(400, ['error' => 'Tipo no válido.']);
    $id = (int)$id;
    if ($id <= 0) responder(400, ['error' => 'Falta el número.']);
    $stmt = db()->prepare('SELECT id FROM ' . trTabla($tipo) . ' WHERE id = ?');
    $stmt->execute([$id]);
    if (!$stmt->fetch()) responder(404, ['error' => $tipo === 'noticia' ? 'La noticia no existe.' : 'El evento no existe.']);
    return [$tipo, $id];
}

/** Deja solo los textos permitidos, limpios y sin pasarse de largo. */
function trValidar(string $tipo, $datos): array {
    if (!is_array($datos)) responder(422, ['error' => 'No ha llegado la traducción.']);
    $res = [];
    $errores = [];
    foreach (TR_CAMPOS[$tipo] as $campo) {
        $v = limpiar($datos[$campo] ?? '');
        if (mb_strlen($v) > TR_MAX[$campo]) $errores[$campo] = 'Es demasiado largo (máximo ' . TR_MAX[$campo] . ' caracteres).';
        if ($v !== '') $res[$campo] = $v;
    }
    if ($tipo === 'noticia') {
        $bloques = is_array($datos['bloques'] ?? null) ? array_values($datos['bloques']) : [];
        if (count($bloques) > 200) $errores['bloques'] = 'Hay demasiados bloques.';
        $lista = [];
        foreach (array_slice($bloques, 0, 200) as $i => $b) {
            $b = is_array($b) ? $b : [];
            $limpio = [];
            foreach (TR_TEXTOS_BLOQUE as $campo) {
                $v = limpiar($b[$campo] ?? '');
                if (mb_strlen($v) > TR_MAX_BLOQUE) $errores["bloques.$i"] = 'El bloque ' . ($i + 1) . ' es demasiado largo.';
                if ($v !== '') $limpio[$campo] = $v;
            }
            $lista[] = (object)$limpio;
        }
        // Se quitan los bloques vacíos del final
        while ($lista && !get_object_vars(end($lista))) array_pop($lista);
        if ($lista) $res['bloques'] = $lista;
    }
    if ($errores) responder(422, ['error' => 'Revisa los campos marcados.', 'campos' => $errores]);
    return $res;
}

try {
    trInstalar();

    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
        [$tipo, $id] = trReferencia($_GET['tipo'] ?? '', $_GET['id'] ?? 0);
        $t = trLeer($tipo, [$id], 'en')[$id] ?? null;
        responder(200, ['traduccion' => $t ? (object)$t : null]);
    }

    exigirMetodo('POST');
    exigirCsrf();
    $p = leerJson();
    [$tipo, $id] = trReferencia($p['tipo'] ?? '', $p['id'] ?? 0);

    switch ($p['accion'] ?? '') {
        case 'guardar':
            $datos = trValidar($tipo, $p['datos'] ?? null);
            if (!$datos) {
                db()->prepare("DELETE FROM web_traducciones WHERE tipo = ? AND ref_id = ? AND idioma = 'en'")->execute([$tipo, $id]);
                responder(200, ['ok' => true, 'traduccion' => null]);
            }
            $json = json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            db()->prepare(
                "INSERT INTO web_traducciones (tipo, ref_id, idioma, datos, actualizado_por) VALUES (?, ?, 'en', ?, ?)
                 ON DUPLICATE KEY UPDATE datos = VALUES(datos), actualizado_por = VALUES(actualizado_por)"
            )->execute([$tipo, $id, $json, substr(usuarioSesion(), 0, 60)]);
            responder(200, ['ok' => true, 'traduccion' => $datos]);

        case 'borrar':
            db()->prepare("DELETE FROM web_traducciones WHERE tipo = ? AND ref_id = ? AND idioma = 'en'")->execute([$tipo, $id]);
            responder(200, ['ok' => true, 'traduccion' => null]);

        default:
            responder(400, ['error' => 'Acción no válida.']);
    }
} catch (Throwable $e) {
    error_log('admin/traducciones.php: ' . $e->getMessage());
    responder(500, ['error' => 'No se ha podido completar la acción. Inténtalo de nuevo.']);
}
