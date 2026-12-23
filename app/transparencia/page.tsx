import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { RedesFlotante } from "@/components/redes-flotante"
import { PaginaTransparencia } from "@/components/paginas/transparencia"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: 'Transparencia',
  description: 'Junta directiva, estatutos y memorias anuales del Ateneo Musical de Mieres: información sobre el funcionamiento de la asociación para socios y vecinos.',
  alternates: alternativas("/transparencia/", "es"),
};

export default function TransparenciaPage() {
  return (
    <main id="contenido" className="min-h-screen">
      <Header />
      <PaginaTransparencia />
      <RedesFlotante />
      <Footer />
    </main>
  )
}
