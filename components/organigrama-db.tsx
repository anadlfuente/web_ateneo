"use client"

// Carga el organigrama desde la base de datos y lo pinta con el componente de siempre.

import { useEffect, useState } from "react"
import Organigram from "@/components/organigram-section"
import { obtenerOrganigrama, traducirOrganigrama, type Musico } from "@/lib/organigrama"
import { useIdioma } from "@/lib/idioma"

type Props = {
  agrupacion: "banda" | "coral"
  titulo?: string
  descripcion?: string
  unidad?: string
}

type Seccion = { nombre: string; miembros: Musico[] }

export default function OrganigramaDB({ agrupacion, titulo, descripcion, unidad }: Props) {
  const [secciones, setSecciones] = useState<Seccion[] | null>(null)
  const [error, setError] = useState(false)
  const idioma = useIdioma()

  useEffect(() => {
    let cancelado = false
    obtenerOrganigrama(agrupacion)
      .then((datos) => {
        if (cancelado) return
        setSecciones(datos)
      })
      .catch(() => {
        if (!cancelado) setError(true)
      })
    return () => {
      cancelado = true
    }
  }, [agrupacion])

  let aviso = ""
  const en = idioma === "en"
  if (error) aviso = en ? "We couldn't load the members list. Please try again later." : "No se pudo cargar el organigrama. Inténtalo de nuevo más tarde."
  else if (!secciones) aviso = en ? "Loading…" : "Cargando…"
  else if (secciones.length === 0) aviso = en ? "The members list will be published soon." : "El organigrama se publicará próximamente."

  // Secciones y cargos en el idioma de la página (los nombres de las personas no cambian)
  const visibles = (secciones ?? []).map((s) => ({
    nombre: traducirOrganigrama(s.nombre, idioma),
    miembros: s.miembros.map((m) => ({ ...m, cargo: m.cargo ? traducirOrganigrama(m.cargo, idioma) : m.cargo })),
  }))

  return (
    <>
      <Organigram titulo={titulo} descripcion={aviso ? undefined : descripcion} secciones={visibles} unidad={unidad} />
      {aviso && (
        <p role="status" className="text-muted-foreground">
          {aviso}
        </p>
      )}
    </>
  )
}