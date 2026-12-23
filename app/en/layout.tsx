// Web en inglés: /en/… Las páginas usan los mismos componentes que las de
// español; el idioma lo deducen de la dirección (lib/idioma.ts).
import type { Metadata } from "next"
import type { ReactNode } from "react"
import { OPEN_GRAPH_EN } from "@/lib/seo"
import { GuardiaIngles } from "@/components/idioma/guardia-ingles"

export const metadata: Metadata = {
  description: "Ateneo Musical de Mieres: Symphonic Band, Coral Cantares choir, Claxon Boys and Charanga New Paentamala. Music for concerts, processions and festivals in Asturias, Spain. Founded in 2018.",
  openGraph: OPEN_GRAPH_EN,
}

export default function LayoutIngles({ children }: { children: ReactNode }) {
  return (
    <>
      {/* El <html> es común a toda la web: aquí se marca la página como inglesa antes de pintarla */}
      <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.lang="en"' }} />
      <GuardiaIngles />
      {children}
    </>
  )
}
