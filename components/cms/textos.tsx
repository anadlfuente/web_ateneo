// Convenciones de texto del gestor:
//   **negrita**          → <strong> (components/text-bold.jsx)
//   [palabras] en títulos → subrayado azul de la web (.title-highlight)
//   [palabras] en textos  → enlace (lo usa, por ejemplo, el texto de patrocinadores)

import Link from "@/components/idioma/link"
import { AvisoPestana } from "@/components/idioma/aviso-pestana"
import type { ReactNode } from "react"
import { urlArchivo } from "@/lib/noticias"
import { textoPlano } from "@/lib/cms/formato"

const CORCHETES = /\[([^\]]+)\]/g
// [palabras] que no son un enlace [texto](url)
const CORCHETES_SOLOS = /\[([^\]]+)\](?!\()/g

function partir(texto: string, resaltar: (parte: string, i: number) => ReactNode): ReactNode[] {
  return (texto ?? "").split(CORCHETES).map((parte, i) => (i % 2 === 1 ? resaltar(parte, i) : parte))
}

/** Título con las [palabras] entre corchetes subrayadas. */
export function TituloResaltado({ texto }: { texto: string }) {
  return <>{partir(texto, (p, i) => <span key={i} className="title-highlight">{p}</span>)}</>
}

/** Texto plano sin corchetes (para lectores de pantalla, aria-label…). */
export function sinMarcas(texto: string): string {
  return textoPlano((texto ?? "").replace(CORCHETES_SOLOS, "$1"))
}

/** Texto con las [palabras] entre corchetes convertidas en un enlace. */
export function TextoConEnlace({ texto, href, className = "text-link font-semibold" }: { texto: string; href: string; className?: string }) {
  return <>{partir(texto, (p, i) => <EnlaceWeb key={i} href={href} className={className}>{p}</EnlaceWeb>)}</>
}

export const esExterno = (href: string) => /^(https?:)?\/\//.test(href) || href.startsWith("mailto:") || href.startsWith("tel:")

/** Enlace que decide solo si es de la web (Link) o externo (pestaña nueva). */
export function EnlaceWeb({
  href, children, className, avisoExterno, ...resto
}: {
  href: string
  children: ReactNode
  className?: string
  avisoExterno?: string
  [atributo: `data-${string}`]: string | undefined
}) {
  if (/^https?:\/\//.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className} {...resto}>
        {children}
        <AvisoPestana texto={avisoExterno} />
      </a>
    )
  }
  if (esExterno(href)) {
    return <a href={href} className={className} {...resto}>{children}</a>
  }
  return <Link href={href || "/"} className={className} {...resto}>{children}</Link>
}

/** Ruta de una foto: las subidas desde el panel viven en el servidor PHP. */
export const foto = (ruta: string | null | undefined) => (ruta ? urlArchivo(ruta) : "")
