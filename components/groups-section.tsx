import Image from "next/image"
import Link from "@/components/idioma/link"
import { ArrowRight } from "lucide-react"
import { TituloResaltado, foto } from "@/components/cms/textos"
import { TIPOS_BLOQUE } from "@/lib/cms/bloques"
import type { Datos } from "@/lib/cms/esquema"
import { useIdioma } from "@/lib/idioma"

// Tarjetas de las agrupaciones (bloque "agrupaciones" de la home).
type Tarjeta = { nombre: string; descripcion: string; imagen: string; posicion?: string; href: string; miembros?: string }
type DatosAgrupaciones = { titulo: string; intro: string; textoEnlace: string; tarjetas: Tarjeta[] }

const POR_DEFECTO = TIPOS_BLOQUE.agrupaciones.porDefecto

export function GroupsSection({ datos = POR_DEFECTO }: { datos?: Datos }) {
  const d = datos as unknown as DatosAgrupaciones
  const en = useIdioma() === "en"
  return (
    <section id="agrupaciones" className="home-section bg-background text-foreground">
      <div className="home-container">
        <div className="section-intro mb-5 flex flex-col items-start gap-2 sm:mb-6">
          <h2 className="section-heading">
            <TituloResaltado texto={d.titulo} />
          </h2>
          {d.intro && <p className="max-w-prose">{d.intro}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {d.tarjetas.map(({ nombre, descripcion, imagen, posicion, href, miembros }, i) => (
            <article key={`${nombre}-${i}`} className="group-card group relative flex flex-col">
              <div className="relative aspect-[4/3]">
                <div className="absolute inset-0 overflow-hidden bg-primary-blue/15">
                  {imagen && (
                    <Image
                      src={foto(imagen)}
                      alt={en ? `${nombre} performing` : `Actuación de ${nombre}`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                      loading="lazy"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      style={{ objectPosition: posicion || "50% 50%" }}
                    />
                  )}
                </div>
                {miembros && (
                  <p className="group-member-count pointer-events-none absolute bottom-3 right-3 z-10 rounded-full px-3 py-1 text-sm font-bold shadow-sm">
                    {miembros} {en ? "members" : "miembros"}
                  </p>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="mb-2 font-bold">{nombre}</h3>
                <p className="mb-3 flex-1 text-sm leading-relaxed">{descripcion}</p>
                {/* El ::after del enlace cubre toda la tarjeta: se puede pulsar en cualquier parte */}
                <Link href={href || "/"} aria-label={en ? `Discover ${nombre}` : `Conocer ${nombre}`} className="text-link inline-flex min-h-11 items-center gap-2 font-semibold after:absolute after:inset-0 after:content-['']">
                  {d.textoEnlace} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
