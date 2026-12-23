// Etiquetas de idioma para buscadores (hreflang) y dirección canónica.
// Cada página dice cuál es su dirección y dónde está su versión en el otro idioma:
//   alternates: alternativas("/historia/", "es")
//   alternates: alternativas("/historia/", "en")   → canónica /en/historia/

export function alternativas(ruta: string, idioma: "es" | "en") {
  const en = ruta === "/" ? "/en/" : `/en${ruta}`
  return {
    canonical: idioma === "en" ? en : ruta,
    languages: { es: ruta, en, "x-default": ruta },
  }
}

/** Datos para compartir (Open Graph) de las páginas en inglés. */
export const OPEN_GRAPH_EN = {
  type: "website" as const,
  siteName: "Ateneo Musical de Mieres",
  locale: "en_GB",
  alternateLocale: ["es_ES"],
  images: [{ url: "/compartir.jpg", width: 1200, height: 630, alt: "Photos of concerts and parades of the Ateneo Musical de Mieres" }],
}
