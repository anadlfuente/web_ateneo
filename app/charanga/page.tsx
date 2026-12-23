import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { RedesFlotante } from "@/components/redes-flotante"
import { PaginaFormacion } from "@/components/paginas/formacion"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: 'Charanga New Paentamala',
  description: 'Charanga New Paentamala: charanga de Mieres nacida en 2023 para recuperar la antigua Paentamala, con músicos del Ateneo. Música para fiestas y calle.',
  alternates: alternativas("/charanga/", "es"),
};

export default function CharangaPage() {
  return (
    <main className="min-h-screen">
      <Header />
      <PaginaFormacion formacion="charanga" />
      <RedesFlotante agrupacion="charanga" />
      <Footer />
    </main>
  )
}
