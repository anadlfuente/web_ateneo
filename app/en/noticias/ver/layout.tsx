import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: "News",
  description: "News from the Ateneo Musical de Mieres.",
  // Each news item gets its own canonical address from api/noticia-pagina.php
  alternates: { canonical: null },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
