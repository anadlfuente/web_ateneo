import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: "News",
  description: "News from the Ateneo Musical de Mieres: concerts, band gatherings, activities and updates from the Symphonic Band, the Coral Cantares, Claxon Boys and the Charanga New Paentamala.",
  alternates: alternativas("/noticias/", "en"),
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
