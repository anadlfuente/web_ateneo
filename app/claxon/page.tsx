import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { RedesFlotante } from "@/components/redes-flotante"
import { PaginaFormacion } from "@/components/paginas/formacion"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: 'Claxon Boys',
  description: 'Claxon Boys, formación de Mieres del Ateneo Musical con música popular de los 60 a los 2000: rumba, pasodoble, cumbia y música asturiana para fiestas.',
  alternates: alternativas("/claxon/", "es"),
};

export default function ClaxonPage() {
  return (
    <main className="min-h-screen">
      <Header />
      <PaginaFormacion formacion="claxon" />
      <RedesFlotante />
      <Footer />
    </main>
  )
}
