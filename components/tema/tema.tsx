"use client"

// Modo claro / oscuro de la web y del panel.
// - Al entrar, la web se ve SIEMPRE en modo claro (no se sigue el ajuste del sistema).
// - El modo oscuro solo se activa con el botón (sol / luna).
// - La elección dura mientras dura la visita (sessionStorage): sirve al cambiar de
//   página o recargar, y al volver otro día se empieza de nuevo en claro.
// - ScriptTema va en el <head> y pone el modo antes de pintar, sin parpadeo.

import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"

const CLAVE = "ateneo-tema"
type Tema = "claro" | "oscuro"

const CODIGO_INICIAL = `(function(){try{localStorage.removeItem("${CLAVE}");document.documentElement.dataset.tema=sessionStorage.getItem("${CLAVE}")==="oscuro"?"oscuro":"claro"}catch(e){document.documentElement.dataset.tema="claro"}})()`

export function ScriptTema() {
  return <script dangerouslySetInnerHTML={{ __html: CODIGO_INICIAL }} />
}

function temaActual(): Tema {
  return document.documentElement.dataset.tema === "oscuro" ? "oscuro" : "claro"
}

const TEXTOS = {
  es: { aOscuro: "Activar modo oscuro", aClaro: "Activar modo claro" },
  en: { aOscuro: "Switch to dark mode", aClaro: "Switch to light mode" },
}

export function BotonTema({ idioma = "es", conTexto = false, className = "" }: { idioma?: "es" | "en"; conTexto?: boolean; className?: string }) {
  const [tema, setTema] = useState<Tema | null>(null)
  useEffect(() => setTema(temaActual()), [])
  const t = TEXTOS[idioma]

  const cambiar = () => {
    const nuevo: Tema = temaActual() === "oscuro" ? "claro" : "oscuro"
    document.documentElement.dataset.tema = nuevo
    try {
      sessionStorage.setItem(CLAVE, nuevo)
    } catch {}
    setTema(nuevo)
  }

  const oscuro = tema === "oscuro"
  const etiqueta = oscuro ? t.aClaro : t.aOscuro
  return (
    <button
      type="button"
      onClick={cambiar}
      aria-label={conTexto ? undefined : etiqueta}
      title={etiqueta}
      className={`boton-tema ${conTexto ? "gap-2 px-3" : ""} ${className}`}
    >
      {/* Antes de saber el modo (primer pintado) se enseña la luna: se entra en claro */}
      {oscuro ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
      {conTexto && <span>{etiqueta}</span>}
    </button>
  )
}
