"use client"

// Secciones de una página (bloques): añadir de una lista de tipos, ocultar
// sin borrar, ordenar, duplicar y quitar (con deshacer).
// Los tipos están en lib/cms/bloques.ts.

import { useState } from "react"
import { ArrowDown, ArrowUp, ChevronDown, Copy, Eye, EyeOff, Plus, Trash2, Undo2, X } from "lucide-react"
import { EditorCampos, esObjeto } from "@/components/admin/cms/editor-campos"
import { claseBotonIcono, claseBotonSuave, enfocar, useAnunciar } from "@/components/admin/cms/controles"
import { useConfirmar } from "@/components/admin/confirmar"
import { TIPOS_BLOQUE, crearBloque } from "@/lib/cms/bloques"
import { combinar, nuevoId, type Bloque, type Campo } from "@/lib/cms/esquema"
import { BLOQUES_EN, COMUNES_BLOQUE } from "@/lib/cms/ingles"
import { quitarComunes, useIdiomaEdicion } from "@/components/admin/cms/idioma-edicion"

type CampoTipoBloques = Extract<Campo, { tipo: "bloques" }>
type Props = { campo: CampoTipoBloques; valor: unknown[]; onCambio: (v: Bloque[]) => void; id: string }

const comoBloque = (v: unknown): Bloque | null =>
  esObjeto(v) && typeof v.tipo === "string" && typeof v.id === "string"
    ? { id: v.id, tipo: v.tipo, visible: v.visible !== false, datos: esObjeto(v.datos) ? v.datos : {} }
    : null

/** Nombre corto de un bloque para el listado: su título o lo primero que tenga. */
function resumen(b: Bloque): string {
  const d = b.datos
  const t = [d.titulo, d.marca, d.mensaje].find((x) => typeof x === "string" && x.trim()) as string | undefined
  return t ? t.replace(/\*\*|\[|\]/g, "").trim() : ""
}

export function CampoBloques({ campo, valor, onCambio, id }: Props) {
  const anunciar = useAnunciar()
  const confirmar = useConfirmar()
  const lista = valor.map(comoBloque).filter((b): b is Bloque => b !== null)
  const [abierto, setAbierto] = useState<string | null>(null)
  const [eligiendo, setEligiendo] = useState(false)
  const [borrado, setBorrado] = useState<{ b: Bloque; i: number } | null>(null)
  // En la versión inglesa: sin los campos comunes (se toman del bloque en español
  // con el mismo id) y las secciones nuevas empiezan con el texto en inglés
  const enIngles = useIdiomaEdicion() === "en"
  const camposDe = (tipo: string) => {
    const t = TIPOS_BLOQUE[tipo]
    return t ? (enIngles ? quitarComunes(t.campos, COMUNES_BLOQUE[tipo]) : t.campos) : []
  }
  const inicialDe = (tipo: string) => (enIngles ? BLOQUES_EN[tipo] : undefined) ?? TIPOS_BLOQUE[tipo]?.porDefecto ?? {}

  const nombreTipo = (b: Bloque) => TIPOS_BLOQUE[b.tipo]?.nombre ?? b.tipo
  const etiqueta = (b: Bloque) => (resumen(b) ? `${nombreTipo(b)}: ${resumen(b)}` : nombreTipo(b))
  const cambiar = (i: number, b: Bloque) => onCambio(lista.map((x, j) => (j === i ? b : x)))

  function mover(i: number, d: number) {
    const nueva = [...lista]
    ;[nueva[i], nueva[i + d]] = [nueva[i + d], nueva[i]]
    onCambio(nueva)
    anunciar(`«${etiqueta(lista[i])}» pasa a la posición ${i + d + 1} de ${nueva.length}.`)
    enfocar(`${id}-${lista[i].id}-${d < 0 ? "subir" : "bajar"}`)
  }

  function alternarVisible(i: number) {
    const b = lista[i]
    cambiar(i, { ...b, visible: !b.visible })
    anunciar(b.visible ? `«${etiqueta(b)}» oculta: no se verá en la web.` : `«${etiqueta(b)}» visible en la web.`)
  }

  function duplicar(i: number) {
    const b = lista[i]
    const copia: Bloque = { ...structuredClone(b), id: nuevoId() }
    onCambio([...lista.slice(0, i + 1), copia, ...lista.slice(i + 1)])
    setAbierto(copia.id)
    anunciar(`Copia de «${etiqueta(b)}» creada debajo.`)
  }

  async function quitar(i: number) {
    const si = await confirmar({
      titulo: `¿Quitar la sección «${etiqueta(lista[i])}»?`,
      texto: "Si solo quieres que no se vea, usa el ojo para ocultarla. Hasta que publiques puedes deshacerlo.",
      accion: "Quitar sección",
      peligro: true,
    })
    if (!si) return
    setBorrado({ b: lista[i], i })
    onCambio(lista.filter((_, j) => j !== i))
    anunciar(`Se ha quitado «${etiqueta(lista[i])}». Puedes deshacerlo.`)
    enfocar(`${id}-deshacer`)
  }

  function deshacer() {
    if (!borrado) return
    const nueva = [...lista]
    nueva.splice(borrado.i, 0, borrado.b)
    onCambio(nueva)
    anunciar(`Se ha recuperado «${etiqueta(borrado.b)}».`)
    setBorrado(null)
  }

  function añadir(tipo: string) {
    const b = crearBloque(tipo, enIngles ? BLOQUES_EN[tipo] : undefined)
    onCambio([...lista, b])
    setAbierto(b.id)
    setEligiendo(false)
    setBorrado(null)
    anunciar(`Sección «${TIPOS_BLOQUE[tipo]?.nombre}» añadida al final. Rellena su contenido.`)
    enfocar(`${id}-${b.id}-abrir`)
  }

  const tiposDisponibles = campo.tipos.map((t) => TIPOS_BLOQUE[t]).filter(Boolean)

  return (
    <fieldset className="cms-lista">
      <legend className="cms-grupo-titulo">
        {campo.etiqueta}
        <span className="cms-contador">{lista.length}</span>
      </legend>
      {campo.ayuda && <p className="-mt-1 mb-3 text-sm text-foreground/65">{campo.ayuda}</p>}

      {lista.length === 0 && <p className="cms-vacio">No hay secciones. Pulsa «Añadir sección» para crear la primera.</p>}

      {/* Las secciones son una secuencia: el número es su orden en la página */}
      <ol className="space-y-2">
        {lista.map((b, i) => {
          const tipo = TIPOS_BLOQUE[b.tipo]
          const estaAbierto = abierto === b.id
          const nombre = etiqueta(b)
          return (
            <li key={b.id} className={`cms-elemento ${estaAbierto ? "is-abierto" : ""} ${b.visible ? "" : "is-oculto"}`}>
              <div className="cms-elemento-cabecera">
                <button
                  id={`${id}-${b.id}-abrir`}
                  type="button"
                  aria-expanded={estaAbierto}
                  aria-controls={`${id}-${b.id}-cuerpo`}
                  onClick={() => setAbierto(estaAbierto ? null : b.id)}
                  className="cms-elemento-titulo"
                >
                  <span className="cms-elemento-numero" aria-hidden="true">{i + 1}</span>
                  <span className="min-w-0">
                    <span className="block truncate">{nombreTipo(b)}</span>
                    {resumen(b) && <span className="block truncate text-sm font-normal text-foreground/65">{resumen(b)}</span>}
                  </span>
                  {!b.visible && <span className="cms-etiqueta-oculta">Oculta</span>}
                  <ChevronDown className="cms-elemento-flecha h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
                <div className="flex items-center">
                  <button
                    type="button"
                    className={claseBotonIcono}
                    onClick={() => alternarVisible(i)}
                    aria-pressed={!b.visible}
                    aria-label={`Ocultar ${nombre}`}
                    title={b.visible ? "Ocultar en la web" : "Mostrar en la web"}
                  >
                    {b.visible ? <Eye className="h-4 w-4" aria-hidden="true" /> : <EyeOff className="h-4 w-4" aria-hidden="true" />}
                  </button>
                  <button id={`${id}-${b.id}-subir`} type="button" className={claseBotonIcono} disabled={i === 0} onClick={() => mover(i, -1)} aria-label={`Subir ${nombre}`} title="Subir">
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button id={`${id}-${b.id}-bajar`} type="button" className={claseBotonIcono} disabled={i === lista.length - 1} onClick={() => mover(i, 1)} aria-label={`Bajar ${nombre}`} title="Bajar">
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  {!tipo?.unico && (
                    <button type="button" className={claseBotonIcono} onClick={() => duplicar(i)} aria-label={`Duplicar ${nombre}`} title="Duplicar">
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                  <button type="button" className={`${claseBotonIcono} hover:text-error`} onClick={() => quitar(i)} aria-label={`Quitar ${nombre}`} title="Quitar">
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {estaAbierto && (
                <div id={`${id}-${b.id}-cuerpo`} className="cms-elemento-cuerpo">
                  {tipo?.descripcion && <p className="mb-4 text-sm text-foreground/65">{tipo.descripcion}</p>}
                  {tipo && camposDe(b.tipo).length > 0 ? (
                    <EditorCampos
                      campos={camposDe(b.tipo)}
                      valor={combinar(inicialDe(b.tipo), b.datos)}
                      onCambio={(datos) => cambiar(i, { ...b, datos })}
                      prefijo={`${id}-${b.id}`}
                    />
                  ) : (
                    <p className="cms-vacio">Esta sección no tiene nada que rellenar aquí.</p>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ol>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          id={`${id}-anadir`}
          type="button"
          className={claseBotonSuave}
          aria-expanded={eligiendo}
          aria-controls={`${id}-tipos`}
          onClick={() => setEligiendo((e) => !e)}
        >
          {eligiendo ? <X className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
          {eligiendo ? "Cancelar" : "Añadir sección"}
        </button>
        {borrado && (
          <button id={`${id}-deshacer`} type="button" className={`${claseBotonSuave} border-dashed`} onClick={deshacer}>
            <Undo2 className="h-4 w-4" aria-hidden="true" /> Deshacer: recuperar «{etiqueta(borrado.b)}»
          </button>
        )}
      </div>

      {eligiendo && (
        <div id={`${id}-tipos`} className="cms-tipos" role="group" aria-label="Elige qué sección añadir">
          {tiposDisponibles.map((t) => {
            const yaEsta = t.unico && lista.some((b) => b.tipo === t.tipo)
            return (
              <button key={t.tipo} type="button" disabled={yaEsta} onClick={() => añadir(t.tipo)} className="cms-tipo">
                <span className="cms-tipo-nombre">{t.nombre}</span>
                <span className="cms-tipo-descripcion">{yaEsta ? "Ya está en la página: solo puede haber una." : t.descripcion}</span>
              </button>
            )
          })}
        </div>
      )}
    </fieldset>
  )
}
