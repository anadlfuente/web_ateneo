"use client"

// Carrusel de fotos y vídeos (Claxon, Charanga y bloques de historia).
// - Flechas, puntos y deslizar con el dedo. Al pulsar una foto se abre en grande.
// - Las diapositivas que no se ven quedan fuera del teclado y del lector de pantalla.
// - Estilos en globals.css: .media-nav, .carousel-dots, .lightbox.

import { useState, useRef, useEffect } from "react"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { useIdioma } from "@/lib/idioma"

const T = {
  es: { carrusel: "carrusel", fotos: "Fotos", de: (i: number, n: number) => `${i} de ${n}`, grande: (a: string) => `Ver en grande: ${a}`,
        anterior: "Foto anterior", siguiente: "Foto siguiente", ir: (i: number, n: number) => `Ir a la foto ${i} de ${n}`, ampliada: "Foto ampliada", cerrar: "Cerrar" },
  en: { carrusel: "carousel", fotos: "Photos", de: (i: number, n: number) => `${i} of ${n}`, grande: (a: string) => `View larger: ${a}`,
        anterior: "Previous photo", siguiente: "Next photo", ir: (i: number, n: number) => `Go to photo ${i} of ${n}`, ampliada: "Enlarged photo", cerrar: "Close" },
}

type Foto = {
  src: string
  alt: string
  tipo?: string // "video" para vídeos; si no se pone, es foto
  poster?: string
}

type Props = {
  fotos: Foto[]
}

export default function Carrusel({ fotos }: Props) {
  const t = T[useIdioma()]
  const [actual, setActual] = useState(0)
  const [ampliada, setAmpliada] = useState(false)
  const inicioX = useRef<number | null>(null)
  const videos = useRef<(HTMLVideoElement | null)[]>([])
  const botonCerrar = useRef<HTMLButtonElement>(null)
  const ultimoFoco = useRef<HTMLElement | null>(null)
  const total = fotos.length

  // Al llegar al final vuelve a la primera, y al revés
  const siguiente = () => setActual((a) => (a + 1) % total)
  const anterior = () => setActual((a) => (a - 1 + total) % total)

  // Deslizar con el dedo en móvil (carrusel y vista ampliada)
  const alTocar = (e: React.TouchEvent) => {
    inicioX.current = e.touches[0].clientX
  }
  const alSoltar = (e: React.TouchEvent) => {
    if (inicioX.current === null) return
    const diferencia = e.changedTouches[0].clientX - inicioX.current
    if (diferencia < -50) siguiente()
    if (diferencia > 50) anterior()
    inicioX.current = null
  }

  const abrir = () => {
    ultimoFoco.current = document.activeElement as HTMLElement
    setAmpliada(true)
  }

  // Pausar los vídeos del carrusel al cambiar de diapositiva o al abrir la vista ampliada
  useEffect(() => {
    videos.current.forEach((video, i) => {
      if (video && (i !== actual || ampliada)) video.pause()
    })
  }, [actual, ampliada])

  // Vista ampliada: teclado (flechas y Escape), foco y bloquear el scroll de la página
  useEffect(() => {
    if (!ampliada) return
    const alPulsar = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAmpliada(false)
      if (e.key === "ArrowRight") siguiente()
      if (e.key === "ArrowLeft") anterior()
    }
    document.addEventListener("keydown", alPulsar)
    document.body.style.overflow = "hidden"
    botonCerrar.current?.focus()
    return () => {
      document.removeEventListener("keydown", alPulsar)
      document.body.style.overflow = ""
      ultimoFoco.current?.focus() // el foco vuelve a la foto que se abrió
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ampliada])

  if (total === 0) return null

  const elementoActual = fotos[actual]
  const esVideo = (f: Foto) => f.tipo === "video"

  return (
    <div className="carousel" role="region" aria-roledescription={t.carrusel} aria-label={t.fotos}>
      {/* Carrusel */}
      <div className="relative">
        <div className="overflow-hidden">
          <div
            className="flex transition-transform duration-500 ease-in-out motion-reduce:transition-none"
            style={{ transform: `translateX(-${actual * 100}%)` }}
            onTouchStart={alTocar}
            onTouchEnd={alSoltar}
          >
            {fotos.map((foto, i) => {
              const visible = i === actual
              return (
                <div
                  key={foto.src}
                  role="group"
                  aria-roledescription="diapositiva"
                  aria-label={t.de(i + 1, total)}
                  aria-hidden={!visible}
                  inert={!visible}
                  className="w-full shrink-0 flex items-center justify-center h-64 md:h-[500px] px-14 md:px-16"
                >
                  {esVideo(foto) ? (
                    <video
                      ref={(el) => {
                        videos.current[i] = el
                      }}
                      src={foto.src}
                      poster={foto.poster}
                      aria-label={foto.alt}
                      controls
                      playsInline
                      preload="metadata"
                      className="w-auto h-auto max-w-full max-h-full bg-black"
                    />
                  ) : (
                    // La foto es un botón: se puede ampliar también con el teclado
                    <button
                      type="button"
                      onClick={abrir}
                      className="carousel-zoom"
                      aria-label={t.grande(foto.alt)}
                    >
                      <img
                        src={foto.src}
                        alt=""
                        draggable={false}
                        loading={i === 0 ? undefined : "lazy"}
                        className="w-auto h-auto max-w-full max-h-full select-none"
                      />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {total > 1 && (
          <>
            <button type="button" onClick={anterior} aria-label={t.anterior} className="media-nav media-nav-prev">
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button type="button" onClick={siguiente} aria-label={t.siguiente} className="media-nav media-nav-next">
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* Puntos indicadores */}
      {total > 1 && (
        <div className="carousel-dots">
          {fotos.map((foto, i) => (
            <button
              key={foto.src}
              type="button"
              onClick={() => setActual(i)}
              aria-label={t.ir(i + 1, total)}
              aria-current={i === actual ? "true" : undefined}
              className="carousel-dot"
            />
          ))}
        </div>
      )}

      {/* Anuncio para lectores de pantalla al cambiar de foto */}
      <p className="sr-only" aria-live="polite">
        Foto {actual + 1} de {total}
      </p>

      {/* Vista ampliada (lightbox) */}
      {ampliada && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.ampliada}
          className="lightbox"
          onClick={() => setAmpliada(false)}
          onTouchStart={alTocar}
          onTouchEnd={alSoltar}
        >
          {esVideo(elementoActual) ? (
            <video
              key={elementoActual.src}
              src={elementoActual.src}
              poster={elementoActual.poster}
              aria-label={elementoActual.alt}
              controls
              autoPlay
              playsInline
              onClick={(e) => e.stopPropagation()}
              className="max-w-[90vw] max-h-[80vh] w-auto h-auto"
            />
          ) : (
            <img
              src={elementoActual.src}
              alt={elementoActual.alt}
              draggable={false}
              onClick={(e) => e.stopPropagation()}
              className="max-w-[90vw] max-h-[80vh] w-auto h-auto object-contain select-none"
            />
          )}

          <button
            ref={botonCerrar}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setAmpliada(false)
            }}
            aria-label={t.cerrar}
            className="media-nav media-nav-dark lightbox-close"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>

          {total > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  anterior()
                }}
                aria-label={t.anterior}
                className="media-nav media-nav-dark media-nav-prev"
              >
                <ChevronLeft className="h-6 w-6" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  siguiente()
                }}
                aria-label={t.siguiente}
                className="media-nav media-nav-dark media-nav-next"
              >
                <ChevronRight className="h-6 w-6" aria-hidden="true" />
              </button>

              <p className="lightbox-counter" aria-hidden="true">
                {actual + 1} / {total}
              </p>
            </>
          )}
        </div>
      )}
    </div>
  )
}
