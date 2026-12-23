import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { JoinSection } from "@/components/join-section"
import { CabeceraDePagina } from "@/components/paginas/cabeceras"
import { RedesFlotante } from "@/components/redes-flotante"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: 'Hazte socio | Ateneo Musical de Mieres',
  description: 'Hazte socio del Ateneo Musical de Mieres por 20 € al año y apoya la actividad de la Banda Sinfónica, la Coral Cantares y el resto de agrupaciones.',
  alternates: { canonical: '/join/' },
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
