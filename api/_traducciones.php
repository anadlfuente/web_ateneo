<?php
// ─────────────────────────────────────────────────────────────
// TRADUCCIONES AL INGLÉS de noticias y eventos (tabla web_traducciones).
// Lo usan noticias.php y eventos.php (?idioma=en), las páginas para buscadores
// (noticia-pagina.php, evento-pagina.php), el mapa del sitio y el panel.
// No se abre desde el navegador (lo bloquea el .htaccess: empieza por _).
// Tabla: api/sql/web-traducciones.sql
// ─────────────────────────────────────────────────────────────

require_once __DIR__ . '/eventos-db.php';

const TR_TIPOS   = ['noticia', 'evento'];
const TR_IDIOMAS = ['en'];
// Textos que se pueden traducir de cada tipo
const TR_CAMPOS  = [
    'noticia' => ['titulo', 'resumen', 'imagenAlt', 'pieImagen'],
    'evento'  => ['titulo', 'descripcion'],
];
// En las noticias, el cuerpo se traduce bloque a bloque: «bloques» es una lista
// con, en el mismo orden que el cuerpo en español, los textos de cada bloque
// (texto; alt y pie en las fotos; titulo y pie en los vídeos y PDF). Fotos, enlaces y orden salen del español,
// así que si se cambia una foto no hay que tocar la traducción.
const TR_TEXTOS_BLOQUE = ['texto', 'alt', 'titulo', 'pie'];

/** Idioma pedido en la dirección (?idioma=en); español si no viene o no es válido. */
function trIdiomaPedido(): string {
    $i = (string)($_GET['idioma'] ?? 'es');
    return in_array($i, TR_IDIOMAS, true) ? $i : 'es';
}

function trInstalar(): void {
    static $hecho = false;
    if ($hecho) return;
    $sql = preg_replace('/^\s*--.*$/m', '', file_get_contents(__DIR__ . '/sql/web-traducciones.sql'));
    foreach (array_filter(array_map('trim', explode(';', $sql))) as $s) db()->exec($s);
    $hecho = true;
}

/** Traducciones de varios ids: [id => datos]. Si la tabla aún no existe, ninguna. */
function trLeer(string $tipo, array $ids, string $idioma): array {
    $ids = array_values(array_unique(array_map('intval', $ids)));
    if (!$ids || $idioma === 'es') return [];
    $marcas = implode(',', array_fill(0, count($ids), '?'));
    try {
        $stmt = db()->prepare("SELECT ref_id, datos FROM web_traducciones WHERE tipo = ? AND idioma = ? AND ref_id IN ($marcas)");
        $stmt->execute(array_merge([$tipo, $idioma], $ids));
    } catch (PDOException $e) {
        if ($e->getCode() === '42S02') return [];
        throw $e;
    }
    $res = [];
    foreach ($stmt->fetchAll() as $f) $res[(int)$f['ref_id']] = json_decode($f['datos'], true) ?: [];
    return $res;
}

/** Pone encima de $fila (ya formateada para la web) los textos traducidos que haya. */
function trAplicar(array $fila, ?array $traduccion, string $tipo): array {
    if (!$traduccion) return $fila;
    foreach (TR_CAMPOS[$tipo] as $campo) {
        $v = $traduccion[$campo] ?? null;
        if (is_string($v) && trim($v) !== '' && array_key_exists($campo, $fila)) $fila[$campo] = $v;
    }
    if ($tipo === 'noticia' && is_array($fila['contenido'] ?? null) && is_array($traduccion['bloques'] ?? null)) {
        foreach ($fila['contenido'] as $i => $bloque) {
            $t = $traduccion['bloques'][$i] ?? null;
            if (!is_array($t)) continue;
            foreach (TR_TEXTOS_BLOQUE as $campo) {
                $v = $t[$campo] ?? null;
                if (is_string($v) && trim($v) !== '' && array_key_exists($campo, $bloque)) $fila['contenido'][$i][$campo] = $v;
            }
        }
    }
    if (trTraducida($traduccion)) $fila['traducida'] = true;
    return $fila;
}

/** ¿Tiene traducción con título? (las que no, no se anuncian en inglés a Google) */
function trTraducida(?array $traduccion): bool {
    return is_array($traduccion) && trim((string)($traduccion['titulo'] ?? '')) !== '';
}

/** Ids traducidos de un tipo (para el mapa del sitio). */
function trIdsTraducidos(string $tipo, string $idioma): array {
    try {
        $stmt = db()->prepare("SELECT ref_id, datos FROM web_traducciones WHERE tipo = ? AND idioma = ?");
        $stmt->execute([$tipo, $idioma]);
    } catch (PDOException $e) {
        if ($e->getCode() === '42S02') return [];
        throw $e;
    }
    $ids = [];
    foreach ($stmt->fetchAll() as $f) {
        if (trTraducida(json_decode($f['datos'], true))) $ids[(int)$f['ref_id']] = true;
    }
    return $ids;
}
