"use client"

// Lista de elementos con los mismos campos (enlaces del menú, patrocinadores,
// vídeos, capítulos…): añadir, quitar (con deshacer), duplicar y ordenar.

import { useState } from "react"
import { ArrowDown, ArrowUp, ChevronDown, Copy, Plus, Trash2, Undo2 } from "lucide-react"
import { EditorCampos, esObjeto } from "@/components/admin/cms/editor-campos"
import { claseBotonIcono, claseBotonSuave, enfocar, useAnunciar } from "@/components/admin/cms/controles"
import { useConfirmar } from "@/components/admin/confirmar"
import { combinar, nuevoId, type Campo, type Datos } from "@/lib/cms/esquema"

type CampoTipoLista = Extract<Campo, { tipo: "lista" }>

type Props = { campo: CampoTipoLista; valor: unknown[]; onCambio: (v: unknown[]) => void; id: string }

/** Un elemento nuevo: si su plantilla lleva "id", se le da uno propio. */
function crear(nuevo: Record<string, unknown>): Datos {
  const el = structuredClone(nuevo)
  if ("id" in el && !el.id) el.id = "c" + nuevoId()
  return el
}

export function CampoLista({ campo, valor, onCambio, id }: Props) {
  const anunciar = useAnunciar()
  const confirmar = useConfirmar()
  const [abiertos, setAbiertos] = useState<Set<number>>(new Set())
  const [borrado, setBorrado] = useState<{ el: unknown; i: number } | null>(null)
  const lleno = campo.max !== undefined && valor.length >= campo.max
  const nombre = campo.elemento

  const elemento = (v: unknown): Datos => combinar(campo.nuevo as Datos, esObjeto(v) ? v : {})
  const titulo = (v: unknown, i: number) => {
    const t = campo.resumen ? elemento(v)[campo.resumen] : ""
    const s = typeof t === "number" ? String(t) : typeof t === "string" ? t.replace(/\*\*|\[|\]/g, "").trim() : ""
    return s || `${mayuscula(nombre)} ${i + 1}`
  }

  const alternar = (i: number) =>
    setAbiertos((a) => {
      const n = new Set(a)
      if (n.has(i)) n.delete(i)
      else n.add(i)
      return n
    })

  // Al reordenar o borrar, los índices de los abiertos cambian
  const remapear = (f: (i: number) => number | null) =>
    setAbiertos((a) => new Set([...a].map(f).filter((i): i is number => i !== null)))

  function mover(i: number, d: number) {
    const lista = [...valor]
    ;[lista[i], lista[i + d]] = [lista[i + d], lista[i]]
    onCambio(lista)
    remapear((j) => (j === i ? i + d : j === i + d ? i : j))
    anunciar(`«${titulo(valor[i], i)}» pasa a la posición ${i + d + 1} de ${lista.length}.`)
    enfocar(`${id}-${i + d}-${d < 0 ? "subir" : "bajar"}`)
  }

  function duplicar(i: number) {
    if (lleno) return
    const copia = structuredClone(valor[i]) as Datos
    if (esObjeto(copia) && "id" in copia) copia.id = "c" + nuevoId()
    onCambio([...valor.slice(0, i + 1), copia, ...valor.slice(i + 1)])
    remapear((j) => (j > i ? j + 1 : j))
    setAbiertos((a) => new Set(a).add(i + 1))
    anunciar(`Copia creada en la posición ${i + 2}.`)
  }

  async function quitar(i: number) {
    const si = await confirmar({
      titulo: `¿Quitar «${titulo(valor[i], i)}»?`,
      texto: "Desaparece de la lista. Hasta que publiques puedes deshacerlo.",
      accion: "Quitar",
      peligro: true,
    })
    if (!si) return
    setBorrado({ el: valor[i], i })
    onCambio(valor.filter((_, j) => j !== i))
    remapear((j) => (j === i ? null : j > i ? j - 1 : j))
    anunciar(`Se ha quitado «${titulo(valor[i], i)}». Puedes deshacerlo.`)
    enfocar(`${id}-deshacer`)
  }

  function deshacer() {
    if (!borrado) return
    const lista = [...valor]
    lista.splice(borrado.i, 0, borrado.el)
    onCambio(lista)
    remapear((j) => (j >= borrado.i ? j + 1 : j))
    anunciar(`Se ha recuperado «${titulo(borrado.el, borrado.i)}».`)
    setBorrado(null)
  }

  function añadir() {
    if (lleno) return
    onCambio([...valor, crear(campo.nuevo)])
    setAbiertos((a) => new Set(a).add(valor.length))
    setBorrado(null)
    anunciar(`Nuevo elemento al final de la lista, en la posición ${valor.length + 1}.`)
    enfocar(`${id}-${valor.length}-abrir`)
  }

  return (
    <fieldset className="cms-lista">
      <legend className="cms-grupo-titulo">
        {campo.etiqueta}
        <span className="cms-contador">{valor.length}{campo.max ? ` de ${campo.max}` : ""}</span>
      </legend>
      {campo.ayuda && <p className="-mt-1 mb-3 text-sm text-foreground/65">{campo.ayuda}</p>}

      {valor.length === 0 && <p className="cms-vacio">La lista está vacía. Pulsa «Añadir {nombre}» para empezar.</p>}

      <ol className="space-y-2">
        {valor.map((v, i) => {
          const abierto = abiertos.has(i)
          const nombreEl = titulo(v, i)
          return (
            <li key={i} className={`cms-elemento ${abierto ? "is-abierto" : ""}`}>
              <div className="cms-elemento-cabecera">
                <button
                  id={`${id}-${i}-abrir`}
                  type="button"
                  aria-expanded={abierto}
                  aria-controls={`${id}-${i}-cuerpo`}
                  onClick={() => alternar(i)}
                  className="cms-elemento-titulo"
                >
                  <span className="cms-elemento-numero" aria-hidden="true">{i + 1}</span>
                  <span className="truncate">{nombreEl}</span>
                  <ChevronDown className="cms-elemento-flecha h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
                <div className="flex items-center">
                  <button id={`${id}-${i}-subir`} type="button" className={claseBotonIcono} disabled={i === 0} onClick={() => mover(i, -1)} aria-label={`Subir ${nombreEl}`} title="Subir">
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button id={`${id}-${i}-bajar`} type="button" className={claseBotonIcono} disabled={i === valor.length - 1} onClick={() => mover(i, 1)} aria-label={`Bajar ${nombreEl}`} title="Bajar">
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button type="button" className={claseBotonIcono} disabled={lleno} onClick={() => duplicar(i)} aria-label={`Duplicar ${nombreEl}`} title="Duplicar">
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button type="button" className={`${claseBotonIcono} hover:text-error`} onClick={() => quitar(i)} aria-label={`Quitar ${nombreEl}`} title="Quitar">
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
              {abierto && (
                <div id={`${id}-${i}-cuerpo`} className="cms-elemento-cuerpo">
                  <EditorCampos campos={campo.campos} valor={elemento(v)} onCambio={(nv) => onCambio(valor.map((x, j) => (j === i ? nv : x)))} prefijo={`${id}-${i}`} />
                </div>
              )}
            </li>
          )
        })}
      </ol>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" className={claseBotonSuave} onClick={añadir} disabled={lleno}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Añadir {nombre}
        </button>
        {lleno && <span className="text-sm text-foreground/65">Has llegado al máximo de {campo.max}.</span>}
        {borrado && (
          <button id={`${id}-deshacer`} type="button" className={`${claseBotonSuave} border-dashed`} onClick={deshacer}>
            <Undo2 className="h-4 w-4" aria-hidden="true" /> Deshacer: recuperar «{titulo(borrado.el, borrado.i)}»
          </button>
        )}
      </div>
    </fieldset>
  )
}

const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
