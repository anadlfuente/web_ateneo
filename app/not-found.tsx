// Página para direcciones que no existen. En el hosting la sirve el .htaccess
// (ErrorDocument 404 /404.html) con el código 404, así Google no la indexa.
import type { Metadata } from "next"
import { TextoNoEncontrada } from "@/components/idioma/texto-no-encontrada"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false, follow: true },
}

export default function NoEncontrada() {
  return (
    <div className="site-frame">
      <Header />
      <main id="contenido" className="min-h-[60vh]">
        <section className="home-section">
          <div className="home-container">
            <TextoNoEncontrada />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
