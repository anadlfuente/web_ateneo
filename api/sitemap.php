<?php
// Mapa del sitio (sitemap.xml) para Google y Bing.
// El .htaccess hace que /sitemap.xml lo genere este archivo.
// Las páginas fijas están en la lista de abajo; las noticias y los eventos publicados
// y las páginas nuevas del panel que estén publicadas se añaden solas.
// Cada página sale en español y, si la versión en inglés está activa
// (panel → Toda la web → Idiomas), también en inglés (/en/…), con los enlaces
// hreflang que dicen a Google qué dirección es cada idioma.

require __DIR__ . '/_web-contenidos.php';
require_once __DIR__ . '/_traducciones.php';

$siteUrl = rtrim(config()['site_url'] ?? 'https://ateneomusicalmieres.es', '/');

// Páginas fijas de la web. Si se crea o se borra una página, hay que tocar esta lista.
const PAGINAS_FIJAS = [
    '/',
    '/historia/',
    '/banda/historia/',
    '/banda/directores/',
    '/banda/organigrama/',
    '/coral/historia/',
    '/coral/director/',
    '/coral/organigrama/',
    '/charanga/',
    '/claxon/',
    '/calendar/',
    '/noticias/',
    '/galeria/',
    '/join/',
    '/contacto/',
    '/transparencia/',
    '/legal/',
];

// Cada entrada es la ruta en español; la inglesa es la misma con /en delante.
// «en»: si tiene versión en inglés. Las páginas fijas siempre; las noticias, los
// eventos y las páginas nuevas solo si se han traducido en el panel (si no, en
// /en/ se verían en español y Google las tomaría por copias).
$urls = array_map(fn($p) => ['ruta' => $p, 'lastmod' => null, 'en' => true], PAGINAS_FIJAS);

try {
    $noticiasEn = trIdsTraducidos('noticia', 'en');
    $eventosEn  = trIdsTraducidos('evento', 'en');
} catch (Throwable $e) {
    $noticiasEn = $eventosEn = [];
}

try {
    $stmt = db()->query('SELECT id, slug, actualizado FROM noticias WHERE publicado = 1 ORDER BY fecha DESC');
    foreach ($stmt->fetchAll() as $n) {
        $urls[] = [
            'ruta'    => '/noticias/' . $n['slug'] . '/',
            'lastmod' => date('Y-m-d', strtotime($n['actualizado'])),
            'en'      => isset($noticiasEn[(int)$n['id']]),
        ];
    }
} catch (Throwable $e) {
    // Si falla la base de datos, el mapa sale solo con las páginas fijas
}

// Eventos publicados (los ensayos no, que no son públicos)
try {
    $stmt = db()->query("SELECT id, actualizado_en FROM eventos WHERE publicado = 1 AND tipo <> 'ensayo' ORDER BY fecha DESC");
    foreach ($stmt->fetchAll() as $ev) {
        $urls[] = [
            'ruta'    => '/evento/?id=' . (int)$ev['id'],
            'lastmod' => !empty($ev['actualizado_en']) ? date('Y-m-d', strtotime($ev['actualizado_en'])) : null,
            'en'      => isset($eventosEn[(int)$ev['id']]),
        ];
    }
} catch (Throwable $e) {
    // Si falla, el mapa sale sin eventos
}

// Páginas creadas en el panel (Contenido web › Páginas nuevas), solo las publicadas
try {
    $stmt = db()->query("SELECT clave, datos, actualizado_en FROM web_contenidos WHERE clave LIKE 'libre/%' OR clave LIKE 'en/libre/%'");
    $filas = $stmt->fetchAll();
    $libresEn = [];
    foreach ($filas as $p) {
        if (strpos($p['clave'], 'en/') === 0) $libresEn[substr($p['clave'], 3)] = true;
    }
    foreach ($filas as $p) {
        if (strpos($p['clave'], 'en/') === 0) continue;
        $datos = json_decode($p['datos'], true) ?: [];
        if (($datos['publicada'] ?? false) !== true) continue;
        $urls[] = [
            'ruta'    => '/pagina/?p=' . rawurlencode(substr($p['clave'], strlen('libre/'))),
            'lastmod' => date('Y-m-d', strtotime($p['actualizado_en'])),
            'en'      => isset($libresEn[$p['clave']]),
        ];
    }
} catch (Throwable $e) {
    // Sin la tabla (aún no se ha usado el panel) no hay páginas nuevas
}

try {
    $ingles = webInglesActivo();
} catch (Throwable $e) {
    $ingles = true;
}

$x = fn($t) => htmlspecialchars($t, ENT_XML1);

header('Content-Type: application/xml; charset=utf-8');
echo '<?xml version="1.0" encoding="UTF-8"?>' . "
";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' . "
";
foreach ($urls as $u) {
    $es = $siteUrl . $u['ruta'];
    $en = $siteUrl . '/en' . $u['ruta'];
    $conIngles = $ingles && $u['en'];
    foreach ($conIngles ? [$es, $en] : [$es] as $loc) {
        echo "  <url>
    <loc>" . $x($loc) . "</loc>
";
        if ($u['lastmod']) {
            echo "    <lastmod>{$u['lastmod']}</lastmod>
";
        }
        if ($conIngles) {
            echo '    <xhtml:link rel="alternate" hreflang="es" href="' . $x($es) . "\"/>
";
            echo '    <xhtml:link rel="alternate" hreflang="en" href="' . $x($en) . "\"/>
";
            echo '    <xhtml:link rel="alternate" hreflang="x-default" href="' . $x($es) . "\"/>
";
        }
        echo "  </url>
";
    }
}
echo "</urlset>
";
