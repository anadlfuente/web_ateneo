// English version of app/coral/layout.tsx (same structure, tabs in English).
import type { ReactNode } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { CabeceraAgrupacion, LlamadaAgrupacion } from "@/components/paginas/agrupacion"
import { RedesFlotante } from "@/components/redes-flotante"
import { SubmenuAgrupacion } from "@/components/submenu-agrupacion"

const SECCIONES = [
  { nombre: "History", href: "/coral/historia" },
  { nombre: "Conductor", href: "/coral/director" },
  { nombre: "Members", href: "/coral/organigrama" },
]

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="contenido">
        <CabeceraAgrupacion agrupacion="coral" />
        <SubmenuAgrupacion agrupacion="Coral Cantares" secciones={SECCIONES} />
        {children}
        <LlamadaAgrupacion agrupacion="coral" />
      </main>
      <RedesFlotante agrupacion="coral" />
      <Footer />
    </>
  )
}
