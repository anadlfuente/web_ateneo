// Partes de la web que se ven en todas las páginas.

import { enlace, grupo, imagen, lista, parrafo, seleccion, siNo, texto } from "@/lib/cms/esquema"
import { definirDocumento } from "@/lib/cms/documento"

// ── Datos de contacto ──
export const CONTACTO = definirDocumento({
  clave: "global/contacto",
  titulo: "Datos de contacto",
  descripcion: "Correo, teléfono y dirección. Se usan en Contacto, Hazte socio y el aviso de error de los formularios.",
  grupo: "global",
  ruta: "/contacto",
  campos: [
    texto("email", "Correo del Ateneo"),
    texto("emailSocios", "Correo para socios"),
    texto("telefono", "Teléfono (como se ve)", { ayuda: "Por ejemplo «681 18 85 19»." }),
    texto("telefonoEnlace", "Teléfono para llamar", { ayuda: "Con prefijo y sin espacios: «+34681188519»." }),
    texto("direccion", "Dirección"),
    enlace("mapa", "Enlace de «Cómo llegar»", { ayuda: "La dirección del sitio en Google Maps." }),
  ],
  porDefecto: {
    email: "ateneomusicaldemieres@gmail.com",
    emailSocios: "sociosateneomusicalmieres@gmail.com",
    telefono: "681 18 85 19",
    telefonoEnlace: "+34681188519",
    direccion: "Plaza del Mercado, 33600 Mieres, Asturias",
    mapa: "https://www.google.com/maps/place/Ateneo+Musical+de+Mieres/@43.251465,-5.7737534,566m/data=!3m2!1e3!4b1!4m6!3m5!1s0xd36f7d4f0f7e245:0x6780eb25dfba4437!8m2!3d43.251465!4d-5.7737534!16s%2Fg%2F11f9x52syn",
  },
})

// ── Redes sociales ──
export const REDES_DISPONIBLES = [
  { valor: "instagram", texto: "Instagram" },
  { valor: "facebook", texto: "Facebook" },
  { valor: "youtube", texto: "YouTube" },
  { valor: "x", texto: "X (Twitter)" },
  { valor: "tiktok", texto: "TikTok" },
]

export type Red = { red: string; nombre: string; href: string }

export const REDES = definirDocumento({
  clave: "global/redes",
  titulo: "Redes sociales",
  descripcion: "Los iconos de redes del menú móvil, el pie y la página de contacto.",
  grupo: "global",
  campos: [
    lista("redes", "Redes", {
      elemento: "red",
      resumen: "nombre",
      nuevo: { red: "instagram", nombre: "Instagram", href: "https://" },
      campos: [seleccion("red", "Icono", REDES_DISPONIBLES), texto("nombre", "Nombre"), enlace("href", "Dirección del perfil")],
    }),
  ],
  porDefecto: {
    redes: [
      { red: "instagram", nombre: "Instagram", href: "https://www.instagram.com/bandademieres/" },
      { red: "facebook", nombre: "Facebook", href: "https://www.facebook.com/Bandaateneomieres/" },
      { red: "youtube", nombre: "YouTube", href: "https://www.youtube.com/channel/UCurQwXp65WecwlLX-keRS0g" },
      { red: "x", nombre: "X", href: "https://x.com/BandaMusMieres" },
      { red: "tiktok", nombre: "TikTok", href: "https://www.tiktok.com/@bandademieres" },
    ] as Red[],
  },
})

// ── Cabecera ──
export type EnlaceMenu = { nombre: string; href: string; submenu: { nombre: string; href: string }[] }

export const CABECERA = definirDocumento({
  clave: "global/cabecera",
  titulo: "Cabecera y menú",
  descripcion: "El menú principal con sus submenús y los botones de arriba a la derecha.",
  grupo: "global",
  ruta: "/",
  campos: [
    texto("marca", "Nombre junto al logo"),
    lista("menu", "Menú", {
      elemento: "apartado",
      resumen: "nombre",
      max: 8,
      nuevo: { nombre: "Nuevo apartado", href: "/", submenu: [] },
      campos: [
        texto("nombre", "Texto"),
        enlace("href", "Lleva a"),
        lista("submenu", "Submenú", {
          elemento: "enlace",
          resumen: "nombre",
          nuevo: { nombre: "Nuevo enlace", href: "/" },
          campos: [texto("nombre", "Texto"), enlace("href", "Lleva a")],
        }),
      ],
    }),
    grupo("botonPrincipal", "Botón amarillo", [texto("texto", "Texto"), enlace("href", "Lleva a")]),
    grupo("botonSecundario", "Botón secundario (solo en ordenador y menú móvil)", [siNo("visible", "Mostrar"), texto("texto", "Texto"), enlace("href", "Lleva a")]),
  ],
  porDefecto: {
    marca: "Ateneo Musical de Mieres",
    menu: [
      {
        nombre: "Agrupaciones",
        href: "/#agrupaciones",
        submenu: [
          { nombre: "Banda Sinfónica", href: "/banda/historia" },
          { nombre: "Coral Cantares", href: "/coral/historia" },
          { nombre: "Claxon Boys", href: "/claxon" },
          { nombre: "Charanga New Paentamala", href: "/charanga" },
        ],
      },
      { nombre: "Calendario", href: "/calendar", submenu: [] },
      { nombre: "Noticias", href: "/noticias", submenu: [] },
      {
        nombre: "Sobre nosotros",
        href: "/historia",
        submenu: [
          { nombre: "Quiénes somos", href: "/historia" },
          { nombre: "Galería", href: "/galeria" },
          { nombre: "Transparencia", href: "/transparencia" },
        ],
      },
      { nombre: "Contacto", href: "/contacto", submenu: [] },
    ] as EnlaceMenu[],
    botonPrincipal: { texto: "Contáctanos", href: "/contacto?asunto=contratar" },
    botonSecundario: { visible: true, texto: "Hazte socio", href: "/join" },
  },
})

// ── Pie de página ──
export const PIE = definirDocumento({
  clave: "global/pie",
  titulo: "Pie de página",
  descripcion: "Columnas de enlaces, colaborador y textos legales del final de todas las páginas.",
  grupo: "global",
  ruta: "/",
  campos: [
    texto("marca", "Nombre", { ayuda: "Lo que va entre [corchetes] se ve en azul." }),
    texto("lema", "Lema"),
    lista("columnas", "Columnas de enlaces", {
      elemento: "columna",
      resumen: "titulo",
      max: 4,
      nuevo: { titulo: "Nueva columna", enlaces: [], cookies: false },
      campos: [
        texto("titulo", "Título"),
        lista("enlaces", "Enlaces", {
          elemento: "enlace",
          resumen: "texto",
          nuevo: { texto: "Nuevo enlace", href: "/" },
          campos: [texto("texto", "Texto"), enlace("href", "Lleva a")],
        }),
        siNo("cookies", "Añadir al final «Configurar cookies»"),
      ],
    }),
    grupo("colaborador", "Colabora", [
      siNo("visible", "Mostrar"),
      texto("titulo", "Título"),
      texto("nombre", "Nombre del colaborador"),
      imagen("logo", "Logotipo"),
      enlace("href", "Su web"),
    ]),
    texto("derechos", "Texto de derechos", { ayuda: "El año se pone solo delante." }),
    texto("lugar", "Texto de la derecha"),
  ],
  porDefecto: {
    marca: "Ateneo Musical de [Mieres]",
    lema: "Dinamizando la vida musical mierense desde 2018.",
    columnas: [
      {
        titulo: "Agrupaciones",
        cookies: false,
        enlaces: [
          { texto: "Banda Sinfónica", href: "/banda/historia" },
          { texto: "Coral Cantares", href: "/coral/historia" },
          { texto: "Claxon Boys", href: "/claxon" },
          { texto: "Charanga New Paentamala", href: "/charanga" },
        ],
      },
      {
        titulo: "Información",
        cookies: false,
        enlaces: [
          { texto: "Sobre nosotros", href: "/historia" },
          { texto: "Patrocinadores", href: "/#patrocinadores" },
          { texto: "Noticias", href: "/noticias" },
          { texto: "Calendario", href: "/calendar" },
          { texto: "Contacto", href: "/contacto" },
          { texto: "Hazte socio", href: "/join" },
        ],
      },
      {
        titulo: "Legal",
        cookies: true,
        enlaces: [
          { texto: "Aviso legal", href: "/legal?section=legal" },
          { texto: "Privacidad", href: "/legal?section=privacy" },
          { texto: "Cookies", href: "/legal?section=cookies" },
        ],
      },
    ] as { titulo: string; cookies: boolean; enlaces: { texto: string; href: string }[] }[],
    colaborador: {
      visible: true,
      titulo: "Colabora",
      nombre: "Ayuntamiento de Mieres",
      logo: "/logo-vector_ayuntamiento-de-mieres.webp",
      href: "https://www.mieres.es",
    },
    derechos: "Ateneo Musical de Mieres. Todos los derechos reservados.",
    lugar: "Asturias, España",
  },
})

// ── Patrocinadores ──
export type Patrocinador = { nombre: string; logo: string; link: string }

export const PATROCINADORES = definirDocumento({
  clave: "global/patrocinadores",
  titulo: "Patrocinadores",
  descripcion: "Los logotipos de la portada y la invitación a patrocinar.",
  grupo: "global",
  ruta: "/#patrocinadores",
  campos: [
    texto("titulo", "Título"),
    parrafo("texto", "Texto", { filas: 3, ayuda: "Lo que va entre [corchetes] se convierte en el enlace para patrocinar." }),
    texto("boton", "Texto del botón"),
    enlace("href", "El enlace y el botón llevan a"),
    lista("lista", "Patrocinadores", {
      elemento: "patrocinador",
      resumen: "nombre",
      nuevo: { nombre: "Nuevo patrocinador", logo: "", link: "" },
      campos: [texto("nombre", "Nombre"), imagen("logo", "Logotipo"), enlace("link", "Su web o red social")],
    }),
  ],
  porDefecto: {
    titulo: "Patrocinadores",
    texto: "Gracias a quienes ya apoyáis este maravilloso proyecto. ¿Te gustaría impulsar la cultura y la música en Mieres? [Súmate como patrocinador] y ayúdanos a seguir creciendo.",
    boton: "Ser patrocinador",
    href: "/contacto?asunto=patrocinio",
    lista: [
      { nombre: "Espacio Cultural 1910", logo: "/sponsors/espacio-cultura.jfif", link: "https://www.instagram.com/1910mieres/" },
      { nombre: "RTVE", logo: "/sponsors/rtve.png", link: "https://www.rtve.es/" },
      { nombre: "La Nueva España", logo: "/sponsors/La nueva España.png", link: "https://www.lne.es/" },
      { nombre: "Montepío", logo: "/sponsors/montepio-horizontal.png", link: "https://www.montepio.es/" },
      { nombre: "Iberia Cargo", logo: "/sponsors/iberiacargo.png", link: "https://grupo.iberia.es/pressrelease/details/12990" },
      { nombre: "Viajes Mythos", logo: "/sponsors/logo_mythos.png", link: "https://viajesmythos.com/" },
      { nombre: "DrinkVar", logo: "/sponsors/DrinkVar.jpeg", link: "https://www.instagram.com/drinkvar/" },
      { nombre: "Madreselva", logo: "/sponsors/madreselva.jpg", link: "https://www.facebook.com/madreselvamieres/" },
      { nombre: "Fergu Bus", logo: "/sponsors/fergubus.png", link: "https://fergubus.com/" },
      { nombre: "Asoc. Cultural Santa Barbara", logo: "/sponsors/santabarbara.jpg", link: "https://asociacionsantabarbara.com/" },
    ] as Patrocinador[],
  },
})

// ── Idiomas ──
// Con «ingles» apagado la web queda solo en castellano: desaparece el botón EN,
// las direcciones /en/… llevan a la misma página en español y el mapa del sitio
// deja de anunciar las páginas en inglés (lo hace api/admin/contenidos.php).
export const IDIOMAS = definirDocumento({
  clave: "global/idiomas",
  titulo: "Idiomas",
  descripcion: "Activa o desactiva la versión en inglés de la web.",
  grupo: "global",
  campos: [
    siNo("ingles", "Versión en inglés activa", {
      ayuda: "Si la apagas, la web se ve solo en castellano: se quita el botón EN de la cabecera y quien entre en una página en inglés pasa a la misma página en español. Los textos en inglés no se borran: al volver a activarla siguen ahí.",
    }),
  ],
  porDefecto: { ingles: true },
})
