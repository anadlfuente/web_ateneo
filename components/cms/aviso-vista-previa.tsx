"use client"

// Franja que se ve solo al abrir la web desde "Vista previa" del panel:
// recuerda que se están viendo cambios sin publicar y permite salir.
import { useEffect, useState } from "react"
import { enVistaPrevia, salirDeVistaPrevia } from "@/lib/cms/cliente"

export function AvisoVistaPrevia() {
  const [activa, setActiva] = useState(false)
  useEffect(() => setActiva(enVistaPrevia()), [])
  if (!activa) return null

  function salir() {
    salirDeVistaPrevia()
    const url = new URL(window.location.href)
    url.searchParams.delete("vista-previa")
    window.location.replace(url.toString())
  }

  return (
    <div className="cms-vista-previa" role="region" aria-label="Vista previa">
      <p><strong>Vista previa.</strong> Estás viendo cambios sin publicar: solo los ves tú, en este navegador.</p>
      <button type="button" onClick={salir}>Salir de la vista previa</button>
    </div>
  )
}
