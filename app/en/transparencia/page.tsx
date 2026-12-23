import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { RedesFlotante } from "@/components/redes-flotante"
import { PaginaTransparencia } from "@/components/paginas/transparencia"

export const metadata: Metadata = {
  title: "Transparency",
  description: "Board, statutes and annual reports of the Ateneo Musical de Mieres: information on how the association works, for members and neighbours.",
  alternates: alternativas("/transparencia/", "en"),
}

export default function Pagina() {
  return (
    <main id="contenido" className="min-h-screen">
      <Header />
      <PaginaTransparencia />
      <RedesFlotante />
      <Footer />
    </main>
  )
}
