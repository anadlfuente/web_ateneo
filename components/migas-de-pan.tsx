"use client"

// Migas de pan: muestran dónde está la página dentro de la web.
// Uso:
//   <MigasDePan items={[{ nombre: "Banda Sinfónica", href: "/banda/historia" }, { nombre: "Directores" }]} />
// - "Inicio" se añade solo, no hace falta ponerlo.
// - El último elemento es la página actual: no lleva enlace (no hace falta poner href).
// - En vez de href se puede poner onClick (un botón), para volver atrás sin recargar.
import Link from "@/components/idioma/link"
import { useComun } from "@/lib/i18n"

interface Miga {
  nombre: string
  href?: string
  onClick?: () => void   // para volver atrás sin cambiar de página (p. ej. en la galería)
}

interface MigasDePanProps {
  items: Miga[]
}

export function MigasDePan({ items }: MigasDePanProps) {
  const c = useComun()
  const migas: Miga[] = [{ nombre: c.inicio, href: "/" }, ...items]

  return (
    <nav aria-label={c.migas} className="home-container pt-6">
      <ol className="flex flex-wrap items-center gap-2 text-sm">
        {migas.map((miga, i) => {
          const esUltima = i === migas.length - 1
          return (
            <li key={i} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true">/</span>}
              {esUltima || (!miga.href && !miga.onClick) ? (
                <span aria-current={esUltima ? "page" : undefined}>{miga.nombre}</span>
              ) : miga.onClick ? (
                <button type="button" onClick={miga.onClick} className="text-link py-px">
                  {miga.nombre}
                </button>
              ) : (
                <Link href={miga.href!} className="text-link py-px">
                  {miga.nombre}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}