import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"
import { HistoriaAgrupacion } from "@/components/paginas/agrupacion"

export const metadata: Metadata = {
  title: "Symphonic Band",
  description: "History of the Symphonic Band of the Ateneo Musical de Mieres, a band founded in 2018 with more than 60 musicians. Concerts, rehearsals and how to join.",
  alternates: alternativas("/banda/historia/", "en"),
}

export default function Pagina() {
  return <HistoriaAgrupacion agrupacion="banda" />
}
