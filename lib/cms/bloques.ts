// ─────────────────────────────────────────────────────────────
// TIPOS DE BLOQUE
//
// Las páginas construidas por bloques (la portada y la zona "Bloques
// añadidos" del resto de páginas) se componen con estas piezas.
// Aquí solo se describen sus campos y su contenido inicial; cómo se
// dibujan está en components/cms/bloques.tsx.
//
// Para crear un tipo nuevo: descríbelo aquí y añade su componente allí.
// ─────────────────────────────────────────────────────────────

import {
  bloques, enlace, grupo, imagen, lineas, lista, nuevoId, parrafo, parrafos, seleccion, siNo, texto, numero,
  type Bloque, type Campo, type Datos,
} from "@/lib/cms/esquema"

export type TipoBloque = {
  tipo: string
  nombre: string
  descripcion: string
  campos: Campo[]
  porDefecto: Datos
  unico?: boolean     // solo puede haber uno por página
}

// ── Campos que se repiten ──
const FONDO = seleccion("fondo", "Fondo", [
  { valor: "claro", texto: "Claro" },
  { valor: "azul", texto: "Azul" },
])
const boton = (clave = "boton", etiqueta = "Botón") =>
  grupo(clave, etiqueta, [texto("texto", "Texto del botón", { max: 60 }), enlace("href", "Lleva a")], {
    ayuda: "Déjalo vacío para no mostrar el botón.",
  })
const TITULO = texto("titulo", "Título", { resaltado: true, max: 140 })

// ── Bloques que se pueden usar en cualquier página ──
export const BLOQUES_GENERICOS: TipoBloque[] = [
  {
    tipo: "texto",
    nombre: "Texto",
    descripcion: "Un título con uno o varios párrafos.",
    campos: [TITULO, parrafos("parrafos", "Párrafos"), siNo("centrado", "Centrar el texto"), FONDO, boton()],
    porDefecto: { titulo: "Nuevo apartado", parrafos: ["Escribe aquí el texto."], centrado: false, fondo: "claro", boton: { texto: "", href: "" } },
  },
  {
    tipo: "imagen-texto",
    nombre: "Foto y texto",
    descripcion: "Una foto al lado de un texto, con botón opcional.",
    campos: [
      TITULO,
      parrafos("parrafos", "Párrafos"),
      imagen("imagen", "Foto"),
      texto("alt", "Descripción de la foto", { ayuda: "Para quien no puede verla. Vacío si es decorativa." }),
      seleccion("lado", "Foto a la", [{ valor: "izquierda", texto: "Izquierda" }, { valor: "derecha", texto: "Derecha" }]),
      FONDO,
      boton(),
    ],
    porDefecto: { titulo: "Nuevo apartado", parrafos: ["Escribe aquí el texto."], imagen: "", alt: "", lado: "izquierda", fondo: "claro", boton: { texto: "", href: "" } },
  },
  {
    tipo: "llamada",
    nombre: "Llamada a la acción",
    descripcion: "El bloque azul del pentagrama con un botón amarillo.",
    campos: [texto("titulo", "Título", { max: 140 }), parrafo("texto", "Texto", { filas: 2 }), texto("boton", "Texto del botón", { max: 60 }), enlace("href", "Lleva a")],
    porDefecto: { titulo: "¿Quieres contar con el Ateneo en tu evento?", texto: "Cuéntanos qué necesitas y te respondemos por correo.", boton: "Contacta con nosotros", href: "/contacto?asunto=contratar#formulario" },
  },
  {
    tipo: "aviso",
    nombre: "Aviso destacado",
    descripcion: "Un recuadro para anunciar algo: una convocatoria, un cambio de horario…",
    campos: [
      texto("titulo", "Título", { max: 140 }),
      parrafo("texto", "Texto", { negritas: true }),
      seleccion("tono", "Color", [{ valor: "azul", texto: "Azul" }, { valor: "amarillo", texto: "Amarillo" }, { valor: "verde", texto: "Verde" }]),
      boton(),
    ],
    porDefecto: { titulo: "Aviso", texto: "Escribe aquí el aviso.", tono: "amarillo", boton: { texto: "", href: "" } },
  },
  {
    tipo: "galeria",
    nombre: "Carrusel de fotos",
    descripcion: "Fotos (o vídeos .mp4) que se pasan con flechas y se amplían al pulsar.",
    campos: [
      texto("titulo", "Título (opcional)", { resaltado: true }),
      lista("fotos", "Fotos", {
        elemento: "foto",
        resumen: "alt",
        nuevo: { src: "", alt: "" },
        campos: [imagen("src", "Foto"), texto("alt", "Descripción de la foto")],
      }),
      FONDO,
    ],
    porDefecto: { titulo: "", fotos: [], fondo: "claro" },
  },
  {
    tipo: "video",
    nombre: "Vídeo de YouTube",
    descripcion: "Un vídeo. No se carga nada de YouTube hasta que se aceptan sus cookies.",
    campos: [
      texto("titulo", "Título", { resaltado: true }),
      texto("id", "Dirección o código del vídeo", { ayuda: "Pega la dirección de YouTube, por ejemplo https://www.youtube.com/watch?v=pwpK8ZQyvNo" }),
      parrafo("texto", "Texto bajo el vídeo", { filas: 2 }),
      FONDO,
    ],
    porDefecto: { titulo: "", id: "", texto: "", fondo: "claro" },
  },
]

// ── Bloques propios de la portada ──
export const BLOQUES_INICIO: TipoBloque[] = [
  {
    tipo: "portada",
    nombre: "Portada (hero)",
    descripcion: "La foto grande del principio con el titular y los botones.",
    unico: true,
    campos: [
      texto("marca", "Nombre", { max: 80 }),
      texto("mensaje", "Titular", { max: 120 }),
      parrafo("texto", "Texto", { negritas: true, filas: 3 }),
      boton("boton1", "Botón principal (amarillo)"),
      boton("boton2", "Botón secundario"),
      lineas("datos", "Datos destacados", { ayuda: "Frases cortas en negrita bajo los botones, una por línea." }),
      imagen("fotoOrdenador", "Foto de fondo en ordenador", { ayuda: "Horizontal, unos 2400 × 1000 px." }),
      imagen("fotoMovil", "Foto de fondo en móvil", { ayuda: "Vertical, unos 1080 × 1350 px." }),
      imagen("figura", "Figura recortada a la derecha", { ayuda: "PNG sin fondo. Vacío para no mostrarla." }),
    ],
    porDefecto: {
      marca: "Ateneo Musical de Mieres",
      mensaje: "Un punto de encuentro para la música",
      texto: "Una asociación musical de Mieres que reúne a **cuatro agrupaciones**, abierta a colaborar con otras formaciones y acompañar con su música fiestas y celebraciones.",
      boton1: { texto: "Contacta con nosotros", href: "/contacto?asunto=contratar" },
      boton2: { texto: "Hazte socio", href: "/join" },
      datos: ["Desde 2018", "4 agrupaciones"],
      fotoOrdenador: "/banner-principal-ordenador.png",
      fotoMovil: "/banner-principal-movil.png",
      figura: "/banda/marco-fondo.png",
    },
  },
  {
    tipo: "agrupaciones",
    nombre: "Agrupaciones",
    descripcion: "Las tarjetas de las agrupaciones con foto, número de miembros y enlace.",
    unico: true,
    campos: [
      TITULO,
      parrafo("intro", "Entradilla", { filas: 2 }),
      lista("tarjetas", "Tarjetas", {
        elemento: "agrupación",
        resumen: "nombre",
        nuevo: { nombre: "Nueva agrupación", descripcion: "", imagen: "", posicion: "", href: "/", miembros: "" },
        campos: [
          texto("nombre", "Nombre"),
          parrafo("descripcion", "Descripción", { filas: 2 }),
          imagen("imagen", "Foto"),
          texto("posicion", "Encuadre de la foto", { ayuda: "Opcional. Qué parte se ve: «50% 50%» es el centro, «50% 0%» arriba." }),
          texto("miembros", "Miembros", { ayuda: "Por ejemplo «60+». Vacío para ocultarlo." }),
          enlace("href", "Lleva a"),
        ],
      }),
      texto("textoEnlace", "Texto del enlace de cada tarjeta"),
    ],
    porDefecto: {
      titulo: "Mucho más que una [banda]",
      intro: "Cuatro agrupaciones, cada una con su propia historia y sus músicos.",
      textoEnlace: "Conocer la agrupación",
      tarjetas: [
        { nombre: "Banda Sinfónica", descripcion: "Más de 60 músicos interpretan un repertorio que incluye desde clásicos hasta bandas sonoras, pasando por todo tipo de música.", imagen: "/banda/pasacalles.JPG", posicion: "", href: "/banda/historia", miembros: "60+" },
        { nombre: "Coral Cantares", descripcion: "Voces unidas por la música y por nuestros cantares de chigre.", imagen: "/coral/coral_cantares.jpg", posicion: "100% 100%", href: "/coral/historia", miembros: "15+" },
        { nombre: "Claxon Boys", descripcion: "Cuatro amigos unidos por la música y las ganas de disfrutar.", imagen: "/claxon/claxon1.jpg", posicion: "", href: "/claxon", miembros: "4" },
        { nombre: "Charanga New Paentamala", descripcion: "La charanga del Ateneo para animar fiestas populares y celebraciones.", imagen: "/charanga/charanga2.jpeg", posicion: "", href: "/charanga", miembros: "15+" },
      ],
    },
  },
  {
    tipo: "socio",
    nombre: "Entrada «Hazte socio»",
    descripcion: "La entrada verde con el precio que baila. Flota hasta que se cierra.",
    unico: true,
    campos: [
      numero("precio", "Cuota (€ al año)", { min: 0, max: 999 }),
      texto("titulo", "Título", { max: 80 }),
      texto("textoAntes", "Texto antes del precio al mes"),
      texto("precioMes", "Precio al mes"),
      texto("textoDespues", "Texto después del precio al mes"),
      texto("boton", "Texto del botón", { max: 60 }),
      enlace("href", "Lleva a"),
      siNo("flotante", "Flotar mientras se baja por la página", { ayuda: "Hasta que la persona lo cierra." }),
    ],
    porDefecto: {
      precio: 20,
      titulo: "Hazte socio del Ateneo",
      textoAntes: "Por",
      precioMes: "menos de 2 € al mes",
      textoDespues: ", la música sigue sonando en Mieres.",
      boton: "Quiero hacerme socio",
      href: "/join/#solicitar-alta",
      flotante: true,
    },
  },
  {
    tipo: "videos",
    nombre: "Vídeos",
    descripcion: "Reproductor con la lista de vídeos de YouTube y la llamada final.",
    unico: true,
    campos: [
      TITULO,
      enlace("canal", "Canal de YouTube"),
      texto("textoCanal", "Texto del enlace al canal"),
      lista("videos", "Vídeos", {
        elemento: "vídeo",
        resumen: "titulo",
        ayuda: "El primero es el que aparece al cargar la página.",
        nuevo: { id: "", titulo: "Nuevo vídeo", agrupacion: "Banda Sinfónica", fecha: "" },
        campos: [
          texto("id", "Dirección o código del vídeo", { ayuda: "Pega la dirección de YouTube." }),
          texto("titulo", "Título"),
          texto("agrupacion", "Agrupación"),
          texto("fecha", "Fecha", { ayuda: "Texto libre: «2025», «Santa Cecilia 2024»…" }),
        ],
      }),
      grupo("cierre", "Llamada final", [siNo("visible", "Mostrar"), texto("titulo", "Título"), parrafo("texto", "Texto", { negritas: true, filas: 2 }), texto("boton", "Texto del botón"), enlace("href", "Lleva a")]),
    ],
    porDefecto: {
      titulo: "Nuestra música [en vídeo]",
      canal: "https://www.youtube.com/channel/UCurQwXp65WecwlLX-keRS0g",
      textoCanal: "Ver más vídeos en YouTube",
      videos: [
        { id: "pwpK8ZQyvNo", titulo: "Star Wars (Antroxu 2026)", agrupacion: "Banda Sinfónica", fecha: "2026" },
        { id: "fuh-PHW75zs", titulo: "SKANDA (Folixa na Primavera 2025)", agrupacion: "Banda Sinfónica", fecha: "2025" },
        { id: "QEBpcIM9A1o", titulo: "Pasodoble Ateneo Musical de Mieres", agrupacion: "Banda Sinfónica", fecha: "2023" },
        { id: "KzxI5TT36v8", titulo: "At Kitty O’Shea’s (Festival de Bandas Villa de Mieres)", agrupacion: "Banda Sinfónica", fecha: "2023" },
      ],
      cierre: {
        visible: true,
        titulo: "¿Te gusta lo que escuchas?",
        texto: "Si estás pensando en música para unas fiestas, un concierto o un proyecto compartido, el Ateneo estará encantado de **conocer tu propuesta.**",
        boton: "Escríbenos",
        href: "/contacto?asunto=contratar",
      },
    },
  },
  {
    tipo: "participa",
    nombre: "Únete al Ateneo",
    descripcion: "Las tarjetas con las formas de participar.",
    unico: true,
    campos: [
      TITULO,
      parrafo("intro", "Entradilla", { negritas: true, filas: 2 }),
      lista("tarjetas", "Tarjetas", {
        elemento: "tarjeta",
        resumen: "titulo",
        max: 6,
        nuevo: { titulo: "Nueva tarjeta", subtitulo: "", parrafos: [""], boton: "", href: "/", principal: false },
        campos: [
          texto("titulo", "Título"),
          texto("subtitulo", "Subtítulo"),
          parrafos("parrafos", "Párrafos"),
          texto("boton", "Texto del enlace"),
          enlace("href", "Lleva a"),
          siNo("principal", "Mostrar el enlace como botón amarillo"),
        ],
      }),
    ],
    porDefecto: {
      titulo: "[Únete] al Ateneo",
      intro: "Hay muchas formas de hacer que la música siga sonando en Mieres: súmate como **socio**, ven a tocar o ayuda a impulsar nuestras agrupaciones.",
      tarjetas: [
        { titulo: "Hazte socio", subtitulo: "Que la música cuente contigo", parrafos: ["Hazte **socio** y forma parte de una asociación que llena Mieres de **música**, encuentros y proyectos compartidos.", "Rellena la solicitud y te contactamos por correo."], boton: "Quiero hacerme socio", href: "/join", principal: true },
        { titulo: "Toca con nosotros", subtitulo: "Tu instrumento o tu voz tienen sitio", parrafos: ["Tanto si tocas algún instrumento de viento o percusión como si te gusta cantar, en la Banda Sinfónica o en la Coral Cantares puede haber un sitio para ti."], boton: "Cuéntanos qué tocas", href: "/contacto", principal: false },
        { titulo: "Patrocina", subtitulo: "Impulsa la próxima nota", parrafos: ["**Montepío, Fergu Bus y Espacio Cultural 1910** ya acompañan este proyecto. Súmate como patrocinador y ayúdanos a llevar la música más lejos."], boton: "Hablemos de colaborar", href: "/contacto?asunto=patrocinio", principal: false },
      ],
    },
  },
  {
    tipo: "agenda",
    nombre: "Agenda y noticias",
    descripcion: "Los próximos eventos y las últimas noticias (se gestionan en Eventos y Noticias).",
    unico: true,
    campos: [
      TITULO,
      texto("tituloEventos", "Título de la columna de eventos"),
      numero("numEventos", "Eventos que se muestran", { min: 1, max: 8 }),
      texto("tituloNoticias", "Título de la columna de noticias"),
      numero("numNoticias", "Noticias que se muestran", { min: 1, max: 8 }),
    ],
    porDefecto: { titulo: "Agenda y [noticias]", tituloEventos: "Próximos eventos", numEventos: 4, tituloNoticias: "Últimas noticias", numNoticias: 4 },
  },
  {
    tipo: "patrocinadores",
    nombre: "Patrocinadores",
    descripcion: "Los logotipos de los patrocinadores. Se editan en «Toda la web › Patrocinadores».",
    unico: true,
    campos: [],
    porDefecto: {},
  },
]

export const TIPOS_BLOQUE: Record<string, TipoBloque> = Object.fromEntries(
  [...BLOQUES_GENERICOS, ...BLOQUES_INICIO].map((t) => [t.tipo, t]),
)

export const TIPOS_GENERICOS = BLOQUES_GENERICOS.map((t) => t.tipo)

/** Un bloque nuevo de un tipo, con su contenido inicial. */
export function crearBloque(tipo: string, datos?: Datos): Bloque {
  const t = TIPOS_BLOQUE[tipo]
  return { id: nuevoId(), tipo, visible: true, datos: structuredClone(datos ?? t?.porDefecto ?? {}) }
}

/** Campo "Bloques añadidos" que llevan todas las páginas al final. */
export const BLOQUES_EXTRA = bloques("extra", "Bloques añadidos al final de la página", TIPOS_GENERICOS, {
  ayuda: "Añade textos, fotos, avisos, vídeos o llamadas a la acción debajo del contenido de la página.",
})

/** Código de un vídeo de YouTube a partir de su dirección (o el código tal cual). */
export function idYoutube(valor: string): string {
  const v = (valor ?? "").trim()
  const m = v.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/)
  return m ? m[1] : v
}
