"use client"

// Contenido web › Páginas nuevas: crear una página y ver las que hay.
// Cada página es un documento libre/<direccion> y se ve en /pagina/?p=<direccion>.

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronRight, FilePlus2, Loader2, Trash2 } from "lucide-react"
import { Rotulo, claseControl } from "@/components/admin/cms/controles"
import { useSesionAdmin } from "@/components/admin/sesion-admin"
import { useConfirmar } from "@/components/admin/confirmar"
import { ErrorAdmin } from "@/lib/admin"
import { borrarBorrador, fechaCorta, guardarDocumento, restablecerDocumento, type EstadoDocumento } from "@/lib/cms/admin"
import { PREFIJO_LIBRE, direccionDesdeTitulo, direccionValida, paginaNueva, rutaLibre } from "@/lib/cms/documentos/libres"

export function PaginasNuevas({ estados, alBorrar }: { estados: Record<string, EstadoDocumento> | null; alBorrar: (clave: string) => void }) {
  const { sesionCaducada } = useSesionAdmin()
  const confirmar = useConfirmar()
  const [borrando, setBorrando] = useState<string | null>(null)
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null)
  const router = useRouter()
  const [abierto, setAbierto] = useState(false)
  const [titulo, setTitulo] = useState("")
  const [direccion, setDireccion] = useState("")
  const [direccionTocada, setDireccionTocada] = useState(false)
  const [errores, setErrores] = useState<{ titulo?: string; direccion?: string; general?: string }>({})
  const [creando, setCreando] = useState(false)

  const paginas = Object.entries(estados ?? {})
    .filter(([clave]) => clave.startsWith(PREFIJO_LIBRE))
    .map(([clave, e]) => ({ clave, direccion: clave.slice(PREFIJO_LIBRE.length), ...e }))
    .sort((a, b) => (a.titulo ?? "").localeCompare(b.titulo ?? "", "es"))

  const dir = direccionTocada ? direccion : direccionDesdeTitulo(titulo)

  async function borrar(clave: string, titulo: string) {
    const si = await confirmar({
      titulo: `¿Borrar la página «${titulo}»?`,
      texto: "Dejará de existir en la web. Si está en el menú, quita también ese enlace en «Cabecera y menú».",
      accion: "Borrar página",
      peligro: true,
    })
    if (!si) return
    setBorrando(clave)
    setAviso(null)
    try {
      await restablecerDocumento(clave)
      borrarBorrador(clave)
      alBorrar(clave)
      setAviso({ ok: true, texto: `Página «${titulo}» borrada.` })
      requestAnimationFrame(() => document.getElementById("grupo-nuevas")?.focus())
    } catch (error) {
      if (error instanceof ErrorAdmin && error.estado === 401) return sesionCaducada()
      setAviso({ ok: false, texto: error instanceof ErrorAdmin ? error.message : "No se ha podido borrar la página." })
    } finally {
      setBorrando(null)
    }
  }

  async function crear(e: FormEvent) {
    e.preventDefault()
    const err: typeof errores = {}
    if (!titulo.trim()) err.titulo = "Escribe el título de la página."
    if (!direccionValida(dir)) err.direccion = "Usa solo minúsculas sin tildes, números y guiones (por ejemplo: concierto-de-navidad)."
    else if (estados?.[PREFIJO_LIBRE + dir]) err.direccion = "Ya hay una página con esa dirección. Elige otra."
    setErrores(err)
    if (err.titulo || err.direccion) {
      document.getElementById(err.titulo ? "nueva-titulo" : "nueva-direccion")?.focus()
      return
    }
    setCreando(true)
    try {
      await guardarDocumento(PREFIJO_LIBRE + dir, paginaNueva(titulo.trim()), 0)
      router.push(`/admin/web/editar/?clave=${encodeURIComponent(PREFIJO_LIBRE + dir)}`)
    } catch (error) {
      if (error instanceof ErrorAdmin && error.estado === 401) return sesionCaducada()
      if (error instanceof ErrorAdmin && error.estado === 409) setErrores({ direccion: "Ya hay una página con esa dirección. Elige otra." })
      else setErrores({ general: error instanceof ErrorAdmin ? error.message : "No se ha podido crear la página." })
      setCreando(false)
    }
  }

  return (
    <>
      {aviso && (
        <p role={aviso.ok ? "status" : "alert"} className={`cms-aviso-panel ${aviso.ok ? "cms-aviso-panel-ok" : "cms-aviso-panel-error"}`}>
          {aviso.texto}
        </p>
      )}
      {paginas.length > 0 ? (
        <ul className="cms-listado mb-4">
          {paginas.map((p) => (
            <li key={p.clave} className="cms-listado-fila">
              <Link href={`/admin/web/editar/?clave=${encodeURIComponent(p.clave)}`} className="cms-listado-enlace">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{p.titulo || "Sin título"}</span>
                  <span className="block text-sm text-foreground/65">{rutaLibre(p.direccion)}</span>
                </span>
                {p.publicada ? (
                  <span className="cms-estado cms-estado-editado">Publicada · {fechaCorta(p.actualizado_en)}</span>
                ) : (
                  <span className="cms-estado">Sin publicar</span>
                )}
                <ChevronRight className="h-5 w-5 shrink-0 text-foreground/50" aria-hidden="true" />
              </Link>
              <span className="cms-listado-acciones">
                <button
                  type="button"
                  className="cms-listado-borrar"
                  onClick={() => borrar(p.clave, p.titulo || p.direccion)}
                  disabled={borrando === p.clave}
                  title="Borrar la página"
                >
                  {borrando === p.clave ? <Loader2 className="h-[1.125rem] w-[1.125rem] animate-spin" aria-hidden="true" /> : <Trash2 className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />}
                  <span className="sr-only">Borrar la página {p.titulo || p.direccion}</span>
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        estados && <p className="cms-vacio mb-4">Aún no hay páginas nuevas. Crea la primera para un concierto, un concurso o lo que necesites.</p>
      )}

      {!abierto ? (
        <button type="button" className="cms-boton-publicar" onClick={() => { setAbierto(true); requestAnimationFrame(() => document.getElementById("nueva-titulo")?.focus()) }}>
          <FilePlus2 className="h-4 w-4" aria-hidden="true" /> Crear una página
        </button>
      ) : (
        <form className="cms-panel cms-nueva" onSubmit={crear} noValidate aria-labelledby="nueva-titulo-form">
          <h3 id="nueva-titulo-form" className="mb-4 text-lg font-bold">Página nueva</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Rotulo id="nueva-titulo" etiqueta="Título" />
              <input
                id="nueva-titulo"
                className={claseControl}
                value={titulo}
                maxLength={120}
                onChange={(e) => setTitulo(e.target.value)}
                aria-invalid={!!errores.titulo}
                aria-describedby={errores.titulo ? "nueva-titulo-error" : undefined}
              />
              {errores.titulo && <p id="nueva-titulo-error" className="mt-1 text-sm font-semibold text-error">{errores.titulo}</p>}
            </div>
            <div>
              <Rotulo id="nueva-direccion" etiqueta="Dirección" ayuda="Se rellena sola con el título. No la cambies después de enlazarla." />
              <input
                id="nueva-direccion"
                className={claseControl}
                value={dir}
                maxLength={60}
                spellCheck={false}
                autoCapitalize="none"
                onChange={(e) => { setDireccionTocada(true); setDireccion(e.target.value.toLowerCase()) }}
                aria-invalid={!!errores.direccion}
                aria-describedby={`nueva-direccion-ruta${errores.direccion ? " nueva-direccion-error" : ""}`}
              />
              <p id="nueva-direccion-ruta" className="mt-1 text-sm text-foreground/65">Se verá en <strong>{rutaLibre(dir || "…")}</strong></p>
              {errores.direccion && <p id="nueva-direccion-error" className="mt-1 text-sm font-semibold text-error">{errores.direccion}</p>}
            </div>
          </div>
          {errores.general && <p role="alert" className="mt-3 font-semibold text-error">{errores.general}</p>}
          <p className="mt-4 text-sm text-foreground/65">Se crea sin publicar: nadie la ve hasta que actives «Publicada» y publiques.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="submit" className="cms-boton-publicar" disabled={creando}>
              {creando ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <FilePlus2 className="h-4 w-4" aria-hidden="true" />}
              Crear y editar
            </button>
            <button type="button" className="cms-boton-suave-texto" onClick={() => { setAbierto(false); setErrores({}) }}>Cancelar</button>
          </div>
        </form>
      )}
    </>
  )
}
