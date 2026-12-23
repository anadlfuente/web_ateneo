// Páginas nuevas creadas desde el panel (Contenido web › Páginas nuevas).
// La web se exporta estática, así que todas comparten esta ruta: /pagina/?p=<direccion>
import { Suspense } from "react"
import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { PaginaLibre } from "@/components/paginas/pagina-libre"

export const metadata: Metadata = {
  title: { absolute: "Ateneo Musical de Mieres" },
}

export default function Pagina() {
  return (
    <main id="contenido" className="min-h-screen">
      <Header />
      <Suspense fallback={<div className="min-h-[60vh]" />}>
        <PaginaLibre />
      </Suspense>
      <Footer />
    </main>
  )
}
