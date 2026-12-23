// Marco común de las páginas de la Coral Cantares:
// cabecera, banner, migas + pestañas, llamada final y pie.
// Cada página (historia, director, organigrama) solo pone su contenido en {children}.

import type { ReactNode } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { CabeceraAgrupacion, LlamadaAgrupacion } from "@/components/paginas/agrupacion"
import { RedesFlotante } from "@/components/redes-flotante"
import { SubmenuAgrupacion } from "@/components/submenu-agrupacion"

// Pestañas. Para añadir o quitar una sección, basta con tocar esta lista
// (y crear o borrar su carpeta en app/coral/).
const SECCIONES = [
  { nombre: "Historia", href: "/coral/historia" },
  { nombre: "Director", href: "/coral/director" },
  { nombre: "Organigrama", href: "/coral/organigrama" },
]


export default function CoralLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />

      <main id="contenido">
        <CabeceraAgrupacion agrupacion="coral" />

        <SubmenuAgrupacion agrupacion="Coral Cantares" secciones={SECCIONES} />

        {children}

        {/* Llamada a la acción final (editable en el panel) */}
        <LlamadaAgrupacion agrupacion="coral" />
      </main>

      <RedesFlotante agrupacion="coral" />
      <Footer />
    </>
  )
}