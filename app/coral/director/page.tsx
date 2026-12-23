// Coral Cantares · Director.
// El banner, las pestañas y la llamada final están en app/coral/layout.tsx.

import type { Metadata } from "next"
import { DirectoresAgrupacion } from "@/components/paginas/agrupacion"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: 'Director · Coral Cantares',
  description: 'Miguel Quintana Aspra, director de la Coral Cantares del Ateneo Musical de Mieres: formación como violinista y trayectoria musical en Asturias.',
  alternates: alternativas("/coral/director/", "es"),
};

export default function CoralDirectorPage() {
  return <DirectoresAgrupacion agrupacion="coral" />
}
