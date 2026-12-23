import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Photo gallery",
  description: "Photos of concerts, parades, processions and festivals of the ensembles of the Ateneo Musical de Mieres, sorted by event and by year.",
  alternates: alternativas("/galeria/", "en"),
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
