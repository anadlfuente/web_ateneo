// ─────────────────────────────────────────────────────────────
// VERSIÓN EN INGLÉS DE LOS CONTENIDOS EDITABLES
//
// Cada documento del gestor (lib/cms/documentos) tiene aquí su contenido
// inicial en inglés. Lo que se edite en el panel (pestaña «Inglés») se
// guarda aparte, con la clave "en/<clave>" (por ejemplo "en/pagina/inicio"),
// así el español nunca se toca.
//
// comunes: campos que no dependen del idioma (fotos, enlaces de redes,
// logotipos…). En inglés se toman siempre de la versión en español, para no
// tener que actualizarlos dos veces. En el panel no salen en la pestaña Inglés.
// sinIngles: documentos que son iguales en los dos idiomas (datos de contacto,
// redes): la web en inglés usa directamente los de español.
// ─────────────────────────────────────────────────────────────

import type { Datos } from "@/lib/cms/esquema"
import { historia } from "@/data/en/historia"
import { banda } from "@/data/en/banda"
import { coral } from "@/data/en/coral"
import { claxon, charanga } from "@/data/en/formaciones"
import { directores, coralDirector } from "@/data/en/directores"

export const PREFIJO_INGLES = "en/"

export type VersionInglesa = {
  porDefecto?: Datos
  comunes?: string[]
  sinIngles?: boolean
}

const extra = () => []

const llamada = (of: string, agrupacion: string) => ({
  visible: true,
  titulo: `Would you like ${of} at your event?`,
  texto: "Tell us what you need and we will reply by email.",
  boton: `Contact ${of}`,
  href: `/contacto?asunto=contratar&agrupacion=${agrupacion}#formulario`,
})

// ── Bloques: contenido inicial en inglés de cada tipo ──
export const BLOQUES_EN: Record<string, Datos> = {
  texto: { titulo: "New section", parrafos: ["Write the text here."], centrado: false, fondo: "claro", boton: { texto: "", href: "" } },
  "imagen-texto": { titulo: "New section", parrafos: ["Write the text here."], imagen: "", alt: "", lado: "izquierda", fondo: "claro", boton: { texto: "", href: "" } },
  llamada: { titulo: "Would you like the Ateneo at your event?", texto: "Tell us what you need and we will reply by email.", boton: "Contact us", href: "/contacto?asunto=contratar#formulario" },
  aviso: { titulo: "Notice", texto: "Write the notice here.", tono: "amarillo", boton: { texto: "", href: "" } },
  galeria: { titulo: "", fotos: [], fondo: "claro" },
  video: { titulo: "", id: "", texto: "", fondo: "claro" },
  portada: {
    marca: "Ateneo Musical de Mieres",
    mensaje: "A meeting place for music",
    texto: "A music association from Mieres (Asturias, Spain) that brings together **four ensembles**, open to working with other groups and to bringing its music to festivals and celebrations.",
    boton1: { texto: "Contact us", href: "/contacto?asunto=contratar" },
    boton2: { texto: "Become a member", href: "/join" },
    datos: ["Since 2018", "4 ensembles"],
    fotoOrdenador: "/banner-principal-ordenador.png",
    fotoMovil: "/banner-principal-movil.png",
    figura: "/banda/marco-fondo.png",
  },
  agrupaciones: {
    titulo: "Much more than a [band]",
    intro: "Four ensembles, each with its own story and its own musicians.",
    textoEnlace: "Meet the ensemble",
    tarjetas: [
      { nombre: "Symphonic Band", descripcion: "More than 60 musicians play a repertoire ranging from classics to film scores and every kind of music in between.", imagen: "/banda/pasacalles.JPG", posicion: "", href: "/banda/historia", miembros: "60+" },
      { nombre: "Coral Cantares", descripcion: "Voices united by music and by our traditional Asturian tavern songs.", imagen: "/coral/coral_cantares.jpg", posicion: "100% 100%", href: "/coral/historia", miembros: "15+" },
      { nombre: "Claxon Boys", descripcion: "Four friends brought together by music and the desire to have a good time.", imagen: "/claxon/claxon1.jpg", posicion: "", href: "/claxon", miembros: "4" },
      { nombre: "Charanga New Paentamala", descripcion: "The Ateneo's festive street band, bringing life to local festivals and celebrations.", imagen: "/charanga/charanga2.jpeg", posicion: "", href: "/charanga", miembros: "15+" },
    ],
  },
  socio: {
    precio: 20,
    titulo: "Become a member of the Ateneo",
    textoAntes: "For",
    precioMes: "less than €2 a month",
    textoDespues: ", the music keeps playing in Mieres.",
    boton: "I want to become a member",
    href: "/join/#solicitar-alta",
    flotante: true,
  },
  videos: {
    titulo: "Our music [on video]",
    canal: "https://www.youtube.com/channel/UCurQwXp65WecwlLX-keRS0g",
    textoCanal: "See more videos on YouTube",
    videos: [
      { id: "pwpK8ZQyvNo", titulo: "Star Wars (Antroxu 2026)", agrupacion: "Symphonic Band", fecha: "2026" },
      { id: "fuh-PHW75zs", titulo: "SKANDA (Folixa na Primavera 2025)", agrupacion: "Symphonic Band", fecha: "2025" },
      { id: "QEBpcIM9A1o", titulo: "Pasodoble Ateneo Musical de Mieres", agrupacion: "Symphonic Band", fecha: "2023" },
      { id: "KzxI5TT36v8", titulo: "At Kitty O’Shea’s (Villa de Mieres Band Festival)", agrupacion: "Symphonic Band", fecha: "2023" },
    ],
    cierre: {
      visible: true,
      titulo: "Like what you hear?",
      texto: "If you are looking for music for a festival, a concert or a joint project, the Ateneo would be delighted to **hear your proposal.**",
      boton: "Write to us",
      href: "/contacto?asunto=contratar",
    },
  },
  participa: {
    titulo: "[Join] the Ateneo",
    intro: "There are many ways to keep music playing in Mieres: become a **member**, come and play with us or help support our ensembles.",
    tarjetas: [
      { titulo: "Become a member", subtitulo: "Music can count on you", parrafos: ["Become a **member** and be part of an association that fills Mieres with **music**, gatherings and shared projects.", "Fill in the application and we will contact you by email."], boton: "I want to become a member", href: "/join", principal: true },
      { titulo: "Play with us", subtitulo: "There is room for your instrument or your voice", parrafos: ["Whether you play a wind or percussion instrument or love to sing, there may be a place for you in the Symphonic Band or the Coral Cantares choir."], boton: "Tell us what you play", href: "/contacto", principal: false },
      { titulo: "Sponsor us", subtitulo: "Help the next note happen", parrafos: ["**Montepío, Fergu Bus and Espacio Cultural 1910** already support this project. Become a sponsor and help us take music further."], boton: "Let's talk about working together", href: "/contacto?asunto=patrocinio", principal: false },
    ],
  },
  agenda: { titulo: "Events and [news]", tituloEventos: "Upcoming events", numEventos: 4, tituloNoticias: "Latest news", numNoticias: 4 },
  patrocinadores: {},
}

// Campos de cada tipo de bloque que no dependen del idioma
export const COMUNES_BLOQUE: Record<string, string[]> = {
  portada: ["fotoOrdenador", "fotoMovil", "figura"],
  socio: ["precio"],
  videos: ["canal"],
}

// ── Documentos ──
const BLOQUES_PORTADA = ["portada", "agrupaciones", "socio", "videos", "participa", "agenda", "patrocinadores"]

export const INGLES: Record<string, VersionInglesa> = {
  "global/contacto": { sinIngles: true },
  "global/redes": { sinIngles: true },
  "global/idiomas": { sinIngles: true },

  "global/cabecera": {
    porDefecto: {
      marca: "Ateneo Musical de Mieres",
      menu: [
        {
          nombre: "Ensembles",
          href: "/#agrupaciones",
          submenu: [
            { nombre: "Symphonic Band", href: "/banda/historia" },
            { nombre: "Coral Cantares", href: "/coral/historia" },
            { nombre: "Claxon Boys", href: "/claxon" },
            { nombre: "Charanga New Paentamala", href: "/charanga" },
          ],
        },
        { nombre: "Calendar", href: "/calendar", submenu: [] },
        { nombre: "News", href: "/noticias", submenu: [] },
        {
          nombre: "About us",
          href: "/historia",
          submenu: [
            { nombre: "Who we are", href: "/historia" },
            { nombre: "Gallery", href: "/galeria" },
            { nombre: "Transparency", href: "/transparencia" },
          ],
        },
        { nombre: "Contact", href: "/contacto", submenu: [] },
      ],
      botonPrincipal: { texto: "Contact us", href: "/contacto?asunto=contratar" },
      botonSecundario: { visible: true, texto: "Become a member", href: "/join" },
    },
  },

  "global/pie": {
    comunes: ["colaborador.logo", "colaborador.href", "colaborador.visible"],
    porDefecto: {
      marca: "Ateneo Musical de [Mieres]",
      lema: "Bringing music to life in Mieres since 2018.",
      columnas: [
        {
          titulo: "Ensembles",
          cookies: false,
          enlaces: [
            { texto: "Symphonic Band", href: "/banda/historia" },
            { texto: "Coral Cantares", href: "/coral/historia" },
            { texto: "Claxon Boys", href: "/claxon" },
            { texto: "Charanga New Paentamala", href: "/charanga" },
          ],
        },
        {
          titulo: "Information",
          cookies: false,
          enlaces: [
            { texto: "About us", href: "/historia" },
            { texto: "Sponsors", href: "/#patrocinadores" },
            { texto: "News", href: "/noticias" },
            { texto: "Calendar", href: "/calendar" },
            { texto: "Contact", href: "/contacto" },
            { texto: "Become a member", href: "/join" },
          ],
        },
        {
          titulo: "Legal",
          cookies: true,
          enlaces: [
            { texto: "Legal notice", href: "/legal?section=legal" },
            { texto: "Privacy", href: "/legal?section=privacy" },
            { texto: "Cookies", href: "/legal?section=cookies" },
          ],
        },
      ],
      colaborador: {
        visible: true,
        titulo: "Supported by",
        nombre: "Mieres Town Council",
        logo: "/logo-vector_ayuntamiento-de-mieres.webp",
        href: "https://www.mieres.es",
      },
      derechos: "Ateneo Musical de Mieres. All rights reserved.",
      lugar: "Asturias, Spain",
    },
  },

  "global/patrocinadores": {
    comunes: ["lista"],
    porDefecto: {
      titulo: "Sponsors",
      texto: "Thank you to everyone who already supports this wonderful project. Would you like to support culture and music in Mieres? [Become a sponsor] and help us keep growing.",
      boton: "Become a sponsor",
      href: "/contacto?asunto=patrocinio",
    },
  },

  "pagina/inicio": {
    porDefecto: {
      bloques: BLOQUES_PORTADA.map((tipo) => ({ id: tipo, tipo, visible: true, datos: structuredClone(BLOQUES_EN[tipo]) })),
    },
  },

  "pagina/historia": {
    comunes: ["banner.imagen"],
    porDefecto: { ...historia, cierre: { visible: true, ...historia.cierre }, extra: extra() },
  },

  "pagina/banda": {
    comunes: ["banner.imagen"],
    porDefecto: {
      banner: { ...banda.banner },
      introduccion: banda.introduccion,
      unirse: {
        visible: true,
        titulo: "Do you play an instrument?",
        texto: "The Symphonic Band welcomes new musicians, depending on the needs of each section. If you would like to join, write to us through the contact form and tell us which instrument you play.",
        boton: "I want to join the band",
        href: "/contacto?asunto=banda#contacto",
      },
      bloques: banda.bloques,
      llamada: llamada("the Symphonic Band", "banda"),
      extra: extra(),
    },
  },

  "pagina/banda-directores": {
    porDefecto: { bloques: directores.bloques, extra: extra() },
  },

  "pagina/coral": {
    comunes: ["banner.imagen", "banner.posicion", "logo.imagen"],
    porDefecto: {
      banner: { titulo: "Coral Cantares", subtitulo: "", imagen: "/coral/coral_cantares.jpg", posicion: "50% 9%" },
      logo: coral.logo,
      introduccion: coral.introduccion,
      unirse: {
        visible: true,
        titulo: "Do you love singing?",
        texto: "The Coral Cantares welcomes new voices. If you would like to join, write to us through the contact form.",
        boton: "I want to join the choir",
        href: "/contacto?asunto=coral#contacto",
      },
      bloques: coral.bloques,
      llamada: llamada("the Coral Cantares", "coral"),
      extra: extra(),
    },
  },

  "pagina/coral-director": {
    porDefecto: { bloques: coralDirector.bloques, extra: extra() },
  },

  "pagina/claxon": {
    comunes: ["banner.imagen", "logo.imagen"],
    porDefecto: {
      ...claxon,
      llamada: { ...llamada("Claxon Boys", "claxon"), externo: "", posicion: "despues" },
      extra: extra(),
    },
  },

  "pagina/charanga": {
    comunes: ["banner.imagen", "logo.imagen"],
    porDefecto: {
      ...charanga,
      llamada: {
        visible: true,
        titulo: "Would you like the charanga at your event?",
        texto: "We bring music and atmosphere to festivals, celebrations and all kinds of events. Message us on Instagram and tell us what you have in mind, and we will help you.",
        boton: "Contact us",
        href: "https://ig.me/m/charanganewpaentamala",
        externo: "opens Instagram in a new tab",
        posicion: "antes",
      },
      extra: extra(),
    },
  },

  "pagina/transparencia": {
    comunes: ["banner.imagen", "presidencia.nombre", "presidencia.foto", "estatutos", "memorias"],
    porDefecto: {
      banner: { titulo: "Transparency", imagen: "/banner_2.png" },
      intro: "The Ateneo Musical de Mieres wants members, musicians and neighbours to know how the association works. Here you can see who sits on the board, the statutes and the annual reports with each season's activity.",
      presidencia: { cargo: "President", nombre: "Pablo Álvarez Fernández", foto: "/transparencia/presidente.png" },
      junta: [
        { cargo: "Vice-president", nombre: "Yolanda Díaz Calvo" },
        { cargo: "Secretary", nombre: "Jorge Enrique Pérez" },
        { cargo: "Treasurer", nombre: "Ana Isabel Vidal Pereira" },
        { cargo: "Inspector", nombre: "Jose María Castillo Rojo" },
        { cargo: "Board member", nombre: "Ignacio Fernández López" },
        { cargo: "Board member", nombre: "Mª Asunción Tejedor Huerta" },
        { cargo: "Board member", nombre: "Jesús Calvete Mato" },
        { cargo: "Board member", nombre: "Marco Pérez" },
      ],
      estatutos: { visible: true, archivo: "/documentos/estatutos-ateneo.pdf", actualizacion: "2018" },
      memorias: [],
      extra: extra(),
    },
  },

  "pagina/hazte-socio": {
    comunes: ["banner.imagen", "precio", "cuota.foto"],
    porDefecto: {
      banner: { titulo: "Become a member", imagen: "/banner_2.png" },
      titulo: "The Ateneo plays thanks to its members",
      entradilla: "We are a non-profit association. Your membership fee helps our ensembles keep rehearsing, premiering new repertoire and taking the music of Mieres around Asturias and beyond.",
      precio: 20,
      precioMes: "less than €2 a month",
      pasosTitulo: "How to become a member",
      pasos: [
        { titulo: "Fill in the form", texto: "Just your name, surname and email." },
        { titulo: "The Ateneo contacts you", texto: "To complete your membership and the fee." },
        { titulo: "You are a member", texto: "And you receive news and invitations." },
      ],
      alternativa: "You can also sign up at the members' stand at our concerts or write to:",
      cuota: {
        titulo: "What is the fee used for?",
        subtitulo: "Everything members contribute stays in the Ateneo and goes to its musical activity.",
        foto: "/banda/foto-oficial-25.jpeg",
        alt: "Musicians of the Symphonic Band of the Ateneo Musical de Mieres in their official photo",
        destinos: [
          { icono: "music", titulo: "Sheet music", texto: "New repertoire for the ensembles." },
          { icono: "drum", titulo: "Instruments", texto: "Buying and repairing instruments." },
          { icono: "house", titulo: "Rehearsal space", texto: "Rent, music stands, chairs and lighting." },
          { icono: "bus", titulo: "Travel", texto: "Concerts around Asturias and exchanges with bands from Spain and Europe." },
          { icono: "graduation", titulo: "Music school", texto: "Training for the musicians of the future." },
        ],
      },
      extra: extra(),
    },
  },

  "pagina/contacto": {
    comunes: ["banner.imagen", "mostrarRedes"],
    porDefecto: {
      banner: { titulo: "Contact", imagen: "/banner_2.png" },
      titulo: "Let's talk",
      entradilla: "If you would like to book a performance, join the band or the choir, or have any other question, write to us. We will reply by email.",
      mostrarRedes: true,
      extra: extra(),
    },
  },

  "formulario/contacto": {
    // Los campos añadidos se definen una vez, en español (los valida el servidor)
    comunes: ["campos"],
    porDefecto: {
      titulo: "Send us a message",
      pregunta: "What would you like to write to us about?",
      asuntos: [
        { valor: "contratar", texto: "Book a performance", pista: "Tell us the date, the place and what kind of event it is (festival, concert, wedding, procession…)." },
        { valor: "banda", texto: "Join the band", pista: "Tell us which instrument you play and how long you have been playing." },
        { valor: "coral", texto: "Join the choir", pista: "Tell us whether you have sung in a choir before. No experience needed." },
        { valor: "socio", texto: "Questions about membership", pista: "" },
        { valor: "patrocinio", texto: "Sponsorship", pista: "Tell us which company or organisation you represent and what kind of collaboration you are interested in." },
        { valor: "otro", texto: "Something else", pista: "" },
      ],
      avisoSocio: "Ask us anything about becoming a member. Please note: this message is a question, **not a membership application**. To apply, use the Become a member form: it only takes a minute.",
      campos: [],
      boton: "Send message",
      exito: "Message sent. Thank you!",
    },
  },

  "formulario/socios": {
    comunes: ["campos", "telefono"],
    porDefecto: {
      titulo: "Apply for membership",
      nota: "You must be over 18.",
      telefono: true,
      campos: [],
      boton: "I want to become a member",
      notaPie: "You pay nothing here: the Ateneo will contact you to complete your membership.",
      exito: "Application sent. Thank you!",
    },
  },
}

/** Versión inglesa de un documento (o undefined si no está traducido). */
export function versionInglesa(clave: string): VersionInglesa | undefined {
  if (clave.startsWith("libre/")) return { comunes: ["publicada", "banner.imagen"] }
  return INGLES[clave]
}

function leer(obj: unknown, ruta: string[]): unknown {
  return ruta.reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), obj)
}

function escribir(obj: Record<string, unknown>, ruta: string[], valor: unknown) {
  let o = obj
  for (const k of ruta.slice(0, -1)) {
    if (!o[k] || typeof o[k] !== "object") o[k] = {}
    o = o[k] as Record<string, unknown>
  }
  o[ruta[ruta.length - 1]] = valor
}

/**
 * Copia en la versión inglesa los campos comunes de la española.
 * Las rutas admiten puntos ("banner.imagen"). Devuelve un objeto nuevo.
 */
export function aplicarComunes<T>(ingles: T, espanol: unknown, comunes: string[] = []): T {
  if (!comunes.length) return ingles
  const res = structuredClone(ingles) as Record<string, unknown>
  for (const c of comunes) {
    const ruta = c.split(".")
    const v = leer(espanol, ruta)
    if (v !== undefined) escribir(res, ruta, structuredClone(v))
  }
  return res as T
}
