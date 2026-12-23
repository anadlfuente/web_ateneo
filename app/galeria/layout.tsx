// Título y descripción para buscadores (la página es de cliente y no puede exportarlos).
import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Galería de fotos",
  description: "Fotos de conciertos, desfiles, procesiones y fiestas de las agrupaciones del Ateneo Musical de Mieres, ordenadas por evento y por año.",
  alternates: alternativas("/galeria/", "es"),
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
