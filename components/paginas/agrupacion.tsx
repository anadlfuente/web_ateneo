"use client"

// Banda Sinfónica y Coral Cantares: mismas piezas, cada una con su documento.
//   pagina/banda, pagina/banda-directores, pagina/coral, pagina/coral-director
import TextoRico from "@/components/text-bold"
import { PerfilDirector } from "@/components/perfil-director"
import { Bloques } from "@/components/cms/bloques"
import { EnlaceWeb, foto } from "@/components/cms/textos"
import { CabeceraPagina, Capitulos, SeccionLlamada, type Capitulo } from "@/components/paginas/comunes"
import { useDocumento } from "@/lib/cms/cliente"
import { BANDA, BANDA_DIRECTORES, CORAL, CORAL_DIRECTOR } from "@/lib/cms/documentos/paginas"
import { fondoSeccion } from "@/lib/fondos"
import type { Bloque } from "@/lib/cms/esquema"
import { useIdioma } from "@/lib/idioma"

const DOCS = { banda: BANDA, coral: CORAL } as const
const DOCS_DIRECTORES = { banda: BANDA_DIRECTORES, coral: CORAL_DIRECTOR } as const
const NOMBRES = { banda: "Banda Sinfónica", coral: "Coral Cantares" } as const
const NOMBRES_EN = { banda: "Symphonic Band", coral: "Coral Cantares" } as const
type Agrupacion = keyof typeof DOCS

type DatosAgrupacion = {
  banner: { titulo: string; subtitulo?: string; imagen: string; posicion?: string }
  logo?: { imagen: string; alt: string }
  introduccion: string[]
  unirse: { visible: boolean; titulo: string; texto: string; boton: string; href: string }
  bloques: Capitulo[]
  llamada: { visible: boolean; titulo: string; texto: string; boton: string; href: string }
  extra: Bloque[]
}

const useAgrupacion = (a: Agrupacion) => useDocumento(DOCS[a] as { clave: string; porDefecto: DatosAgrupacion })

export function CabeceraAgrupacion({ agrupacion }: { agrupacion: Agrupacion }) {
  const d = useAgrupacion(agrupacion)
  return <CabeceraPagina banner={d.banner} altoMinimo="min-h-[60vh]" />
}

export function LlamadaAgrupacion({ agrupacion }: { agrupacion: Agrupacion }) {
  const d = useAgrupacion(agrupacion)
  return <SeccionLlamada llamada={d.llamada} />
}

export function HistoriaAgrupacion({ agrupacion }: { agrupacion: Agrupacion }) {
  const d = useAgrupacion(agrupacion)
  const logo = d.logo?.imagen ? d.logo : null
  return (
    <>
      <section className="home-section">
        <div className={`home-container grid gap-10 lg:items-start ${logo ? "lg:grid-cols-[minmax(0,1fr)_auto_20rem]" : "lg:grid-cols-[minmax(0,1fr)_20rem]"}`}>
          <div className="max-w-[68ch] space-y-5 text-base leading-relaxed text-foreground md:text-lg [&>p:first-child]:text-xl [&>p:first-child]:font-medium">
            {(d.introduccion ?? []).map((p, i) => (
              <p key={i}><TextoRico texto={p} /></p>
            ))}
          </div>

          {logo && <img src={foto(logo.imagen)} alt={logo.alt} className="mx-auto w-28 lg:w-60 lg:self-center" />}

          {d.unirse?.visible && (
            <aside aria-labelledby="unirse-titulo" className="home-card order-first p-6 lg:order-none">
              <h2 id="unirse-titulo" className="mb-3 text-xl!">{d.unirse.titulo}</h2>
              <p className="mb-5">{d.unirse.texto}</p>
              {d.unirse.boton && (
                <EnlaceWeb href={d.unirse.href} className="cta-primary w-full">{d.unirse.boton}</EnlaceWeb>
              )}
            </aside>
          )}
        </div>
      </section>

      <Capitulos lista={d.bloques} />
      <Bloques lista={d.extra} />
    </>
  )
}

type Ficha = { titulo?: string; cargo?: string; nombre?: string; imagen?: string | null; alt?: string; parrafos: string[] }

export function DirectoresAgrupacion({ agrupacion }: { agrupacion: Agrupacion }) {
  const idioma = useIdioma()
  const d = useDocumento(DOCS_DIRECTORES[agrupacion] as { clave: string; porDefecto: { bloques: Ficha[]; extra: Bloque[] } })
  return (
    <>
      {(d.bloques ?? []).map((ficha, i) => (
        <section key={`${ficha.nombre}-${i}`} className={`${fondoSeccion(i + 1)} ${i === 0 ? "pt-10!" : ""}`}>
          <div className="home-container">
            <PerfilDirector
              titulo={ficha.titulo || ficha.cargo || ""}
              cargo={ficha.cargo}
              nombre={ficha.nombre}
              imagen={ficha.imagen ? foto(ficha.imagen) : null}
              alt={ficha.alt}
              parrafos={(ficha.parrafos ?? []).filter(Boolean)}
              agrupacion={(idioma === "en" ? NOMBRES_EN : NOMBRES)[agrupacion]}
              invertido={i % 2 === 1}
            />
          </div>
        </section>
      ))}
      <Bloques lista={d.extra} />
    </>
  )
}
