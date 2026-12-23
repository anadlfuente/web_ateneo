// Llamada final de cada agrupación: "¿Quieres contar con … en tu evento?".
// Se usa en Banda, Coral, Claxon Boys y Charanga. Estilos: .hire-* en globals.css.
// Bloque azul con un pentagrama y una melodía que sube hacia el botón amarillo.

import Link from "@/components/idioma/link"
import { PentagramaContratar } from "@/components/pentagrama-contratar"

type Props = {
  titulo: string
  texto: string
  href: string
  boton: string
  externo?: string // si el enlace sale de la web: texto para lectores de pantalla, p. ej. "se abre Instagram…"
  id?: string
}

export function LlamadaContratar({ titulo, texto, href, boton, externo, id = "contratar-final" }: Props) {
  return (
    <div className="hire">
      <PentagramaContratar />

      <div className="hire-text">
        <h2 id={id} className="hire-title">{titulo}</h2>
        <p>{texto}</p>
      </div>

      {externo ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className="cta-primary hire-button">
          {boton}
          <span className="sr-only"> ({externo})</span>
        </a>
      ) : (
        <Link href={href} className="cta-primary hire-button">
          {boton}
        </Link>
      )}
    </div>
  )
}
