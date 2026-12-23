// Idioma de la web: español (sin prefijo) o inglés (/en/…).
// Se deduce de la dirección, así no hace falta pasarlo de componente en componente:
//   const idioma = useIdioma()              → "es" | "en"
//   rutaEnIdioma("/calendar", "en")         → "/en/calendar"
//   const t = TEXTOS[useIdioma()]           → textos fijos de un componente

import { usePathname } from "next/navigation"

export type Idioma = "es" | "en"
export const IDIOMAS: Idioma[] = ["es", "en"]

export function idiomaDeRuta(ruta: string | null | undefined): Idioma {
  return ruta && (ruta === "/en" || ruta.startsWith("/en/")) ? "en" : "es"
}

export function useIdioma(): Idioma {
  return idiomaDeRuta(usePathname())
}

// Rutas que no son páginas: no llevan prefijo de idioma
const SIN_IDIOMA = /^\/(api|admin|uploads|documentos|_next)(\/|$)/
const ES_ARCHIVO = /\.[a-z0-9]{2,5}($|[?#])/i

/** Quita el prefijo /en de una ruta interna. */
export function rutaSinIdioma(ruta: string): string {
  if (ruta === "/en") return "/"
  return ruta.startsWith("/en/") ? ruta.slice(3) : ruta
}

/** La dirección de una página de la web en el idioma indicado. Los enlaces externos no se tocan. */
export function rutaEnIdioma(href: string, idioma: Idioma): string {
  if (!href || !href.startsWith("/") || href.startsWith("//")) return href
  const base = rutaSinIdioma(href)
  if (idioma === "es" || SIN_IDIOMA.test(base) || ES_ARCHIVO.test(base)) return base
  return base === "/" ? "/en/" : "/en" + base
}

/** Formato de fechas según el idioma. */
export const LOCALE: Record<Idioma, string> = { es: "es-ES", en: "en-GB" }
