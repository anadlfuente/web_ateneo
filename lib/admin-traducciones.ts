// Funciones del panel para la versión en inglés de noticias y eventos
// (hablan con api/admin/traducciones.php). Lo que se deja vacío se ve en español.

import { peticionAdmin } from "@/lib/admin"

export type TipoTraduccion = "noticia" | "evento"

/** Textos de un bloque del cuerpo de una noticia, en el mismo orden que en español. */
export type TextosBloque = { texto?: string; alt?: string; titulo?: string; pie?: string }

export type Traduccion = {
  titulo?: string
  resumen?: string
  imagenAlt?: string
  pieImagen?: string
  descripcion?: string
  bloques?: TextosBloque[]
}

export async function leerTraduccion(tipo: TipoTraduccion, id: number): Promise<Traduccion> {
  const r = await peticionAdmin<{ traduccion: Traduccion | null }>(`traducciones.php?tipo=${tipo}&id=${id}`)
  return r.traduccion ?? {}
}

export async function guardarTraduccion(tipo: TipoTraduccion, id: number, datos: Traduccion): Promise<void> {
  await peticionAdmin("traducciones.php", { metodo: "POST", datos: { accion: "guardar", tipo, id, datos } })
}

/** ¿Hay algo escrito en inglés? */
export function hayTraduccion(t: Traduccion): boolean {
  return Object.entries(t).some(([k, v]) =>
    k === "bloques" ? (v as TextosBloque[]).some((b) => Object.values(b).some((x) => x?.trim())) : typeof v === "string" && v.trim() !== "",
  )
}
