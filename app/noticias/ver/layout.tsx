// Sin dirección canónica propia: la de cada noticia la pone api/noticia-pagina.php.
// (Si no, heredaría la del listado /noticias/.)
import type { Metadata } from "next"

export const metadata: Metadata = {
  alternates: { canonical: null },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
