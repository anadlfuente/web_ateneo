import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { RedesFlotante } from "@/components/redes-flotante"
import { ContactSection } from "@/components/contact-section"
import { CabeceraDePagina, BloquesDeContacto } from "@/components/paginas/cabeceras"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact the Ateneo Musical de Mieres to book a performance, propose a collaboration with other bands or join one of its ensembles.",
  alternates: alternativas("/contacto/", "en"),
}

export default function Pagina() {
  return (
    <main className="min-h-screen">
      <Header />
      <CabeceraDePagina pagina="contacto" />
      <Suspense fallback={null}>
        <ContactSection />
      </Suspense>
      <BloquesDeContacto />
      <RedesFlotante />
      <Footer />
    </main>
  )
}
