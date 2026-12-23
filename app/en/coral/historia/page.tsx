import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"
import { HistoriaAgrupacion } from "@/components/paginas/agrupacion"

export const metadata: Metadata = {
  title: "Coral Cantares",
  description: "History of the Coral Cantares, the four-part choir of the Ateneo Musical de Mieres founded in 2022 and conducted by Miguel Quintana. Rehearsals on Mondays.",
  alternates: alternativas("/coral/historia/", "en"),
}

export default function Pagina() {
  return <HistoriaAgrupacion agrupacion="coral" />
}
