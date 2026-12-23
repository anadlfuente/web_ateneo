import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { RedesFlotante } from "@/components/redes-flotante"
import { PaginaHistoria } from "@/components/paginas/historia"

export const metadata: Metadata = {
  title: "History",
  description: "History of the Ateneo Musical de Mieres, a music association founded in 2018 with the Symphonic Band that now brings together four ensembles in Mieres, Asturias.",
  alternates: alternativas("/historia/", "en"),
}

export default function Pagina() {
  return (
    <main className="min-h-screen">
      <Header />
      <PaginaHistoria />
      <RedesFlotante />
      <Footer />
    </main>
  )
}
