import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"
import { DirectoresAgrupacion } from "@/components/paginas/agrupacion"

export const metadata: Metadata = {
  title: "Conductor · Coral Cantares",
  description: "Miguel Quintana Aspra, conductor of the Coral Cantares of the Ateneo Musical de Mieres: violinist, chorister and choral conductor in Asturias.",
  alternates: alternativas("/coral/director/", "en"),
}

export default function Pagina() {
  return <DirectoresAgrupacion agrupacion="coral" />
}
