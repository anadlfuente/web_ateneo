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
import { useIdioma } from "@/lib/idioma"

const T = {
  es: {
    junta: "Junta directiva", juntaTexto: "Las personas que dirigen la asociación.", estatutos: "Estatutos",
    estatutosTexto: "El documento que regula el funcionamiento de la asociación.", fundacional: "Documento fundacional",
    modificacion: (f: string) => `. Última modificación: ${f}`, estatutosTitulo: "Estatutos del Ateneo Musical de Mieres",
    estatutosResumen: "Recogen los fines de la asociación, su organización interna y su funcionamiento, así como los derechos y deberes de sus socios y socias.",
    ver: "Ver estatutos", nueva: "(se abre en una pestaña nueva)", descargar: "Descargar PDF",
    memorias: "Memorias anuales", memoriasTexto: "La actividad realizada por el Ateneo en cada temporada.",
    proximamente: "Próximamente se publicarán aquí las memorias.", memoriaLabel: (a: string) => `Memoria ${a} (PDF, se abre en una pestaña nueva)`,
    ultima: "Última", pdf: "Memoria anual en PDF", verMemoria: "Ver memoria",
  },
  en: {
    junta: "Board of directors", juntaTexto: "The people who run the association.", estatutos: "Statutes",
    estatutosTexto: "The document that governs how the association works.", fundacional: "Founding document",
    modificacion: (f: string) => `. Last amended: ${f}`, estatutosTitulo: "Statutes of the Ateneo Musical de Mieres",
    estatutosResumen: "They set out the aims of the association, its internal organisation and how it works, as well as the rights and duties of its members.",
    ver: "Read the statutes", nueva: "(opens in a new tab)", descargar: "Download PDF",
    memorias: "Annual reports", memoriasTexto: "What the Ateneo has done each season.",
    proximamente: "The annual reports will be published here soon.", memoriaLabel: (a: string) => `Annual report ${a} (PDF, opens in a new tab)`,
    ultima: "Latest", pdf: "Annual report (PDF)", verMemoria: "Read the report",
  },
}

export function PaginaTransparencia() {
  const d = useDocumento(TRANSPARENCIA)
  const t = T[useIdioma()]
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
          <h2 id="junta-titulo" className="mb-2">{t.junta}</h2>
          <p className="mb-6 text-muted-foreground">{t.juntaTexto}</p>
          <OrganigramaJunta presidencia={{ ...d.presidencia, foto: d.presidencia.foto ? foto(d.presidencia.foto) : undefined }} junta={d.junta ?? []} />
        </div>
      </section>

      {/* Estatutos */}
      {d.estatutos?.visible && d.estatutos.archivo && (
        <section className="home-section" aria-labelledby="estatutos-titulo">
          <div className="home-container">
            <h2 id="estatutos-titulo" className="mb-2">{t.estatutos}</h2>
            <p className="mb-6 text-muted-foreground">{t.estatutosTexto}</p>

            <div className="home-card flex flex-col gap-6 p-6 md:flex-row md:items-center md:gap-8 md:p-10">
              <div className="transparency-icon" aria-hidden="true">
                <Scale className="h-8 w-8" />
              </div>

              <div>
                <p className="mb-1 text-sm font-semibold text-muted-foreground">
                  {t.fundacional}
                  {d.estatutos.actualizacion && t.modificacion(d.estatutos.actualizacion)}
                </p>
                <p className="mb-3 text-2xl font-bold leading-tight md:text-3xl">{t.estatutosTitulo}</p>
                <p className="max-w-[60ch] text-muted-foreground">
                  {t.estatutosResumen}
                </p>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <a href={foto(d.estatutos.archivo)} target="_blank" rel="noopener noreferrer" className="cta-primary">
                    {t.ver}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">{t.nueva}</span>
                  </a>
                  <a href={foto(d.estatutos.archivo)} download className="cta-secondary gap-2">
                    <Download className="h-4 w-4" aria-hidden="true" />
                    {t.descargar}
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
          <h2 id="memorias-titulo" className="mb-2">{t.memorias}</h2>
          <p className="mb-6 text-muted-foreground">{t.memoriasTexto}</p>

          {memorias.length === 0 ? (
            <p className="italic text-muted-foreground">{t.proximamente}</p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {memorias.map((memoria, i) => (
                <li key={`${memoria.year}-${i}`}>
                  {/* Toda la tarjeta es un único enlace */}
                  <a
                    href={foto(memoria.archivo)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t.memoriaLabel(String(memoria.year))}
                    className="home-card group relative flex h-full flex-col gap-1 p-5 focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-foreground"
                  >
                    {i === 0 && <span className="transparency-badge">{t.ultima}</span>}
                    <span className="transparency-year">{memoria.year}</span>
                    <span className="text-sm text-muted-foreground">{t.pdf}</span>
                    <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-bold underline decoration-blue-border decoration-2 underline-offset-4 group-hover:decoration-foreground">
                      {t.verMemoria}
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
