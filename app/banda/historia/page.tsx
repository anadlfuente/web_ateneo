// Banda Sinfónica · Historia (editable en el panel: Contenido web › Páginas).
// El banner, las pestañas y la llamada final están en app/banda/layout.tsx.

import type { Metadata } from "next"
import { HistoriaAgrupacion } from "@/components/paginas/agrupacion"

export const metadata: Metadata = {
  title: 'Banda Sinfónica | Ateneo Musical de Mieres',
  description: 'Historia de la Banda Sinfónica del Ateneo Musical de Mieres, banda de música nacida en 2018 con más de 60 músicos. Conciertos, ensayos y cómo unirse.',
  alternates: { canonical: '/banda/historia/' },
};

export default function BandaHistoriaPage() {
  return <HistoriaAgrupacion agrupacion="banda" />
}
