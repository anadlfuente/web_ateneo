"use client"

// Piezas pequeñas del editor de contenidos: etiquetas, ayudas, interruptor,
// botones de icono y anuncios para lectores de pantalla.

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react"

export const claseControl =
  "w-full min-h-11 rounded-[0.625rem] border border-foreground/30 bg-[var(--surface)] px-3 py-2 text-foreground " +
  "placeholder:text-foreground/45 hover:border-foreground/55 " +
  "focus-visible:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

export const claseBotonIcono =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-foreground/80 " +
  "hover:bg-foreground/[0.07] hover:text-foreground disabled:pointer-events-none disabled:opacity-30 " +
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground"

export const claseBotonSuave =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-foreground/25 bg-[var(--surface)] px-3 text-sm font-semibold " +
  "hover:border-foreground/60 hover:bg-foreground/[0.03] disabled:opacity-50 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

/** Etiqueta + ayuda de un campo, enlazadas por id. */
export function Rotulo({ id, etiqueta, ayuda, como = "label" }: { id: string; etiqueta: string; ayuda?: string; como?: "label" | "legend" | "p" }) {
  const texto = <span className="block font-semibold leading-snug">{etiqueta}</span>
  return (
    <>
      {como === "label" ? <label htmlFor={id}>{texto}</label> : como === "legend" ? <legend>{texto}</legend> : <p id={`${id}-rotulo`}>{texto}</p>}
      {ayuda && <p id={`${id}-ayuda`} className="mt-0.5 text-sm leading-snug text-foreground/65">{ayuda}</p>}
    </>
  )
}

/** Interruptor sí/no accesible (role="switch"). */
export function Interruptor({ id, etiqueta, ayuda, valor, onCambio }: { id: string; etiqueta: string; ayuda?: string; valor: boolean; onCambio: (v: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label htmlFor={id} className="block font-semibold leading-snug">{etiqueta}</label>
        {ayuda && <p id={`${id}-ayuda`} className="mt-0.5 text-sm text-foreground/65">{ayuda}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={valor}
        aria-describedby={ayuda ? `${id}-ayuda` : undefined}
        onClick={() => onCambio(!valor)}
        className="cms-interruptor"
      >
        <span className="sr-only">{valor ? "Sí" : "No"}</span>
      </button>
    </div>
  )
}

// ── Anuncios para lectores de pantalla ("Movido a la posición 2", "Guardado") ──
const ContextoAnuncio = createContext<(texto: string) => void>(() => {})
export const useAnunciar = () => useContext(ContextoAnuncio)

export function ProveedorAnuncios({ children }: { children: ReactNode }) {
  const [texto, setTexto] = useState("")
  const turno = useRef(0)
  const anunciar = useCallback((t: string) => {
    // Vaciar y volver a poner hace que se lea aunque el texto se repita
    const mio = ++turno.current
    setTexto("")
    requestAnimationFrame(() => mio === turno.current && setTexto(t))
  }, [])
  return (
    <ContextoAnuncio.Provider value={anunciar}>
      {children}
      <p className="sr-only" role="status" aria-live="polite">{texto}</p>
    </ContextoAnuncio.Provider>
  )
}

/** Mueve el foco a un elemento por id en el siguiente fotograma (tras reordenar). */
export function enfocar(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus())
}
