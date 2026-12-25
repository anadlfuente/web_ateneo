"use client"

// Panel: «Versión en inglés» de una noticia o un evento.
// Cada campo enseña debajo el texto en español como referencia. Lo que se deja
// vacío se ve en español en la web inglesa. Se guarda con el botón de guardar
// de la noticia o del evento (no tiene botón propio).

import { Campo, claseCampo } from "@/components/admin/campos"
import type { TextosBloque, Traduccion } from "@/lib/admin-traducciones"

export type CampoIngles = {
  clave: keyof Omit<Traduccion, "bloques">
  etiqueta: string
  espanol: string
  largo?: boolean
}

/** Un bloque del cuerpo en español y qué textos tiene que se pueden traducir. */
export type BloqueIngles = { titulo: string; textos: { clave: keyof TextosBloque; etiqueta: string; espanol: string; largo?: boolean }[] }

type Props = {
  valor: Traduccion
  alCambiar: (t: Traduccion) => void
  campos: CampoIngles[]
  bloques?: BloqueIngles[]
  errores?: Record<string, string>
  abierta?: boolean
}

function Referencia({ texto }: { texto?: string }) {
  // Si un bloque llega sin texto, no se enseña la referencia (en vez de romper la página)
  if (!texto?.trim()) return null
  return (
    <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">
      <span className="font-semibold">En español:</span> {texto}
    </p>
  )
}

export function SeccionIngles({ valor, alCambiar, campos, bloques = [], errores = {}, abierta = false }: Props) {
  const cambiarBloque = (i: number, clave: keyof TextosBloque, texto: string) => {
    const lista = [...(valor.bloques ?? [])]
    while (lista.length <= i) lista.push({})
    lista[i] = { ...lista[i], [clave]: texto }
    alCambiar({ ...valor, bloques: lista })
  }

  return (
    <details open={abierta} className="group rounded-2xl bg-white p-6 shadow-sm">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-xl font-bold">
        <span>Versión en inglés (opcional)</span>
        <span aria-hidden="true" className="text-base transition-transform group-open:rotate-180">▾</span>
      </summary>
      <div className="mt-4 space-y-5">
        <p className="text-sm text-muted-foreground">
          Lo que escribas aquí se ve en la web en inglés (/en/). Lo que dejes vacío se verá en español.
          Las fotos, fechas y enlaces son los mismos que en español.
        </p>

        {campos.map((c) => (
          <div key={c.clave}>
            <Campo id={`en-${c.clave}`} etiqueta={c.etiqueta} error={errores[c.clave]}>
              {(p) =>
                c.largo ? (
                  <textarea {...p} lang="en" rows={4} className={claseCampo} value={valor[c.clave] ?? ""} onChange={(ev) => alCambiar({ ...valor, [c.clave]: ev.target.value })} />
                ) : (
                  <input {...p} lang="en" className={claseCampo} value={valor[c.clave] ?? ""} onChange={(ev) => alCambiar({ ...valor, [c.clave]: ev.target.value })} />
                )
              }
            </Campo>
            <Referencia texto={c.espanol} />
          </div>
        ))}

        {bloques.length > 0 && (
          <fieldset className="space-y-5 border-t border-border pt-5">
            <legend className="mb-1 font-semibold">Cuerpo de la noticia, bloque a bloque</legend>
            <p className="text-sm text-muted-foreground">
              Va en el mismo orden que en español. Si mueves o borras bloques en español, revisa esta parte.
            </p>
            {bloques.map((b, i) => (
              <div key={i} className="space-y-3 rounded-xl border border-border p-4">
                <p className="text-sm font-semibold">{b.titulo}</p>
                {b.textos.map((t) => (
                  <div key={t.clave}>
                    <Campo id={`en-bloque-${i}-${t.clave}`} etiqueta={t.etiqueta} error={errores[`bloques.${i}`]}>
                      {(p) =>
                        t.largo ? (
                          <textarea {...p} lang="en" rows={4} className={claseCampo} value={valor.bloques?.[i]?.[t.clave] ?? ""} onChange={(ev) => cambiarBloque(i, t.clave, ev.target.value)} />
                        ) : (
                          <input {...p} lang="en" className={claseCampo} value={valor.bloques?.[i]?.[t.clave] ?? ""} onChange={(ev) => cambiarBloque(i, t.clave, ev.target.value)} />
                        )
                      }
                    </Campo>
                    <Referencia texto={t.espanol} />
                  </div>
                ))}
              </div>
            ))}
          </fieldset>
        )}
      </div>
    </details>
  )
}
