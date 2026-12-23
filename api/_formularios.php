<?php
// ─────────────────────────────────────────────────────────────
// FORMULARIOS EDITABLES: lo que se cambia en el panel (Formularios)
// y que contacto.php y socios.php tienen que respetar al validar.
// Si la base de datos no responde, los formularios siguen funcionando
// con su comportamiento de siempre (sin campos añadidos).
// No se abre desde el navegador (lo bloquea el .htaccess: empieza por _).
// ─────────────────────────────────────────────────────────────

require_once __DIR__ . '/_web-contenidos.php';

const FORM_TIPOS_CAMPO = ['texto', 'parrafo', 'email', 'telefono', 'numero', 'fecha', 'seleccion', 'casilla'];

/** Lo guardado en el panel para un formulario, o [] si no hay nada (o no hay base de datos). */
function formularioGuardado(string $clave): array {
    try {
        $doc = webLeerUno($clave);
        return is_array($doc['datos'] ?? null) ? $doc['datos'] : [];
    } catch (Throwable $e) {
        error_log('Formulario sin contenidos editables: ' . $e->getMessage());
        return [];
    }
}

/** Mismo identificador que idCampo() de lib/cms/documentos/formularios.ts. */
function formularioIdCampo(array $campo, int $i): string {
    if (!empty($campo['id']) && is_string($campo['id'])) return $campo['id'];
    $base = mb_strtolower((string)($campo['etiqueta'] ?? ''), 'UTF-8');
    $base = strtr($base, ['á' => 'a', 'é' => 'e', 'í' => 'i', 'ó' => 'o', 'ú' => 'u', 'ü' => 'u', 'ñ' => 'n', 'à' => 'a', 'è' => 'e', 'ì' => 'i', 'ò' => 'o', 'ù' => 'u', 'ç' => 'c']);
    $base = trim(preg_replace('/[^a-z0-9]+/', '-', $base), '-');
    return substr($base !== '' ? $base : 'campo', 0, 40) . '-' . ($i + 1);
}

/**
 * Comprueba los campos añadidos que llegan en "extra".
 * Devuelve ['error' => texto o null, 'lineas' => ["Etiqueta: valor", …]] para el correo.
 * $asunto: en contacto, el tema elegido (los campos pueden ser solo de algunos temas).
 */
function formularioCamposExtra(array $definicion, $extra, ?string $asunto = null): array {
    $extra  = is_array($extra) ? $extra : [];
    $campos = is_array($definicion['campos'] ?? null) ? $definicion['campos'] : [];
    $lineas = [];

    foreach (array_values($campos) as $i => $campo) {
        if (!is_array($campo)) continue;
        $etiqueta = trim((string)($campo['etiqueta'] ?? ''));
        if ($etiqueta === '') continue;
        $temas = is_array($campo['asuntos'] ?? null) ? array_filter($campo['asuntos']) : [];
        if ($asunto !== null && $temas && !in_array($asunto, $temas, true)) continue;

        $id          = formularioIdCampo($campo, $i);
        $tipo        = in_array($campo['tipo'] ?? '', FORM_TIPOS_CAMPO, true) ? $campo['tipo'] : 'texto';
        $obligatorio = !empty($campo['obligatorio']);
        $valor       = $extra[$id] ?? null;
        $etiquetaCorta = mb_substr(str_replace(["\r", "\n"], ' ', $etiqueta), 0, 120);

        if ($tipo === 'casilla') {
            $marcada = $valor === true;
            if ($obligatorio && !$marcada) return ['error' => "Marca la casilla «{$etiquetaCorta}».", 'lineas' => []];
            $lineas[] = "$etiquetaCorta: " . ($marcada ? 'Sí' : 'No');
            continue;
        }

        $texto = is_string($valor) ? trim($valor) : '';
        if ($texto === '') {
            if ($obligatorio) return ['error' => "Rellena el campo «{$etiquetaCorta}».", 'lineas' => []];
            continue;
        }
        $max = $tipo === 'parrafo' ? 2000 : 300;
        if (mb_strlen($texto) > $max) return ['error' => "El campo «{$etiquetaCorta}» es demasiado largo.", 'lineas' => []];

        switch ($tipo) {   // switch y no match: el hosting puede tener PHP 7
            case 'email':     $valido = filter_var($texto, FILTER_VALIDATE_EMAIL) !== false; break;
            case 'telefono':  $valido = preg_match('/^[0-9 +()\-]{6,20}$/', $texto) === 1; break;
            case 'numero':    $valido = preg_match('/^-?\d+([.,]\d+)?$/', $texto) === 1; break;
            case 'fecha':     $valido = preg_match('/^\d{4}-\d{2}-\d{2}$/', $texto) === 1; break;
            case 'seleccion': $valido = in_array($texto, is_array($campo['opciones'] ?? null) ? $campo['opciones'] : [], true); break;
            default:          $valido = true;
        }
        if (!$valido) return ['error' => "Revisa el campo «{$etiquetaCorta}».", 'lineas' => []];

        $lineas[] = $tipo === 'parrafo' ? "$etiquetaCorta:\n$texto" : "$etiquetaCorta: " . str_replace(["\r", "\n"], ' ', $texto);
    }
    return ['error' => null, 'lineas' => $lineas];
}
