"use client"

// Elegir un PDF del ordenador o del móvil y subirlo al servidor.

import { useState, type ChangeEvent } from "react"
import { FileText, FileUp } from "lucide-react"
import { ErrorAdmin } from "@/lib/admin"
import { subirPdfAdmin } from "@/lib/admin-noticias"
import { urlArchivo } from "@/lib/noticias"
import { claseBotonSecundario } from "@/components/admin/campos"

const MAX_MB = 20

type Props = {
  id: string
  ruta: string                                          // "" si todavía no hay PDF
  alCambiar: (ruta: string, nombre: string) => void     // nombre del archivo, sin «.pdf»
  error?: string
}

export function CampoPdf({ id, ruta, alCambiar, error }: Props) {
  const [subiendo, setSubiendo] = useState(false)
  const [fallo, setFallo] = useState("")

  async function elegir(e: ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0]
    e.target.value = ""   // para poder volver a elegir el mismo archivo
    if (!archivo) return
    if (archivo.size > MAX_MB * 1024 * 1024) {
      setFallo(`El PDF pesa demasiado (máximo ${MAX_MB} MB).`)
      return
    }
    setSubiendo(true)
    setFallo("")
    try {
      const r = await subirPdfAdmin(archivo)
      alCambiar(r.ruta, archivo.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim())
    } catch (err) {
      if (err instanceof ErrorAdmin && err.estado === 401) {
        setFallo("La sesión ha caducado. Pulsa «Guardar» para no perder los cambios y vuelve a entrar.")
      } else {
        setFallo(err instanceof ErrorAdmin ? err.message : "No se ha podido subir el PDF.")
      }
    } finally {
      setSubiendo(false)
    }
  }

  const mensaje = fallo || error

  return (
    <div>
      <p className="mb-2 font-semibold">Archivo PDF</p>
      <div className="flex flex-wrap items-center gap-4">
        <label className={`${claseBotonSecundario} cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-foreground`}>
          <FileUp className="h-4 w-4" aria-hidden="true" />
          {ruta ? "Cambiar PDF" : "Elegir PDF"}
          <input
            id={id}
            type="file"
            accept="application/pdf,.pdf"
            onChange={elegir}
            disabled={subiendo}
            aria-describedby={`${id}-ayuda${mensaje ? ` ${id}-error` : ""}`}
            className="sr-only"
          />
        </label>
        {ruta && (
          <a href={urlArchivo(ruta)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline">
            <FileText className="h-4 w-4" aria-hidden="true" />
            Ver el PDF subido<span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>
        )}
      </div>
      <p id={`${id}-ayuda`} className="mt-2 text-sm text-muted-foreground">
        Hasta {MAX_MB} MB. Cualquiera podrá verlo y descargarlo: comprueba que no lleva datos personales.
      </p>
      {subiendo && <p role="status" className="mt-1 text-sm font-semibold">Subiendo PDF…</p>}
      {mensaje && <p id={`${id}-error`} role="alert" className="mt-1 text-sm font-semibold text-error">{mensaje}</p>}
    </div>
  )
}
