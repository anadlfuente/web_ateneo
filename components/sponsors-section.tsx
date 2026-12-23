"use client"

// Patrocinadores (portada). Se editan en el panel: Contenido web › Toda la web › Patrocinadores.
import { useIdioma } from "@/lib/idioma"
import Image from "next/image"
import { useDocumento } from "@/lib/cms/cliente"
import { PATROCINADORES } from "@/lib/cms/documentos/global"
import { EnlaceWeb, TextoConEnlace, foto } from "@/components/cms/textos"

export function SponsorsSection() {
  const d = useDocumento(PATROCINADORES)
  const en = useIdioma() === "en"
  const lista = (d.lista ?? []).filter((p) => p?.logo)

  return (
    <section id="patrocinadores" className="home-section bg-background sponsors-strip text-foreground">
      <div className="home-container">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="sponsor-heading">{d.titulo}</h2>
            {d.texto && (
              <p className="mt-1 text-sm">
                <TextoConEnlace texto={d.texto} href={d.href} />
              </p>
            )}
          </div>
          {d.boton && (
            <EnlaceWeb href={d.href} className="cta-secondary sponsor-cta">
              {d.boton}
            </EnlaceWeb>
          )}
        </div>
        {lista.length > 0 && (
          <div
            role="region"
            aria-label={en ? "Logos of our current sponsors" : "Logotipos de los patrocinadores actuales"}
            className="rounded-xl bg-background p-3 sm:p-4"
          >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {lista.map((sponsor, i) => {
                const logo = (
                  <Image
                    src={foto(sponsor.logo)}
                    alt={sponsor.nombre}
                    width={140}
                    height={80}
                    sizes="(max-width: 640px) 40vw, (max-width: 1280px) 20vw, 11rem"
                    className="h-14 w-full max-w-[11rem] object-contain"
                  />
                )
                const clase = "sponsor-logo flex min-h-20 items-center justify-center rounded-md p-3 focus-visible:outline"
                return sponsor.link ? (
                  <a
                    key={`${sponsor.nombre}-${i}`}
                    href={sponsor.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={clase}
                    aria-label={en ? `${sponsor.nombre} website (opens in a new tab)` : `Sitio de ${sponsor.nombre} (se abre en una pestaña nueva)`}
                  >
                    {logo}
                  </a>
                ) : (
                  <div key={`${sponsor.nombre}-${i}`} className={clase}>{logo}</div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
