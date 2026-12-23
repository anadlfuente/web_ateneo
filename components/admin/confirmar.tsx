"use client"

// Segunda confirmación del panel: antes de publicar, borrar, restablecer o descartar
// se abre este diálogo, y la acción solo ocurre si se pulsa su botón.
//
//   const confirmar = useConfirmar()
//   if (!(await confirmar({ titulo: "¿Borrar la noticia?", accion: "Borrar", peligro: true }))) return

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { AlertTriangle, CircleHelp } from "lucide-react"

export type PeticionConfirmar = {
  titulo: string
  texto?: ReactNode
  accion: string          // el texto del botón: "Borrar", "Publicar"…
  cancelar?: string
  peligro?: boolean       // borrar y restablecer: botón rojo
}

type Abierta = PeticionConfirmar & { responder: (si: boolean) => void }

const ContextoConfirmar = createContext<(p: PeticionConfirmar) => Promise<boolean>>(async () => false)
export const useConfirmar = () => useContext(ContextoConfirmar)

export function ProveedorConfirmar({ children }: { children: ReactNode }) {
  const [abierta, setAbierta] = useState<Abierta | null>(null)
  const dialogo = useRef<HTMLDialogElement>(null)
  const botonCancelar = useRef<HTMLButtonElement>(null)

  const confirmar = useCallback(
    (p: PeticionConfirmar) =>
      new Promise<boolean>((resolver) => {
        setAbierta({ ...p, responder: resolver })
      }),
    [],
  )

  useEffect(() => {
    const d = dialogo.current
    if (!d) return
    if (abierta && !d.open) {
      d.showModal()
      // Lo que se enfoca primero es "Cancelar": un Enter sin pensar no borra nada
      botonCancelar.current?.focus()
    }
    if (!abierta && d.open) d.close()
  }, [abierta])

  function responder(si: boolean) {
    abierta?.responder(si)
    setAbierta(null)
  }

  const Icono = abierta?.peligro ? AlertTriangle : CircleHelp

  return (
    <ContextoConfirmar.Provider value={confirmar}>
      {children}
      <dialog
        ref={dialogo}
        className={`cms-confirmar ${abierta?.peligro ? "is-peligro" : ""}`}
        aria-labelledby="cms-confirmar-titulo"
        aria-describedby={abierta?.texto ? "cms-confirmar-texto" : undefined}
        // Esc cierra el diálogo: cuenta como "Cancelar"
        onCancel={(e) => {
          e.preventDefault()
          responder(false)
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) responder(false)
        }}
      >
        {abierta && (
          <div className="cms-confirmar-cuerpo">
            <span className="cms-confirmar-icono" aria-hidden="true">
              <Icono className="h-6 w-6" />
            </span>
            <h2 id="cms-confirmar-titulo">{abierta.titulo}</h2>
            {abierta.texto && (
              <div id="cms-confirmar-texto" className="cms-confirmar-texto">
                {abierta.texto}
              </div>
            )}
            <div className="cms-confirmar-botones">
              <button ref={botonCancelar} type="button" className="cms-confirmar-no" onClick={() => responder(false)}>
                {abierta.cancelar ?? "Cancelar"}
              </button>
              <button type="button" className="cms-confirmar-si" onClick={() => responder(true)}>
                {abierta.accion}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </ContextoConfirmar.Provider>
  )
}
