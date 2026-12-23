"use client"

// Organigrama de una agrupación (Banda: instrumentos; Coral: cuerdas).
// Cada sección se abre y se cierra para ver quién la forma.
// Mismo lenguaje que el organigrama de la junta en Transparencia:
// número de músicos en verde.
// Estilos: .orga-* en globals.css.

import { useIdioma } from "@/lib/idioma"
import { ChevronDown } from "lucide-react"

type Section = {
  nombre: string
  miembros: { nombre: string; cargo?: string | null }[]
}

type Props = {
  titulo?: string
  descripcion?: string
  secciones: Section[]
  unidad?: string
}

export default function Organigram({ titulo, descripcion, secciones, unidad: unidadProp }: Props) {
  const idioma = useIdioma()
  const unidad = unidadProp ?? (idioma === "en" ? "musicians" : "músicos")
  const total = secciones.reduce((suma, s) => suma + s.miembros.length, 0)

  return (
    <div className="orga">
      {titulo && (
        <div className="orga-intro">
          <div>
            <h2 className="section-heading">{titulo}</h2>
            {descripcion && <p className="mt-2 text-muted-foreground">{descripcion}</p>}
          </div>
          {total > 0 && (
            <p className="orga-total">
              <span className="orga-total-number">{total}</span> {unidad}
            </p>
          )}
        </div>
      )}

      <div className="orga-grid">
        {secciones.map((sec) => (
          <details key={sec.nombre} className="orga-section">
            <summary className="orga-summary">
              <span className="orga-name">{sec.nombre}</span>
              <span className="orga-count">
                {sec.miembros.length}
                <span className="sr-only"> {unidad}</span>
              </span>
              <ChevronDown className="orga-chevron" aria-hidden="true" />
            </summary>

            <ul className="orga-members">
              {sec.miembros.map((m) => (
                <li key={m.nombre}>
                  <span>{m.nombre}</span>
                  {m.cargo && (
                    <>
                      <span className="sr-only">, </span>
                      <span className="orga-role">{m.cargo}</span>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </div>
  )
}
