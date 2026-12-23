"use client"

// Texto de la página 404. Es la misma página para toda la web, así que el idioma
// se decide en el navegador por la dirección (/en/… → inglés).

import Link from "@/components/idioma/link"
import { useEffect } from "react"
import { useIdioma } from "@/lib/idioma"

const T = {
  es: { titulo: "No encontramos esta página", texto: "Puede que la dirección esté mal escrita o que la página se haya movido.", portada: "Ir a la portada", calendario: "Ver el calendario" },
  en: { titulo: "We can't find this page", texto: "The address may be misspelt, or the page may have moved.", portada: "Go to the home page", calendario: "See the calendar" },
}

export function TextoNoEncontrada() {
  const idioma = useIdioma()
  const t = T[idioma]
  // La 404 es una sola página estática en español: en /en/… se ajustan el título
  // de la pestaña y el idioma del documento (no se indexa, basta con hacerlo aquí).
  useEffect(() => {
    if (idioma !== "en") return
    document.documentElement.lang = "en"
    const poner = () => { document.title = "Page not found | Ateneo Musical de Mieres" }
    poner()
    const id = window.setTimeout(poner, 300) // Next vuelve a escribir el título al hidratar
    return () => window.clearTimeout(id)
  }, [idioma])
  return (
    <div className="max-w-[40rem]" lang={idioma}>
      <h1 className="section-heading mb-4 text-4xl">{t.titulo}</h1>
      <p className="mb-8 text-lg">{t.texto}</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/" className="cta-primary">{t.portada}</Link>
        <Link href="/calendar/" className="cta-secondary">{t.calendario}</Link>
      </div>
    </div>
  )
}
