// Banda Sinfónica · Directores.
// El banner, las pestañas y la llamada final están en app/banda/layout.tsx.

import type { Metadata } from "next"
import { DirectoresAgrupacion } from "@/components/paginas/agrupacion"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: 'Directores · Banda Sinfónica',
  description: 'Trayectoria de Julián Oliver López, director de la Banda Sinfónica del Ateneo Musical de Mieres, y de quienes han dirigido la banda desde 2018.',
  alternates: alternativas("/banda/directores/", "es"),
};

export default function BandaDirectoresPage() {
  return <DirectoresAgrupacion agrupacion="banda" />
}
