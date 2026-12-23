"use client"

// ─────────────────────────────────────────────────────────────
// CONTENIDOS EDITABLES EN LA WEB PÚBLICA
//
//   const pie = useContenido("global/pie", PIE_POR_DEFECTO)
//
// - La web se genera con el contenido por defecto (el del código): así se
//   ve completa aunque la API no responda y los buscadores la leen entera.
// - En el navegador se pide lo editado en el panel y se combina con lo
//   anterior. Todas las partes que pide una página van en UNA petición.
// - Vista previa: el panel guarda un borrador en este navegador y abre la
//   página con ?vista-previa=1; entonces se ve el borrador sin publicarlo.
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from "react"
import { combinar } from "@/lib/cms/esquema"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "/api"
export const PREFIJO_BORRADOR = "ateneo-cms-borrador:"
const MARCA_VISTA_PREVIA = "ateneo-cms-vista-previa"

const cache = new Map<string, Promise<unknown>>()
let pendientes = new Map<string, (datos: unknown) => void>()
let programado = false

function pedir(clave: string): Promise<unknown> {
  const enCache = cache.get(clave)
  if (enCache) return enCache

  const promesa = new Promise<unknown>((resolver) => pendientes.set(clave, resolver))
  cache.set(clave, promesa)

  if (!programado) {
    programado = true
    // Espera a que todos los componentes de la página pidan lo suyo y lo pide junto
    setTimeout(enviar, 0)
  }
  return promesa
}

async function enviar() {
  const lote = pendientes
  pendientes = new Map()
  programado = false
  const claves = [...lote.keys()]

  let documentos: Record<string, { datos: unknown }> = {}
  try {
    const res = await fetch(`${API_URL}/contenido.php?claves=${encodeURIComponent(claves.join(","))}`)
    if (res.ok) documentos = (await res.json()).documentos ?? {}
  } catch {
    // Sin conexión con la API: se queda el contenido por defecto
  }
  for (const [clave, resolver] of lote) resolver(documentos[clave]?.datos)
}

/** ¿Se está viendo la web en modo vista previa desde el panel? */
export function enVistaPrevia(): boolean {
  if (typeof window === "undefined") return false
  try {
    if (new URLSearchParams(window.location.search).get("vista-previa") === "1") {
      sessionStorage.setItem(MARCA_VISTA_PREVIA, "1")
    }
    return sessionStorage.getItem(MARCA_VISTA_PREVIA) === "1"
  } catch {
    return false
  }
}

export function salirDeVistaPrevia() {
  try {
    sessionStorage.removeItem(MARCA_VISTA_PREVIA)
  } catch {}
}

function leerBorrador(clave: string): unknown {
  try {
    const guardado = localStorage.getItem(PREFIJO_BORRADOR + clave)
    return guardado ? JSON.parse(guardado) : undefined
  } catch {
    return undefined
  }
}

/** Contenido de una parte de la web: lo editado en el panel sobre el contenido por defecto. */
export function useContenido<T>(clave: string, porDefecto: T): T {
  const [datos, setDatos] = useState<T>(porDefecto)

  useEffect(() => {
    let vigente = true
    if (enVistaPrevia()) {
      const borrador = leerBorrador(clave)
      if (borrador !== undefined) {
        setDatos(combinar(porDefecto, borrador))
        return
      }
    }
    pedir(clave).then((guardado) => {
      if (vigente && guardado !== undefined) setDatos(combinar(porDefecto, guardado))
    })
    return () => {
      vigente = false
    }
    // porDefecto es una constante del código: no cambia entre renders
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave])

  return datos
}

/** Atajo: el contenido de un documento del registro (lib/cms/documentos). */
export function useDocumento<T>(doc: { clave: string; porDefecto: T }): T {
  return useContenido(doc.clave, doc.porDefecto)
}

/**
 * Documento que solo existe si se ha creado en el panel (las páginas nuevas):
 * a diferencia de useContenido, distingue "cargando" de "no existe".
 */
export function useDocumentoCreado<T>(clave: string | null): { estado: "cargando" | "listo" | "no-existe"; datos: T | null } {
  const [r, setR] = useState<{ estado: "cargando" | "listo" | "no-existe"; datos: T | null }>({ estado: "cargando", datos: null })

  useEffect(() => {
    if (!clave) {
      setR({ estado: "no-existe", datos: null })
      return
    }
    let vigente = true
    if (enVistaPrevia()) {
      const borrador = leerBorrador(clave)
      if (borrador !== undefined) {
        setR({ estado: "listo", datos: borrador as T })
        return
      }
    }
    setR({ estado: "cargando", datos: null })
    pedir(clave).then((guardado) => {
      if (vigente) setR(guardado === undefined ? { estado: "no-existe", datos: null } : { estado: "listo", datos: guardado as T })
    })
    return () => {
      vigente = false
    }
  }, [clave])

  return r
}
