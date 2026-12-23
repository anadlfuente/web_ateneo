// ─────────────────────────────────────────────────────────────
// LENGUAJE DE ESQUEMAS DEL GESTOR DE CONTENIDOS
//
// Cada parte editable de la web (un "documento") describe sus campos con
// estas piezas. A partir del esquema:
//   - el panel dibuja el editor solo (components/admin/cms/editor-campos.tsx),
//   - la web combina lo guardado con su contenido por defecto (lib/cms/cliente.ts).
//
// Para hacer editable algo nuevo no hace falta tocar la base de datos ni el
// editor: basta con describir sus campos aquí y registrar el documento en
// lib/cms/registro.ts.
// ─────────────────────────────────────────────────────────────

export type Opcion = { valor: string; texto: string }

type Base = {
  clave: string        // nombre del dato en el JSON
  etiqueta: string     // lo que ve la persona que edita
  ayuda?: string
  obligatorio?: boolean
}

export type Campo =
  | (Base & { tipo: "texto"; max?: number; resaltado?: boolean })        // una línea; resaltado: admite [palabras] subrayadas
  | (Base & { tipo: "parrafo"; filas?: number; negritas?: boolean })      // varias líneas
  | (Base & { tipo: "parrafos"; negritas?: boolean })                     // lista de párrafos (string[])
  | (Base & { tipo: "lineas" })                                           // lista de líneas cortas (string[])
  | (Base & { tipo: "imagen" })                                           // ruta de una foto ("/banda/x.jpg" o subida)
  | (Base & { tipo: "enlace" })                                           // ruta de la web o dirección completa
  | (Base & { tipo: "booleano" })
  | (Base & { tipo: "numero"; min?: number; max?: number })
  | (Base & { tipo: "seleccion"; opciones: Opcion[] })
  | (Base & { tipo: "grupo"; campos: Campo[] })                           // objeto con campos
  | (Base & {
      tipo: "lista"                                                       // lista de objetos
      campos: Campo[]
      elemento: string            // nombre de cada elemento: "enlace", "patrocinador"…
      resumen?: string            // campo que da nombre a cada elemento en el listado
      nuevo: Record<string, unknown>
      max?: number
    })
  | (Base & { tipo: "bloques"; tipos: string[] })                         // secciones que se pueden añadir, quitar y ordenar

export type Datos = Record<string, unknown>

/** Una sección de una página construida por bloques. */
export type Bloque = {
  id: string
  tipo: string
  visible: boolean
  datos: Datos
}

// ── Atajos para escribir esquemas cortos y legibles ──
type Extra = Partial<Omit<Base, "clave" | "etiqueta">>

export const texto = (clave: string, etiqueta: string, extra: Extra & { max?: number; resaltado?: boolean } = {}): Campo =>
  ({ tipo: "texto", clave, etiqueta, ...extra })
export const parrafo = (clave: string, etiqueta: string, extra: Extra & { filas?: number; negritas?: boolean } = {}): Campo =>
  ({ tipo: "parrafo", clave, etiqueta, ...extra })
export const parrafos = (clave: string, etiqueta: string, extra: Extra = {}): Campo =>
  ({ tipo: "parrafos", clave, etiqueta, negritas: true, ...extra })
export const lineas = (clave: string, etiqueta: string, extra: Extra = {}): Campo =>
  ({ tipo: "lineas", clave, etiqueta, ...extra })
export const imagen = (clave: string, etiqueta: string, extra: Extra = {}): Campo =>
  ({ tipo: "imagen", clave, etiqueta, ...extra })
export const enlace = (clave: string, etiqueta: string, extra: Extra = {}): Campo =>
  ({ tipo: "enlace", clave, etiqueta, ...extra })
export const siNo = (clave: string, etiqueta: string, extra: Extra = {}): Campo =>
  ({ tipo: "booleano", clave, etiqueta, ...extra })
export const numero = (clave: string, etiqueta: string, extra: Extra & { min?: number; max?: number } = {}): Campo =>
  ({ tipo: "numero", clave, etiqueta, ...extra })
export const seleccion = (clave: string, etiqueta: string, opciones: Opcion[], extra: Extra = {}): Campo =>
  ({ tipo: "seleccion", clave, etiqueta, opciones, ...extra })
export const grupo = (clave: string, etiqueta: string, campos: Campo[], extra: Extra = {}): Campo =>
  ({ tipo: "grupo", clave, etiqueta, campos, ...extra })
export const lista = (
  clave: string,
  etiqueta: string,
  opciones: { campos: Campo[]; elemento: string; resumen?: string; nuevo: Record<string, unknown>; max?: number } & Extra,
): Campo => ({ tipo: "lista", clave, etiqueta, ...opciones })
export const bloques = (clave: string, etiqueta: string, tipos: string[], extra: Extra = {}): Campo =>
  ({ tipo: "bloques", clave, etiqueta, tipos, ...extra })

/** Identificador corto para bloques y elementos nuevos. */
export function nuevoId(): string {
  return Math.random().toString(36).slice(2, 10)
}

/**
 * Combina lo guardado con el contenido por defecto:
 * - los objetos se mezclan campo a campo (si el código gana un campo nuevo,
 *   aparece aunque el documento guardado sea antiguo);
 * - las listas guardadas sustituyen a las de por defecto (se han editado enteras);
 * - lo que no está guardado (undefined) toma el valor por defecto.
 */
export function combinar<T>(porDefecto: T, guardado: unknown): T {
  if (guardado === undefined) return porDefecto
  if (porDefecto === null || porDefecto === undefined || guardado === null) return guardado as T
  if (Array.isArray(porDefecto)) return (Array.isArray(guardado) ? guardado : porDefecto) as T
  if (esObjeto(porDefecto)) {
    if (!esObjeto(guardado)) return porDefecto
    const res: Record<string, unknown> = { ...porDefecto }
    for (const [k, v] of Object.entries(guardado)) {
      res[k] = k in porDefecto ? combinar((porDefecto as Record<string, unknown>)[k], v) : v
    }
    return res as T
  }
  return (typeof guardado === typeof porDefecto ? guardado : porDefecto) as T
}

function esObjeto(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v)
}
