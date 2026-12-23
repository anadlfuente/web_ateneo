// Panel ↔ api/admin/contenidos.php

import { peticionAdmin } from "@/lib/admin"
import { PREFIJO_BORRADOR } from "@/lib/cms/cliente"

export type EstadoDocumento = {
  version: number
  actualizado_en: string
  actualizado_por: string
  titulo?: string        // solo las páginas nuevas (libre/…)
  publicada?: boolean
}

export type Revision = {
  id: number
  version: number
  creado_en: string
  autor: string
  motivo: "guardar" | "restaurar" | "restablecer"
}

export type DocumentoGuardado = {
  datos: unknown | null      // null: nunca se ha editado (se ve el contenido original)
  version: number            // 0 si nunca se ha editado
  actualizado_en: string | null
  revisiones: Revision[]
}

const RUTA = "contenidos.php"

export async function resumenContenidos(): Promise<Record<string, EstadoDocumento>> {
  const r = await peticionAdmin<{ documentos: Record<string, EstadoDocumento> }>(`${RUTA}?accion=resumen`)
  return r.documentos ?? {}
}

export function leerDocumento(clave: string): Promise<DocumentoGuardado> {
  return peticionAdmin<DocumentoGuardado>(`${RUTA}?clave=${encodeURIComponent(clave)}`)
}

export async function leerRevision(clave: string, id: number): Promise<unknown> {
  const r = await peticionAdmin<{ datos: unknown }>(`${RUTA}?clave=${encodeURIComponent(clave)}&revision=${id}`)
  return r.datos
}

/** Guarda una versión nueva. Si otra persona guardó antes, falla con estado 409. */
export function guardarDocumento(clave: string, datos: unknown, version: number) {
  return peticionAdmin<{ ok: true; version: number; revisiones: Revision[] }>(RUTA, {
    metodo: "POST",
    datos: { accion: "guardar", clave, datos, version },
  })
}

/** Borra lo editado: la web vuelve a su contenido original (queda en el historial). */
export function restablecerDocumento(clave: string) {
  return peticionAdmin<{ ok: true; version: 0; revisiones: Revision[] }>(RUTA, {
    metodo: "POST",
    datos: { accion: "restablecer", clave },
  })
}

// ── Vista previa: el borrador se deja en este navegador y la web lo lee con ?vista-previa=1 ──
export function guardarBorrador(clave: string, datos: unknown) {
  try {
    localStorage.setItem(PREFIJO_BORRADOR + clave, JSON.stringify(datos))
  } catch {
    // sin almacenamiento: la vista previa enseñará lo publicado
  }
}

export function borrarBorrador(clave: string) {
  try {
    localStorage.removeItem(PREFIJO_BORRADOR + clave)
  } catch {}
}

export function urlVistaPrevia(ruta: string): string {
  const [camino, ancla] = ruta.split("#")
  const conBarra = camino.includes("?") ? camino : camino.replace(/\/?$/, "/")
  const sep = conBarra.includes("?") ? "&" : "?"
  return `${conBarra}${sep}vista-previa=1${ancla ? `#${ancla}` : ""}`
}

const FECHA = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })

export function fechaCorta(valor: string | null | undefined): string {
  if (!valor) return ""
  const d = new Date(valor.replace(" ", "T"))
  return Number.isNaN(d.getTime()) ? valor : FECHA.format(d)
}
