"use client"

// Widget de la home para hacerse socio: una entrada de abono de temporada.
// Matriz verde con el precio (el "20 €" baila con notas, igual que en /join/),
// línea perforada y, a la derecha, el mensaje y el botón.
//
// Su sitio está en el contenido, debajo de "Mucho más que una banda".
// Mientras la persona no lo cierre, flota abajo a la derecha (abajo del todo
// en el móvil), pero solo:
//   - cuando ya ha bajado más allá de la portada (no tapa el hero),
//   - cuando ya ha respondido al aviso de cookies (no se pisan),
//   - y mientras su sitio no está en pantalla (al llegar, se "acopla").
// Al cerrarlo se recuerda en el navegador y desde entonces solo se ve en su sitio.
//
// Estilos: .socio-ticket-* en globals.css. Animación: lib/use-precio-bailarin.ts.

import { useEffect, useRef, useState } from "react"
import { X } from "lucide-react"
import { usePrecioBailarin } from "@/lib/use-precio-bailarin"
import { leerConsentimiento } from "@/lib/cookies"
import { EnlaceWeb } from "@/components/cms/textos"
import { TIPOS_BLOQUE } from "@/lib/cms/bloques"
import type { Datos } from "@/lib/cms/esquema"
import { useIdioma } from "@/lib/idioma"

// Textos editables en el panel (Contenido web › Portada › Entrada «Hazte socio»)
type DatosSocio = {
  precio: number
  titulo: string
  textoAntes: string
  precioMes: string
  textoDespues: string
  boton: string
  href: string
  flotante: boolean
}
const POR_DEFECTO = TIPOS_BLOQUE.socio.porDefecto

const CLAVE_CERRADO = "ateneo-widget-socio-cerrado"
const SALIDA_MS = 220

export function WidgetSocio({ datos = POR_DEFECTO }: { datos?: Datos }) {
  const d = datos as unknown as DatosSocio
  const en = useIdioma() === "en"
  const puedeFlotar = d.flotante !== false
  const hueco = useRef<HTMLDivElement>(null)
  const ticket = useRef<HTMLDivElement>(null)
  const precio = useRef<HTMLDivElement>(null)
  const [flotante, setFlotante] = useState(false)
  const [saliendo, setSaliendo] = useState(false)
  const [cerrado, setCerrado] = useState(true) // hasta leer el navegador, se queda en su sitio
  const [altoHueco, setAltoHueco] = useState<number>()

  usePrecioBailarin(precio, ticket)

  useEffect(() => {
    try {
      setCerrado(localStorage.getItem(CLAVE_CERRADO) === "1")
    } catch {
      setCerrado(false)
    }
  }, [])

  // Decide si flota o se queda en su sitio
  useEffect(() => {
    const sitio = hueco.current
    if (cerrado || !puedeFlotar || !sitio) return

    let sitioVisible = true
    let pendiente = false

    const decidir = () => {
      pendiente = false
      const pasadaPortada = window.scrollY > window.innerHeight * 0.75
      const flotar = pasadaPortada && !sitioVisible && leerConsentimiento() !== null
      if (flotar && ticket.current && !ticket.current.classList.contains("is-flotante")) {
        // reserva el hueco para que la página no salte
        setAltoHueco(ticket.current.offsetHeight)
      }
      setFlotante(flotar)
    }
    const alHacerScroll = () => {
      if (!pendiente) {
        pendiente = true
        requestAnimationFrame(decidir)
      }
    }

    const obs = new IntersectionObserver(([e]) => {
      sitioVisible = e.isIntersecting
      decidir()
    })
    obs.observe(sitio)
    window.addEventListener("scroll", alHacerScroll, { passive: true })
    return () => {
      obs.disconnect()
      window.removeEventListener("scroll", alHacerScroll)
    }
  }, [cerrado, puedeFlotar])

  // Mientras flota, deja sitio abajo para que no tape el final de la página
  useEffect(() => {
    if (!flotante || !ticket.current) return
    const alto = ticket.current.offsetHeight + 24
    document.body.style.paddingBottom = `${alto}px`
    return () => {
      document.body.style.paddingBottom = ""
    }
  }, [flotante])

  function cerrar() {
    try {
      localStorage.setItem(CLAVE_CERRADO, "1")
    } catch {
      // almacenamiento bloqueado: se cierra solo durante esta visita
    }
    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    setSaliendo(true)
    setTimeout(
      () => {
        setCerrado(true)
        setFlotante(false)
        setSaliendo(false)
      },
      reducir ? 0 : SALIDA_MS,
    )
  }

  const enVuelo = flotante && !cerrado && puedeFlotar

  return (
    <section className="home-section socio-ticket-section" aria-labelledby="socio-ticket-titulo">
      <div className="home-container">
        <div ref={hueco} style={enVuelo && altoHueco ? { minHeight: altoHueco } : undefined}>
          <div
            ref={ticket}
            className={`socio-ticket${enVuelo ? " is-flotante" : ""}${saliendo ? " is-saliendo" : ""}`}
          >
            {/* Matriz de la entrada: el precio */}
            <div ref={precio} className="join-price socio-ticket-price">
              <p className="sr-only">{en ? `Membership fee: ${d.precio} euros a year.` : `Cuota de socio: ${d.precio} euros al año.`}</p>
              <p className="join-price-amount" aria-hidden="true">
                <span className="join-price-number">{d.precio}</span>
                <span className="join-price-currency">€</span>
                <span className="join-price-note join-price-note-1">♪</span>
                <span className="join-price-note join-price-note-2">♫</span>
                <span className="join-price-note join-price-note-3">♪</span>
              </p>
              <span className="socio-ticket-period" aria-hidden="true">{en ? "a year" : "al año"}</span>
            </div>

            <div className="socio-ticket-text">
              <h2 id="socio-ticket-titulo" className="socio-ticket-title">{d.titulo}</h2>
              <p>
                {d.textoAntes}{d.textoAntes && " "}
                {d.precioMes && <span className="join-price-month">{d.precioMes}</span>}
                {d.textoDespues}
              </p>
            </div>

            <EnlaceWeb
              href={d.href || "/join/#solicitar-alta"}
              data-cta="hazte-socio"
              data-cta-location={enVuelo ? "widget-home-flotante" : "widget-home"}
              className="cta-primary socio-ticket-button"
            >
              {d.boton}
            </EnlaceWeb>

            {enVuelo && (
              <button type="button" onClick={cerrar} className="socio-ticket-close">
                <X className="h-5 w-5" aria-hidden="true" />
                <span className="sr-only">{en ? "Close the membership notice" : "Cerrar el aviso de hacerse socio"}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
