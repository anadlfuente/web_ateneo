<?php
// ─────────────────────────────────────────────────────────────
// CONTENIDOS DE LA WEB: acceso a la base de datos.
// Lo usan api/contenido.php (público, solo lectura), api/admin/contenidos.php
// (panel) y los formularios (contacto.php, socios.php) para leer sus campos.
// No se abre desde el navegador (lo bloquea el .htaccess: empieza por _).
// Tablas: api/sql/web-contenidos.sql
// ─────────────────────────────────────────────────────────────

require_once __DIR__ . '/eventos-db.php';

const WEB_MAX_REVISIONES = 30;               // revisiones que se guardan por documento
const WEB_MAX_BYTES      = 400 * 1024;        // tamaño máximo de un documento (JSON)
const WEB_TIPOS          = ['global', 'pagina', 'formulario', 'libre'];   // libre: páginas nuevas creadas en el panel

// Clave válida: "pagina/inicio", "global/pie", "formulario/contacto"…
// La versión inglesa de cada parte lleva delante "en/": "en/pagina/inicio".
function webClaveValida($clave): bool {
    return is_string($clave)
        && preg_match('#^(en/)?(global|pagina|formulario|libre)/[a-z0-9][a-z0-9\-]{0,80}$#', $clave) === 1;
}

// "pagina/inicio" → "pagina"; "en/pagina/inicio" → "en-pagina"
function webTipoDe(string $clave): string {
    $partes = explode('/', $clave, 3);
    return $partes[0] === 'en' ? 'en-' . $partes[1] : $partes[0];
}

// ── Idiomas: la web se puede dejar solo en castellano desde el panel ──
// Toda la web → Idiomas (clave global/idiomas, campo «ingles»).
// Al guardar se crea o se borra este archivo; el .htaccess lo mira para llevar
// /en/… a la página en español sin consultar la base de datos en cada visita.
const WEB_MARCA_SOLO_CASTELLANO = __DIR__ . '/../uploads/ajustes/solo-castellano';

function webInglesActivo(): bool {
    $doc = webLeerUno('global/idiomas');
    return ($doc['datos']['ingles'] ?? true) !== false;
}

function webAplicarIdiomas(): void {
    $marca = WEB_MARCA_SOLO_CASTELLANO;
    if (webInglesActivo()) {
        if (is_file($marca)) @unlink($marca);
        return;
    }
    if (!is_dir(dirname($marca))) @mkdir(dirname($marca), 0755, true);
    if (@file_put_contents($marca, "La web está solo en castellano (panel → Toda la web → Idiomas).
") === false) {
        error_log('No se ha podido crear ' . $marca);
    }
}

// Crea las tablas si faltan (la primera vez en el hosting no hace falta hacer nada)
function webInstalar(): void {
    static $hecho = false;
    if ($hecho) return;
    $sql = file_get_contents(__DIR__ . '/sql/web-contenidos.sql');
    // Quita comentarios y ejecuta cada sentencia
    $sql = preg_replace('/^\s*--.*$/m', '', $sql);
    foreach (array_filter(array_map('trim', explode(';', $sql))) as $sentencia) {
        db()->exec($sentencia);
    }
    $hecho = true;
}

/** Documentos guardados (solo los que existen). Devuelve [clave => fila]. */
function webLeer(array $claves): array {
    $claves = array_values(array_filter($claves, 'webClaveValida'));
    if (!$claves) return [];
    $marcas = implode(',', array_fill(0, count($claves), '?'));
    try {
        $stmt = db()->prepare("SELECT clave, datos, version, actualizado_en FROM web_contenidos WHERE clave IN ($marcas)");
        $stmt->execute($claves);
    } catch (PDOException $e) {
        // Tablas aún sin crear: la web usa sus contenidos por defecto
        if ($e->getCode() === '42S02') return [];
        throw $e;
    }
    $res = [];
    foreach ($stmt->fetchAll() as $fila) {
        $res[$fila['clave']] = [
            'datos'          => json_decode($fila['datos'], true),
            'version'        => (int)$fila['version'],
            'actualizado_en' => $fila['actualizado_en'],
        ];
    }
    return $res;
}

/** Un documento o null si no se ha editado nunca. */
function webLeerUno(string $clave): ?array {
    return webLeer([$clave])[$clave] ?? null;
}

/**
 * Guarda un documento. $versionEsperada es la que tenía la pantalla al abrirlo:
 * si otra persona lo ha guardado entretanto, devuelve false (no se pisa).
 */
function webGuardar(string $clave, array $datos, int $versionEsperada, string $autor, string $motivo = 'guardar'): array {
    $json = json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false || strlen($json) > WEB_MAX_BYTES) {
        throw new InvalidArgumentException('El contenido es demasiado grande.');
    }

    $db = db();
    $db->beginTransaction();
    try {
        $stmt = $db->prepare('SELECT datos, version FROM web_contenidos WHERE clave = ? FOR UPDATE');
        $stmt->execute([$clave]);
        $actual = $stmt->fetch();
        $versionActual = $actual ? (int)$actual['version'] : 0;

        if ($versionActual !== $versionEsperada) {
            $db->rollBack();
            return ['ok' => false, 'version' => $versionActual];
        }

        if ($actual) {
            // La versión anterior pasa al historial
            $db->prepare('INSERT INTO web_revisiones (clave, version, datos, autor, motivo) VALUES (?, ?, ?, ?, ?)')
               ->execute([$clave, $versionActual, $actual['datos'], $autor, $motivo]);
            $db->prepare('UPDATE web_contenidos SET datos = ?, version = version + 1, actualizado_por = ? WHERE clave = ?')
               ->execute([$json, $autor, $clave]);
        } else {
            $db->prepare('INSERT INTO web_contenidos (clave, tipo, datos, version, actualizado_por) VALUES (?, ?, ?, 1, ?)')
               ->execute([$clave, webTipoDe($clave), $json, $autor]);
        }

        webRecortarRevisiones($clave);
        $db->commit();
        return ['ok' => true, 'version' => $versionActual + 1];
    } catch (Throwable $e) {
        if ($db->inTransaction()) $db->rollBack();
        throw $e;
    }
}

/** Vuelve al contenido original del código: guarda la versión actual en el historial y borra la fila. */
function webRestablecer(string $clave, string $autor): void {
    $db = db();
    $db->beginTransaction();
    try {
        $stmt = $db->prepare('SELECT datos, version FROM web_contenidos WHERE clave = ? FOR UPDATE');
        $stmt->execute([$clave]);
        if ($actual = $stmt->fetch()) {
            $db->prepare('INSERT INTO web_revisiones (clave, version, datos, autor, motivo) VALUES (?, ?, ?, ?, ?)')
               ->execute([$clave, (int)$actual['version'], $actual['datos'], $autor, 'restablecer']);
            $db->prepare('DELETE FROM web_contenidos WHERE clave = ?')->execute([$clave]);
            webRecortarRevisiones($clave);
        }
        $db->commit();
    } catch (Throwable $e) {
        if ($db->inTransaction()) $db->rollBack();
        throw $e;
    }
}

function webRevisiones(string $clave): array {
    $stmt = db()->prepare('SELECT id, version, creado_en, autor, motivo FROM web_revisiones WHERE clave = ? ORDER BY id DESC LIMIT ' . WEB_MAX_REVISIONES);
    $stmt->execute([$clave]);
    return array_map(fn($f) => [
        'id'        => (int)$f['id'],
        'version'   => (int)$f['version'],
        'creado_en' => $f['creado_en'],
        'autor'     => $f['autor'],
        'motivo'    => $f['motivo'],
    ], $stmt->fetchAll());
}

function webRevision(string $clave, int $id): ?array {
    $stmt = db()->prepare('SELECT datos FROM web_revisiones WHERE clave = ? AND id = ?');
    $stmt->execute([$clave, $id]);
    $fila = $stmt->fetch();
    return $fila ? json_decode($fila['datos'], true) : null;
}

function webRecortarRevisiones(string $clave): void {
    $stmt = db()->prepare(
        'DELETE FROM web_revisiones WHERE clave = ? AND id NOT IN (
           SELECT id FROM (SELECT id FROM web_revisiones WHERE clave = ? ORDER BY id DESC LIMIT ' . WEB_MAX_REVISIONES . ') AS ultimas
         )'
    );
    $stmt->execute([$clave, $clave]);
}

/** ¿Está publicada la página nueva «libre/…»? */
function webLibrePublicada(string $clave): bool {
    $doc = webLeerUno($clave);
    return $doc !== null && (($doc['datos']['publicada'] ?? false) === true);
}

/** Resumen de todos los documentos editados (para el listado del panel). */
function webResumen(): array {
    try {
        $filas = db()->query('SELECT clave, version, actualizado_en, actualizado_por, datos FROM web_contenidos')->fetchAll();
    } catch (PDOException $e) {
        if ($e->getCode() === '42S02') return [];
        throw $e;
    }
    $res = [];
    foreach ($filas as $f) {
        $res[$f['clave']] = [
            'version'         => (int)$f['version'],
            'actualizado_en'  => $f['actualizado_en'],
            'actualizado_por' => $f['actualizado_por'],
        ];
        // Las páginas nuevas se listan en el panel con su título y si están publicadas
        if (strpos($f['clave'], 'libre/') === 0) {
            $d = json_decode($f['datos'], true) ?: [];
            $res[$f['clave']]['titulo']    = (string)($d['titulo'] ?? '');
            $res[$f['clave']]['publicada'] = ($d['publicada'] ?? false) === true;
        }
    }
    return $res;
}
