// Páginas nuevas creadas desde el panel. Cada una es un documento "libre/<direccion>"
// y se ve en /pagina/?p=<direccion>. Se construyen solo con bloques.

import { bloques, grupo, imagen, parrafo, siNo, texto, type Bloque } from "@/lib/cms/esquema"
import { definirDocumento, type Documento } from "@/lib/cms/documento"
import { TIPOS_GENERICOS, crearBloque } from "@/lib/cms/bloques"

export const PREFIJO_LIBRE = "libre/"

export type PaginaLibre = {
  titulo: string
  publicada: boolean
  descripcion: string
  banner: { subtitulo: string; imagen: string }
  bloques: Bloque[]
}

export const rutaLibre = (direccion: string) => `/pagina/?p=${direccion}`

/** "Concierto de Navidad 2026" → "concierto-de-navidad-2026" */
export function direccionDesdeTitulo(titulo: string): string {
  return titulo
    .normalize("NFD").replace(/\p{Diacritic}/gu, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    .slice(0, 60)
}

export const direccionValida = (d: string) => /^[a-z0-9][a-z0-9-]{0,59}$/.test(d)

export function paginaNueva(titulo: string): PaginaLibre {
  return {
    titulo,
    publicada: false,
    descripcion: "",
    banner: { subtitulo: "", imagen: "" },
    bloques: [crearBloque("texto", { titulo: "", parrafos: ["Escribe aquí el contenido de la página."], centrado: false, fondo: "claro", boton: { texto: "", href: "" } })],
  }
}

export function documentoLibre(direccion: string): Documento<PaginaLibre> {
  return definirDocumento<PaginaLibre>({
    clave: PREFIJO_LIBRE + direccion,
    titulo: "Página nueva",
    descripcion: `Se ve en ${rutaLibre(direccion)}. Para que salga en el menú, añádela en «Cabecera y menú».`,
    grupo: "nuevas",
    ruta: rutaLibre(direccion),
    campos: [
      texto("titulo", "Título de la página", { max: 120 }),
      siNo("publicada", "Publicada", { ayuda: "Mientras no esté publicada, solo se ve con «Vista previa»." }),
      parrafo("descripcion", "Descripción para buscadores", { filas: 2, ayuda: "Una o dos frases. Es lo que enseña Google bajo el título." }),
      grupo("banner", "Cabecera con foto", [
        imagen("imagen", "Foto de fondo", { ayuda: "Sin foto, la página empieza con el título sobre fondo claro." }),
        texto("subtitulo", "Subtítulo"),
      ]),
      bloques("bloques", "Secciones de la página", TIPOS_GENERICOS),
    ],
    porDefecto: paginaNueva(""),
  })
}
