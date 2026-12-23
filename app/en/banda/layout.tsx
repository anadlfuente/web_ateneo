// English version of app/banda/layout.tsx (same structure, tabs in English).
import type { ReactNode } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { CabeceraAgrupacion, LlamadaAgrupacion } from "@/components/paginas/agrupacion"
import { RedesFlotante } from "@/components/redes-flotante"
import { SubmenuAgrupacion } from "@/components/submenu-agrupacion"

const SECCIONES = [
  { nombre: "History", href: "/banda/historia" },
  { nombre: "Conductors", href: "/banda/directores" },
  { nombre: "Members", href: "/banda/organigrama" },
]

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="contenido">
        <CabeceraAgrupacion agrupacion="banda" />
        <SubmenuAgrupacion agrupacion="Symphonic Band" secciones={SECCIONES} />
        {children}
        <LlamadaAgrupacion agrupacion="banda" />
      </main>
      <RedesFlotante agrupacion="banda" />
      <Footer />
    </>
  )
}
