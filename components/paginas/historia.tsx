"use client"

// Quiénes somos. Se edita en el panel: Contenido web › Páginas › Quiénes somos.
import TextoRico from "@/components/text-bold"
import { MigasDePan } from "@/components/migas-de-pan"
import { Bloques } from "@/components/cms/bloques"
import { CabeceraPagina, Capitulos, type Capitulo } from "@/components/paginas/comunes"
import { useDocumento } from "@/lib/cms/cliente"
import { HISTORIA } from "@/lib/cms/documentos/paginas"
import { fondoSeccion } from "@/lib/fondos"
import { useIdioma } from "@/lib/idioma"

export function PaginaHistoria() {
  const d = useDocumento(HISTORIA)
  const en = useIdioma() === "en"
  const capitulos = d.bloques as Capitulo[]
  return (
    <>
      <CabeceraPagina banner={d.banner} centrado />
      <MigasDePan items={[{ nombre: en ? "About us" : "Quiénes somos" }]} />

      {d.introduccion?.length > 0 && (
        <section className="home-section">
          <div className="home-container text-lg md:text-xl leading-relaxed text-muted-foreground space-y-6 md:text-justify">
            {d.introduccion.map((p, i) => (
              <p key={i}><TextoRico texto={p} /></p>
            ))}
          </div>
        </section>
      )}

      <Capitulos lista={capitulos} />

      {d.cierre?.visible && (
        <section className={fondoSeccion(capitulos.length)}>
          <div className="home-container text-center py-12">
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-6">{d.cierre.texto}</p>
            <p className="text-3xl md:text-5xl font-[family-name:var(--font-dm-serif-display)] text-secondary leading-tight text-center">
              {(d.cierre.grito ?? []).map((linea, i) => (
                <span key={i} className="block">{linea}</span>
              ))}
            </p>
          </div>
        </section>
      )}

      <Bloques lista={d.extra} />
    </>
  )
}
