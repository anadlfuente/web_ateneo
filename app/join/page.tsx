import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { JoinSection } from "@/components/join-section"
import { CabeceraDePagina } from "@/components/paginas/cabeceras"
import { RedesFlotante } from "@/components/redes-flotante"
import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: 'Hazte socio',
  description: 'Hazte socio del Ateneo Musical de Mieres por 20 € al año y apoya la actividad de la Banda Sinfónica, la Coral Cantares y el resto de agrupaciones.',
  alternates: alternativas("/join/", "es"),
};

export default function JoinPage() {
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
