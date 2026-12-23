// Título y descripción para buscadores (la página es de cliente y no puede exportarlos).
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Evento",
  description: "Fecha, hora y lugar de un concierto o actuación del Ateneo Musical de Mieres.",
  // Sin canónica: cada evento es /evento/?id=N y la pone api/evento-pagina.php en el hosting
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
