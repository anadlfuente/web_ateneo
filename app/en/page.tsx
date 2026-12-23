import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Inicio } from "@/components/paginas/inicio"

export const metadata: Metadata = {
  title: { absolute: "Ateneo Musical de Mieres | Official website" },
  description: "Ateneo Musical de Mieres: Symphonic Band, Coral Cantares choir, Claxon Boys and Charanga New Paentamala. Concerts, processions and festivals in Asturias, Spain.",
  alternates: alternativas("/", "en"),
}

export default function HomeEn() {
  return (
    <div className="site-frame">
      <Header />
      <a href="#contenido" className="skip-link">Skip to content</a>
      <main id="contenido" className="min-h-screen">
        <Inicio />
      </main>
      <Footer />
    </div>
  )
}
