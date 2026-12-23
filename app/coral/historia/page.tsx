// Coral Cantares · Historia (editable en el panel: Contenido web › Páginas).
// El banner, las pestañas y la llamada final están en app/coral/layout.tsx.

import type { Metadata } from "next"
import { HistoriaAgrupacion } from "@/components/paginas/agrupacion"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: 'Coral Cantares',
  description: 'Historia de la Coral Cantares, coro a cuatro voces del Ateneo Musical de Mieres nacido en 2022 y dirigido por Miguel Quintana. Ensayos los lunes.',
  alternates: alternativas("/coral/historia/", "es"),
};

export default function CoralHistoriaPage() {
  return <HistoriaAgrupacion agrupacion="coral" />
}
