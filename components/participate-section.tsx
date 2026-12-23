import { ArrowRight } from "lucide-react"
import TextoRico from "@/components/text-bold"
import { EnlaceWeb, TituloResaltado } from "@/components/cms/textos"
import { TIPOS_BLOQUE } from "@/lib/cms/bloques"
import type { Datos } from "@/lib/cms/esquema"

// "Únete al Ateneo" (bloque "participa" de la home).
type Tarjeta = { titulo: string; subtitulo: string; parrafos: string[]; boton: string; href: string; principal: boolean }
type DatosParticipa = { titulo: string; intro: string; tarjetas: Tarjeta[] }

const POR_DEFECTO = TIPOS_BLOQUE.participa.porDefecto

export function ParticipateSection({ datos = POR_DEFECTO }: { datos?: Datos }) {
  const d = datos as unknown as DatosParticipa
  return (
    <section className="home-section bg-background text-foreground">
      <div className="home-container">
        <div className="section-intro mb-5">
          <h2 className="section-heading">
            <TituloResaltado texto={d.titulo} />
          </h2>
          {d.intro && (
            <p className="mt-2 max-w-prose">
              <TextoRico texto={d.intro} />
            </p>
          )}
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {d.tarjetas.map((t, i) => (
            <article key={`${t.titulo}-${i}`} className="home-card flex flex-col items-start p-5 sm:p-6">
              <h3 className="mb-1 font-bold">{t.titulo}</h3>
              {t.subtitulo && <p className="mb-3 text-sm font-semibold">{t.subtitulo}</p>}
              <div className="mb-4 flex-1 space-y-3">
                {(t.parrafos ?? []).filter(Boolean).map((p, j) => (
                  <p key={j} className="text-sm leading-relaxed"><TextoRico texto={p} /></p>
                ))}
              </div>
              {t.boton && (
                t.principal ? (
                  <EnlaceWeb href={t.href} data-cta="participa" data-cta-location="participacion" className="cta-primary">{t.boton}</EnlaceWeb>
                ) : (
                  <EnlaceWeb href={t.href} className="text-link inline-flex min-h-11 items-center gap-2 font-semibold">
                    {t.boton} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </EnlaceWeb>
                )
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
