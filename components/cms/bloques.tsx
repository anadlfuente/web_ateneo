"use client"

// Dibuja una lista de bloques (lib/cms/bloques.ts) en la web pública.
//   <Bloques lista={pagina.extra} />                       → solo bloques genéricos
//   <Bloques lista={inicio.bloques} propios={{ portada }} /> → con los de la portada
// Cada bloque recibe su contenido ya combinado con el de por defecto de su tipo,
// así un bloque guardado antes de que su tipo ganase un campo nuevo sigue funcionando.

import { useComun } from "@/lib/i18n"
import type { ComponentType } from "react"
import TextoRico from "@/components/text-bold"
import Carrusel from "@/components/carrusel"
import { LlamadaContratar } from "@/components/llamada-contratar"
import { VideoYoutube } from "@/components/cookies/video-youtube"
import { EnlaceWeb, TituloResaltado, foto, sinMarcas } from "@/components/cms/textos"
import { TIPOS_BLOQUE, idYoutube } from "@/lib/cms/bloques"
import { combinar, type Bloque, type Datos } from "@/lib/cms/esquema"
import { BLOQUES_EN } from "@/lib/cms/ingles"
import { useIdioma } from "@/lib/idioma"

export type PropsBloque = { datos: Datos; id: string }
export type ComponenteBloque = ComponentType<PropsBloque>

type Boton = { texto: string; href: string }
const s = (v: unknown) => (typeof v === "string" ? v : "")
const textos = (v: unknown) => (Array.isArray(v) ? v.filter((p): p is string => typeof p === "string" && p.trim() !== "") : [])
const boton = (v: unknown): Boton | null => {
  const b = v as Boton | undefined
  return b && b.texto?.trim() && b.href?.trim() ? b : null
}

function Seccion({ fondo, id, children, etiqueta }: { fondo: unknown; id: string; children: React.ReactNode; etiqueta?: string }) {
  return (
    <section
      id={`bloque-${id}`}
      aria-labelledby={etiqueta}
      className={`home-section ${fondo === "azul" ? "home-section-blue" : "bg-background"} text-foreground`}
    >
      <div className="home-container">{children}</div>
    </section>
  )
}

function Parrafos({ lista, className = "" }: { lista: string[]; className?: string }) {
  return (
    <div className={`cms-parrafos ${className}`}>
      {lista.map((p, i) => (
        <p key={i}><TextoRico texto={p} /></p>
      ))}
    </div>
  )
}

function BotonBloque({ datos, ubicacion }: { datos: unknown; ubicacion: string }) {
  const b = boton(datos)
  if (!b) return null
  return (
    <EnlaceWeb href={b.href} className="cta-primary mt-6" data-cta-location={ubicacion}>
      {b.texto}
    </EnlaceWeb>
  )
}

// ── Bloques genéricos ──

const BloqueTexto: ComponenteBloque = ({ datos, id }) => {
  const titulo = s(datos.titulo)
  return (
    <Seccion fondo={datos.fondo} id={id} etiqueta={titulo ? `titulo-${id}` : undefined}>
      <div className={`max-w-[68ch] ${datos.centrado ? "mx-auto text-center" : ""}`}>
        {titulo && <h2 id={`titulo-${id}`} className="section-heading mb-4"><TituloResaltado texto={titulo} /></h2>}
        <Parrafos lista={textos(datos.parrafos)} />
        <BotonBloque datos={datos.boton} ubicacion={`bloque-${id}`} />
      </div>
    </Seccion>
  )
}

const BloqueImagenTexto: ComponenteBloque = ({ datos, id }) => {
  const titulo = s(datos.titulo)
  const imagen = foto(s(datos.imagen))
  return (
    <Seccion fondo={datos.fondo} id={id} etiqueta={titulo ? `titulo-${id}` : undefined}>
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
        {imagen && (
          <img
            src={imagen}
            alt={s(datos.alt)}
            loading="lazy"
            className={`block h-auto w-full object-cover ${datos.lado === "derecha" ? "md:order-last" : ""}`}
          />
        )}
        <div className={imagen ? "" : "md:col-span-2 max-w-[68ch]"}>
          {titulo && <h2 id={`titulo-${id}`} className="section-heading mb-4"><TituloResaltado texto={titulo} /></h2>}
          <Parrafos lista={textos(datos.parrafos)} />
          <BotonBloque datos={datos.boton} ubicacion={`bloque-${id}`} />
        </div>
      </div>
    </Seccion>
  )
}

const BloqueLlamada: ComponenteBloque = ({ datos, id }) => {
  const c = useComun()
  const href = s(datos.href) || "/contacto"
  return (
    <section className="home-section" aria-labelledby={`llamada-${id}`}>
      <div className="home-container">
        <LlamadaContratar
          id={`llamada-${id}`}
          titulo={s(datos.titulo)}
          texto={s(datos.texto)}
          href={href}
          boton={s(datos.boton) || "Contacta con nosotros"}
          externo={/^https?:\/\//.test(href) ? c.pestanaNueva : undefined}
        />
      </div>
    </section>
  )
}

const BloqueAviso: ComponenteBloque = ({ datos, id }) => {
  const tono = ["azul", "amarillo", "verde"].includes(s(datos.tono)) ? s(datos.tono) : "amarillo"
  const titulo = s(datos.titulo)
  const b = boton(datos.boton)
  return (
    <section className="home-section cms-aviso-seccion" aria-labelledby={titulo ? `aviso-${id}` : undefined}>
      <div className="home-container">
        <div className={`cms-aviso cms-aviso-${tono}`}>
          <div>
            {titulo && <h2 id={`aviso-${id}`} className="cms-aviso-titulo">{titulo}</h2>}
            {s(datos.texto) && <p><TextoRico texto={s(datos.texto)} /></p>}
          </div>
          {b && (
            <EnlaceWeb href={b.href} className="cta-primary cms-aviso-boton">{b.texto}</EnlaceWeb>
          )}
        </div>
      </div>
    </section>
  )
}

const BloqueGaleria: ComponenteBloque = ({ datos, id }) => {
  const fotos = (Array.isArray(datos.fotos) ? datos.fotos : [])
    .filter((f): f is { src: string; alt: string } => !!f && typeof f.src === "string" && f.src !== "")
    .map((f) => ({ src: foto(f.src), alt: s(f.alt), tipo: /\.(mp4|webm)$/i.test(f.src) ? "video" : undefined }))
  if (fotos.length === 0) return null
  const titulo = s(datos.titulo)
  return (
    <Seccion fondo={datos.fondo} id={id} etiqueta={titulo ? `titulo-${id}` : undefined}>
      {titulo && <h2 id={`titulo-${id}`} className="section-heading mb-6"><TituloResaltado texto={titulo} /></h2>}
      <Carrusel fotos={fotos} />
    </Seccion>
  )
}

const BloqueVideo: ComponenteBloque = ({ datos, id }) => {
  const codigo = idYoutube(s(datos.id))
  if (!codigo) return null
  const titulo = s(datos.titulo)
  return (
    <Seccion fondo={datos.fondo} id={id} etiqueta={titulo ? `titulo-${id}` : undefined}>
      <div className="mx-auto max-w-4xl">
        {titulo && <h2 id={`titulo-${id}`} className="section-heading mb-6"><TituloResaltado texto={titulo} /></h2>}
        <VideoYoutube id={codigo} titulo={sinMarcas(titulo) || "Vídeo del Ateneo Musical de Mieres"} />
        {s(datos.texto) && <p className="mt-4 max-w-prose"><TextoRico texto={s(datos.texto)} /></p>}
      </div>
    </Seccion>
  )
}

export const COMPONENTES_GENERICOS: Record<string, ComponenteBloque> = {
  texto: BloqueTexto,
  "imagen-texto": BloqueImagenTexto,
  llamada: BloqueLlamada,
  aviso: BloqueAviso,
  galeria: BloqueGaleria,
  video: BloqueVideo,
}

/** Dibuja los bloques visibles, en orden. */
export function Bloques({ lista, propios = {} }: { lista: Bloque[] | undefined; propios?: Record<string, ComponenteBloque> }) {
  const idioma = useIdioma()
  if (!Array.isArray(lista)) return null
  return (
    <>
      {lista.map((bloque) => {
        if (!bloque || bloque.visible === false) return null
        const Componente = propios[bloque.tipo] ?? COMPONENTES_GENERICOS[bloque.tipo]
        if (!Componente) return null
        // Lo guardado se completa con el contenido inicial del tipo, en el idioma de la página
        const inicial = (idioma === "en" ? BLOQUES_EN[bloque.tipo] : undefined) ?? TIPOS_BLOQUE[bloque.tipo]?.porDefecto ?? {}
        const datos = combinar(inicial, bloque.datos)
        return <Componente key={bloque.id} id={bloque.id} datos={datos} />
      })}
    </>
  )
}
