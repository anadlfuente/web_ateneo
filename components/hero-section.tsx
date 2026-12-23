import Image from "next/image"
import { useIdioma } from "@/lib/idioma"
import TextoRico from "@/components/text-bold"
import { EnlaceWeb, foto } from "@/components/cms/textos"
import { TIPOS_BLOQUE } from "@/lib/cms/bloques"
import type { Datos } from "@/lib/cms/esquema"

// Portada (bloque "portada" de la home). Contenido editable en el panel:
// Contenido web › Portada. Por defecto: lib/cms/bloques.ts.
type Boton = { texto: string; href: string }
type DatosPortada = {
  marca: string
  mensaje: string
  texto: string
  boton1: Boton
  boton2: Boton
  datos: string[]
  fotoOrdenador: string   // 2400 × 1000
  fotoMovil: string       // 1080 × 1350
  figura: string
}

const POR_DEFECTO = TIPOS_BLOQUE.portada.porDefecto as DatosPortada

export function HeroSection({ datos = POR_DEFECTO as unknown as Datos }: { datos?: Datos }) {
  const d = datos as unknown as DatosPortada
  const en = useIdioma() === "en"
  const figura = foto(d.figura)
  return (
    <section className="hero-banner relative isolate min-h-[33rem] overflow-hidden text-light sm:min-h-[42rem] lg:min-h-[44rem]">
      {/* Foto de fondo: collage de ordenador o de móvil, con el oscurecido encima */}
      <div className="absolute inset-0">
        <picture>
          {/* A partir de 768 px se usa el collage de ordenador; por debajo, el de móvil */}
          <source media="(min-width: 768px)" srcSet={foto(d.fotoOrdenador || d.fotoMovil)} />
          <img
            src={foto(d.fotoMovil || d.fotoOrdenador)}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 z-0 h-full w-full object-cover"
          />
        </picture>
        <div className="hero-banner-shade absolute inset-0 z-[1]" aria-hidden="true" />
      </div>
      {figura && (
        <div className="hero-foreground pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-[min(42vw,34rem)] md:block" aria-hidden="true">
          <Image
            src={figura}
            alt=""
            fill
            loading="lazy"
            sizes="(max-width: 767px) 0px, 34rem"
            className="object-contain object-bottom drop-shadow-[0_1rem_1.5rem_rgb(1_2_10_/_55%)]"
          />
        </div>
      )}

      <div className="home-container pointer-events-none relative z-20 flex min-h-[33rem] flex-col justify-center pb-16 pt-36 sm:min-h-[42rem] sm:pb-28 sm:pt-48 lg:min-h-[44rem] lg:pt-44">
        <div className="hero-copy pointer-events-auto w-[72%] max-w-3xl text-left md:w-[54%] lg:w-[56%]">
          <h1 className="hero-title mb-5">
            <span className="hero-title-brand">{d.marca}</span>
            <span className="hero-title-message">{d.mensaje}</span>
          </h1>
          {d.texto && (
            <p className="mb-7 max-w-prose text-base sm:text-lg">
              <TextoRico texto={d.texto} />
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            {d.boton1?.texto && (
              <EnlaceWeb href={d.boton1.href} data-cta="contratanos" data-cta-location="hero" className="cta-primary">{d.boton1.texto}</EnlaceWeb>
            )}
            {d.boton2?.texto && (
              <EnlaceWeb href={d.boton2.href} data-cta="hazte-socio" data-cta-location="hero" className="cta-secondary cta-secondary-on-dark">{d.boton2.texto}</EnlaceWeb>
            )}
          </div>
          {d.datos?.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm" aria-label={en ? "About the association" : "Datos de la asociación"}>
              {d.datos.filter(Boolean).map((dato) => <li key={dato}><strong>{dato}</strong></li>)}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
