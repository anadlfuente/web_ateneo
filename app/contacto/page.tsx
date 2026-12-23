import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ContactSection } from "@/components/contact-section"
import { CabeceraDePagina, BloquesDeContacto } from "@/components/paginas/cabeceras"
import { RedesFlotante } from "@/components/redes-flotante"
import { Suspense } from "react"
import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: 'Contacto',
  description: 'Contacta con el Ateneo Musical de Mieres para colaboraciones con otras bandas, propuestas para fiestas y eventos o para unirte a una de sus agrupaciones.',
  alternates: alternativas("/contacto/", "es"),
};

export default function ContactPage() {
  return (
    <main className="min-h-screen">
        <Header />
        <CabeceraDePagina pagina="contacto" />

        {/* useSearchParams necesita Suspense en las páginas estáticas */}
        <Suspense fallback={null}>
          <ContactSection />
        </Suspense>
        <BloquesDeContacto />
        <RedesFlotante />
        <Footer />
    </main>
  )
}
