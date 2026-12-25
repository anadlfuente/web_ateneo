"use client"

// Editor del cuerpo de la noticia: una lista de bloques (párrafos, subtítulos, fotos,
// citas, botones, vídeos y PDF) que se pueden añadir, quitar y reordenar con los botones Subir / Bajar.

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react"
import { useConfirmar } from "@/components/admin/confirmar"
import { EditorTexto } from "@/components/admin/cms/editor-texto"
import { idYoutube, type BloqueContenido, type LadoMedio, type TamanoMedio } from "@/lib/noticias"
import { Campo, claseCampo, claseBotonSecundario } from "@/components/admin/campos"
import { CampoFoto } from "@/components/admin/campo-foto"
import { CampoPdf } from "@/components/admin/campo-pdf"

type Tipo = BloqueContenido["tipo"]

const NOMBRES: Record<Tipo, string> = {
  parrafo: "Párrafo",
  subtitulo: "Subtítulo",
  imagen: "Foto",
  cita: "Cita destacada",
  enlace: "Botón con enlace",
  video: "Vídeo de YouTube",
  pdf: "PDF",
}

const NUEVO: Record<Tipo, () => BloqueContenido> = {
  parrafo: () => ({ tipo: "parrafo", texto: "" }),
  subtitulo: () => ({ tipo: "subtitulo", texto: "" }),
  imagen: () => ({ tipo: "imagen", src: "", alt: "" }),
  video: () => ({ tipo: "video", id: "", titulo: "" }),
  pdf: () => ({ tipo: "pdf", src: "", titulo: "" }),
  cita: () => ({ tipo: "cita", texto: "" }),
  enlace: () => ({ tipo: "enlace", url: "https://", texto: "" }),
}

const TAMANOS: { valor: TamanoMedio; texto: string }[] = [
  { valor: "pequena", texto: "Pequeña" },
  { valor: "mediana", texto: "Mediana" },
  { valor: "grande", texto: "Grande" },
  { valor: "completa", texto: "Todo el ancho" },
]

const LADOS: { valor: LadoMedio; texto: string }[] = [
  { valor: "izquierda", texto: "Izquierda, con el texto alrededor" },
  { valor: "derecha", texto: "Derecha, con el texto alrededor" },
  { valor: "centro", texto: "En el centro, sin texto a los lados" },
]

type Props = {
  bloques: BloqueContenido[]
  alCambiar: (bloques: BloqueContenido[]) => void
  errores: Record<string, string>
  alAnunciar: (texto: string) => void   // mensaje para lectores de pantalla
}

type PropsTamano = {
  id: string
  nombre: "la foto" | "el vídeo" | "el PDF"
  tamano?: TamanoMedio
  lado?: LadoMedio
  alCambiar: (cambios: Record<string, string>) => void
}

// Tamaño y posición de una foto, un vídeo o un PDF del cuerpo
function TamanoYPosicion({ id, nombre, tamano = "completa", lado = "derecha", alCambiar }: PropsTamano) {
  const de = nombre === "la foto" ? "de la foto" : nombre.replace("el ", "del ")
  const pronombre = nombre === "la foto" ? "La" : "Lo"
  return (
    <>
      <fieldset>
        <legend className="mb-1 font-semibold">Tamaño {de}</legend>
        <div className="flex flex-wrap gap-x-6">
          {TAMANOS.map((t) => (
            <label key={t.valor} className="flex min-h-11 items-center gap-2">
              <input
                type="radio"
                name={`${id}-tamano`}
                className="h-5 w-5"
                checked={tamano === t.valor}
                onChange={() => alCambiar({ tamano: t.valor, lado })}
              />
              {t.texto}
            </label>
          ))}
        </div>
      </fieldset>

      {tamano !== "completa" && (
        <fieldset aria-describedby={`${id}-lado-ayuda`}>
          <legend className="mb-1 font-semibold">Posición {de}</legend>
          <p id={`${id}-lado-ayuda`} className="mb-1 text-sm text-muted-foreground">
            {pronombre} rodea el texto que va después: coloca {nombre} justo antes del párrafo con «Subir» y «Bajar». En el móvil siempre ocupa todo el ancho.
          </p>
          <div className="flex flex-wrap gap-x-6">
            {LADOS.map((l) => (
              <label key={l.valor} className="flex min-h-11 items-center gap-2">
                <input
                  type="radio"
                  name={`${id}-lado`}
                  className="h-5 w-5"
                  checked={lado === l.valor}
                  onChange={() => alCambiar({ lado: l.valor })}
                />
                {l.texto}
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </>
  )
}

// Pone el foco en el primer elemento de la lista que exista y no esté desactivado
function enfocar(...ids: string[]) {
  requestAnimationFrame(() => {
    for (const id of ids) {
      const el = document.getElementById(id) as HTMLButtonElement | null
      if (el && !el.disabled) {
        el.focus()
        return
      }
    }
  })
}

export function EditorBloques({ bloques, alCambiar, errores, alAnunciar }: Props) {
  function cambiar(i: number, cambios: Record<string, string>) {
    alCambiar(bloques.map((b, j) => (j === i ? ({ ...b, ...cambios } as BloqueContenido) : b)))
  }

  function mover(i: number, paso: -1 | 1) {
    const j = i + paso
    if (j < 0 || j >= bloques.length) return
    const copia = [...bloques]
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
    alCambiar(copia)
    alAnunciar(`${NOMBRES[bloques[i].tipo]} movido a la posición ${j + 1} de ${bloques.length}.`)
    enfocar(`bloque-${j}-${paso < 0 ? "subir" : "bajar"}`, `bloque-${j}-${paso < 0 ? "bajar" : "subir"}`)
  }

  const confirmar = useConfirmar()

  async function quitar(i: number) {
    const b = bloques[i]
    const vacio = JSON.stringify(b) === JSON.stringify(NUEVO[b.tipo]())
    if (!vacio && !(await confirmar({ titulo: `¿Quitar el bloque ${i + 1} (${NOMBRES[b.tipo].toLowerCase()})?`, texto: "Se pierde su contenido al guardar la noticia.", accion: "Quitar", peligro: true }))) return
    alCambiar(bloques.filter((_, j) => j !== i))
    alAnunciar(`Bloque ${i + 1} quitado.`)
    enfocar(`bloque-${Math.min(i, bloques.length - 2)}-campo`, "anadir-parrafo")
  }

  function agregar(tipo: Tipo) {
    alCambiar([...bloques, NUEVO[tipo]()])
    alAnunciar(`${NOMBRES[tipo]} añadido al final.`)
    enfocar(`bloque-${bloques.length}-campo`)
  }

  return (
    <div className="space-y-4">
      {bloques.length === 0 && (
        <p className="text-sm text-muted-foreground">La noticia todavía no tiene texto. Añade un párrafo con los botones de abajo.</p>
      )}

      <ol className="space-y-4">
        {bloques.map((b, i) => {
          const id = `bloque-${i}`
          const error = errores[`contenido.${i}`]

          return (
            <li key={i}>
              <fieldset className={`rounded-xl border bg-white p-4 ${error ? "border-2 border-error" : "border-foreground/30"}`}>
                <legend className="px-1 font-bold">{i + 1}. {NOMBRES[b.tipo]}</legend>

                <div className="space-y-3">
                  {b.tipo === "parrafo" && (
                    <div>
                      <p id={`${id}-campo-rotulo`} className="mb-1 block font-semibold">Texto</p>
                      <p id={`${id}-campo-ayuda`} className="mb-1 text-sm text-muted-foreground">
                        Usa los botones para la negrita, la cursiva y los enlaces. Para otro párrafo, añade otro bloque.
                      </p>
                      <EditorTexto
                        id={`${id}-campo`}
                        modo="parrafo"
                        valor={b.texto}
                        onCambio={(v) => cambiar(i, { texto: String(v) })}
                        etiquetadoPor={`${id}-campo-rotulo`}
                        describe={[`${id}-campo-ayuda`, error && `${id}-campo-error`].filter(Boolean).join(" ")}
                        filas={4}
                      />
                      {error && <p id={`${id}-campo-error`} className="mt-1 text-sm font-semibold text-error">{error}</p>}
                    </div>
                  )}

                  {b.tipo === "subtitulo" && (
                    <Campo id={`${id}-campo`} etiqueta="Texto del subtítulo" error={error}>
                      {(p) => (
                        <input {...p} className={claseCampo} value={b.texto} onChange={(e) => cambiar(i, { texto: e.target.value })} />
                      )}
                    </Campo>
                  )}

                  {b.tipo === "cita" && (
                    <>
                      <Campo id={`${id}-campo`} etiqueta="Frase destacada" ayuda="Sin comillas: se ponen solas." error={error}>
                        {(p) => (
                          <textarea {...p} rows={3} className={claseCampo} value={b.texto} onChange={(e) => cambiar(i, { texto: e.target.value })} />
                        )}
                      </Campo>
                      <Campo id={`${id}-autor`} etiqueta="Quién lo dice (opcional)">
                        {(p) => (
                          <input {...p} className={claseCampo} value={b.autor ?? ""} onChange={(e) => cambiar(i, { autor: e.target.value })} />
                        )}
                      </Campo>
                    </>
                  )}

                  {b.tipo === "enlace" && (
                    <>
                      <Campo id={`${id}-campo`} etiqueta="Dirección" ayuda="Tiene que empezar por https://" error={error}>
                        {(p) => (
                          <input {...p} type="url" inputMode="url" className={claseCampo} value={b.url} onChange={(e) => cambiar(i, { url: e.target.value })} />
                        )}
                      </Campo>
                      <Campo id={`${id}-texto`} etiqueta="Texto del botón" ayuda="Por ejemplo: «Ver puntos de venta en el mapa»">
                        {(p) => (
                          <input {...p} className={claseCampo} value={b.texto} onChange={(e) => cambiar(i, { texto: e.target.value })} />
                        )}
                      </Campo>
                    </>
                  )}

                  {b.tipo === "imagen" && (
                    <>
                      <CampoFoto id={`${id}-campo`} etiqueta="Foto" ruta={b.src} alCambiar={(ruta) => cambiar(i, { src: ruta })} error={error} />
                      {b.src && (
                        <>
                          <Campo
                            id={`${id}-alt`}
                            etiqueta="Descripción de la foto"
                            obligatorio
                            ayuda="Qué se ve en la foto, para quien no puede verla. Por ejemplo: «La Banda Sinfónica actuando en la plaza de Requejo»."
                          >
                            {(p) => (
                              <textarea {...p} rows={2} className={claseCampo} value={b.alt} onChange={(e) => cambiar(i, { alt: e.target.value })} />
                            )}
                          </Campo>
                          <Campo id={`${id}-pie`} etiqueta="Pie de foto (opcional)">
                            {(p) => (
                              <input {...p} className={claseCampo} value={b.pie ?? ""} onChange={(e) => cambiar(i, { pie: e.target.value })} />
                            )}
                          </Campo>

                          <TamanoYPosicion id={id} nombre="la foto" tamano={b.tamano} lado={b.lado} alCambiar={(c) => cambiar(i, c)} />
                        </>
                      )}
                    </>
                  )}

                  {b.tipo === "pdf" && (
                    <>
                      <CampoPdf
                        id={`${id}-campo`}
                        ruta={b.src}
                        // Si aún no tiene título, se propone el nombre del archivo
                        alCambiar={(ruta, nombre) => cambiar(i, { src: ruta, titulo: b.titulo || nombre })}
                        error={error}
                      />
                      {b.src && (
                        <>
                          <Campo id={`${id}-titulo`} etiqueta="Título del PDF" obligatorio ayuda="Se ve junto a los botones de abrir y descargar. Por ejemplo: «Programa del concierto de Santa Cecilia 2026».">
                            {(p) => (
                              <input {...p} className={claseCampo} value={b.titulo} onChange={(e) => cambiar(i, { titulo: e.target.value })} />
                            )}
                          </Campo>
                          <Campo id={`${id}-pie`} etiqueta="Pie del PDF (opcional)">
                            {(p) => (
                              <input {...p} className={claseCampo} value={b.pie ?? ""} onChange={(e) => cambiar(i, { pie: e.target.value })} />
                            )}
                          </Campo>
                          <TamanoYPosicion id={id} nombre="el PDF" tamano={b.tamano} lado={b.lado} alCambiar={(c) => cambiar(i, c)} />
                        </>
                      )}
                    </>
                  )}

                  {b.tipo === "video" && (
                    <>
                      <Campo
                        id={`${id}-campo`}
                        etiqueta="Enlace del vídeo de YouTube"
                        ayuda="Pega el enlace tal cual lo copias de YouTube (botón Compartir o barra de direcciones). Al pegarlo se queda solo el código del vídeo, por ejemplo «pwpK8ZQyvNo»."
                        error={error}
                      >
                        {(p) => (
                          <input
                            {...p}
                            inputMode="url"
                            className={claseCampo}
                            value={b.id}
                            onChange={(e) => cambiar(i, { id: idYoutube(e.target.value) ?? e.target.value.trim() })}
                          />
                        )}
                      </Campo>
                      <Campo
                        id={`${id}-titulo`}
                        etiqueta="Título del vídeo"
                        obligatorio
                        ayuda="Lo usan los lectores de pantalla para anunciar el vídeo. Por ejemplo: «La Banda Sinfónica en el concierto de Santa Cecilia 2026»."
                      >
                        {(p) => (
                          <input {...p} className={claseCampo} value={b.titulo} onChange={(e) => cambiar(i, { titulo: e.target.value })} />
                        )}
                      </Campo>
                      <Campo id={`${id}-pie`} etiqueta="Pie del vídeo (opcional)">
                        {(p) => (
                          <input {...p} className={claseCampo} value={b.pie ?? ""} onChange={(e) => cambiar(i, { pie: e.target.value })} />
                        )}
                      </Campo>
                      <TamanoYPosicion id={id} nombre="el vídeo" tamano={b.tamano} lado={b.lado} alCambiar={(c) => cambiar(i, c)} />
                    </>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" id={`${id}-subir`} onClick={() => mover(i, -1)} disabled={i === 0} className={claseBotonSecundario}>
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    Subir<span className="sr-only"> bloque {i + 1}</span>
                  </button>
                  <button
                    type="button"
                    id={`${id}-bajar`}
                    onClick={() => mover(i, 1)}
                    disabled={i === bloques.length - 1}
                    className={claseBotonSecundario}
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    Bajar<span className="sr-only"> bloque {i + 1}</span>
                  </button>
                  <button type="button" onClick={() => quitar(i)} className={`${claseBotonSecundario} border-error text-error`}>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Quitar<span className="sr-only"> bloque {i + 1}</span>
                  </button>
                </div>
              </fieldset>
            </li>
          )
        })}
      </ol>

      <div className="rounded-xl border border-dashed border-foreground/60 p-4">
        <p id="anadir-bloque" className="mb-2 text-sm font-semibold">Añadir al final:</p>
        <div role="group" aria-labelledby="anadir-bloque" className="flex flex-wrap gap-2">
          {(Object.keys(NOMBRES) as Tipo[]).map((tipo) => (
            <button key={tipo} type="button" id={`anadir-${tipo}`} onClick={() => agregar(tipo)} className={claseBotonSecundario}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {NOMBRES[tipo]}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}