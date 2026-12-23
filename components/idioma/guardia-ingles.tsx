"use client"

// Si en el panel se ha dejado la web solo en castellano (Toda la web → Idiomas),
// quien llegue a una página /en/… pasa a la misma página en español.
// En el hosting lo hace antes el servidor (.htaccess); esto cubre el resto de casos.

import { useEffect } from "react"
import { useContenido } from "@/lib/cms/cliente"
import { IDIOMAS } from "@/lib/cms/documentos/global"
import { rutaSinIdioma } from "@/lib/idioma"

export function useInglesActivo(): boolean {
  return useContenido(IDIOMAS.clave, IDIOMAS.porDefecto).ingles !== false
}

export function GuardiaIngles() {
  const activo = useInglesActivo()
  useEffect(() => {
    if (activo) return
    const { pathname, search, hash } = window.location
    window.location.replace(rutaSinIdioma(pathname) + search + hash)
  }, [activo])
  return null
}
