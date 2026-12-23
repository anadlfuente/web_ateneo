"use client"

// Transparencia. Se edita en el panel: Contenido web › Páginas › Transparencia.
import { ArrowUpRight, Download, Scale } from "lucide-react"
import { MigasDePan } from "@/components/migas-de-pan"
import { OrganigramaJunta } from "@/components/organigrama-junta"
import { Bloques } from "@/components/cms/bloques"
import { foto } from "@/components/cms/textos"
import { CabeceraPagina } from "@/components/paginas/comunes"
import { useDocumento } from "@/lib/cms/cliente"
import { TRANSPARENCIA } from "@/lib/cms/documentos/paginas"

export function PaginaTransparencia() {
  const d = useDocumento(TRANSPARENCIA)
  const memorias = [...(d.memorias ?? [])].filter((m) => m?.archivo).sort((a, b) => Number(b.year) - Number(a.year))

  return (
    <>
      <CabeceraPagina banner={d.banner} />
      <MigasDePan items={[{ nombre: d.banner.titulo }]} />

      {/* Introducción */}
      <section className="home-section transparency-intro">
        <div className="home-container">
          <p className="max-w-[68ch] text-lg md:text-xl leading-relaxed">{d.intro}</p>
        </div>
      </section>

      {/* Junta directiva */}
      <section className="home-section transparency-junta" aria-labelledby="junta-titulo">
        <div className="home-container">
          <h2 id="junta-titulo" className="mb-2">Junta directiva</h2>
          <p className="mb-6 text-muted-foreground">Las personas que dirigen la asociación.</p>
          <OrganigramaJunta presidencia={{ ...d.presidencia, foto: d.presidencia.foto ? foto(d.presidencia.foto) : undefined }} junta={d.junta ?? []} />
        </div>
      </section>

      {/* Estatutos */}
      {d.estatutos?.visible && d.estatutos.archivo && (
        <section className="home-section" aria-labelledby="estatutos-titulo">
          <div className="home-container">
            <h2 id="estatutos-titulo" className="mb-2">Estatutos</h2>
            <p className="mb-6 text-muted-foreground">El documento que regula el funcionamiento de la asociación.</p>

            <div className="home-card flex flex-col gap-6 p-6 md:flex-row md:items-center md:gap-8 md:p-10">
              <div className="transparency-icon" aria-hidden="true">
                <Scale className="h-8 w-8" />
              </div>

              <div>
                <p className="mb-1 text-sm font-semibold text-muted-foreground">
                  Documento fundacional
                  {d.estatutos.actualizacion && `. Última modificación: ${d.estatutos.actualizacion}`}
                </p>
                <p className="mb-3 text-2xl font-bold leading-tight md:text-3xl">Estatutos del Ateneo Musical de Mieres</p>
                <p className="max-w-[60ch] text-muted-foreground">
                  Recogen los fines de la asociación, su organización interna y su funcionamiento,
                  así como los derechos y deberes de sus socios y socias.
                </p>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <a href={foto(d.estatutos.archivo)} target="_blank" rel="noopener noreferrer" className="cta-primary">
                    Ver estatutos
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">(se abre en una pestaña nueva)</span>
                  </a>
                  <a href={foto(d.estatutos.archivo)} download className="cta-secondary gap-2">
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Descargar PDF
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Memorias anuales */}
      <section className="home-section home-section-blue" aria-labelledby="memorias-titulo">
        <div className="home-container">
          <h2 id="memorias-titulo" className="mb-2">Memorias anuales</h2>
          <p className="mb-6 text-muted-foreground">La actividad realizada por el Ateneo en cada temporada.</p>

          {memorias.length === 0 ? (
            <p className="italic text-muted-foreground">Próximamente se publicarán aquí las memorias.</p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {memorias.map((memoria, i) => (
                <li key={`${memoria.year}-${i}`}>
                  {/* Toda la tarjeta es un único enlace */}
                  <a
                    href={foto(memoria.archivo)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Memoria ${memoria.year} (PDF, se abre en una pestaña nueva)`}
                    className="home-card group relative flex h-full flex-col gap-1 p-5 focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-foreground"
                  >
                    {i === 0 && <span className="transparency-badge">Última</span>}
                    <span className="transparency-year">{memoria.year}</span>
                    <span className="text-sm text-muted-foreground">Memoria anual en PDF</span>
                    <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-bold underline decoration-blue-border decoration-2 underline-offset-4 group-hover:decoration-foreground">
                      Ver memoria
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <Bloques lista={d.extra} />
    </>
  )
}
