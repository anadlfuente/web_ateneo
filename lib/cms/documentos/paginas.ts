// Páginas de la web. El contenido por defecto sale de los ficheros de data/
// (lo que había antes del gestor), así la web se ve igual mientras no se edite.

import {
  bloques, enlace, grupo, imagen, lista, numero, parrafo, parrafos, seleccion, siNo, texto, type Bloque, type Campo,
} from "@/lib/cms/esquema"
import { definirDocumento } from "@/lib/cms/documento"
import { BLOQUES_EXTRA, BLOQUES_INICIO, TIPOS_GENERICOS, crearBloque } from "@/lib/cms/bloques"
import { historia } from "@/data/historia"
import { banda } from "@/data/banda.js"
import { coral } from "@/data/coral.js"
import { claxon } from "@/data/claxon"
import { charanga } from "@/data/charanga"
import { transparencia } from "@/data/transparencia"
import { directores } from "@/data/directores-banda"
import { coralDirector } from "@/data/director-coral"

// ── Piezas que comparten varias páginas ──
const cabecera = (conSubtitulo = false, conEncuadre = false): Campo =>
  grupo("banner", "Cabecera de la página", [
    texto("titulo", "Título"),
    ...(conSubtitulo ? [texto("subtitulo", "Subtítulo")] : []),
    imagen("imagen", "Foto de fondo"),
    ...(conEncuadre ? [texto("posicion", "Encuadre de la foto", { ayuda: "Qué parte se ve: «50% 50%» es el centro, «50% 0%» arriba." })] : []),
  ])

const FOTOS = (clave = "fotos", etiqueta = "Fotos del carrusel") =>
  lista(clave, etiqueta, {
    elemento: "foto",
    resumen: "alt",
    nuevo: { src: "", alt: "" },
    ayuda: "También admite vídeos .mp4: escribe su ruta en la foto.",
    campos: [imagen("src", "Foto o vídeo"), texto("alt", "Descripción")],
  })

const BLOQUES_HISTORIA = lista("bloques", "Capítulos", {
  elemento: "capítulo",
  resumen: "titulo",
  nuevo: { titulo: "Nuevo capítulo", parrafos: [""], imagen: "", alt: "", flotante: true, altura: "", fotos: [] },
  campos: [
    texto("titulo", "Título"),
    parrafos("parrafos", "Párrafos"),
    imagen("imagen", "Foto"),
    texto("alt", "Descripción de la foto"),
    siNo("flotante", "El texto rodea la foto", { ayuda: "Si no, foto y texto van en dos columnas." }),
    texto("altura", "Alto máximo de la foto", { ayuda: "Opcional, por ejemplo «400px»." }),
    FOTOS("fotos", "Carrusel en lugar de foto (opcional)"),
  ],
})

const LLAMADA = grupo("llamada", "Llamada final «¿Quieres contar con…?»", [
  siNo("visible", "Mostrar"),
  texto("titulo", "Título"),
  parrafo("texto", "Texto", { filas: 2 }),
  texto("boton", "Texto del botón"),
  enlace("href", "Lleva a"),
])

const UNIRSE = grupo("unirse", "Recuadro para unirse", [
  siNo("visible", "Mostrar"),
  texto("titulo", "Título"),
  parrafo("texto", "Texto", { filas: 3 }),
  texto("boton", "Texto del botón"),
  enlace("href", "Lleva a"),
])

const DIRECTORES = lista("bloques", "Fichas", {
  elemento: "ficha",
  resumen: "nombre",
  nuevo: { titulo: "", cargo: "Director", nombre: "Nombre y apellidos", imagen: "", alt: "", parrafos: [""] },
  campos: [
    texto("cargo", "Cargo"),
    texto("nombre", "Nombre"),
    imagen("imagen", "Foto"),
    texto("alt", "Descripción de la foto"),
    parrafos("parrafos", "Biografía", { ayuda: "El primer párrafo se ve más grande, como entradilla." }),
  ],
})

const extra = (): Bloque[] => []

type Llamada = { visible: boolean; titulo: string; texto: string; boton: string; href: string }
const llamada = (de: string, agrupacion: string): Llamada => ({
  visible: true,
  titulo: `¿Quieres contar con ${de} en tu evento?`,
  texto: "Cuéntanos qué necesitas y te respondemos por correo.",
  boton: `Contacta con ${de}`,
  href: `/contacto?asunto=contratar&agrupacion=${agrupacion}#formulario`,
})

// ── Portada ──
export const INICIO = definirDocumento({
  clave: "pagina/inicio",
  titulo: "Portada",
  descripcion: "La página principal: ordena, oculta, quita o añade secciones.",
  grupo: "paginas",
  ruta: "/",
  campos: [
    bloques("bloques", "Secciones de la portada", [...BLOQUES_INICIO.map((b) => b.tipo), ...TIPOS_GENERICOS]),
  ],
  porDefecto: {
    bloques: ["portada", "agrupaciones", "socio", "videos", "participa", "agenda", "patrocinadores"].map((tipo) => ({
      ...crearBloque(tipo),
      id: tipo, // ids fijos: así lo guardado y lo por defecto se reconocen
    })),
  },
})

// ── Quiénes somos ──
export const HISTORIA = definirDocumento({
  clave: "pagina/historia",
  titulo: "Quiénes somos",
  descripcion: "La historia del Ateneo, capítulo a capítulo.",
  grupo: "paginas",
  ruta: "/historia",
  campos: [
    cabecera(true),
    parrafos("introduccion", "Introducción"),
    BLOQUES_HISTORIA,
    grupo("cierre", "Cierre", [siNo("visible", "Mostrar"), parrafo("texto", "Texto", { filas: 2 }), { tipo: "lineas", clave: "grito", etiqueta: "Grito final (una línea por renglón)" }]),
    BLOQUES_EXTRA,
  ],
  porDefecto: { ...historia, cierre: { visible: true, ...historia.cierre }, extra: extra() },
})

// ── Banda Sinfónica ──
export const BANDA = definirDocumento({
  clave: "pagina/banda",
  titulo: "Banda Sinfónica",
  descripcion: "Cabecera, historia y llamada final de la Banda (la llamada se ve en todas sus pestañas).",
  grupo: "paginas",
  ruta: "/banda/historia",
  campos: [cabecera(true), parrafos("introduccion", "Introducción"), UNIRSE, BLOQUES_HISTORIA, LLAMADA, BLOQUES_EXTRA],
  porDefecto: {
    banner: { ...banda.banner },
    introduccion: banda.introduccion,
    unirse: {
      visible: true,
      titulo: "¿Tocas un instrumento?",
      texto: "La Banda Sinfónica está abierta a nuevos músicos, en función de las necesidades de cada sección. Si te apetece formar parte de ella, puedes escribir a través del formulario de contacto indicando tu instrumento.",
      boton: "Quiero unirme a la banda",
      href: "/contacto?asunto=banda#contacto",
    },
    bloques: banda.bloques,
    llamada: llamada("la Banda Sinfónica", "banda"),
    extra: extra(),
  },
})

export const BANDA_DIRECTORES = definirDocumento({
  clave: "pagina/banda-directores",
  titulo: "Banda Sinfónica · Directores",
  descripcion: "Las fichas del director y el subdirector.",
  grupo: "paginas",
  ruta: "/banda/directores",
  campos: [DIRECTORES, BLOQUES_EXTRA],
  porDefecto: { bloques: directores.bloques, extra: extra() },
})

// ── Coral Cantares ──
export const CORAL = definirDocumento({
  clave: "pagina/coral",
  titulo: "Coral Cantares",
  descripcion: "Cabecera, historia y llamada final de la Coral (la llamada se ve en todas sus pestañas).",
  grupo: "paginas",
  ruta: "/coral/historia",
  campos: [
    cabecera(true, true),
    grupo("logo", "Logotipo", [imagen("imagen", "Imagen"), texto("alt", "Descripción")]),
    parrafos("introduccion", "Introducción"),
    UNIRSE,
    BLOQUES_HISTORIA,
    LLAMADA,
    BLOQUES_EXTRA,
  ],
  porDefecto: {
    banner: { titulo: "Coral Cantares", subtitulo: "", imagen: "/coral/coral_cantares.jpg", posicion: "50% 9%" },
    logo: coral.logo,
    introduccion: coral.introduccion,
    unirse: {
      visible: true,
      titulo: "¿Te gusta cantar?",
      texto: "La Coral Cantares está abierta a nuevas voces. Si te apetece formar parte de ella, puedes escribir a través del formulario de contacto.",
      boton: "Quiero unirme a la coral",
      href: "/contacto?asunto=coral#contacto",
    },
    bloques: coral.bloques,
    llamada: llamada("la Coral Cantares", "coral"),
    extra: extra(),
  },
})

export const CORAL_DIRECTOR = definirDocumento({
  clave: "pagina/coral-director",
  titulo: "Coral Cantares · Director",
  descripcion: "La ficha del director de la coral.",
  grupo: "paginas",
  ruta: "/coral/director",
  campos: [DIRECTORES, BLOQUES_EXTRA],
  porDefecto: { bloques: coralDirector.bloques, extra: extra() },
})

// ── Claxon Boys y Charanga: misma estructura ──
const camposFormacion: Campo[] = [
  cabecera(),
  texto("titulo", "Titular"),
  grupo("logo", "Logotipo", [imagen("imagen", "Imagen"), texto("alt", "Descripción")]),
  parrafos("parrafos", "Texto"),
  FOTOS(),
  grupo("llamada", "Llamada «¿Quieres contar con…?»", [
    siNo("visible", "Mostrar"),
    texto("titulo", "Título"),
    parrafo("texto", "Texto", { filas: 2 }),
    texto("boton", "Texto del botón"),
    enlace("href", "Lleva a"),
    texto("externo", "Aviso si sale de la web", { ayuda: "Para lectores de pantalla, p. ej. «se abre Instagram en una pestaña nueva». Vacío si es un enlace de la web." }),
    seleccion("posicion", "Dónde va", [{ valor: "antes", texto: "Antes de las fotos" }, { valor: "despues", texto: "Después de las fotos" }]),
  ]),
  BLOQUES_EXTRA,
]

export type Formacion = {
  banner: { titulo: string; imagen: string }
  titulo: string
  logo: { imagen: string; alt: string }
  parrafos: string[]
  fotos: { src: string; alt: string; tipo?: string }[]
  llamada: Llamada & { externo: string; posicion: string }
  extra: Bloque[]
}

export const CLAXON = definirDocumento<Formacion>({
  clave: "pagina/claxon",
  titulo: "Claxon Boys",
  descripcion: "Texto, logo, fotos y llamada final.",
  grupo: "paginas",
  ruta: "/claxon",
  campos: camposFormacion,
  porDefecto: {
    ...claxon,
    llamada: { ...llamada("los Claxon Boys", "claxon"), externo: "", posicion: "despues" },
    extra: extra(),
  },
})

export const CHARANGA = definirDocumento<Formacion>({
  clave: "pagina/charanga",
  titulo: "Charanga New Paentamala",
  descripcion: "Texto, logo, fotos y vídeos y llamada final.",
  grupo: "paginas",
  ruta: "/charanga",
  campos: camposFormacion,
  porDefecto: {
    ...charanga,
    llamada: {
      visible: true,
      titulo: "¿Quieres llevar la charanga a tu evento?",
      texto: "Ponemos música y ambiente en fiestas, celebraciones y todo tipo de eventos. Escríbenos por instagram y cuéntanos qué tienes en mente, nosotros te ayudamos.",
      boton: "Contacta con nosotros",
      href: "https://ig.me/m/charanganewpaentamala",
      externo: "se abre Instagram en una pestaña nueva",
      posicion: "antes",
    },
    extra: extra(),
  },
})

// ── Transparencia ──
export const TRANSPARENCIA = definirDocumento({
  clave: "pagina/transparencia",
  titulo: "Transparencia",
  descripcion: "Junta directiva, estatutos y memorias anuales.",
  grupo: "paginas",
  ruta: "/transparencia",
  campos: [
    cabecera(),
    parrafo("intro", "Introducción", { filas: 3 }),
    grupo("presidencia", "Presidencia", [texto("cargo", "Cargo"), texto("nombre", "Nombre"), imagen("foto", "Foto")]),
    lista("junta", "Resto de la junta", {
      elemento: "miembro",
      resumen: "nombre",
      ayuda: "Los vocales se colocan solos en el segundo pentagrama.",
      nuevo: { cargo: "Vocal", nombre: "" },
      campos: [texto("cargo", "Cargo"), texto("nombre", "Nombre")],
    }),
    grupo("estatutos", "Estatutos", [
      siNo("visible", "Mostrar"),
      enlace("archivo", "Archivo PDF", { ayuda: "Ruta del PDF, por ejemplo /documentos/estatutos-ateneo.pdf" }),
      texto("actualizacion", "Última modificación"),
    ]),
    lista("memorias", "Memorias anuales", {
      elemento: "memoria",
      resumen: "year",
      nuevo: { year: new Date().getFullYear(), archivo: "" },
      campos: [numero("year", "Año", { min: 2018, max: 2100 }), enlace("archivo", "Archivo PDF")],
    }),
    BLOQUES_EXTRA,
  ],
  porDefecto: {
    banner: { titulo: "Transparencia", imagen: "/banner_2.png" },
    ...transparencia,
    estatutos: { visible: true, ...transparencia.estatutos },
    extra: extra(),
  },
})

// ── Hazte socio ──
export const ICONOS_DESTINO = [
  { valor: "music", texto: "Notas" },
  { valor: "drum", texto: "Tambor" },
  { valor: "house", texto: "Casa" },
  { valor: "bus", texto: "Autobús" },
  { valor: "graduation", texto: "Birrete" },
  { valor: "heart", texto: "Corazón" },
  { valor: "users", texto: "Personas" },
  { valor: "star", texto: "Estrella" },
]

export const HAZTE_SOCIO = definirDocumento({
  clave: "pagina/hazte-socio",
  titulo: "Hazte socio",
  descripcion: "Precio, pasos y a qué se destina la cuota. El formulario se edita en Formularios.",
  grupo: "paginas",
  ruta: "/join",
  campos: [
    cabecera(),
    texto("titulo", "Titular"),
    parrafo("entradilla", "Entradilla", { filas: 3 }),
    numero("precio", "Cuota (€ al año)", { min: 0, max: 999 }),
    texto("precioMes", "Precio al mes"),
    texto("pasosTitulo", "Título de los pasos"),
    lista("pasos", "Pasos", {
      elemento: "paso",
      resumen: "titulo",
      max: 6,
      nuevo: { titulo: "Nuevo paso", texto: "" },
      campos: [texto("titulo", "Título"), texto("texto", "Texto")],
    }),
    texto("alternativa", "Otra forma de apuntarse", { ayuda: "Detrás se muestra el correo para socios (Datos de contacto)." }),
    grupo("cuota", "A qué se destina la cuota", [
      texto("titulo", "Título"),
      texto("subtitulo", "Subtítulo"),
      imagen("foto", "Foto"),
      texto("alt", "Descripción de la foto"),
      lista("destinos", "Destinos", {
        elemento: "destino",
        resumen: "titulo",
        nuevo: { icono: "music", titulo: "", texto: "" },
        campos: [seleccion("icono", "Icono", ICONOS_DESTINO), texto("titulo", "Título"), texto("texto", "Texto")],
      }),
    ]),
    BLOQUES_EXTRA,
  ],
  porDefecto: {
    banner: { titulo: "Hazte socio", imagen: "/banner_2.png" },
    titulo: "El Ateneo suena gracias a sus socios",
    entradilla: "Somos una asociación sin ánimo de lucro. Tu cuota ayuda a que nuestras agrupaciones sigan ensayando, estrenando repertorio y llevando la música de Mieres por Asturias y fuera de ella.",
    precio: 20,
    precioMes: "menos de 2 € al mes",
    pasosTitulo: "Cómo hacerse socio",
    pasos: [
      { titulo: "Rellenas el formulario", texto: "Solo nombre, apellidos y correo." },
      { titulo: "El Ateneo te contacta", texto: "Para completar el alta y la cuota." },
      { titulo: "Ya eres socio", texto: "Y recibes novedades y convocatorias." },
    ],
    alternativa: "También puedes apuntarte en el stand de socios de los conciertos o escribir a:",
    cuota: {
      titulo: "¿A qué se destina la cuota?",
      subtitulo: "Todo lo que aportan los socios se queda en el Ateneo y se dedica a su actividad musical.",
      foto: "/banda/foto-oficial-25.jpeg",
      alt: "Músicos de la Banda Sinfónica del Ateneo Musical de Mieres en su foto oficial",
      destinos: [
        { icono: "music", titulo: "Partituras", texto: "Repertorio nuevo para las agrupaciones." },
        { icono: "drum", titulo: "Instrumentos", texto: "Compra y reparación de instrumentos." },
        { icono: "house", titulo: "Local de ensayo", texto: "Alquiler, atriles, sillas e iluminación." },
        { icono: "bus", titulo: "Desplazamientos", texto: "Conciertos por Asturias e intercambios con bandas de España y Europa." },
        { icono: "graduation", titulo: "Escuela de música", texto: "Formación para los músicos del futuro." },
      ],
    },
    extra: extra(),
  },
})

// ── Contacto ──
export const CONTACTO_PAGINA = definirDocumento({
  clave: "pagina/contacto",
  titulo: "Contacto",
  descripcion: "Cabecera y textos de la columna de contacto. El formulario se edita en Formularios.",
  grupo: "paginas",
  ruta: "/contacto",
  campos: [
    cabecera(),
    texto("titulo", "Título"),
    parrafo("entradilla", "Entradilla", { filas: 3 }),
    siNo("mostrarRedes", "Mostrar las redes sociales"),
    BLOQUES_EXTRA,
  ],
  porDefecto: {
    banner: { titulo: "Contacto", imagen: "/banner_2.png" },
    titulo: "¿Hablamos?",
    entradilla: "Si quieres contratar una actuación, unirte a la banda o a la coral, o tienes cualquier otra pregunta, escríbenos. Te responderemos por correo electrónico.",
    mostrarRedes: true,
    extra: extra(),
  },
})
