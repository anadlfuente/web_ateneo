// Título y descripción para buscadores (la página es de cliente y no puede exportarlos).
import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Noticias",
  description: "Noticias del Ateneo Musical de Mieres: conciertos, encuentros de bandas, actividades y novedades de la Banda Sinfónica, la Coral Cantares, Claxon Boys y la Charanga New Paentamala.",
  alternates: alternativas("/noticias/", "es"),
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
