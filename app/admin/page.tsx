"use client"

// Inicio del panel: atajos, lo próximo del calendario, la noticia destacada
// de la web y los usuarios que pueden entrar al panel.

import { useEffect, useState } from "react"
import Link from "next/link"
import { CalendarDays, ChevronRight, LayoutTemplate, MapPin, Newspaper, Star, Users } from "lucide-react"
import { useSesionAdmin } from "@/components/admin/sesion-admin"
import { UsuariosPanel } from "@/components/admin/usuarios-panel"
import { ErrorAdmin } from "@/lib/admin"
import { listarEventosAdmin, type EventoGuardado } from "@/lib/admin-eventos"
import { listarNoticiasAdmin, type NoticiaListaAdmin } from "@/lib/admin-noticias"
import { aISO } from "@/lib/eventos"
import { formatearFecha } from "@/lib/noticias"

const APARTADOS = [
  {
    href: "/admin/web/",
    titulo: "Contenido web",
    texto: "Portada, páginas, menú, pie, patrocinadores y formularios: textos, fotos y secciones.",
    Icono: LayoutTemplate,
    principal: true,
  },
  { href: "/admin/eventos/", titulo: "Eventos", texto: "Conciertos, actuaciones, ensayos y actividades del calendario.", Icono: CalendarDays },
  { href: "/admin/noticias/", titulo: "Noticias", texto: "Crear, editar y publicar noticias.", Icono: Newspaper },
  { href: "/admin/organigrama/", titulo: "Organigrama", texto: "Músicos de la Banda y voces de la Coral, y su orden.", Icono: Users },
]

const MAX_EVENTOS = 4

export default function AdminInicio() {
  const { cuenta, sesionCaducada } = useSesionAdmin()
  const [eventos, setEventos] = useState<{ lista: EventoGuardado[]; proximos: boolean } | null>(null)
  const [noticia, setNoticia] = useState<{ n: NoticiaListaAdmin | null; destacada: boolean } | null>(null)
  const [errores, setErrores] = useState({ eventos: false, noticias: false })

  useEffect(() => {
    const fallo = (que: "eventos" | "noticias") => (err: unknown) => {
      if (err instanceof ErrorAdmin && err.estado === 401) return sesionCaducada()
      setErrores((e) => ({ ...e, [que]: true }))
    }

    listarEventosAdmin()
      .then((todos) => {
        const hoy = aISO(new Date())
        const publicados = todos.filter((e) => e.publicado)
        const proximos = publicados.filter((e) => e.fecha >= hoy).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
        // Si no hay nada por delante, los más recientes
        const recientes = publicados.filter((e) => e.fecha < hoy).sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora))
        setEventos(proximos.length ? { lista: proximos.slice(0, MAX_EVENTOS), proximos: true } : { lista: recientes.slice(0, MAX_EVENTOS), proximos: false })
      })
      .catch(fallo("eventos"))

    listarNoticiasAdmin()
      .then((todas) => {
        const publicadas = todas.filter((n) => n.publicado).sort((a, b) => b.fecha.localeCompare(a.fecha))
        const destacada = publicadas.find((n) => n.destacada)
        setNoticia({ n: destacada ?? publicadas[0] ?? null, destacada: !!destacada })
      })
      .catch(fallo("noticias"))
  }, [sesionCaducada])

  const nombre = cuenta.nombre && !cuenta.principal ? cuenta.nombre.split(" ")[0] : ""

  return (
    <>
      <h1 className="cms-titulo">{nombre ? `Hola, ${nombre}` : "Hola de nuevo"}</h1>
      <p className="mt-1 mb-8 text-foreground/70">¿Qué quieres cambiar hoy?</p>

      <ul className="adm-atajos">
        {APARTADOS.map(({ href, titulo, texto, Icono, principal }) => (
          <li key={href} className={principal ? "sm:col-span-2" : undefined}>
            <Link href={href} className={`adm-atajo ${principal ? "adm-atajo-principal" : ""}`}>
              <span className="adm-atajo-icono" aria-hidden="true">
                <Icono className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-lg font-bold">{titulo}</span>
                <span className="text-sm text-foreground/65">{texto}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="adm-resumen">
        {/* Calendario */}
        <section aria-labelledby="inicio-eventos" className="cms-panel">
          <div className="adm-resumen-cabecera">
            <h2 id="inicio-eventos" className="cms-seccion-titulo">
              {eventos && !eventos.proximos ? "Últimos eventos" : "Próximos eventos"}
            </h2>
            <Link href="/admin/eventos/" className="adm-resumen-todos">Todos<span className="sr-only"> los eventos</span></Link>
          </div>
          {errores.eventos ? (
            <p className="cms-vacio">No se han podido cargar los eventos.</p>
          ) : !eventos ? (
            <p role="status" className="cms-vacio">Cargando…</p>
          ) : eventos.lista.length === 0 ? (
            <p className="cms-vacio">
              No hay eventos publicados. <Link href="/admin/eventos/editar/" className="font-semibold underline">Crear uno</Link>
            </p>
          ) : (
            <>
              {!eventos.proximos && <p className="mb-3 text-sm text-foreground/65">No hay nada en el calendario por delante. Estos son los más recientes.</p>}
              <ol className="adm-agenda">
                {eventos.lista.map((ev) => {
                  const fecha = new Date(`${ev.fecha}T12:00:00`)
                  return (
                    <li key={ev.id}>
                      <Link href={`/admin/eventos/editar/?id=${ev.id}`} className="adm-agenda-enlace">
                        <span className="adm-agenda-fecha" aria-hidden="true">
                          <span className="adm-agenda-dia">{fecha.getDate()}</span>
                          <span className="adm-agenda-mes">{fecha.toLocaleDateString("es-ES", { month: "short" }).replace(".", "")}</span>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold">
                            {ev.titulo}
                            {ev.destacado && <Star className="ml-1.5 inline h-4 w-4 fill-accent-yellow text-foreground" aria-label="Destacado" />}
                          </span>
                          <span className="block text-sm text-foreground/65">
                            <span className="sr-only">{fecha.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })}. </span>
                            {ev.hora && <>{ev.hora} · </>}
                            {ev.lugar && (
                              <>
                                <MapPin className="mr-0.5 inline h-3.5 w-3.5" aria-hidden="true" />
                                {ev.lugar}
                              </>
                            )}
                          </span>
                        </span>
                        <ChevronRight className="h-5 w-5 shrink-0 text-foreground/45" aria-hidden="true" />
                      </Link>
                    </li>
                  )
                })}
              </ol>
            </>
          )}
        </section>

        {/* Noticia destacada */}
        <section aria-labelledby="inicio-noticia" className="cms-panel">
          <div className="adm-resumen-cabecera">
            <h2 id="inicio-noticia" className="cms-seccion-titulo">{noticia && !noticia.destacada ? "Última noticia" : "Noticia destacada"}</h2>
            <Link href="/admin/noticias/" className="adm-resumen-todos">Todas<span className="sr-only"> las noticias</span></Link>
          </div>
          {errores.noticias ? (
            <p className="cms-vacio">No se han podido cargar las noticias.</p>
          ) : !noticia ? (
            <p role="status" className="cms-vacio">Cargando…</p>
          ) : !noticia.n ? (
            <p className="cms-vacio">
              No hay noticias publicadas. <Link href="/admin/noticias/editar/" className="font-semibold underline">Escribir una</Link>
            </p>
          ) : (
            <Link href={`/admin/noticias/editar/?id=${noticia.n.id}`} className="adm-destacada">
              <span className="adm-destacada-etiqueta">
                {noticia.destacada ? <><Star className="h-4 w-4 fill-accent-yellow" aria-hidden="true" /> La que sale primero en la web</> : "Ninguna está marcada como destacada"}
              </span>
              <span className="adm-destacada-titulo">{noticia.n.titulo}</span>
              <span className="text-sm text-foreground/65">{formatearFecha(noticia.n.fecha)}</span>
              <span className="adm-destacada-accion">Editar la noticia <ChevronRight className="h-4 w-4" aria-hidden="true" /></span>
            </Link>
          )}
        </section>
      </div>

      <section aria-labelledby="inicio-usuarios" className="mt-10">
        <h2 id="inicio-usuarios" className="cms-seccion-titulo mb-3">Usuarios del panel</h2>
        <UsuariosPanel />
      </section>
    </>
  )
}
