import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { RedesFlotante } from "@/components/redes-flotante"
import { JoinSection } from "@/components/join-section"
import { CabeceraDePagina } from "@/components/paginas/cabeceras"

export const metadata: Metadata = {
  title: "Become a member",
  description: "Become a member of the Ateneo Musical de Mieres for €20 a year and support the Symphonic Band, the Coral Cantares choir and the other ensembles.",
  alternates: alternativas("/join/", "en"),
}

export default function Pagina() {
  return (
    <main className="min-h-screen">
      <Header />
      <CabeceraDePagina pagina="socio" />
      <JoinSection />
      <RedesFlotante />
      <Footer />
    </main>
  )
}
