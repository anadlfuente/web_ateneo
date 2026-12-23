"use client"

// Animación del precio de socio ("20 €" bailando con notas musicales).
// La usan la página Hazte socio (join-section.tsx) y el widget de la home
// (widget-socio.tsx). Estilos: .join-price.is-playing … en globals.css.
//
// - Se lanza sola cada INTERVALO ms, como mucho MAX_AUTO veces; después solo
//   al pasar el ratón o enfocar. Así no hay movimiento continuo (WCAG 2.2.2).
// - Solo cuando el precio está en pantalla y la pestaña está visible.
// - No vuelve a empezar hasta que ha terminado la anterior.
// - Si la persona tiene activado "reducir movimiento", no se lanza nunca.

import { useEffect, type RefObject } from "react"

const INTERVALO = 7000
const MAX_AUTO = 4
const DURACION = 1700 // la última nota termina a los 0,45 s + 1,2 s

/**
 * @param precio elemento con la clase .join-price (recibe .is-playing)
 * @param zona   elemento que lanza la animación al pasar el ratón o enfocar
 *               algo dentro (por defecto, el propio precio)
 */
export function usePrecioBailarin(precio: RefObject<HTMLElement | null>, zona?: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = precio.current
    const activador = zona?.current ?? el
    if (!el || !activador || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let enPantalla = false
    let reproduciendo = false
    let vecesAuto = 0
    let fin: ReturnType<typeof setTimeout> | undefined

    const tocar = () => {
      if (reproduciendo) return
      reproduciendo = true
      el.classList.add("is-playing")
      fin = setTimeout(() => {
        el.classList.remove("is-playing")
        reproduciendo = false
      }, DURACION)
    }

    const automatico = () => {
      if (vecesAuto >= MAX_AUTO) return clearInterval(intervalo)
      if (enPantalla && !document.hidden && !reproduciendo) {
        vecesAuto++
        tocar()
      }
    }
    const intervalo = setInterval(automatico, INTERVALO)

    // La primera vez que aparece en pantalla, baila enseguida
    let primeraVez = true
    const obs = new IntersectionObserver(
      ([e]) => {
        enPantalla = e.isIntersecting
        if (enPantalla && primeraVez) {
          primeraVez = false
          vecesAuto++
          tocar()
        }
      },
      { threshold: 0.6 },
    )
    obs.observe(el)
    activador.addEventListener("pointerenter", tocar)
    activador.addEventListener("focusin", tocar)

    return () => {
      clearInterval(intervalo)
      clearTimeout(fin)
      obs.disconnect()
      activador.removeEventListener("pointerenter", tocar)
      activador.removeEventListener("focusin", tocar)
    }
  }, [precio, zona])
}
