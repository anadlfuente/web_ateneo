// Un "documento" es una parte editable de la web: el pie, la portada, la
// página de la Charanga, el formulario de contacto…
// Se guarda entero en la tabla web_contenidos (un JSON por clave).

import type { Campo, Datos } from "@/lib/cms/esquema"

export type GrupoDocumento = "paginas" | "nuevas" | "global" | "formularios"

export type Documento<T = Datos> = {
  clave: string            // "pagina/inicio", "global/pie"… (ver api/_web-contenidos.php)
  titulo: string           // lo que ve quien edita
  descripcion: string
  grupo: GrupoDocumento
  ruta?: string            // dónde se ve en la web (para "Ver en la web" y la vista previa)
  campos: Campo[]
  porDefecto: T            // contenido actual del código: lo que se ve si no se ha editado
}

/** Ayuda a escribir documentos con el tipo de su contenido inferido. */
export const definirDocumento = <T,>(doc: Documento<T>) => doc
