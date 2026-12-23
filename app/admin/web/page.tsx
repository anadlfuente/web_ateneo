"use client"

// Contenido web: todas las partes editables, agrupadas, con su estado.
import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { useSesionAdmin } from "@/components/admin/sesion-admin"
import { PaginasNuevas } from "@/components/admin/cms/paginas-nuevas"
import { ErrorAdmin } from "@/lib/admin"
import { fechaCorta, resumenContenidos, type EstadoDocumento } from "@/lib/cms/admin"
import { DOCUMENTOS, GRUPOS } from "@/lib/cms/registro"

export default function ContenidoWebPage() {
  return (
    <Suspense>
      <ContenidoWeb />
    </Suspense>
  )
}

function ContenidoWeb() {
  const borrada = useSearchParams().get("borrada") === "1"
  const { sesionCaducada } = useSesionAdmin()
  const [estados, setEstados] = useState<Record<string, EstadoDocumento> | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    resumenContenidos()
      .then(setEstados)
      .catch((err) => {
        if (err instanceof ErrorAdmin && err.estado === 401) sesionCaducada()
        else setError("No se ha podido saber qué partes están editadas. Puedes editarlas igualmente.")
      })
  }, [sesionCaducada])

  return (
    <>
      <h1 className="cms-titulo">Contenido web</h1>
      <p className="mt-1 mb-8 max-w-[60ch] text-foreground/70">
        Elige qué parte de la web quieres cambiar. Lo que publiques se ve al momento; lo que no toques sigue como está.
      </p>
      {borrada && <p role="status" className="cms-aviso-panel cms-aviso-panel-ok">Página borrada. Si estaba en el menú, quita también ese enlace en «Cabecera y menú».</p>}
      {error && <p role="alert" className="cms-aviso-panel cms-aviso-panel-error">{error}</p>}

      <div className="space-y-10">
        {GRUPOS.map((grupo) => (
          <section key={grupo.id} aria-labelledby={`grupo-${grupo.id}`}>
            <h2 id={`grupo-${grupo.id}`} tabIndex={-1} className="cms-seccion-titulo">{grupo.titulo}</h2>
            <p className="mb-3 text-sm text-foreground/65">{grupo.descripcion}</p>
            {grupo.id === "nuevas" ? (
              <PaginasNuevas
                estados={estados}
                alBorrar={(clave) =>
                  setEstados((e) => {
                    if (!e) return e
                    const copia = { ...e }
                    delete copia[clave]
                    return copia
                  })
                }
              />
            ) : (
            <ul className="cms-listado">
              {DOCUMENTOS.filter((d) => d.grupo === grupo.id).map((doc) => {
                const estado = estados?.[doc.clave]
                return (
                  <li key={doc.clave}>
                    <Link href={`/admin/web/editar/?clave=${encodeURIComponent(doc.clave)}`} className="cms-listado-enlace">
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{doc.titulo}</span>
                        <span className="block text-sm text-foreground/65">{doc.descripcion}</span>
                      </span>
                      {estados && (
                        estado ? (
                          <span className="cms-estado cms-estado-editado">Editado · {fechaCorta(estado.actualizado_en)}</span>
                        ) : (
                          <span className="cms-estado">Original</span>
                        )
                      )}
                      <ChevronRight className="h-5 w-5 shrink-0 text-foreground/50" aria-hidden="true" />
                    </Link>
                  </li>
                )
              })}
            </ul>
            )}
          </section>
        ))}
      </div>
    </>
  )
}
