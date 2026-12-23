"use client"

// Claxon Boys y Charanga New Paentamala: texto con el logo flotante,
// carrusel de fotos y vídeos y llamada final. Editables en el panel.
import Image from "next/image"
import TextoRico from "@/components/text-bold"
import Carrusel from "@/components/carrusel"
import { MigasDePan } from "@/components/migas-de-pan"
import { Bloques } from "@/components/cms/bloques"
import { foto } from "@/components/cms/textos"
import { CabeceraPagina, SeccionLlamada } from "@/components/paginas/comunes"
import { useDocumento } from "@/lib/cms/cliente"
import { CHARANGA, CLAXON } from "@/lib/cms/documentos/paginas"

const DOCS = { claxon: CLAXON, charanga: CHARANGA } as const

export function PaginaFormacion({ formacion }: { formacion: keyof typeof DOCS }) {
  const d = useDocumento(DOCS[formacion])
  const fotos = (d.fotos ?? [])
    .filter((f) => f?.src)
    .map((f) => ({ ...f, src: foto(f.src), tipo: f.tipo ?? (/\.(mp4|webm)$/i.test(f.src) ? "video" : undefined) }))
  const llamadaAntes = d.llamada?.posicion === "antes"
  const idLlamada = `contratar-${formacion}`

  return (
    <>
      <CabeceraPagina banner={d.banner} />
      <MigasDePan items={[{ nombre: d.banner.titulo }]} />

      <section className="home-container pt-8 pb-12 space-y-10">
        <div className="flow-root">
          <h2 className="text-3xl md:text-4xl font-serif mb-6">{d.titulo}</h2>

          <div className="text-lg md:text-xl leading-relaxed text-muted-foreground text-justify hyphens-auto">
            {d.logo?.imagen && (
              <Image
                src={foto(d.logo.imagen)}
                alt={d.logo.alt}
                width={600}
                height={600}
                className="block mx-auto mb-8 w-2/3 max-w-xs h-auto md:float-right md:w-[38%] md:max-w-sm md:ml-10 md:mb-6 md:mt-1"
              />
            )}
            {(d.parrafos ?? []).map((p, i) => (
              <p key={i} className="mb-6 last:mb-0"><TextoRico texto={p} /></p>
            ))}
          </div>
        </div>

        {llamadaAntes && <SeccionLlamada llamada={d.llamada} id={idLlamada} seccion={false} />}
        {fotos.length > 0 && <Carrusel fotos={fotos} />}
      </section>

      {!llamadaAntes && <SeccionLlamada llamada={d.llamada} id={idLlamada} />}
      <Bloques lista={d.extra} />
    </>
  )
}
