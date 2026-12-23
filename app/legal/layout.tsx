// Título y descripción para buscadores (la página es de cliente y no puede exportarlos).
import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Aviso legal, privacidad y cookies",
  description: "Aviso legal, política de privacidad y política de cookies de la web del Ateneo Musical de Mieres.",
  alternates: alternativas("/legal/", "es"),
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
