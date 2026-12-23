"use client"

// Página creada desde el panel: /pagina/?p=<direccion>
import { useEffect } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { MigasDePan } from "@/components/migas-de-pan"
import { Bloques } from "@/components/cms/bloques"
import { CabeceraPagina } from "@/components/paginas/comunes"
import { useDocumentoCreado } from "@/lib/cms/cliente"
import { PREFIJO_LIBRE, direccionValida, type PaginaLibre as Datos } from "@/lib/cms/documentos/libres"

export function PaginaLibre() {
  const direccion = useSearchParams().get("p") ?? ""
  const { estado, datos } = useDocumentoCreado<Datos>(direccionValida(direccion) ? PREFIJO_LIBRE + direccion : null)

  useEffect(() => {
    if (estado === "listo" && datos?.titulo) {
      document.title = `${datos.titulo} | Ateneo Musical de Mieres`
      const meta = document.querySelector('meta[name="description"]')
      if (meta && datos.descripcion) meta.setAttribute("content", datos.descripcion)
    }
  }, [estado, datos])

  if (estado === "cargando") {
    return <div className="min-h-[60vh]" role="status" aria-label="Cargando la página" />
  }

  if (estado === "no-existe" || !datos) {
    return (
      <section className="home-section" style={{ paddingTop: "calc(var(--header-h, 6rem) + 3rem)" }}>
        <div className="home-container max-w-[60ch]">
          <h1 className="mb-4">No encontramos esta página</h1>
          <p className="mb-6">Puede que ya no exista o que la dirección esté mal escrita.</p>
          <Link href="/" className="cta-primary">Ir al inicio</Link>
        </div>
      </section>
    )
  }

  return (
    <>
      {datos.banner?.imagen ? (
        <CabeceraPagina banner={{ titulo: datos.titulo, subtitulo: datos.banner.subtitulo, imagen: datos.banner.imagen }} />
      ) : (
        <section className="home-section pb-0!" style={{ paddingTop: "calc(var(--header-h, 6rem) + 2.5rem)" }}>
          <div className="home-container">
            <h1>{datos.titulo}</h1>
            {datos.banner?.subtitulo && <p className="mt-3 max-w-[60ch] text-lg">{datos.banner.subtitulo}</p>}
          </div>
        </section>
      )}
      <MigasDePan items={[{ nombre: datos.titulo }]} />
      <Bloques lista={datos.bloques} />
    </>
  )
}
