"use client"

// Página creada desde el panel: /pagina/?p=<direccion>
import { useEffect } from "react"
import Link from "@/components/idioma/link"
import { useSearchParams } from "next/navigation"
import { MigasDePan } from "@/components/migas-de-pan"
import { Bloques } from "@/components/cms/bloques"
import { CabeceraPagina } from "@/components/paginas/comunes"
import { useDocumentoCreado } from "@/lib/cms/cliente"
import { PREFIJO_LIBRE, direccionValida, type PaginaLibre as Datos } from "@/lib/cms/documentos/libres"
import { PREFIJO_INGLES } from "@/lib/cms/ingles"
import { useIdioma } from "@/lib/idioma"

const T = {
  es: { cargando: "Cargando la página", noTitulo: "No encontramos esta página", noTexto: "Puede que ya no exista o que la dirección esté mal escrita.", inicio: "Ir al inicio" },
  en: { cargando: "Loading the page", noTitulo: "We can't find this page", noTexto: "It may no longer exist, or the address may be misspelt.", inicio: "Go to the home page" },
}

export function PaginaLibre() {
  const direccion = useSearchParams().get("p") ?? ""
  const idioma = useIdioma()
  const t = T[idioma]
  const clave = direccionValida(direccion) ? PREFIJO_LIBRE + direccion : null
  // En inglés se usa la versión inglesa si existe; si no, la española
  const es = useDocumentoCreado<Datos>(clave)
  const en = useDocumentoCreado<Datos>(idioma === "en" && clave ? PREFIJO_INGLES + clave : null)
  const { estado, datos } =
    idioma !== "en" || es.estado !== "listo" ? es
    : en.estado === "cargando" ? en
    : en.estado === "listo" && en.datos ? { estado: "listo" as const, datos: { ...en.datos, banner: { ...en.datos.banner, imagen: es.datos?.banner?.imagen ?? en.datos.banner?.imagen } } }
    : es

  useEffect(() => {
    if (estado === "listo" && datos?.titulo) {
      document.title = `${datos.titulo} | Ateneo Musical de Mieres`
      const meta = document.querySelector('meta[name="description"]')
      if (meta && datos.descripcion) meta.setAttribute("content", datos.descripcion)
    }
  }, [estado, datos])

  if (estado === "cargando") {
    return <div className="min-h-[60vh]" role="status" aria-label={t.cargando} />
  }

  if (estado === "no-existe" || !datos) {
    return (
      <section className="home-section" style={{ paddingTop: "calc(var(--header-h, 6rem) + 3rem)" }}>
        <div className="home-container max-w-[60ch]">
          <h1 className="mb-4">{t.noTitulo}</h1>
          <p className="mb-6">{t.noTexto}</p>
          <Link href="/" className="cta-primary">{t.inicio}</Link>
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
