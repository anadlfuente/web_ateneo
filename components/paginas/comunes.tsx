"use client"

// Piezas que comparten las páginas editables desde el panel.
import BloqueHistoria from "@/components/text-design"
import { PageHero } from "@/components/page-hero"
import { LlamadaContratar } from "@/components/llamada-contratar"
import { foto } from "@/components/cms/textos"
import { fondoSeccion } from "@/lib/fondos"
import { useComun } from "@/lib/i18n"

export type Banner = { titulo: string; subtitulo?: string; imagen: string; posicion?: string }

/** Cabecera con foto de las páginas interiores. */
export function CabeceraPagina({ banner, altoMinimo = "min-h-[40vh]", centrado = false }: { banner: Banner; altoMinimo?: string; centrado?: boolean }) {
  return (
    <PageHero imagen={foto(banner.imagen)} altoMinimo={altoMinimo} posicion={banner.posicion || "center"} centrado={centrado}>
      {centrado ? (
        <>
          <h1 className="text-white text-3xl md:text-5xl lg:text-6xl font-serif leading-tight">{banner.titulo}</h1>
          {banner.subtitulo && (
            <p className="text-white/90 text-lg md:text-xl lg:text-2xl font-serif mt-4 max-w-4xl mx-auto">{banner.subtitulo}</p>
          )}
        </>
      ) : banner.subtitulo ? (
        <div className="flex flex-col gap-3">
          <h1 className="text-white">{banner.titulo}</h1>
          <p className="font-serif max-w-3xl text-white">{banner.subtitulo}</p>
        </div>
      ) : (
        <h1 className="text-white">{banner.titulo}</h1>
      )}
    </PageHero>
  )
}

export type Capitulo = {
  titulo: string
  parrafos: string[]
  imagen?: string | null
  alt?: string
  flotante?: boolean
  altura?: string
  fotos?: { src: string; alt: string; tipo?: string }[] | null
}

/** Capítulos de historia con fondos alternos (Quiénes somos, Banda, Coral). */
export function Capitulos({ lista, desplazamiento = 0 }: { lista: Capitulo[]; desplazamiento?: number }) {
  return (
    <>
      {(lista ?? []).map((b, i) => {
        const fotos = (b.fotos ?? []).filter((f) => f?.src).map((f) => ({ ...f, src: foto(f.src) }))
        return (
          <section key={`${b.titulo}-${i}`} className={fondoSeccion(i + desplazamiento)}>
            <div className="home-container">
              <BloqueHistoria
                titulo={b.titulo}
                parrafos={(b.parrafos ?? []).filter(Boolean)}
                imagen={b.imagen ? foto(b.imagen) : null}
                alt={b.alt ?? ""}
                fotos={fotos.length ? fotos : null}
                flotante={!!b.flotante}
                altura={b.altura ?? ""}
                invertido={i % 2 === 1}
              />
            </div>
          </section>
        )
      })}
    </>
  )
}

export type Llamada = { visible: boolean; titulo: string; texto: string; boton: string; href: string; externo?: string }

/** Llamada final «¿Quieres contar con…?» en su propia sección. */
export function SeccionLlamada({ llamada, id = "contratar-final", seccion = true }: { llamada: Llamada; id?: string; seccion?: boolean }) {
  const c = useComun()
  if (!llamada?.visible) return null
  const externo = llamada.externo || (/^https?:\/\//.test(llamada.href) ? c.pestanaNueva : undefined)
  const bloque = (
    <LlamadaContratar id={id} titulo={llamada.titulo} texto={llamada.texto} href={llamada.href || "/contacto"} boton={llamada.boton} externo={externo} />
  )
  if (!seccion) return bloque
  return (
    <section className="home-section" aria-labelledby={id}>
      <div className="home-container">{bloque}</div>
    </section>
  )
}
