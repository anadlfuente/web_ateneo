<?php
// API pública de noticias (solo lectura).
// Solo devuelve noticias publicadas.
//
//   noticias.php                          → listado (sin el cuerpo), de la más reciente a la más antigua
//   noticias.php?agrupacion=coral-cantares → solo las de una agrupación
//   noticias.php?limite=4                 → como mucho 4
//   noticias.php?slug=estrenamos-web-2026 → una noticia completa
//   …&idioma=en                           → con los textos en inglés que estén traducidos
//                                           (los que no, en español; ver api/_traducciones.php)

require __DIR__ . '/eventos-db.php';
require_once __DIR__ . '/_traducciones.php';

header('Content-Type: application/json; charset=utf-8');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, config()['cors_origins'], true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Vary: Origin');
}

// Agrupaciones válidas en las noticias (las mismas claves que en lib/noticias.ts)
const AGRUPACIONES_NOTICIAS = [
    'banda-sinfonica',
    'coral-cantares',
    'charanga-new-paentamala',
    'claxon-boys',
    'grupos-camara',
];

// Convierte una fila de la base de datos en el formato que usa la web
function formatearNoticia(array $n, bool $completa): array {
    $noticia = [
        'slug'         => $n['slug'],
        'titulo'       => $n['titulo'],
        'resumen'      => $n['resumen'],
        'fecha'        => $n['fecha'],
        'autor'        => $n['autor'],
        'categoria'    => $n['categoria'],
        'imagen'       => $n['imagen'],
        'imagenAlt'    => $n['imagen_alt'],
        'destacada'    => (bool)$n['destacada'],
        'agrupaciones' => $n['agrupaciones'] === '' ? [] : explode(',', $n['agrupaciones']),
        'fuentes'      => $n['fuentes'] ? (json_decode($n['fuentes'], true) ?: []) : [],
    ];

    if ($completa) {
        $noticia['imagenLado'] = $n['imagen_lado'];
        $noticia['pieImagen']  = $n['pie_imagen'];
        $noticia['contenido']  = json_decode($n['contenido'], true) ?: [];
    }

    return $noticia;
}

try {
    // ── Una noticia concreta ──
    if (!empty($_GET['slug'])) {
        $stmt = db()->prepare('SELECT * FROM noticias WHERE slug = :slug AND publicado = 1');
        $stmt->execute([':slug' => (string)$_GET['slug']]);
        $fila = $stmt->fetch();

        if (!$fila) {
            http_response_code(404);
            echo json_encode(['error' => 'Noticia no encontrada']);
            exit;
        }

        $idioma = trIdiomaPedido();
        $noticia = formatearNoticia($fila, true);
        if ($idioma !== 'es') {
            $noticia = trAplicar($noticia, trLeer('noticia', [$fila['id']], $idioma)[(int)$fila['id']] ?? null, 'noticia');
        }

        header('Cache-Control: public, max-age=60');
        echo json_encode($noticia, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    // ── Listado ──
    $where  = ['publicado = 1'];
    $params = [];

    if (isset($_GET['agrupacion']) && in_array($_GET['agrupacion'], AGRUPACIONES_NOTICIAS, true)) {
        $where[] = 'FIND_IN_SET(:agrupacion, agrupaciones)';
        $params[':agrupacion'] = $_GET['agrupacion'];
    }
    
    //   noticias.php?buscar=lorient → solo las que contienen esa palabra
    // Buscador: busca la palabra en el título, el resumen, el texto de la noticia y los periódicos
    $buscar = trim((string)($_GET['buscar'] ?? ''));
    if (mb_strlen($buscar) >= 2) {
        $parecido = '%' . addcslashes(mb_substr($buscar, 0, 100), '%_\\') . '%';
        $where[] = '(titulo LIKE :b1 OR resumen LIKE :b2 OR contenido LIKE :b3 OR fuentes LIKE :b4)';
        $params[':b1'] = $parecido;
        $params[':b2'] = $parecido;
        $params[':b3'] = $parecido;
        $params[':b4'] = $parecido;
    }

    $limite = min(max((int)($_GET['limite'] ?? 200), 1), 500);

        $sql = 'SELECT id, slug, titulo, resumen, fecha, autor, categoria, imagen, imagen_alt, destacada, agrupaciones, fuentes
            FROM noticias
            WHERE ' . implode(' AND ', $where) . "
            ORDER BY fecha DESC, id DESC
            LIMIT $limite";

    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    $filas = $stmt->fetchAll();
    $idioma = trIdiomaPedido();
    $traducciones = $idioma !== 'es' ? trLeer('noticia', array_column($filas, 'id'), $idioma) : [];
    $noticias = array_map(
        fn($n) => trAplicar(formatearNoticia($n, false), $traducciones[(int)$n['id']] ?? null, 'noticia'),
        $filas
    );

    header('Cache-Control: public, max-age=60');
    echo json_encode($noticias, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['error' => 'No se pudieron cargar las noticias']);
}