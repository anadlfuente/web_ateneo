"use client"

// Aviso para lectores de pantalla en los enlaces que se abren en otra pestaña:
// « (se abre en una pestaña nueva)» / « (opens in a new tab)».
// Es un componente propio para poder usarlo también desde componentes de servidor.

import { useComun } from "@/lib/i18n"

export function AvisoPestana({ texto }: { texto?: string }) {
  const c = useComun()
  return <span className="sr-only"> ({texto || c.pestanaNueva})</span>
}
