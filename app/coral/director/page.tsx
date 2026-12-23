// Coral Cantares · Director.
// El banner, las pestañas y la llamada final están en app/coral/layout.tsx.

import type { Metadata } from "next"
import { DirectoresAgrupacion } from "@/components/paginas/agrupacion"

export const metadata: Metadata = {
  title: 'Director · Coral Cantares | Ateneo Musical de Mieres',
  description: 'Miguel Quintana Aspra, director de la Coral Cantares del Ateneo Musical de Mieres: formación como violinista y trayectoria musical en Asturias.',
  alternates: { canonical: '/coral/director/' },
};

export default function CoralDirectorPage() {
  return <DirectoresAgrupacion agrupacion="coral" />
}
