"use client"

// Idioma en el que se está editando un documento del panel (pestañas
// «Español | Inglés» de editor-documento). Lo leen las piezas que cambian
// según el idioma, como la lista de secciones (campo-bloques): en inglés
// ocultan los campos comunes y las secciones nuevas salen con el texto en inglés.

import { createContext, useContext } from "react"
import type { Campo } from "@/lib/cms/esquema"
import type { Idioma } from "@/lib/idioma"

export const IdiomaEdicion = createContext<Idioma>("es")

export const useIdiomaEdicion = () => useContext(IdiomaEdicion)

/**
 * Quita los campos comunes (los que en inglés se toman de la versión en
 * español). Las rutas admiten puntos para campos dentro de un grupo
 * ("banner.imagen"); un grupo que se queda vacío desaparece.
 */
export function quitarComunes(campos: Campo[], comunes: string[] = [], prefijo = ""): Campo[] {
  if (!comunes.length) return campos
  return campos.flatMap((c): Campo[] => {
    const ruta = prefijo + c.clave
    if (comunes.includes(ruta)) return []
    if (c.tipo === "grupo") {
      const dentro = quitarComunes(c.campos, comunes, ruta + ".")
      return dentro.length ? [{ ...c, campos: dentro } as Campo] : []
    }
    return [c]
  })
}
