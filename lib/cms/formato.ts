// Formato de los textos de la web, guardado como texto sencillo:
//   **negrita**   *cursiva*   ***negrita y cursiva***   [texto del enlace](https://…)
// Lo escribe el editor de texto del panel (components/admin/cms/editor-texto.tsx)
// y lo pinta TextoRico (components/text-bold.jsx). Nadie tiene que teclear los asteriscos.

export type Trozo =
  | { tipo: "texto"; texto: string }
  | { tipo: "negrita" | "cursiva" | "ambas"; hijos: Trozo[] }
  | { tipo: "enlace"; href: string; hijos: Trozo[] }

const FORMATO = /\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*\*(?!\s)(.+?)\*\*\*|\*\*(?!\s)(.+?)\*\*|\*([^*\s](?:[^*\n]*[^*\s])?)\*/g

export function analizarFormato(texto: string, profundidad = 0): Trozo[] {
  const trozos: Trozo[] = []
  if (!texto) return trozos
  if (profundidad > 3) return [{ tipo: "texto", texto }]
  let desde = 0
  for (const m of texto.matchAll(FORMATO)) {
    const i = m.index ?? 0
    if (i > desde) trozos.push({ tipo: "texto", texto: texto.slice(desde, i) })
    const [, textoEnlace, href, ambas, negrita, cursiva] = m
    if (textoEnlace !== undefined) {
      if (enlaceSeguro(href)) trozos.push({ tipo: "enlace", href, hijos: analizarFormato(textoEnlace, profundidad + 1) })
      else trozos.push({ tipo: "texto", texto: textoEnlace })
    } else if (ambas !== undefined) trozos.push({ tipo: "ambas", hijos: analizarFormato(ambas, profundidad + 1) })
    else if (negrita !== undefined) trozos.push({ tipo: "negrita", hijos: analizarFormato(negrita, profundidad + 1) })
    else trozos.push({ tipo: "cursiva", hijos: analizarFormato(cursiva, profundidad + 1) })
    desde = i + m[0].length
  }
  if (desde < texto.length) trozos.push({ tipo: "texto", texto: texto.slice(desde) })
  return trozos
}

/** Solo enlaces a la web (/…, #…) o a http(s), correo y teléfono. */
export function enlaceSeguro(href: string): boolean {
  return /^(https?:\/\/[^\s<>"]+|mailto:[^\s<>"]+|tel:[+\d\s-]+|\/(?!\/)[^\s<>"]*|#[\w-]*)$/i.test(href)
}

export const enlaceExterno = (href: string) => /^https?:\/\//i.test(href)

/** El texto sin marcas de formato (para contar caracteres, títulos de pestaña…). */
export function textoPlano(texto: string): string {
  const plano = (t: Trozo[]): string => t.map((x) => (x.tipo === "texto" ? x.texto : plano(x.hijos))).join("")
  return plano(analizarFormato(texto))
}
