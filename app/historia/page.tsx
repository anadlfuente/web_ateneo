import type { Metadata } from 'next';
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { RedesFlotante } from "@/components/redes-flotante"
import { PaginaHistoria } from "@/components/paginas/historia"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: 'Historia',
  description: 'Historia del Ateneo Musical de Mieres, asociación fundada en 2018 con la Banda Sinfónica y que hoy reúne cuatro agrupaciones musicales en Mieres.',
  alternates: alternativas("/historia/", "es"),
};

export default function HistoriaPage() {
  return (
    <main className="min-h-screen">
      <Header />
      <PaginaHistoria />
      <RedesFlotante />
      <Footer />
    </main>
  )
}
