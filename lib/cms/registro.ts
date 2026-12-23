// Todas las partes editables de la web, en el orden en que salen en el panel.
// Para hacer editable algo nuevo: crea su documento en lib/cms/documentos/ y añádelo aquí.

import type { Documento, GrupoDocumento } from "@/lib/cms/documento"
import { CABECERA, CONTACTO, IDIOMAS, PATROCINADORES, PIE, REDES } from "@/lib/cms/documentos/global"
import {
  BANDA, BANDA_DIRECTORES, CHARANGA, CLAXON, CONTACTO_PAGINA, CORAL, CORAL_DIRECTOR, HAZTE_SOCIO, HISTORIA, INICIO, TRANSPARENCIA,
} from "@/lib/cms/documentos/paginas"
import { FORMULARIO_CONTACTO, FORMULARIO_SOCIOS } from "@/lib/cms/documentos/formularios"
import { PREFIJO_LIBRE, direccionValida, documentoLibre } from "@/lib/cms/documentos/libres"

export const DOCUMENTOS: Documento<unknown>[] = [
  INICIO, HISTORIA, BANDA, BANDA_DIRECTORES, CORAL, CORAL_DIRECTOR, CLAXON, CHARANGA, TRANSPARENCIA, HAZTE_SOCIO, CONTACTO_PAGINA,
  CABECERA, PIE, PATROCINADORES, REDES, CONTACTO, IDIOMAS,
  FORMULARIO_CONTACTO, FORMULARIO_SOCIOS,
] as Documento<unknown>[]

export const GRUPOS: { id: GrupoDocumento; titulo: string; descripcion: string }[] = [
  { id: "paginas", titulo: "Páginas", descripcion: "El contenido de cada página: textos, fotos y secciones." },
  { id: "nuevas", titulo: "Páginas nuevas", descripcion: "Páginas creadas desde el panel, hechas con secciones." },
  { id: "global", titulo: "Toda la web", descripcion: "Lo que se repite en todas las páginas." },
  { id: "formularios", titulo: "Formularios", descripcion: "Textos, temas y campos de los formularios." },
]

export function documentoPorClave(clave: string): Documento<unknown> | undefined {
  if (clave.startsWith(PREFIJO_LIBRE)) {
    const direccion = clave.slice(PREFIJO_LIBRE.length)
    return direccionValida(direccion) ? (documentoLibre(direccion) as Documento<unknown>) : undefined
  }
  return DOCUMENTOS.find((d) => d.clave === clave)
}
