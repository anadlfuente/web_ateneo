"use client"

// Bloque "Vídeos" de la portada.
// - Un reproductor grande con el vídeo seleccionado.
// - Una lista con el resto de vídeos: al pulsar uno, pasa al reproductor.
// - El reproductor usa <VideoYoutube>, que NO carga nada de YouTube
//   hasta que se aceptan las cookies de contenido de terceros.
// - Las miniaturas tampoco se piden a YouTube sin consentimiento:
//   se usa la imagen propia (`miniatura`) o un fondo neutro.

import { useState } from "react"
import TextoRico from "@/components/text-bold"
import { EnlaceWeb, TituloResaltado } from "@/components/cms/textos"
import { TIPOS_BLOQUE, idYoutube } from "@/lib/cms/bloques"
import type { Datos } from "@/lib/cms/esquema"
import { ArrowRight, Play, Youtube } from "lucide-react"
import { VideoYoutube } from "@/components/cookies/video-youtube"
import { useConsentimiento } from "@/components/cookies/consentimiento-provider"
import { AvisoPestana } from "@/components/idioma/aviso-pestana"

interface Video {
  id: string          // dirección de YouTube o lo que va después de "watch?v="
  titulo: string
  agrupacion: string  // aparece como etiqueta encima del título
  fecha?: string      // texto libre: "Diciembre 2025", "Santa Cecilia 2024"...
  miniatura?: string  // opcional: imagen propia en /public (p. ej. "/videos/santa-cecilia.jpg")
}

type DatosVideos = {
  titulo: string
  canal: string
  textoCanal: string
  videos: Video[]
  cierre: { visible: boolean; titulo: string; texto: string; boton: string; href: string }
}

// La lista se edita en el panel (Contenido web › Portada › Vídeos). El primero es el que aparece al cargar.
const POR_DEFECTO = TIPOS_BLOQUE.videos.porDefecto

export function VideosSection({ datos = POR_DEFECTO }: { datos?: Datos }) {
  const d = datos as unknown as DatosVideos
  const videos = (d.videos ?? []).map((v) => ({ ...v, id: idYoutube(v.id) })).filter((v) => v.id)
  const [elegido, setActual] = useState<Video | null>(null)
  const actual = videos.find((v) => v.id === elegido?.id) ?? videos[0]
  const { consentimiento } = useConsentimiento()
  const puedeCargarYoutube = consentimiento?.externos === true

  if (videos.length === 0) return null

  // Miniatura: primero la propia; si no hay y ya hay consentimiento, la de YouTube en alta
  const miniaturaDe = (v: Video) =>
    v.miniatura ?? (puedeCargarYoutube ? `https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg` : null)

  return (
    <section id="videos" className="home-section home-section-blue text-foreground">
      <div className="home-container">
        {/* Cabecera */}
        <div className="section-intro mb-6 flex flex-col items-start gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="section-heading">
              <TituloResaltado texto={d.titulo} />
            </h2>
          </div>
          {d.canal && (
          <a
            href={d.canal}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link inline-flex min-h-11 items-center font-semibold"
          >
            <Youtube className="w-5 h-5 mr-2" />
            {d.textoCanal}
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            <AvisoPestana />
          </a>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Reproductor */}
          <div className="lg:col-span-2">
            {/* `key` hace que el reproductor se reinicie al cambiar de vídeo */}
            <VideoYoutube key={actual.id} id={actual.id} titulo={actual.titulo} />
            <div className="mt-4">
              <p className="text-sm font-bold">
                {actual.agrupacion}
                {actual.fecha && <span className="font-normal"> · {actual.fecha}</span>}
              </p>
              <h3 className="mt-1 font-semibold">{actual.titulo}</h3>
            </div>
          </div>

          {/* Lista de vídeos */}
          <ul className="flex flex-col gap-3">
            {videos.filter((v) => v.id !== actual.id).map((v) => {
              const seleccionado = v.id === actual.id
              const miniatura = miniaturaDe(v)
              return (
                <li key={v.id}>
                  <button
                    type="button"
                    onClick={() => setActual(v)}
                    aria-pressed={seleccionado}
                    className="home-card-shadow group w-full flex gap-4 p-3 text-left"
                  >
                    <div className="relative aspect-video w-32 flex-shrink-0 overflow-hidden rounded-lg bg-primary-blue/20">
                      {miniatura && (
                        <img
                          src={miniatura}
                          alt=""
                          loading="lazy"
                          onLoad={(e) => {
                            // Si el vídeo no tiene versión en alta, YouTube devuelve una imagen de 120 px
                            const img = e.currentTarget
                            if (img.naturalWidth <= 120 && !img.src.includes("hqdefault")) {
                              img.src = `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`
                            }
                          }}
                          className="w-full h-full object-cover"
                        />
                      )}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-foreground/90">
                          <Play className="ml-0.5 h-4 w-4 fill-background text-background" />
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col justify-center min-w-0">
                      <span className="text-xs font-bold">{v.agrupacion}</span>
                      <span className="line-clamp-3 text-sm font-semibold leading-snug text-foreground">
                        {v.titulo}
                      </span>
                      {v.fecha && <span className="text-xs text-muted-foreground mt-1">{v.fecha}</span>}
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        {d.cierre?.visible && (
          <div className="mt-8 flex flex-col items-start gap-4 border-t border-primary-blue/60 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="section-heading">{d.cierre.titulo}</h2>
              {d.cierre.texto && <p className="mt-2"><TextoRico texto={d.cierre.texto} /></p>}
            </div>
            {d.cierre.boton && (
              <EnlaceWeb href={d.cierre.href} data-cta="pedir-presupuesto" data-cta-location="videos" className="cta-primary">
                {d.cierre.boton}
              </EnlaceWeb>
            )}
          </div>
        )}
      </div>
    </section>
  )
}