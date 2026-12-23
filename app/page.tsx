import { Header } from "@/components/header"
import { Inicio } from "@/components/paginas/inicio"
import { Footer } from "@/components/footer"
import type { Metadata } from 'next';
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: 'Ateneo Musical de Mieres | Web Oficial',
  description: 'Ateneo Musical de Mieres: Banda Sinfónica, Coral Cantares, Claxon Boys y Charanga New Paentamala. Conciertos, procesiones y fiestas en Asturias.',
  alternates: alternativas("/", "es"),
};

export default function Home() {
  return (
    <div className="site-frame">
      <Header />
      <a href="#contenido" className="skip-link">Saltar al contenido</a>
      <main id="contenido" className="min-h-screen">
        <Inicio />
      </main>
      <Footer />
    </div>
  )
}
