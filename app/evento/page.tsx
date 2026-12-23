"use client"

// Página de un evento: /evento?id=12
// Es una sola página que lee el número del evento en la dirección
// y pide ese evento al PHP. Así cualquier evento nuevo tiene su página al momento.
import { PageHero } from "@/components/page-hero"
import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "@/components/idioma/link"
import { ArrowLeft, ArrowRight, Calendar, CalendarPlus, Clock, MapPin, Ticket, Navigation, X } from "lucide-react"
import { AvisoPestana } from "@/components/idioma/aviso-pestana"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import {
  type Evento, obtenerEventos, infoAgrupacion, agrupacionesEvento, fechaLarga, aISO, urlMaps, rutaImagen, nombreTipo, imagenEvento, urlGoogleCalendar,
} from "@/lib/eventos"
import { RedesFlotante } from "@/components/redes-flotante"
import { Dialog, DialogContent, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog"
import { MigasDePan } from "@/components/migas-de-pan"
import { useIdioma } from "@/lib/idioma"

const T = {
  es: {
    calendario: "Calendario", errorTitulo: "No hemos podido cargar el evento", noTitulo: "Evento no encontrado",
    errorTexto: "Inténtalo de nuevo en unos minutos.", noTexto: "Puede que se haya cancelado o que el enlace no sea correcto.",
    volver: "Volver al calendario", cartel: (t: string) => `Cartel de ${t}`, cartelGrande: "Ver cartel a tamaño completo",
    cerrar: "Cerrar", celebrado: "Ya celebrado", fecha: "Fecha", hora: "Hora", lugar: "Lugar", llegar: "Cómo llegar",
    entrada: "Entrada", libre: "Entrada libre hasta completar aforo", comprar: "Comprar entradas", gcal: "Añadir a Google Calendar",
    proximos: "Ver los próximos eventos", acciones: "Acciones del evento",
  },
  en: {
    calendario: "Calendar", errorTitulo: "We couldn't load the event", noTitulo: "Event not found",
    errorTexto: "Please try again in a few minutes.", noTexto: "It may have been cancelled, or the link may be wrong.",
    volver: "Back to the calendar", cartel: (t: string) => `Poster for ${t}`, cartelGrande: "View the full-size poster",
    cerrar: "Close", celebrado: "Past event", fecha: "Date", hora: "Time", lugar: "Venue", llegar: "Get directions",
    entrada: "Admission", libre: "Free admission until full", comprar: "Buy tickets", gcal: "Add to Google Calendar",
    proximos: "See upcoming events", acciones: "Event actions",
  },
}

function DetalleEvento() {
  const id = Number(useSearchParams().get("id"))
  const idioma = useIdioma()
  const t = T[idioma]
  const [evento, setEvento] = useState<Evento | null>(null)
  const [estado, setEstado] = useState<"cargando" | "ok" | "no-existe" | "error">("cargando")

  useEffect(() => {
    if (!id) {
      setEstado("no-existe")
      return
    }
    setEstado("cargando")
    obtenerEventos({ id, idioma })
      .then((datos) => {
        if (datos.length === 0) {
          setEstado("no-existe")
          return
        }
        setEvento(datos[0])
        setEstado("ok")
        document.title = `${datos[0].titulo} · Ateneo Musical de Mieres`
      })
      .catch(() => setEstado("error"))
  }, [id, idioma])

  // Cargando
  if (estado === "cargando") {
    return (
      <div className="max-w-5xl mx-auto px-6 py-20 grid md:grid-cols-[2fr_3fr] gap-10" aria-busy="true">
        <div className="aspect-[3/4] bg-muted animate-pulse" />
        <div className="space-y-4">
          <div className="h-6 w-1/3 bg-muted rounded animate-pulse" />
          <div className="h-12 w-3/4 bg-muted rounded animate-pulse" />
          <div className="h-24 bg-muted rounded animate-pulse" />
        </div>
      </div>
    )
  }

  // Error o evento que no existe
  if (estado !== "ok" || !evento) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-32 text-center">
        <h1 className="font-serif text-4xl mb-4">
          {estado === "error" ? t.errorTitulo : t.noTitulo}
        </h1>
        <p className="text-muted-foreground mb-8">
          {estado === "error" ? t.errorTexto : t.noTexto}
        </p>
        <Link href="/calendar" className="text-link inline-flex min-h-11 items-center gap-2 font-semibold">
          <ArrowLeft className="h-4 w-4 text-primary-blue" aria-hidden="true" /> {t.volver}
        </Link>
      </div>
    )
  }

  const agrupaciones = agrupacionesEvento(evento).map((a) => infoAgrupacion(a, idioma))
  const cartel = rutaImagen(evento.imagen)
  const imagen = imagenEvento(evento)
  const mapa = urlMaps(evento)
  const yaPasado = evento.fecha < aISO(new Date())

  return (
    <>
      {/* Migas de pan */}
      <MigasDePan items={[{ nombre: t.calendario, href: "/calendar" }, { nombre: evento.titulo }]} />

    <article className="max-w-5xl mx-auto px-6 py-16 md:py-20">
      <Link
        href="/calendar"
        className="text-link mb-8 inline-flex min-h-11 items-center gap-2 font-semibold"
      >
        <ArrowLeft className="h-4 w-4 text-primary-blue" aria-hidden="true" /> {t.volver}
      </Link>

      <div className={`grid gap-10 md:gap-14 ${imagen ? "md:grid-cols-[2fr_3fr]" : ""}`}>
        {/* Cartel, o foto de la agrupación si no hay cartel */}
        {cartel ? (
          <Dialog>
            {/* Al pulsar el cartel se abre en grande encima de la página */}
            <DialogTrigger asChild>
              <button type="button" className="block w-full group cursor-zoom-in">
                <img
                  src={cartel}
                  alt={t.cartel(evento.titulo)}
                  className="w-full shadow-xl border border-border group-hover:shadow-2xl transition-shadow"
                />
                <span className="block text-center text-xs text-muted-foreground mt-2">
                  {t.cartelGrande}
                </span>
              </button>
            </DialogTrigger>

            <DialogContent
              showCloseButton={false}
              aria-describedby={undefined}
              className="p-0 border-0 bg-transparent shadow-none w-auto max-w-[95vw] sm:max-w-[95vw]"
            >
              {/* Título invisible: lo lee el lector de pantalla al abrir */}
              <DialogTitle className="sr-only">{t.cartel(evento.titulo)}</DialogTitle>
              <img
                src={cartel}
                alt={t.cartel(evento.titulo)}
                className="max-h-[90vh] max-w-[95vw] w-auto h-auto"
              />
              <DialogClose
                aria-label={t.cerrar}
                className="absolute top-3 right-3 w-10 h-10 flex items-center justify-center rounded-full bg-white text-foreground shadow-lg hover:bg-primary-blue hover:text-white transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </DialogClose>
            </DialogContent>
          </Dialog>
        ) : imagen ? (
          <img
            src={imagen}
            alt={agrupaciones.map((a) => a.nombre).join(", ")}
            className="w-full shadow-xl border border-border"
          />
        ) : null}

        {/* Información */}
        <div className={cartel ? "" : "max-w-3xl"}>
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {agrupaciones.map((info) => (
              <span key={info.nombre} className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${info.badge}`}>
                {info.nombre}
              </span>
            ))}
            <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-muted text-muted-foreground">
              {nombreTipo(evento.tipo, idioma)}
            </span>
            {yaPasado && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-foreground/10">
                {t.celebrado}
              </span>
            )}
          </div>

          <h1 className="font-serif text-4xl md:text-5xl leading-tight text-foreground mb-8">
            {evento.titulo}
          </h1>

          <dl className="space-y-4 mb-8">
            {/* Fecha */}
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 mt-0.5 text-primary-blue flex-shrink-0" />
              <div>
                <dt className="sr-only">{t.fecha}</dt>
                <dd className="first-letter:uppercase">{fechaLarga(evento.fecha, idioma)}</dd>
              </div>
            </div>

            {/* Hora */}
            {evento.hora && (
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 mt-0.5 text-primary-blue flex-shrink-0" />
                <div>
                  <dt className="sr-only">{t.hora}</dt>
                  <dd>{evento.hora}h</dd>
                </div>
              </div>
            )}

            {/* Lugar + enlace a Google Maps */}
            {evento.lugar && (
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 mt-0.5 text-primary-blue flex-shrink-0" />
                <div>
                  <dt className="sr-only">{t.lugar}</dt>
                  <dd>
                    {mapa ? (
                      <a href={mapa} target="_blank" rel="noopener" className="text-link">
                        {evento.lugar}
                        <AvisoPestana />
                      </a>
                    ) : (
                      evento.lugar
                    )}
                  </dd>
                </div>
              </div>
            )}

            {/* Entrada libre (solo si no hay enlace de entradas) */}
            {!evento.enlace_entradas && evento.tipo !== "ensayo" && (
              <div className="flex items-start gap-3">
                <Ticket className="w-5 h-5 mt-0.5 text-primary-blue flex-shrink-0" aria-hidden="true" />
                <div>
                  <dt className="sr-only">{t.entrada}</dt>
                  <dd>{t.libre}</dd>
                </div>
              </div>
            )}
          </dl>

          {/* Descripción */}
          {evento.descripcion && (
            <div className="border-t border-border pt-6 mb-8">
              <p className="text-lg leading-relaxed text-foreground/80 whitespace-pre-line">
                {evento.descripcion}
              </p>
            </div>
          )}

          {/* Acciones, con los botones de la web: amarillo = la principal (entradas o
              guardar la fecha), con borde = las demás. Si ya pasó, se ofrece el calendario. */}
          {!yaPasado ? (
            <div role="group" aria-label={t.acciones} className="flex flex-wrap items-center gap-3">
              {evento.enlace_entradas && (
                <a href={evento.enlace_entradas} target="_blank" rel="noopener" className="cta-primary gap-2">
                  <Ticket className="h-5 w-5" aria-hidden="true" /> {t.comprar}
                  <AvisoPestana />
                </a>
              )}
              <a
                href={urlGoogleCalendar(evento, idioma)}
                target="_blank"
                rel="noopener"
                className={`${evento.enlace_entradas ? "cta-secondary" : "cta-primary"} gap-2`}
              >
                <CalendarPlus className="h-5 w-5" aria-hidden="true" /> {t.gcal}
                <AvisoPestana />
              </a>
              {mapa && (
                <a href={mapa} target="_blank" rel="noopener" className="cta-secondary gap-2">
                  <Navigation className="h-5 w-5" aria-hidden="true" /> {t.llegar}
                  <AvisoPestana />
                </a>
              )}
            </div>
          ) : (
            <Link href="/calendar" className="text-link inline-flex min-h-11 items-center gap-2 font-semibold">
              {t.proximos} <ArrowRight className="h-4 w-4 text-primary-blue" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </article>
    </>
  )
}

export default function EventoPage() {
  const t = T[useIdioma()]
  return (
    <main className="min-h-screen">
      <Header />

      {/* Banner */}
      <PageHero imagen="/banner_2.png" altoMinimo="min-h-[40vh]">
        <h1 className="text-white">{t.calendario}</h1>
      </PageHero>

      {/* Suspense es necesario para que la página se pueda exportar como estática */}
      <Suspense fallback={<div className="min-h-[60vh]" />}>
        <DetalleEvento />
      </Suspense>
      <RedesFlotante />
      <Footer />
    </main>
  )
}