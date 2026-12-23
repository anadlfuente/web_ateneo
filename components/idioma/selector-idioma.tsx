"use client"

// Enlace a la misma página en el otro idioma (ES ↔ EN).
// Mantiene los parámetros de la dirección (?id=12, ?p=…) y el ancla.
// No aparece si en el panel se ha dejado la web solo en castellano.

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { rutaEnIdioma, rutaSinIdioma, useIdioma } from "@/lib/idioma"
import { useInglesActivo } from "@/components/idioma/guardia-ingles"

export function SelectorIdioma({ className = "", conTexto = false }: { className?: string; conTexto?: boolean }) {
  const idioma = useIdioma()
  const ruta = usePathname() ?? "/"
  const otro = idioma === "es" ? "en" : "es"
  const [resto, setResto] = useState("")
  const inglesActivo = useInglesActivo()

  // Los parámetros solo se conocen en el navegador (la web es estática)
  useEffect(() => {
    setResto(window.location.search + window.location.hash)
  }, [ruta])

  // Web solo en castellano (se elige en el panel): no hay a qué idioma cambiar
  if (!inglesActivo) return null

  const destino = rutaEnIdioma(rutaSinIdioma(ruta), otro) + resto
  const etiqueta = otro === "en" ? "English version" : "Versión en español"

  return (
    <a
      href={destino}
      hrefLang={otro}
      lang={otro}
      aria-label={conTexto ? undefined : etiqueta}
      title={etiqueta}
      className={`selector-idioma ${className}`}
    >
      {conTexto ? etiqueta : otro.toUpperCase()}
    </a>
  )
}
