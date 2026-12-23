"use client"

// Cabecera + migas de Contacto y Hazte socio (el resto de la página son sus
// formularios). Se editan en el panel con su página.
import { MigasDePan } from "@/components/migas-de-pan"
import { Bloques } from "@/components/cms/bloques"
import { CabeceraPagina } from "@/components/paginas/comunes"
import { useDocumento } from "@/lib/cms/cliente"
import { CONTACTO_PAGINA, HAZTE_SOCIO } from "@/lib/cms/documentos/paginas"

import type { Banner } from "@/components/paginas/comunes"

type ConCabecera = { clave: string; porDefecto: { banner: Banner } }
const DOCS: Record<"contacto" | "socio", ConCabecera> = { contacto: CONTACTO_PAGINA, socio: HAZTE_SOCIO }
type Pagina = keyof typeof DOCS

export function CabeceraDePagina({ pagina }: { pagina: Pagina }) {
  const { banner } = useDocumento(DOCS[pagina])
  return (
    <>
      <CabeceraPagina banner={banner} />
      <MigasDePan items={[{ nombre: banner.titulo }]} />
    </>
  )
}

export function BloquesDeContacto() {
  const { extra } = useDocumento(CONTACTO_PAGINA)
  return <Bloques lista={extra} />
}
