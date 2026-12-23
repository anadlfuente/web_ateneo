"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { aISO, fechaLarga, infoAgrupacion, agrupacionesEvento, LOGOS_AGRUPACION, obtenerEventos, TIPOS_PUBLICOS, type Evento } from "@/lib/eventos"
import { formatearFecha, useNoticias, urlNoticia } from "@/lib/noticias"
import { TituloResaltado } from "@/components/cms/textos"
import { TIPOS_BLOQUE } from "@/lib/cms/bloques"
import type { Datos } from "@/lib/cms/esquema"

// Agenda y noticias (bloque "agenda" de la home): los textos se editan en el
// panel; los eventos y las noticias, en sus propias secciones del panel.
type DatosAgenda = { titulo: string; tituloEventos: string; numEventos: number; tituloNoticias: string; numNoticias: number }
const POR_DEFECTO = TIPOS_BLOQUE.agenda.porDefecto

function resumenPorPalabras(resumen: string) {
  const palabras = resumen.trim().split(/\s+/)
  return palabras.length > 18 ? `${palabras.slice(0, 18).join(" ")}…` : resumen
}

function capitalizar(texto: string) {
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}
export function HomeAgendaNewsSection({ datos = POR_DEFECTO }: { datos?: Datos }) {
  const d = datos as unknown as DatosAgenda
  const numEventos = Math.min(8, Math.max(1, Number(d.numEventos) || 4))
  const [eventos, setEventos] = useState<Evento[] | null>(null)
  const [error, setError] = useState(false)
  const { noticias, error: errorNoticias } = useNoticias({ limite: Math.min(8, Math.max(1, Number(d.numNoticias) || 4)) })

  useEffect(() => {
    obtenerEventos({ limite: 20, tipos: TIPOS_PUBLICOS })
      .then((items) => {
        const hoy = aISO(new Date())
        setEventos(items
          .filter((evento) => evento.fecha >= hoy)
          .sort((a, b) => a.fecha.localeCompare(b.fecha))
          .slice(0, numEventos))
      })
      .catch(() => setError(true))
  }, [numEventos])

  return (
    <section className="home-section home-section-blue text-foreground">
      <div className="home-container">
        <div className="section-intro mb-5">
          <h2 className="section-heading">
            <TituloResaltado texto={d.titulo} />
          </h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <p className="mb-4 font-semibold">{d.tituloEventos}</p>
            {eventos === null && !error && (
              <p role="status" aria-live="polite">Cargando eventos…</p>
            )}
            {error && (
              <p role="alert" className="home-card p-4">
                No hemos podido cargar el calendario. Inténtalo de nuevo más tarde.
              </p>
            )}
            {eventos?.length === 0 && (
              <p className="home-card p-4">No hay próximos eventos publicados.</p>
            )}
            {eventos && eventos.length > 0 && (
              <ul className="space-y-3">
                {eventos.map((evento) => (
                  <li key={evento.id}>
                    <Link href={`/evento?id=${evento.id}`} className="home-card home-card-link flex items-center justify-between gap-4 p-4">
                      <div className="min-w-0">
                        <p className="mb-1 text-sm font-semibold">{capitalizar(fechaLarga(evento.fecha))}{evento.hora ? ` · ${evento.hora} h` : ""}</p>
                        <h3 className="mb-1 font-semibold">{evento.titulo}</h3>
                        {evento.lugar && <p className="text-sm">{evento.lugar}</p>}
                      </div>
                      <Image
                        src={LOGOS_AGRUPACION[agrupacionesEvento(evento)[0]]}
                        alt={agrupacionesEvento(evento).map((a) => infoAgrupacion(a).nombre).join(", ")}
                        width={80}
                        height={80}
                        loading="lazy"
                        className="h-16 w-16 shrink-0 object-contain sm:h-20 sm:w-20"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/calendar" className="text-link mt-4 inline-flex min-h-11 items-center gap-2 font-semibold">
              Ver calendario completo <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

                    <div>
            <p className="mb-4 font-semibold">{d.tituloNoticias}</p>
            {noticias === null && !errorNoticias && (
              <p role="status" aria-live="polite">Cargando noticias…</p>
            )}
            {errorNoticias && (
              <p role="alert" className="home-card p-4">
                No se han podido cargar las noticias. Inténtalo de nuevo más tarde.
              </p>
            )}
            {noticias?.length === 0 && (
              <p className="home-card p-4">No hay noticias publicadas.</p>
            )}
            {noticias && noticias.length > 0 && (
              <ul className="space-y-3">
                {noticias.map((noticia) => (
                  <li key={noticia.slug}>
                    <a href={urlNoticia(noticia.slug)} className="home-card home-card-link grid grid-cols-[5.5rem_1fr] gap-3 p-3 sm:grid-cols-[7rem_1fr]">
                      <div className="relative aspect-square overflow-hidden">
                        <Image
                          src={noticia.imagen}
                          alt={noticia.tieneImagenPropia ? (noticia.imagenAlt || `Imagen de la noticia: ${noticia.titulo}`) : ""}
                          fill
                          sizes="112px"
                          loading="lazy"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="mb-1 text-sm">{formatearFecha(noticia.fecha)}</p>
                        <h3 className="mb-1 font-semibold">{noticia.titulo}</h3>
                        <p className="text-sm">{resumenPorPalabras(noticia.resumen)}</p>
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/noticias" className="text-link mt-4 inline-flex min-h-11 items-center gap-2 font-semibold">
              Ver todas las noticias <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
