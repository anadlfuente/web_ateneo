import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { RedesFlotante } from "@/components/redes-flotante"
import { PaginaFormacion } from "@/components/paginas/formacion"

export const metadata: Metadata = {
  title: "Claxon Boys",
  description: "Claxon Boys, a band from Mieres within the Ateneo Musical playing popular music from the 60s to the 2000s: rumba, pasodoble, cumbia and Asturian music for festivals.",
  alternates: alternativas("/claxon/", "en"),
}

export default function Pagina() {
  return (
    <main className="min-h-screen">
      <Header />
      <PaginaFormacion formacion="claxon" />
      <RedesFlotante />
      <Footer />
    </main>
  )
}
