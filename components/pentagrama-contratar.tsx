"use client"

// Pentagrama decorativo de la llamada "¿Quieres contar con … en tu evento?".
// Una melodía que sube hacia el botón y termina en una nota amarilla.
// Las notas dan un saltito en ola: una vez cuando el bloque aparece en
// pantalla y otra cada vez que se pasa por el botón o se enfoca.
// No vuelve a empezar hasta terminar, y no se mueve si el sistema pide
// reducir el movimiento. Estilos: .hire-staff / .hire-note en globals.css.

import { useEffect, useRef } from "react"

// Altura de cada nota en el pentagrama (rem desde la línea de abajo)
const MELODIA = [0.25, 0.5, 0.25, 0.75, 1, 1.25, 1.75]

export function PentagramaContratar() {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const pentagrama = ref.current
    const bloque = pentagrama?.closest<HTMLElement>(".hire")
    if (!pentagrama || !bloque) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let sonando = false
    const ultima = pentagrama.querySelector(".hire-note:last-of-type")

    const tocar = () => {
      if (sonando) return
      sonando = true
      bloque.classList.add("is-sonando")
    }
    const terminar = (e: Event) => {
      if (e.target !== ultima) return
      bloque.classList.remove("is-sonando")
      sonando = false
    }

    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          tocar()
          observador.disconnect()
        }
      },
      { threshold: 0.6 },
    )
    observador.observe(bloque)

    const boton = bloque.querySelector(".hire-button")
    boton?.addEventListener("pointerenter", tocar)
    boton?.addEventListener("focus", tocar)
    pentagrama.addEventListener("animationend", terminar)

    return () => {
      observador.disconnect()
      boton?.removeEventListener("pointerenter", tocar)
      boton?.removeEventListener("focus", tocar)
      pentagrama.removeEventListener("animationend", terminar)
    }
  }, [])

  return (
    <span ref={ref} className="hire-staff" aria-hidden="true">
      <span className="hire-clef">𝄞</span>
      {MELODIA.map((altura, i) => (
        <span
          key={i}
          className="hire-note"
          style={{ "--i": i, "--y": `${altura}rem`, "--x": `${22 + i * 11}%` } as React.CSSProperties}
        />
      ))}
    </span>
  )
}
