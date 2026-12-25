<?php
// Página de una noticia en el hosting: /noticias/<slug>/
//
// El .htaccess manda aquí esas direcciones. Este archivo coge la página
// "ver" que genera Next (noticias/ver/index.html) y, antes de enviarla,
// le escribe dentro el título, la descripción, la imagen para compartir,
// los datos estructurados y el texto de la noticia. Así Google y las IA
// ven el contenido aunque no ejecuten JavaScript. Después React carga
// encima la página normal, con su diseño.
//
// En inglés: /en/noticias/<slug>/ (el .htaccess añade idioma=en). Usa la página
// en/noticias/ver/ y los textos traducidos en el panel. Si la noticia no está
// traducida, la dirección canónica es la española (para que Google no vea dos
// páginas iguales).

require __DIR__ . '/eventos-db.php';
require_once __DIR__ . '/_traducciones.php';
require_once __DIR__ . '/_web-contenidos.php';

const NOMBRE_WEB = 'Ateneo Musical de Mieres';

// Perfiles oficiales del Ateneo, para que buscadores e IA sepan que son la misma entidad.
// Pon aquí el enlace a la ficha de Wikidata y a las redes, por ejemplo:
//   'https://www.wikidata.org/wiki/Q123456789',
//   'https://www.instagram.com/bandademieres/',
const PERFILES_ATENEO = [
    'https://www.wikidata.org/wiki/Q142010590',
    'https://www.facebook.com/Bandaateneomieres/',
    'https://www.youtube.com/@BandaMusicaMieres',
    'https://www.instagram.com/bandademieres/'
];

$siteUrl = rtrim(config()['site_url'] ?? 'https://ateneomusicalmieres.es', '/');

// ── Funciones de ayuda ──

function e(?string $texto): string {
    return htmlspecialchars($texto ?? '', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function urlCompleta(string $ruta, string $siteUrl): string {
    return preg_match('#^https?://#', $ruta) ? $ruta : $siteUrl . '/' . ltrim($ruta, '/');
}

function esEnlaceValido(?string $url): bool {
    return is_string($url) && preg_match('#^https?://#', $url);
}

// "2026-11-05" → "5 de noviembre de 2026" / "5 November 2026"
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
$TXT = $idioma === 'en'
    ? ['por' => 'By', 'fuente' => 'Source', 'fuentes' => 'Sources', 'leer' => 'Read the full article', 'video' => 'Watch the video on YouTube', 'pdf' => 'Open the PDF', 'locale' => 'en_GB', 'lengua' => 'en-GB']
    : ['por' => 'Por', 'fuente' => 'Fuente', 'fuentes' => 'Fuentes', 'leer' => 'Leer noticia completa', 'video' => 'Ver vídeo en YouTube', 'pdf' => 'Abrir el PDF', 'locale' => 'es_ES', 'lengua' => 'es-ES'];

// ── 1. La página que genera Next ──
// En el hosting está en noticias/ver/; en local, en out/noticias/ver/ tras `npm run build`.
// La inglesa, en en/noticias/ver/.

$carpeta = $idioma === 'en' ? 'en/noticias/ver' : 'noticias/ver';
$plantilla = null;
foreach ([__DIR__ . "/../$carpeta/index.html", __DIR__ . "/../out/$carpeta/index.html"] as $ruta) {
    if (is_file($ruta)) {
        $plantilla = file_get_contents($ruta);
        break;
    }
}
if ($plantilla === null) {
    http_response_code(500);
    exit('Falta la página noticias/ver/index.html');
}

header('Content-Type: text/html; charset=utf-8');

// ── 2. Buscar la noticia ──

$slug = (string)($_GET['slug'] ?? '');
$n = null;

if (preg_match('/^[a-z0-9-]{1,160}$/', $slug)) {
    try {
        $stmt = db()->prepare('SELECT * FROM noticias WHERE slug = :slug AND publicado = 1');
        $stmt->execute([':slug' => $slug]);
        $n = $stmt->fetch() ?: null;
    } catch (Throwable $e) {
        // Si falla la base de datos, se envía la página tal cual y React mostrará el aviso de error
        echo $plantilla;
        exit;
    }
}

// No existe o no está publicada: la página avisa, y los buscadores no la indexan
if (!$n) {
    http_response_code(404);
    echo str_replace('</head>', '<meta name="robots" content="noindex">' . "\n</head>", $plantilla);
    exit;
}

$contenido = json_decode($n['contenido'], true) ?: [];
$fuentes   = $n['fuentes'] ? (json_decode($n['fuentes'], true) ?: []) : [];
$imagen    = urlCompleta($n['imagen'] ?: '/logo_ateneo.png', $siteUrl);

// Versión inglesa: solo cuenta si está activa en el panel y la noticia tiene título traducido
$traduccion = null;
try {
    $traduccion = webInglesActivo() ? (trLeer('noticia', [$n['id']], 'en')[(int)$n['id']] ?? null) : null;
} catch (Throwable $e) {
    // Sin traducciones: la noticia sale en español
}
$traducida = trTraducida($traduccion);

if ($idioma === 'en' && $traduccion) {
    $t = trAplicar(
        ['titulo' => $n['titulo'], 'resumen' => $n['resumen'], 'imagenAlt' => $n['imagen_alt'], 'contenido' => $contenido],
        $traduccion,
        'noticia'
    );
    $n['titulo']  = $t['titulo'];
    $n['resumen'] = $t['resumen'];
    $contenido    = $t['contenido'];
}

$urlEs = $siteUrl . '/noticias/' . $n['slug'] . '/';
$urlEn = $siteUrl . '/en/noticias/' . $n['slug'] . '/';
// Dirección de esta página para Google: la inglesa solo si de verdad está en inglés
$url   = ($idioma === 'en' && $traducida) ? $urlEn : $urlEs;
$enIngles = $idioma === 'en' && $traducida;
if (!$enIngles) $TXT['locale'] = 'es_ES';
if (!$enIngles) $TXT['lengua'] = 'es-ES';

// ── 3. El texto de la noticia en HTML ──

$cuerpo  = '<article class="max-w-5xl mx-auto px-6 py-16">';
$cuerpo .= '<h1 class="text-4xl font-bold mb-3">' . e($n['titulo']) . '</h1>';
$cuerpo .= '<p class="text-sm mb-6">'
         . ($n['autor'] ? $TXT['por'] . ' ' . e($n['autor']) . ' · ' : '')
         . '<time datetime="' . e($n['fecha']) . '">' . e(fechaLarga($n['fecha'], $idioma)) . '</time></p>';
$cuerpo .= '<div class="space-y-6"><p class="text-xl">' . e($n['resumen']) . '</p>';

foreach ($contenido as $bloque) {
    switch ($bloque['tipo'] ?? '') {
        case 'parrafo':
            // Lo que va entre **dos asteriscos** sale en negrita
            $cuerpo .= '<p>' . preg_replace('/\*\*(.+?)\*\*/u', '<strong>$1</strong>', e($bloque['texto'] ?? '')) . '</p>';
            break;
        case 'subtitulo':
            $cuerpo .= '<h2 class="text-xl font-bold">' . e($bloque['texto'] ?? '') . '</h2>';            break;
        case 'cita':
            $cuerpo .= '<blockquote><p>' . e($bloque['texto'] ?? '') . '</p>'
                     . (!empty($bloque['autor']) ? '<footer>— ' . e($bloque['autor']) . '</footer>' : '')
                     . '</blockquote>';
            break;
        case 'imagen':
            $cuerpo .= '<figure><img src="' . e($bloque['src'] ?? '') . '" alt="' . e($bloque['alt'] ?? '') . '" loading="lazy">'
                     . (!empty($bloque['pie']) ? '<figcaption>' . e($bloque['pie']) . '</figcaption>' : '')
                     . '</figure>';
            break;
        case 'enlace':
            if (esEnlaceValido($bloque['url'] ?? null)) {
                $cuerpo .= '<p><a href="' . e($bloque['url']) . '" rel="noopener noreferrer">' . e($bloque['texto'] ?? $bloque['url']) . '</a></p>';
            }
            break;
        case 'pdf':
            if (!empty($bloque['src'])) {
                $cuerpo .= '<figure><p><a href="' . e($bloque['src']) . '">' . $TXT['pdf'] . ': ' . e($bloque['titulo'] ?? '') . '</a></p>'
                         . (!empty($bloque['pie']) ? '<figcaption>' . e($bloque['pie']) . '</figcaption>' : '')
                         . '</figure>';
            }
            break;
        case 'video':
            if (preg_match('/^[A-Za-z0-9_-]{11}$/', $bloque['id'] ?? '')) {
                $cuerpo .= '<figure><p><a href="https://www.youtube.com/watch?v=' . $bloque['id'] . '" rel="noopener noreferrer">' . $TXT['video'] . ': '
                         . e($bloque['titulo'] ?? '') . '</a></p>'
                         . (!empty($bloque['pie']) ? '<figcaption>' . e($bloque['pie']) . '</figcaption>' : '')
                         . '</figure>';
            }
            break;
    }
}
$cuerpo .= '</div>';

$fuentesValidas = array_values(array_filter($fuentes, fn($f) => esEnlaceValido($f['url'] ?? null)));
if ($fuentesValidas) {
    $cuerpo .= '<p class="mt-12 font-semibold">' . (count($fuentesValidas) === 1 ? $TXT['fuente'] : $TXT['fuentes']) . '</p><ul>';
    foreach ($fuentesValidas as $f) {
        $cuerpo .= '<li>' . e($f['medio'] ?? '')
                 . (!empty($f['fecha']) ? ' (' . e(fechaLarga($f['fecha'], $idioma)) . ')' : '')
                 . ' – <a href="' . e($f['url']) . '" rel="noopener noreferrer">' . e($TXT['leer']) . '</a></li>';
    }
    $cuerpo .= '</ul>';
}
$cuerpo .= '</article>';

// ── 4. Datos estructurados (le dicen a Google y a las IA qué es esta página y de quién) ──

$editor = [
    '@type' => 'Organization',
    'name'  => NOMBRE_WEB,
    'url'   => $siteUrl . '/',
    'logo'  => ['@type' => 'ImageObject', 'url' => $siteUrl . '/logo_ateneo.png'],
];
if (PERFILES_ATENEO) {
    $editor['sameAs'] = PERFILES_ATENEO;
}

$datos = [
    '@context'         => 'https://schema.org',
    '@type'            => 'NewsArticle',
    'headline'         => mb_substr($n['titulo'], 0, 110),
    'description'      => $n['resumen'],
    'image'            => [$imagen],
    'datePublished'    => $n['fecha'],
    'dateModified'     => date('c', strtotime($n['actualizado'])),
    'inLanguage'       => $TXT['lengua'],
    'mainEntityOfPage' => $url,
    'author'           => $n['autor'] ? ['@type' => 'Person', 'name' => $n['autor']] : $editor,
    'publisher'        => $editor,
];
if ($fuentesValidas) {
    $datos['isBasedOn'] = array_map(fn($f) => $f['url'], $fuentesValidas);
}

// ── 5. Etiquetas de la cabecera ──

// Enlaces entre idiomas (hreflang): solo si la noticia está traducida
$alternativas = $traducida ? [
    '<link rel="alternate" hreflang="es" href="' . e($urlEs) . '">',
    '<link rel="alternate" hreflang="en" href="' . e($urlEn) . '">',
    '<link rel="alternate" hreflang="x-default" href="' . e($urlEs) . '">',
] : [];

$cabecera = implode("\n", [
    '<link rel="canonical" href="' . e($url) . '">',
    ...$alternativas,
    '<meta name="description" content="' . e($n['resumen']) . '">',
    '<meta property="og:type" content="article">',
    '<meta property="og:site_name" content="' . e(NOMBRE_WEB) . '">',
    '<meta property="og:locale" content="' . $TXT['locale'] . '">',
    '<meta property="og:title" content="' . e($n['titulo']) . '">',
    '<meta property="og:description" content="' . e($n['resumen']) . '">',
    '<meta property="og:url" content="' . e($url) . '">',
    '<meta property="og:image" content="' . e($imagen) . '">',
    '<meta property="article:published_time" content="' . e($n['fecha']) . '">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<script type="application/ld+json">'
        . json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG)
        . '</script>',
]);

// ── 6. Montar la página ──

$pagina = $plantilla;

// Título de la pestaña
$pagina = preg_replace_callback(
    '#<title>.*?</title>#s',
    fn() => '<title>' . e($n['titulo'] . ' | ' . NOMBRE_WEB) . '</title>',
    $pagina,
    1
);

// Se quitan las etiquetas generales de la web (se ponen las de la noticia):
// descripción, canónica y las de compartir en redes
$pagina = preg_replace('#<meta name="description"[^>]*>#', '', $pagina);
$pagina = preg_replace('#<link rel="canonical"[^>]*>#', '', $pagina);
$pagina = preg_replace('#<link rel="alternate" hrefLang="[^"]*"[^>]*>#i', '', $pagina);
$pagina = preg_replace('#<meta (property|name)="(og|twitter):[^"]*"[^>]*>#', '', $pagina);
// Una noticia sin traducir se ve en español también en /en/: se marca así
if ($idioma === 'en' && !$enIngles) $pagina = preg_replace('#<html lang="en"#', '<html lang="es"', $pagina, 1);

// Etiquetas nuevas antes de </head>
$pagina = preg_replace_callback('#</head>#', fn() => $cabecera . "\n</head>", $pagina, 1);

// Texto de la noticia dentro del hueco que deja la página "ver"
$pagina = preg_replace_callback(
    '#(<div id="noticia-precargada"[^>]*>)(</div>)#',
    fn($m) => $m[1] . $cuerpo . $m[2],
    $pagina,
    1
);

header('Cache-Control: public, max-age=300');
echo $pagina;