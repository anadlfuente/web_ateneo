import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { RedesFlotante } from "@/components/redes-flotante"
import { PaginaFormacion } from "@/components/paginas/formacion"

export const metadata: Metadata = {
  title: "Charanga New Paentamala",
  description: "Charanga New Paentamala: a festive street band from Mieres founded in 2023 to revive the old Paentamala, with musicians from the Ateneo. Music for festivals and street parties.",
  alternates: alternativas("/charanga/", "en"),
}

export default function Pagina() {
  return (
    <main className="min-h-screen">
      <Header />
      <PaginaFormacion formacion="charanga" />
      <RedesFlotante agrupacion="charanga" />
      <Footer />
    </main>
  )
}
