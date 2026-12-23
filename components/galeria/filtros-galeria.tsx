import { SIN_FECHA } from "@/components/galeria/tipos"
import { useIdioma } from "@/lib/idioma"

const T = {
  es: { agrupacion: "Agrupación", resultado: "resultado", resultados: "resultados", anio: "Año", todos: "Todos", sinFecha: "Sin fecha", quitar: "Quitar filtros" },
  en: { agrupacion: "Group", resultado: "result", resultados: "results", anio: "Year", todos: "All", sinFecha: "Undated", quitar: "Clear filters" },
}

// Filtros de la galería: agrupaciones (se pueden marcar varias) y año.
// Mismo estilo que los botones de asunto y los campos del formulario de contacto
// (.chip y .contact-input en globals.css).

type Props = {
  opcionesAgrupacion: { nombre: string; cantidad: number }[]
  seleccionadas: string[]
  onCambiarSeleccionadas: (valor: string[]) => void
  opcionesAnio: string[]
  anio: string
  onCambiarAnio: (valor: string) => void
  hayFiltros: boolean
  onQuitarFiltros: () => void
}

export function FiltrosGaleria({
  opcionesAgrupacion,
  seleccionadas,
  onCambiarSeleccionadas,
  opcionesAnio,
  anio,
  onCambiarAnio,
  hayFiltros,
  onQuitarFiltros,
}: Props) {
  const t = T[useIdioma()]
  function alternar(nombre: string) {
    onCambiarSeleccionadas(
      seleccionadas.includes(nombre)
        ? seleccionadas.filter((a) => a !== nombre)
        : [...seleccionadas, nombre]
    )
  }

  return (
    <div className="gallery-filters">
      {/* Agrupaciones */}
      {opcionesAgrupacion.length > 0 && (
        <fieldset>
          <legend className="contact-label mb-2">{t.agrupacion}</legend>
          <div className="flex flex-wrap gap-2">
            {opcionesAgrupacion.map(({ nombre, cantidad }) => {
              const activa = seleccionadas.includes(nombre)
              return (
                <button
                  key={nombre}
                  type="button"
                  aria-pressed={activa}
                  onClick={() => alternar(nombre)}
                  className="chip"
                >
                  {nombre}
                  <span className="chip-count">
                    {cantidad}
                    <span className="sr-only"> {cantidad === 1 ? t.resultado : t.resultados}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </fieldset>
      )}

      {/* Año + quitar filtros */}
      <div className="flex flex-wrap items-end gap-4">
        <div className="contact-field">
          <label htmlFor="galeria-anio" className="contact-label">{t.anio}</label>
          <select
            id="galeria-anio"
            value={anio}
            onChange={(e) => onCambiarAnio(e.target.value)}
            className="contact-input gallery-select"
          >
            <option value="">{t.todos}</option>
            {opcionesAnio.map((valor) => (
              <option key={valor} value={valor}>
                {valor === SIN_FECHA ? t.sinFecha : valor}
              </option>
            ))}
          </select>
        </div>

        {hayFiltros && (
          <button type="button" onClick={onQuitarFiltros} className="text-link gallery-clear">
            {t.quitar}
          </button>
        )}
      </div>
    </div>
  )
}
