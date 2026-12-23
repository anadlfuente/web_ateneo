// Título y descripción para buscadores (la página es de cliente y no puede exportarlos).
import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Calendario de conciertos y actuaciones",
  description: "Próximos conciertos, desfiles, procesiones y actuaciones de la Banda Sinfónica, la Coral Cantares, Claxon Boys y la Charanga New Paentamala del Ateneo Musical de Mieres, con fecha, hora y lugar.",
  alternates: alternativas("/calendar/", "es"),
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
