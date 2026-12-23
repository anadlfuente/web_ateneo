// Marco común de las páginas de la Banda Sinfónica:
// cabecera, banner, migas + pestañas, llamada final y pie.
// Cada página (historia, directores, organigrama) solo pone su contenido en {children}.

import type { ReactNode } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { CabeceraAgrupacion, LlamadaAgrupacion } from "@/components/paginas/agrupacion"
import { RedesFlotante } from "@/components/redes-flotante"
import { SubmenuAgrupacion } from "@/components/submenu-agrupacion"

// Pestañas. Para añadir o quitar una sección, basta con tocar esta lista
// (y crear o borrar su carpeta en app/banda/).
const SECCIONES = [
  { nombre: "Historia", href: "/banda/historia" },
  { nombre: "Directores", href: "/banda/directores" },
  { nombre: "Organigrama", href: "/banda/organigrama" },
]


export default function BandaLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />

      <main id="contenido">
        <CabeceraAgrupacion agrupacion="banda" />

        <SubmenuAgrupacion agrupacion="Banda Sinfónica" secciones={SECCIONES} />

        {children}

        {/* Llamada a la acción final (editable en el panel) */}
        <LlamadaAgrupacion agrupacion="banda" />
      </main>

      <RedesFlotante agrupacion="banda" />
      <Footer />
    </>
  )
}