"use client"

// Ayuda del panel: una guía para quien edita la web y la documentación técnica
// para quien la programa. Dos pestañas; la elegida queda en la dirección (?para=dev).

import { Suspense, useRef, type KeyboardEvent, type ReactNode } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { BookOpen, Code2 } from "lucide-react"

const PESTANAS = [
  { id: "edicion", texto: "Guía para editar la web", Icono: BookOpen },
  { id: "dev", texto: "Documentación técnica", Icono: Code2 },
] as const

export default function AyudaPage() {
  return (
    <Suspense>
      <Ayuda />
    </Suspense>
  )
}

function Ayuda() {
  const router = useRouter()
  const actual = useSearchParams().get("para") === "dev" ? "dev" : "edicion"
  const botones = useRef<(HTMLButtonElement | null)[]>([])

  const elegir = (id: string) => router.replace(id === "dev" ? "/admin/ayuda/?para=dev" : "/admin/ayuda/", { scroll: false })

  function teclas(e: KeyboardEvent, i: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return
    const j = (i + (e.key === "ArrowRight" ? 1 : -1) + PESTANAS.length) % PESTANAS.length
    elegir(PESTANAS[j].id)
    botones.current[j]?.focus()
  }

  return (
    <>
      <h1 className="cms-titulo">Ayuda</h1>
      <p className="mt-1 mb-6 max-w-[60ch] text-foreground/70">Cómo se edita la web desde este panel y cómo está construida por dentro.</p>

      <div role="tablist" aria-label="Tipo de ayuda" className="adm-pestanas">
        {PESTANAS.map(({ id, texto, Icono }, i) => (
          <button
            key={id}
            ref={(el) => { botones.current[i] = el }}
            type="button"
            role="tab"
            id={`pestana-${id}`}
            aria-selected={actual === id}
            aria-controls={`panel-${id}`}
            tabIndex={actual === id ? 0 : -1}
            onClick={() => elegir(id)}
            onKeyDown={(e) => teclas(e, i)}
          >
            <Icono className="h-4 w-4" aria-hidden="true" />
            {texto}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${actual}`} aria-labelledby={`pestana-${actual}`} tabIndex={0} className="adm-doc">
        {actual === "dev" ? <GuiaDesarrollo /> : <GuiaEdicion />}
      </div>
    </>
  )
}

// ── Piezas de la documentación ──
function Apartado({ id, titulo, children }: { id: string; titulo: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="adm-doc-apartado">
      <h2 id={id}>{titulo}</h2>
      {children}
    </section>
  )
}

function Indice({ items }: { items: [string, string][] }) {
  return (
    <nav aria-label="En esta guía" className="adm-doc-indice">
      <p>En esta guía</p>
      <ol>
        {items.map(([id, texto]) => (
          <li key={id}><a href={`#${id}`}>{texto}</a></li>
        ))}
      </ol>
    </nav>
  )
}

const Boton = ({ children }: { children: ReactNode }) => <span className="adm-doc-boton">{children}</span>
const Nota = ({ children }: { children: ReactNode }) => <p className="adm-doc-nota">{children}</p>

// ─────────────────────────────────────────────────────────────
// GUÍA PARA QUIEN EDITA
// ─────────────────────────────────────────────────────────────
function GuiaEdicion() {
  return (
    <>
      <Indice
        items={[
          ["e-entrar", "Entrar y salir"],
          ["e-editar", "Cambiar una parte de la web"],
          ["e-textos", "Escribir textos"],
          ["e-secciones", "Secciones, listas y fotos"],
          ["e-paginas", "Crear, publicar y borrar páginas"],
          ["e-historial", "Historial y vuelta atrás"],
          ["e-otros", "Eventos, noticias y organigrama"],
          ["e-ingles", "Versión en inglés"],
          ["e-usuarios", "Usuarios"],
          ["e-problemas", "Si algo no sale"],
        ]}
      />

      <Apartado id="e-entrar" titulo="Entrar y salir">
        <p>
          El panel está en <code>/admin</code>. No hay ningún enlace a él desde la web: hay que escribir la dirección. Entra con tu usuario y tu
          contraseña; si fallas varias veces seguidas, espera unos minutos antes de volver a probar.
        </p>
        <p>Cuando acabes, pulsa <Boton>Cerrar sesión</Boton> en el menú, sobre todo si usas un ordenador compartido.</p>
      </Apartado>

      <Apartado id="e-editar" titulo="Cambiar una parte de la web">
        <ol>
          <li>Entra en <Boton>Contenido web</Boton> y elige la parte: una página (Portada, Quiénes somos, Banda…), algo que sale en toda la web (menú, pie, patrocinadores, redes, datos de contacto) o un formulario.</li>
          <li>Cambia lo que necesites. Lo que no toques se queda como está.</li>
          <li>Pulsa <Boton>Vista previa</Boton> para verlo en otra pestaña antes de que lo vea nadie.</li>
          <li>Pulsa <Boton>Publicar cambios</Boton> y confírmalo. Se ve en la web al momento.</li>
        </ol>
        <p>
          La barra de abajo está siempre visible: ahí tienes Vista previa, Ver en la web, Historial y Publicar. El punto amarillo indica que hay
          cambios sin publicar; el verde, que todo está publicado. También puedes publicar con <kbd>Ctrl</kbd> + <kbd>S</kbd>.
        </p>
        <Nota>Antes de publicar, descartar, cargar una versión antigua o borrar, el panel siempre pide confirmación. Nada se pierde por un clic sin querer.</Nota>
      </Apartado>

      <Apartado id="e-textos" titulo="Escribir textos">
        <p>Los textos largos se escriben como en un procesador de textos:</p>
        <ul>
          <li><kbd>Intro</kbd> empieza un párrafo nuevo.</li>
          <li>Selecciona palabras y pulsa <Boton>B</Boton> para la negrita (<kbd>Ctrl</kbd> + <kbd>B</kbd>) o <Boton>I</Boton> para la cursiva (<kbd>Ctrl</kbd> + <kbd>I</kbd>).</li>
          <li>Para un enlace, selecciona el texto y pulsa <Boton>Enlace</Boton> (<kbd>Ctrl</kbd> + <kbd>K</kbd>). Escribe una página de la web, como <code>/contacto</code>, o una dirección completa, como <code>https://…</code>. Los enlaces a otras webs se abren en otra pestaña.</li>
          <li>En algunos títulos hay un botón <Boton>Resaltar</Boton>: subraya en azul las palabras seleccionadas, como en los títulos de la web.</li>
          <li>Al pegar texto de Word o de otra web se pega solo el texto, sin sus colores ni tipos de letra.</li>
        </ul>
      </Apartado>

      <Apartado id="e-secciones" titulo="Secciones, listas y fotos">
        <ul>
          <li><strong>Secciones</strong> (en la portada y en las páginas): con el ojo se ocultan sin borrarlas; con las flechas se ordenan; con <Boton>Añadir sección</Boton> se elige el tipo (texto, imagen con texto, aviso, galería, vídeo, llamada a la acción…).</li>
          <li><strong>Listas</strong> (capítulos, vídeos, enlaces del menú, patrocinadores…): cada elemento se abre y cierra, se duplica, se ordena y se quita. Si quitas algo por error, pulsa <Boton>Deshacer</Boton> antes de publicar.</li>
          <li><strong>Fotos</strong>: pulsa <Boton>Cambiar foto</Boton> y elige una JPG, PNG o WebP de hasta 15 MB. Se reduce y se optimiza sola.</li>
        </ul>
      </Apartado>

      <Apartado id="e-paginas" titulo="Crear, publicar y borrar páginas">
        <p>En <Boton>Contenido web</Boton> › Páginas nuevas puedes crear páginas propias (un concierto especial, un concurso…).</p>
        <ol>
          <li>Pulsa <Boton>Crear una página</Boton>, escribe el título y pulsa <Boton>Crear y editar</Boton>. La dirección se rellena sola.</li>
          <li>Añade las secciones y el contenido.</li>
          <li>
            Para que se vea: activa <Boton>Publicada</Boton> <strong>y</strong> pulsa <Boton>Publicar cambios</Boton>. Son dos pasos: si solo haces uno, la
            página sigue oculta.
          </li>
          <li>
            La página se ve en <code>/pagina/?p=</code> seguido de su dirección (por ejemplo, <code>/pagina/?p=concierto-de-navidad</code>). El botón{" "}
            <Boton>Ver en la web</Boton> la abre directamente.
          </li>
          <li>Para que salga en el menú, ve a <Boton>Cabecera y menú</Boton>, añade un elemento y pon esa dirección en «Lleva a».</li>
        </ol>
        <p>
          Para <strong>borrar</strong> una página, pulsa la papelera junto a ella en la lista o <Boton>Borrar esta página</Boton> dentro del editor. Si estaba en el
          menú, quita también ese enlace. Para ocultarla sin borrarla, desactiva <Boton>Publicada</Boton> y publica.
        </p>
      </Apartado>

      <Apartado id="e-historial" titulo="Historial y vuelta atrás">
        <p>
          Cada vez que se publica, se guarda cómo estaba antes (las 30 últimas veces). En <Boton>Historial</Boton> puedes cargar una versión anterior en el
          editor, revisarla y volver a publicarla.
        </p>
        <p>
          <Boton>Restablecer el contenido original</Boton> devuelve esa parte a como estaba cuando se hizo la web. Lo que había antes queda en el historial.
        </p>
      </Apartado>

      <Apartado id="e-otros" titulo="Eventos, noticias y organigrama">
        <ul>
          <li><strong>Eventos</strong>: conciertos y actividades del calendario. Se pueden guardar como borrador, duplicar y marcar como destacados.</li>
          <li><strong>Noticias</strong>: el texto se escribe por bloques (párrafo, subtítulo, cita, foto, botón con enlace, vídeo de YouTube, PDF). Las fotos, los vídeos y los PDF pueden ser más pequeños, con el texto alrededor. La noticia marcada como destacada es la que sale primero en la web.</li>
          <li><strong>Organigrama</strong>: músicos de la Banda y voces de la Coral. Cada cambio se guarda al momento.</li>
        </ul>
        <p>En <Boton>Inicio</Boton> tienes a mano los próximos eventos y la noticia destacada.</p>
      </Apartado>

      <Apartado id="e-ingles" titulo="Versión en inglés">
        <p>
          La web tiene una versión en inglés (las direcciones empiezan por <code>/en/</code>, y en la cabecera está el botón <strong>EN</strong>). Los menús,
          botones y avisos ya están traducidos; lo que escribís vosotros se traduce aquí:
        </p>
        <ul>
          <li>
            <strong>Páginas y partes de la web</strong>: arriba del editor hay dos botones, <Boton>Español</Boton> e <Boton>Inglés</Boton>. En Inglés editas
            los textos en inglés con los mismos pasos (vista previa, publicar, historial). Las fotos, logotipos y otros datos comunes no salen ahí: se toman
            siempre de la versión en español, así que solo se cambian una vez.
          </li>
          <li>
            Las <strong>secciones</strong> se añaden, quitan y ordenan por separado en cada idioma: si añades una sección en español, añádela también en
            inglés.
          </li>
          <li>
            <strong>Páginas nuevas</strong>: la pestaña Inglés empieza con el texto en español para que lo traduzcas. Mientras no publiques la traducción, la
            página en inglés enseña el texto en español.
          </li>
          <li>
            <strong>Eventos y noticias</strong>: al final del formulario está <Boton>Versión en inglés (opcional)</Boton>. Si lo dejas vacío, en inglés se ve
            el texto en español.
          </li>
          <li>
            <strong>Web solo en castellano</strong>: en <Boton>Contenido web</Boton> › Toda la web › Idiomas puedes apagar la versión en inglés. Desaparece el
            botón EN y quien entre en una página en inglés pasa a la misma en español. Lo traducido no se borra: al volver a activarla sigue ahí.
          </li>
        </ul>
        <Nota>
          Modo oscuro: la web y el panel tienen un botón con una luna (en el panel, «Activar modo oscuro» en el menú). Cada visita empieza en modo claro;
          el modo oscuro dura hasta que se cierra la pestaña.
        </Nota>
      </Apartado>

      <Apartado id="e-usuarios" titulo="Usuarios">
        <p>
          Cada persona que edita debería tener su propio usuario: así el historial dice quién cambió qué. Los usuarios se ven en <Boton>Inicio</Boton>, pero
          solo la cuenta principal del Ateneo (<code>ateneo</code>) puede crearlos, cambiarles la contraseña, desactivarlos o borrarlos.
        </p>
        <p>Si alguien deja de colaborar, desactívalo: no podrá entrar y lo que publicó se queda en la web.</p>
      </Apartado>

      <Apartado id="e-problemas" titulo="Si algo no sale">
        <ul>
          <li><strong>«Otra persona ha guardado cambios»</strong>: alguien publicó esa parte mientras la editabas. Carga la última versión y vuelve a hacer tu cambio.</li>
          <li><strong>Se cierra la sesión mientras editas</strong>: vuelve a entrar. El panel guarda una copia de lo que no habías publicado y te ofrece recuperarlo.</li>
          <li><strong>No ves el cambio en la web</strong>: comprueba que pulsaste Publicar y recarga la página. En las páginas nuevas, revisa también que esté activado «Publicada».</li>
        </ul>
      </Apartado>
    </>
  )
}

// ─────────────────────────────────────────────────────────────
// DOCUMENTACIÓN TÉCNICA
// ─────────────────────────────────────────────────────────────
function GuiaDesarrollo() {
  return (
    <>
      <Indice
        items={[
          ["d-arquitectura", "Arquitectura"],
          ["d-carpetas", "Carpetas"],
          ["d-cms", "Cómo funciona el gestor de contenidos"],
          ["d-nuevo", "Hacer editable algo nuevo"],
          ["d-formato", "Formato de los textos"],
          ["d-idiomas", "Inglés y modo oscuro"],
          ["d-api", "API PHP"],
          ["d-bd", "Base de datos"],
          ["d-seo", "SEO: que Google encuentre la web"],
          ["d-seguridad", "Seguridad"],
          ["d-local", "Trabajar en local"],
          ["d-despliegue", "Publicar en el hosting"],
        ]}
      />

      <Apartado id="d-arquitectura" titulo="Arquitectura">
        <ul>
          <li><strong>Web</strong>: Next.js 16 (App Router) con React 19, TypeScript y Tailwind CSS 4. Se exporta como web estática (<code>output: &quot;export&quot;</code>, <code>trailingSlash</code>): no hay servidor Node en producción.</li>
          <li><strong>API</strong>: PHP 7.4+ en <code>api/</code>, con PDO y MariaDB/MySQL. Los correos se mandan con PHPMailer (<code>api/vendor</code>).</li>
          <li><strong>Contenido</strong>: el texto original de cada página está en el código (<code>data/*.js</code>). Lo que se edita en el panel se guarda en la base de datos y lo sustituye. Si la API falla, la web enseña el contenido original: nunca queda en blanco.</li>
        </ul>
      </Apartado>

      <Apartado id="d-carpetas" titulo="Carpetas">
        <pre>{`app/                 páginas (rutas); app/admin/ = panel
app/pagina/          páginas creadas en el panel (/pagina/?p=…)
components/          piezas de la web
components/cms/      bloques y textos del gestor de contenidos (web)
components/paginas/  cuerpo de cada página, ya conectado al gestor
components/admin/    panel; admin/cms/ = editor de contenidos
lib/cms/             esquemas, documentos, registro, cliente y formato
data/                contenido original de cada página
api/                 PHP público (contenido, formularios, eventos…)
api/admin/           PHP del panel (necesita sesión)
api/sql/             tablas nuevas (se crean solas si faltan)
public/              imágenes y .htaccess de la web`}</pre>
      </Apartado>

      <Apartado id="d-cms" titulo="Cómo funciona el gestor de contenidos">
        <ol>
          <li><strong>Esquema</strong> (<code>lib/cms/esquema.ts</code>): pequeñas funciones que describen los campos: <code>texto</code>, <code>parrafo</code>, <code>parrafos</code>, <code>lineas</code>, <code>imagen</code>, <code>enlace</code>, <code>siNo</code>, <code>numero</code>, <code>seleccion</code>, <code>grupo</code>, <code>lista</code> y <code>bloques</code>.</li>
          <li><strong>Documento</strong> (<code>lib/cms/documentos/*.ts</code>, con <code>definirDocumento</code>): una parte editable, con su clave (<code>pagina/inicio</code>, <code>global/pie</code>…), sus campos y su contenido original.</li>
          <li><strong>Registro</strong> (<code>lib/cms/registro.ts</code>): la lista de documentos que salen en el panel. Las páginas nuevas (<code>libre/&lt;direccion&gt;</code>) se construyen sobre la marcha con <code>documentoLibre()</code>.</li>
          <li><strong>Editor</strong> (<code>components/admin/cms/</code>): dibuja el formulario a partir del esquema. Ningún documento tiene un editor hecho a mano.</li>
          <li><strong>Web</strong>: cada componente lee su documento con <code>useDocumento(DOC)</code> (<code>lib/cms/cliente.ts</code>). Las peticiones de una página se juntan en una sola llamada a <code>contenido.php</code>. Lo guardado se mezcla con el original (<code>combinar</code>), así que un campo nuevo en el código aparece aunque el documento ya estuviera editado.</li>
          <li><strong>Bloques</strong> (<code>lib/cms/bloques.ts</code> y <code>components/cms/bloques.tsx</code>): secciones reutilizables que se pueden añadir, ordenar y ocultar.</li>
          <li><strong>Vista previa</strong>: el panel deja el borrador en <code>localStorage</code> y abre la página con <code>?vista-previa=1</code>.</li>
        </ol>
      </Apartado>

      <Apartado id="d-nuevo" titulo="Hacer editable algo nuevo">
        <ol>
          <li>Crea el documento en <code>lib/cms/documentos/</code>, con una clave nueva y su contenido original.</li>
          <li>Añádelo a <code>DOCUMENTOS</code> en <code>lib/cms/registro.ts</code>: ya aparece en el panel.</li>
          <li>En el componente: <code>const d = useDocumento(MI_DOCUMENTO)</code> y usa <code>d.campo</code>.</li>
          <li>Si tiene enlaces o fotos con un nombre de campo nuevo, añádelo a <code>CLAVES_ENLACE</code> en <code>api/admin/contenidos.php</code> para que se compruebe.</li>
        </ol>
        <pre>{`export const MI_SECCION = definirDocumento({
  clave: "pagina/mi-seccion",
  titulo: "Mi sección",
  descripcion: "Qué es y dónde se ve.",
  grupo: "paginas",
  ruta: "/mi-seccion",
  campos: [texto("titulo", "Título", { resaltado: true }), parrafos("texto", "Texto")],
  porDefecto: { titulo: "Hola", texto: ["Primer párrafo."] },
})`}</pre>
        <p>Para una sección nueva que se pueda añadir a las páginas, define su tipo en <code>lib/cms/bloques.ts</code> y su componente en <code>components/cms/bloques.tsx</code>.</p>
      </Apartado>

      <Apartado id="d-formato" titulo="Formato de los textos">
        <p>
          Los textos se guardan como texto sencillo con marcas: <code>**negrita**</code>, <code>*cursiva*</code>, <code>[texto](/enlace)</code> y, en los
          títulos, <code>[palabras]</code> para el subrayado azul. Lo analiza <code>lib/cms/formato.ts</code>; en la web lo pinta <code>TextoRico</code>{" "}
          (<code>components/text-bold.jsx</code>) y en el panel lo edita <code>EditorTexto</code> (TipTap, <code>components/admin/cms/editor-texto.tsx</code>).
          Solo se aceptan enlaces a la web, <code>http(s)</code>, <code>mailto:</code> y <code>tel:</code>.
        </p>
      </Apartado>

      <Apartado id="d-idiomas" titulo="Inglés y modo oscuro">
        <h3>Versión en inglés</h3>
        <ul>
          <li><strong>Rutas</strong>: las páginas en inglés están en <code>app/en/</code> y reutilizan los mismos componentes. <code>useIdioma()</code> (<code>lib/idioma.ts</code>) saca el idioma de la dirección; el <code>Link</code> de <code>components/idioma/link</code> añade <code>/en</code> solo, y <code>rutaEnIdioma()</code> / <code>rutaSinIdioma()</code> convierten direcciones.</li>
          <li><strong>Textos de la interfaz</strong>: cada componente tiene su diccionario <code>const T = {"{ es: {…}, en: {…} }"}</code>; los comunes («se abre en una pestaña nueva»…) están en <code>useComun()</code> (<code>lib/i18n.ts</code>). Fechas con <code>LOCALE[idioma]</code>.</li>
          <li><strong>Contenido editable</strong>: la versión inglesa de cada documento se guarda con la clave <code>en/&lt;clave&gt;</code>, así el español no se toca. Su contenido original y sus <code>comunes</code> (campos que se toman siempre del español: fotos, logos…) están en <code>lib/cms/ingles.ts</code>; <code>sinIngles</code> marca los documentos iguales en los dos idiomas. <code>useDocumento()</code> elige la versión según el idioma y copia los comunes (en los bloques, del bloque español con el mismo <code>id</code>).</li>
          <li><strong>Panel</strong>: <code>editor-documento.tsx</code> pone las pestañas Español / Inglés; la inglesa es el mismo editor sobre <code>en/&lt;clave&gt;</code> sin los campos comunes (<code>quitarComunes</code> en <code>components/admin/cms/idioma-edicion.tsx</code>).</li>
          <li><strong>Eventos y noticias</strong>: su traducción va en la tabla <code>web_traducciones</code> (<code>api/admin/traducciones.php</code>); <code>eventos.php</code> y <code>noticias.php</code> la mezclan con <code>?idioma=en</code> y, si falta un campo, usan el español.</li>
          <li><strong>Al hacer editable algo nuevo</strong>: añade su versión inglesa a <code>INGLES</code> en <code>lib/cms/ingles.ts</code> (o <code>sinIngles: true</code>).</li>
          <li><strong>Interruptor</strong>: el documento <code>global/idiomas</code>; con el inglés apagado, <code>GuardiaIngles</code> y el <code>.htaccess</code> mandan <code>/en/…</code> al español.</li>
        </ul>
        <h3>Modo oscuro</h3>
        <ul>
          <li><code>components/tema/tema.tsx</code>: el botón pone <code>data-tema=&quot;oscuro&quot;</code> en <code>&lt;html&gt;</code> y lo recuerda en <code>sessionStorage</code> (solo durante la visita: siempre se entra en claro).</li>
          <li>En <code>app/globals.css</code> («MODO OSCURO») se intercambian <code>--light</code> y <code>--dark</code>, así casi todo cambia solo. Lo que debe verse igual en los dos modos (fotos con texto encima, botones amarillos, el pie, el menú del panel) lleva <code>tema-fijo</code> o está en esa lista.</li>
          <li>Para colores nuevos, usa las variables (<code>var(--light)</code>, <code>var(--dark)</code>, <code>var(--surface)</code>) y no blancos o negros fijos.</li>
        </ul>
      </Apartado>

      <Apartado id="d-api" titulo="API PHP">
        <div className="adm-doc-tabla">
          <table>
            <thead>
              <tr><th scope="col">Archivo</th><th scope="col">Para qué</th></tr>
            </thead>
            <tbody>
              <tr><td><code>contenido.php</code></td><td>Lee documentos publicados (<code>?claves=a,b</code>). Público.</td></tr>
              <tr><td><code>contacto.php</code>, <code>socios.php</code></td><td>Formularios: validan, mandan el correo y el acuse de recibo (<code>acuse.php</code>).</td></tr>
              <tr><td><code>eventos.php</code>, <code>noticias.php</code>, <code>organigrama.php</code></td><td>Datos públicos del calendario, noticias y organigrama.</td></tr>
              <tr><td><code>noticia-pagina.php</code>, <code>evento-pagina.php</code>, <code>sitemap.php</code></td><td>HTML de cada noticia y de cada evento para buscadores, y mapa del sitio (ver «SEO»).</td></tr>
              <tr><td><code>admin/login.php</code>, <code>logout.php</code>, <code>estado.php</code></td><td>Sesión del panel.</td></tr>
              <tr><td><code>admin/contenidos.php</code></td><td>Leer, guardar (con versión), historial y restablecer documentos.</td></tr>
              <tr><td><code>admin/usuarios.php</code></td><td>Usuarios del panel (solo la cuenta principal los gestiona).</td></tr>
              <tr><td><code>admin/eventos.php</code>, <code>noticias.php</code>, <code>organigrama.php</code>, <code>subir-imagen.php</code>, <code>subir-pdf.php</code></td><td>Gestión de eventos, noticias, organigrama, fotos y PDF.</td></tr>
            </tbody>
          </table>
        </div>
        <p>Los archivos que empiezan por <code>_</code> son código común: el <code>.htaccess</code> impide abrirlos desde fuera.</p>
      </Apartado>

      <Apartado id="d-bd" titulo="Base de datos">
        <ul>
          <li><strong>Tablas de antes</strong>: <code>eventos</code>, <code>noticias</code>, <code>musicos</code>, <code>secciones</code>, <code>login_intentos</code>.</li>
          <li><strong>Tablas nuevas</strong> (<code>api/sql/</code>; se crean solas la primera vez que se usa el panel):
            <ul>
              <li><code>web_contenidos</code>: un JSON por documento, con su versión. Si dos personas guardan a la vez, la segunda recibe un aviso (409) en lugar de pisar la primera.</li>
              <li><code>web_revisiones</code>: las 30 últimas versiones de cada documento.</li>
              <li><code>web_usuarios</code>: usuarios del panel (contraseña con <code>password_hash</code>).</li>
              <li><code>web_traducciones</code>: versión en inglés de eventos y noticias (un JSON por elemento e idioma).</li>
            </ul>
          </li>
        </ul>
      </Apartado>

      <Apartado id="d-seo" titulo="SEO: que Google encuentre la web">
        <p>
          SEO (<em>Search Engine Optimization</em>, posicionamiento en buscadores) es todo lo que ayuda a que Google y Bing encuentren la web, entiendan de qué
          trata cada página y la enseñen cuando alguien busca, por ejemplo, «banda de música Mieres» o «concierto de Navidad Mieres». No es un truco: es
          que cada página diga con claridad qué es y que el buscador pueda leerla.
        </p>
        <h3>Lo importante, por orden</h3>
        <ol>
          <li><strong>El contenido</strong>: textos propios, claros y al día (agrupaciones, eventos, noticias). Es lo que más cuenta y se cuida desde el panel.</li>
          <li><strong>Título y descripción de cada página</strong>: el título sale en la pestaña y como enlace azul en Google; la descripción, debajo. Cada página tiene los suyos, distintos. Están en el <code>metadata</code> de cada <code>page.tsx</code> o <code>layout.tsx</code>; el nombre «| Ateneo Musical de Mieres» lo añade solo <code>app/layout.tsx</code> (no repetirlo en el título).</li>
          <li><strong>Una sola dirección por página</strong> («canónica», <code>alternates.canonical</code>): evita que Google vea la misma página dos veces (con y sin <code>www</code>, con parámetros…). El <code>.htaccess</code> manda <code>www.</code> a la dirección sin <code>www</code>.</li>
          <li><strong>Que se pueda leer sin JavaScript</strong>: las páginas fijas se generan en HTML con <code>npm run build</code>. Las noticias y los eventos salen de la base de datos, así que en el hosting el <code>.htaccess</code> los manda a <code>api/noticia-pagina.php</code> y <code>api/evento-pagina.php</code>, que escriben en la página su título, descripción, imagen y datos estructurados antes de enviarla.</li>
          <li><strong>Datos estructurados</strong> (JSON-LD de schema.org): le dicen a Google qué es cada cosa. La organización y sus agrupaciones van en <code>app/layout.tsx</code>; cada noticia es un <code>NewsArticle</code> y cada evento un <code>Event</code> (fecha, hora, lugar, cartel), que Google puede enseñar como resultado de evento. Los ensayos no se indexan.</li>
          <li><strong>Mapa del sitio</strong> (<code>/sitemap.xml</code>, lo genera <code>api/sitemap.php</code>): la lista de páginas para los buscadores. Las noticias, los eventos y las páginas nuevas publicadas entran solas; si se crea una página fija en el código, hay que añadirla a <code>PAGINAS_FIJAS</code>.</li>
          <li><strong><code>robots.txt</code></strong> (<code>public/robots.txt</code>): indica dónde está el mapa del sitio. No nombra el panel a propósito, porque el archivo es público y el panel no se enseña; el panel ya lleva <code>noindex</code> y no está enlazado. <code>robots.txt</code> no bloquea a las personas: el equipo entra en <code>/admin</code> igual.</li>
          <li><strong>Al compartir</strong> (Open Graph): la imagen y el texto que salen en WhatsApp, Facebook o X. Por defecto, <code>public/compartir.jpg</code> (1200×630); las noticias y los eventos usan su propia foto o cartel.</li>
          <li><strong>Móvil, velocidad y accesibilidad</strong>: Google mira la versión móvil. Fotos con el tamaño justo (mejor <code>.webp</code>), textos alternativos en las imágenes y un solo <code>h1</code> por página.</li>
          <li><strong>Páginas que no existen</strong>: devuelven el código 404 con la página <code>app/not-found.tsx</code> (<code>ErrorDocument</code> en el <code>.htaccess</code>), para que Google no las guarde.</li>
        </ol>
        <h3>SEO de la versión en inglés</h3>
        <ul>
          <li><strong>Una dirección por idioma</strong>: español en la raíz (<code>/historia/</code>) e inglés bajo <code>/en/</code> (<code>/en/historia/</code>). Cada página en inglés tiene su título y descripción en inglés en <code>app/en/</code>.</li>
          <li><strong>hreflang</strong>: cada página dice dónde está su versión en el otro idioma (<code>alternativas()</code> de <code>lib/seo.ts</code>, y en <code>api/sitemap.php</code> con <code>xhtml:link</code>). <code>x-default</code> es la española.</li>
          <li><strong><code>lang=&quot;en&quot;</code> en el HTML</strong>: lo pone <code>scripts/idioma-html.mjs</code> justo después de <code>next build</code>, para que Google no tenga que ejecutar JavaScript para saber el idioma.</li>
          <li><strong>Sin copias</strong>: las noticias, eventos y páginas nuevas solo se anuncian en inglés si se han traducido en el panel. Si no lo están, su dirección <code>/en/…</code> enseña el texto en español y su canónica es la española. Las traducciones de noticias y eventos están en la tabla <code>web_traducciones</code> (<code>api/_traducciones.php</code>).</li>
          <li><strong>Web solo en castellano</strong> (panel → Contenido web → Toda la web → Idiomas): al apagarla, el panel crea <code>uploads/ajustes/solo-castellano</code>; el <code>.htaccess</code> manda <code>/en/…</code> a la página en español (302), el mapa del sitio deja de listar las direcciones en inglés y desaparece el botón EN. Al volver a activarla, todo vuelve como estaba.</li>
        </ul>
        <h3>Al crear una página nueva en el código</h3>
        <ul>
          <li>Pon <code>title</code>, <code>description</code> (unos 150 caracteres) y <code>alternates: alternativas(&quot;/ruta/&quot;, &quot;es&quot;)</code>. Si la página es <code>&quot;use client&quot;</code>, ponlos en un <code>layout.tsx</code> de su carpeta.</li>
          <li>Crea su versión en <code>app/en/</code> con lo mismo en inglés y <code>alternativas(&quot;/ruta/&quot;, &quot;en&quot;)</code>.</li>
          <li>Añádela a <code>PAGINAS_FIJAS</code> en <code>api/sitemap.php</code>.</li>
        </ul>
        <h3>Cómo comprobarlo</h3>
        <ul>
          <li><strong>Google Search Console</strong>: envía <code>https://ateneomusicalmieres.es/sitemap.xml</code> en «Sitemaps» y revisa «Páginas» e «Inspección de URLs».</li>
          <li><strong>Prueba de resultados enriquecidos</strong> (search.google.com/test/rich-results): pega la dirección de una noticia o de un evento.</li>
          <li><strong>Vista al compartir</strong>: pega un enlace en opengraph.xyz o mándatelo por WhatsApp.</li>
          <li>En local, tras <code>npm run build</code>: <code>http://localhost:8000/api/evento-pagina.php?id=1</code> (en inglés, añade <code>&amp;idioma=en</code>) y <code>http://localhost:8000/api/sitemap.php</code>; con Ctrl+U se ve lo que recibe Google.</li>
        </ul>
      </Apartado>

      <Apartado id="d-seguridad" titulo="Seguridad">
        <ul>
          <li>El panel no está enlazado y lleva <code>noindex</code>. La sesión va en una cookie <code>HttpOnly</code> y cada cambio exige la cabecera <code>X-CSRF-Token</code>.</li>
          <li>Los intentos de entrada fallidos se limitan por IP (<code>login_intentos</code>).</li>
          <li>La cuenta principal está en la configuración del servidor (<code>admin_user</code> y <code>admin_password_hash</code>); los demás usuarios, en <code>web_usuarios</code>. Si se desactiva un usuario, su sesión deja de valer en la siguiente petición.</li>
          <li><code>contenidos.php</code> limita tamaño y profundidad, quita caracteres de control y solo acepta enlaces seguros.</li>
          <li>Las contraseñas del correo y de la base de datos solo están en archivos de configuración fuera de git.</li>
        </ul>
      </Apartado>

      <Apartado id="d-local" titulo="Trabajar en local">
        <pre>{`npm install
php -S localhost:8000      # API, desde la raíz del proyecto
npm run dev                # web en http://localhost:3000`}</pre>
        <p>
          <code>.env.development.local</code> apunta la web a la API local (<code>NEXT_PUBLIC_API_URL=http://localhost:8000/api</code>). Los datos de la base de datos
          y del panel están en <code>api/eventos-config.local.php</code>, y los del correo en <code>api/config.php</code> (que no se sube a git).
        </p>
      </Apartado>

      <Apartado id="d-despliegue" titulo="Publicar en el hosting">
        <ol>
          <li><code>npm run build</code> genera la carpeta <code>out/</code>.</li>
          <li>Sube el contenido de <code>out/</code> a <code>public_html/</code> y la carpeta <code>api/</code> a <code>public_html/api/</code> (con <code>vendor/</code>).</li>
          <li>La configuración real va fuera de la carpeta pública: <code>config/config.php</code> (correo) y <code>config/eventos-config.php</code> (base de datos y panel).</li>
          <li>Las tablas nuevas se crean solas; también puedes importar <code>api/sql/*.sql</code> desde phpMyAdmin.</li>
        </ol>
        <p>Los pasos completos están en el <code>README.md</code>.</p>
      </Apartado>

      <p className="mt-10 text-sm text-foreground/65">
        ¿Buscas la guía de uso? <Link href="/admin/ayuda/" className="font-semibold underline">Guía para editar la web</Link>
      </p>
    </>
  )
}
