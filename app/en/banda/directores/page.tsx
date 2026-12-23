import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"
import { DirectoresAgrupacion } from "@/components/paginas/agrupacion"

export const metadata: Metadata = {
  title: "Conductors · Symphonic Band",
  description: "Biographies of Julián Oliver López, conductor of the Symphonic Band of the Ateneo Musical de Mieres, and of its assistant conductor.",
  alternates: alternativas("/banda/directores/", "en"),
}

export default function Pagina() {
  return <DirectoresAgrupacion agrupacion="banda" />
}
