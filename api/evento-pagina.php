<?php
// Página de un evento en el hosting: /evento/?id=<número>
//
// El .htaccess manda aquí esas direcciones. Igual que noticia-pagina.php con las
// noticias: coge la página "evento" que genera Next (evento/index.html) y, antes
// de enviarla, le escribe el título, la descripción, la imagen para compartir y
// los datos estructurados del evento (schema.org/Event). Así Google puede
// enseñar el concierto con su fecha y lugar, y al compartir el enlace en
// WhatsApp sale el cartel. Después React carga encima la página normal.
//
// En inglés: /en/evento/?id=<número> (el .htaccess añade idioma=en). Usa la página
// en/evento/ y el título y la descripción traducidos en el panel. Si el evento no
// está traducido, la dirección canónica es la española.

require __DIR__ . '/eventos-db.php';
require_once __DIR__ . '/_traducciones.php';
require_once __DIR__ . '/_web-contenidos.php';

const NOMBRE_WEB = 'Ateneo Musical de Mieres';

$siteUrl = rtrim(config()['site_url'] ?? 'https://ateneomusicalmieres.es', '/');

function e(?string $texto): string {
    return htmlspecialchars($texto ?? '', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function urlCompleta(string $ruta, string $siteUrl): string {
    return preg_match('#^https?://#', $ruta) ? $ruta : $siteUrl . '/' . ltrim($ruta, '/');
}

// "2026-12-05" → "5 de diciembre de 2026" / "5 December 2026"
function fechaLarga(string $fecha, string $idioma = 'es'): string {
    [$a, $m, $d] = array_map('intval', explode('-', $fecha));
    if ($idioma === 'en') {
        $meses = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
                  'August', 'September', 'October', 'November', 'December'];
        return "$d {$meses[$m - 1]} $a";
    }
    $meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
              'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    return "$d de {$meses[$m - 1]} de $a";
}

$idioma = trIdiomaPedido();
// Nombres de las agrupaciones en inglés (los mismos que en lib/eventos.ts)
const AGRUPACIONES_EN = [
    'banda' => 'Symphonic Band', 'camara' => 'Chamber groups',
];

// Corta un texto largo por la última palabra entera
function recortar(string $texto, int $max): string {
    $texto = trim(preg_replace('/\s+/u', ' ', $texto));
    if (mb_strlen($texto) <= $max) return $texto;
    $corto = mb_substr($texto, 0, $max);
    return rtrim(mb_substr($corto, 0, mb_strrpos($corto, ' ') ?: $max), ' ,.;:') . '…';
}

// ── 1. La página que genera Next ──

$carpeta = $idioma === 'en' ? 'en/evento' : 'evento';
$plantilla = null;
foreach ([__DIR__ . "/../$carpeta/index.html", __DIR__ . "/../out/$carpeta/index.html"] as $ruta) {
    if (is_file($ruta)) {
        $plantilla = file_get_contents($ruta);
        break;
    }
}
if ($plantilla === null) {
    http_response_code(500);
    exit('Falta la página evento/index.html');
}

header('Content-Type: text/html; charset=utf-8');

// ── 2. Buscar el evento ──

$id = (int)($_GET['id'] ?? 0);
$ev = null;
if ($id > 0) {
    try {
        $stmt = db()->prepare('SELECT * FROM eventos WHERE id = :id AND publicado = 1');
        $stmt->execute([':id' => $id]);
        $ev = $stmt->fetch() ?: null;
    } catch (Throwable $e) {
        // Si falla la base de datos, se envía la página tal cual y React mostrará el aviso
        echo $plantilla;
        exit;
    }
}

// No existe o no está publicado: la página avisa, y los buscadores no la indexan
if (!$ev) {
    http_response_code(404);
    echo str_replace('</head>', '<meta name="robots" content="noindex">' . "\n</head>", $plantilla);
    exit;
}

// ── 3. Datos del evento ──

// Versión inglesa: solo cuenta si está activa en el panel y el evento tiene título traducido
$traduccion = null;
try {
    $traduccion = webInglesActivo() ? (trLeer('evento', [$ev['id']], 'en')[(int)$ev['id']] ?? null) : null;
} catch (Throwable $e) {
    // Sin traducciones: el evento sale en español
}
$traducida = trTraducida($traduccion);
$enIngles  = $idioma === 'en' && $traducida;
if ($idioma === 'en' && $traduccion) {
    $t = trAplicar(['titulo' => $ev['titulo'], 'descripcion' => $ev['descripcion']], $traduccion, 'evento');
    $ev['titulo']      = $t['titulo'];
    $ev['descripcion'] = $t['descripcion'];
}

$urlEs    = $siteUrl . '/evento/?id=' . $ev['id'];
$urlEn    = $siteUrl . '/en/evento/?id=' . $ev['id'];
$url      = $enIngles ? $urlEn : $urlEs;
$claves   = $ev['agrupacion'] ? explode(',', $ev['agrupacion']) : [];
$nombres  = array_values(array_filter(array_map(
    fn($a) => ($idioma === 'en' ? (AGRUPACIONES_EN[$a] ?? null) : null) ?? AGRUPACIONES[$a] ?? null,
    $claves
)));
$hora     = $ev['hora'] ? substr($ev['hora'], 0, 5) : null;
$lugar    = trim((string)$ev['lugar']);

if (trim((string)$ev['descripcion']) !== '') {
    $descripcion = recortar(strip_tags($ev['descripcion']), 160);
} elseif ($idioma === 'en') {
    $cuando = fechaLarga($ev['fecha'], 'en') . ($hora ? " at $hora" : '');
    $descripcion = recortar(
        ($nombres ? implode(' and ', $nombres) . ': ' : '') . $ev['titulo'] . ', on ' . $cuando
        . ($lugar ? " at $lugar" : '') . '.',
        160
    );
} else {
    $cuando = fechaLarga($ev['fecha']) . ($hora ? ", a las $hora" : '');
    $descripcion = recortar(
        ($nombres ? implode(' y ', $nombres) . ': ' : '') . $ev['titulo'] . ', el ' . $cuando
        . ($lugar ? " en $lugar" : '') . '.',
        160
    );
}

$imagen = urlCompleta($ev['imagen'] ?: '/compartir.jpg', $siteUrl);

// Los ensayos no son eventos públicos: se ven, pero no se indexan
$esPublico = ($ev['tipo'] ?? '') !== 'ensayo';

// ── 4. Datos estructurados (schema.org/Event) ──

$organizador = [
    '@type' => 'Organization',
    'name'  => NOMBRE_WEB,
    'url'   => $siteUrl . '/',
];

$datos = [
    '@context'            => 'https://schema.org',
    '@type'               => 'Event',
    'name'                => $ev['titulo'],
    'description'         => $descripcion,
    // Hora de Madrid: la de invierno o la de verano según la fecha
    'startDate'           => $hora
        ? (new DateTime($ev['fecha'] . ' ' . $hora, new DateTimeZone('Europe/Madrid')))->format('c')
        : $ev['fecha'],
    'eventStatus'         => 'https://schema.org/EventScheduled',
    'eventAttendanceMode' => 'https://schema.org/OfflineEventAttendanceMode',
    'image'               => [$imagen],
    'url'                 => $url,
    'organizer'           => $organizador,
    'inLanguage'          => $enIngles ? 'en-GB' : 'es-ES',
];
if ($lugar !== '') {
    $datos['location'] = [
        '@type'   => 'Place',
        'name'    => $lugar,
        'address' => [
            '@type'           => 'PostalAddress',
            'streetAddress'   => $lugar,
            'addressRegion'   => 'Asturias',
            'addressCountry'  => 'ES',
        ],
    ];
}
if ($nombres) {
    $datos['performer'] = array_map(fn($n) => ['@type' => 'MusicGroup', 'name' => $n], $nombres);
}
if (!empty($ev['enlace_entradas']) && preg_match('#^https?://#', $ev['enlace_entradas'])) {
    $datos['offers'] = ['@type' => 'Offer', 'url' => $ev['enlace_entradas']];
}

// ── 5. Etiquetas de la cabecera ──

$etiquetas = [
    '<link rel="canonical" href="' . e($url) . '">',
    '<meta name="description" content="' . e($descripcion) . '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="' . e(NOMBRE_WEB) . '">',
    '<meta property="og:locale" content="' . ($enIngles ? 'en_GB' : 'es_ES') . '">',
    '<meta property="og:title" content="' . e($ev['titulo']) . '">',
    '<meta property="og:description" content="' . e($descripcion) . '">',
    '<meta property="og:url" content="' . e($url) . '">',
    '<meta property="og:image" content="' . e($imagen) . '">',
    '<meta name="twitter:card" content="summary_large_image">',
];
// Enlaces entre idiomas (hreflang): solo si el evento está traducido
if ($traducida && $esPublico) {
    $etiquetas[] = '<link rel="alternate" hreflang="es" href="' . e($urlEs) . '">';
    $etiquetas[] = '<link rel="alternate" hreflang="en" href="' . e($urlEn) . '">';
    $etiquetas[] = '<link rel="alternate" hreflang="x-default" href="' . e($urlEs) . '">';
}
if ($esPublico) {
    $etiquetas[] = '<script type="application/ld+json">'
        . json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG)
        . '</script>';
} else {
    $etiquetas[] = '<meta name="robots" content="noindex">';
}

// ── 6. Montar la página ──

$pagina = $plantilla;

$pagina = preg_replace_callback(
    '#<title>.*?</title>#s',
    fn() => '<title>' . e($ev['titulo'] . ' | ' . NOMBRE_WEB) . '</title>',
    $pagina,
    1
);

// Se quitan las etiquetas generales de la plantilla (descripción, canónica, para compartir)
$pagina = preg_replace('#<meta name="description"[^>]*>#', '', $pagina);
$pagina = preg_replace('#<link rel="canonical"[^>]*>#', '', $pagina);
$pagina = preg_replace('#<link rel="alternate" hrefLang="[^"]*"[^>]*>#i', '', $pagina);
$pagina = preg_replace('#<meta (property|name)="(og|twitter):[^"]*"[^>]*>#', '', $pagina);
// Un evento sin traducir se ve en español también en /en/: se marca así
if ($idioma === 'en' && !$enIngles) $pagina = preg_replace('#<html lang="en"#', '<html lang="es"', $pagina, 1);

$pagina = preg_replace_callback('#</head>#', fn() => implode("\n", $etiquetas) . "\n</head>", $pagina, 1);

header('Cache-Control: public, max-age=300');
echo $pagina;
