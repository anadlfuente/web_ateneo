"use client"

// Pantalla de edición de una parte de la web (un documento del registro).
// - Carga lo guardado y lo combina con el contenido original del código.
// - Guarda como versión nueva; si otra persona guardó antes, avisa (409).
// - Historial (panel lateral): cargar una versión anterior para revisarla y publicarla.
// - Vista previa, Ver en la web e Historial van en la barra fija de abajo, siempre a mano.
// - Publicar, descartar, cargar una versión y restablecer piden confirmación.
// - En las páginas nuevas, "restablecer" es borrar la página.

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertTriangle, ArrowLeft, Check, ExternalLink, History, Loader2, RotateCcw, Sparkles, Trash2, X } from "lucide-react"
import { EditorCampos } from "@/components/admin/cms/editor-campos"
import { ProveedorAnuncios, claseBotonSuave, useAnunciar } from "@/components/admin/cms/controles"
import { useSesionAdmin } from "@/components/admin/sesion-admin"
import { useConfirmar } from "@/components/admin/confirmar"
import { ErrorAdmin } from "@/lib/admin"
import {
  borrarBorrador, fechaCorta, guardarBorrador, guardarDocumento, leerDocumento, leerRevision, restablecerDocumento, urlVistaPrevia,
  type Revision,
} from "@/lib/cms/admin"
import type { Documento } from "@/lib/cms/documento"
import { combinar, type Datos } from "@/lib/cms/esquema"
import { GRUPOS } from "@/lib/cms/registro"
import { PREFIJO_LIBRE } from "@/lib/cms/documentos/libres"

const CLAVE_RESCATE = "ateneo-cms-rescate:"
const MOTIVOS: Record<Revision["motivo"], string> = {
  guardar: "Guardado",
  restaurar: "Versión recuperada",
  restablecer: "Antes de restablecer el original",
}

export function EditorDocumento({ doc }: { doc: Documento<unknown> }) {
  return (
    <ProveedorAnuncios>
      <Editor doc={doc} />
    </ProveedorAnuncios>
  )
}

type Aviso = { tipo: "ok" | "error" | "conflicto"; texto: string } | null

function Editor({ doc }: { doc: Documento<unknown> }) {
  const { sesionCaducada } = useSesionAdmin()
  const anunciar = useAnunciar()
  const confirmar = useConfirmar()
  const router = useRouter()
  const esPaginaNueva = doc.clave.startsWith(PREFIJO_LIBRE)
  const porDefecto = doc.porDefecto as Datos

  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando")
  const [datos, setDatos] = useState<Datos>(porDefecto)
  const [base, setBase] = useState<Datos>(porDefecto)
  const [version, setVersion] = useState(0)
  const [actualizado, setActualizado] = useState<string | null>(null)
  const [revisiones, setRevisiones] = useState<Revision[]>([])
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState<Aviso>(null)
  const [verHistorial, setVerHistorial] = useState(false)
  const [rescate, setRescate] = useState<Datos | null>(null)
  const tituloRef = useRef<HTMLHeadingElement>(null)
  const cajon = useRef<HTMLDialogElement>(null)
  const botonHistorial = useRef<HTMLButtonElement>(null)

  const sucio = JSON.stringify(datos) !== JSON.stringify(base)
  const editado = version > 0

  const fallo = useCallback(
    (err: unknown, conDatos?: Datos) => {
      if (err instanceof ErrorAdmin && err.estado === 401) {
        // Se guarda una copia para recuperarla al volver a entrar
        if (conDatos) {
          try { localStorage.setItem(CLAVE_RESCATE + doc.clave, JSON.stringify(conDatos)) } catch {}
        }
        sesionCaducada()
        return
      }
      if (err instanceof ErrorAdmin && err.estado === 409) {
        setAviso({ tipo: "conflicto", texto: err.message })
        return
      }
      setAviso({ tipo: "error", texto: err instanceof ErrorAdmin ? err.message : "No se ha podido completar la acción." })
    },
    [doc.clave, sesionCaducada],
  )

  const cargar = useCallback(async () => {
    setEstado("cargando")
    setAviso(null)
    try {
      const r = await leerDocumento(doc.clave)
      const contenido = combinar(porDefecto, r.datos ?? undefined)
      setDatos(contenido)
      setBase(contenido)
      setVersion(r.version)
      setActualizado(r.actualizado_en)
      setRevisiones(r.revisiones ?? [])
      setEstado("listo")
      try {
        const guardado = localStorage.getItem(CLAVE_RESCATE + doc.clave)
        setRescate(guardado ? JSON.parse(guardado) : null)
      } catch {}
    } catch (err) {
      fallo(err)
      setEstado("error")
    }
  }, [doc.clave, porDefecto, fallo])

  useEffect(() => {
    cargar()
  }, [cargar])

  async function guardar() {
    if (guardando || !sucio || estado !== "listo") return
    const paginaOculta = esPaginaNueva && (datos as { publicada?: boolean }).publicada !== true
    const si = await confirmar({
      titulo: "¿Publicar los cambios?",
      texto: paginaOculta
        ? "Se guardan, pero la página no se verá en la web hasta que actives «Publicada». Lo que había queda en el historial."
        : "Se verán en la web en cuanto los publiques. Lo que había queda en el historial por si quieres recuperarlo.",
      accion: "Publicar cambios",
    })
    if (!si) return
    setGuardando(true)
    setAviso(null)
    try {
      const r = await guardarDocumento(doc.clave, datos, version)
      setVersion(r.version)
      setBase(datos)
      setRevisiones(r.revisiones ?? [])
      setActualizado(new Date().toISOString())
      borrarBorrador(doc.clave)
      try { localStorage.removeItem(CLAVE_RESCATE + doc.clave) } catch {}
      setRescate(null)
      const texto = paginaOculta ? "Cambios guardados. La página aún no está publicada." : "Cambios publicados. Ya se ven en la web."
      setAviso({ tipo: "ok", texto })
      anunciar(texto)
    } catch (err) {
      fallo(err, datos)
    } finally {
      setGuardando(false)
    }
  }

  async function descartar() {
    const si = await confirmar({
      titulo: "¿Descartar los cambios?",
      texto: "El editor vuelve a lo que está publicado ahora. Lo que has cambiado desde entonces se pierde.",
      accion: "Descartar cambios",
      cancelar: "Seguir editando",
      peligro: true,
    })
    if (!si) return
    setDatos(base)
    anunciar("Cambios descartados.")
  }

  async function restablecer() {
    const si = await confirmar(
      esPaginaNueva
        ? {
            titulo: `¿Borrar la página «${(datos as { titulo?: string }).titulo || doc.titulo}»?`,
            texto: "Dejará de existir en la web. Si está en el menú, quita también ese enlace en «Cabecera y menú».",
            accion: "Borrar página",
            peligro: true,
          }
        : {
            titulo: "¿Restablecer el contenido original?",
            texto: "La web volverá a mostrar el contenido con el que se creó esta parte. Lo que hay ahora queda en el historial.",
            accion: "Restablecer",
            peligro: true,
          },
    )
    if (!si) return
    setGuardando(true)
    try {
      const r = await restablecerDocumento(doc.clave)
      borrarBorrador(doc.clave)
      cerrarHistorial()
      if (esPaginaNueva) {
        setBase(datos) // para que no avise de cambios sin guardar al salir
        router.push("/admin/web/?borrada=1")
        return
      }
      setDatos(porDefecto)
      setBase(porDefecto)
      setVersion(0)
      setActualizado(null)
      setRevisiones(r.revisiones ?? [])
      setAviso({ tipo: "ok", texto: "La web vuelve a mostrar el contenido original. Lo anterior queda en el historial." })
      anunciar("Contenido original restablecido.")
    } catch (err) {
      fallo(err)
    } finally {
      setGuardando(false)
    }
  }

  async function cargarRevision(rev: Revision) {
    const si = await confirmar({
      titulo: `¿Cargar la versión del ${fechaCorta(rev.creado_en)}?`,
      texto: sucio
        ? "Sustituye lo que tienes en el editor, incluidos tus cambios sin publicar. No se publica hasta que pulses «Publicar cambios»."
        : "Se carga en el editor para que la revises. No se publica hasta que pulses «Publicar cambios».",
      accion: "Cargar versión",
      peligro: sucio,
    })
    if (!si) return
    try {
      const contenido = await leerRevision(doc.clave, rev.id)
      setDatos(combinar(porDefecto, contenido))
      cerrarHistorial()
      setAviso({ tipo: "ok", texto: `Has cargado la versión del ${fechaCorta(rev.creado_en)}. Revísala y pulsa «Publicar cambios» para recuperarla.` })
      anunciar("Versión anterior cargada en el editor. Aún no está publicada.")
      tituloRef.current?.focus()
    } catch (err) {
      fallo(err)
    }
  }

  function abrirHistorial() {
    cajon.current?.showModal()
    setVerHistorial(true)
  }

  function cerrarHistorial() {
    cajon.current?.close()
  }

  function vistaPrevia() {
    guardarBorrador(doc.clave, datos)
    window.open(urlVistaPrevia(doc.ruta ?? "/"), "_blank", "noopener")
  }

  // Ctrl/Cmd + S publica; avisar antes de salir con cambios sin publicar
  useEffect(() => {
    const teclas = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault()
        guardar()
      }
    }
    const salir = (e: BeforeUnloadEvent) => {
      if (sucio) e.preventDefault()
    }
    window.addEventListener("keydown", teclas)
    window.addEventListener("beforeunload", salir)
    return () => {
      window.removeEventListener("keydown", teclas)
      window.removeEventListener("beforeunload", salir)
    }
  })

  const grupo = GRUPOS.find((g) => g.id === doc.grupo)
  const titulo = esPaginaNueva ? (datos as { titulo?: string }).titulo || "Página nueva" : doc.titulo

  return (
    <div className="cms-editor">
      <nav aria-label="Estás en" className="mb-4 text-sm">
        <Link href="/admin/web/" className="inline-flex min-h-8 items-center gap-1.5 font-semibold underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Contenido web{grupo ? ` · ${grupo.titulo}` : ""}
        </Link>
      </nav>

      <header className="cms-editor-cabecera">
        <div className="min-w-0">
          <h1 ref={tituloRef} tabIndex={-1} className="cms-titulo">{titulo}</h1>
          <p className="mt-1 max-w-[60ch] text-foreground/70">{doc.descripcion}</p>
          <p className="mt-3 flex flex-wrap gap-2">
            {estado === "listo" &&
              (esPaginaNueva ? (
                (base as { publicada?: boolean }).publicada ? (
                  <span className="cms-estado cms-estado-editado">Publicada · {fechaCorta(actualizado)}</span>
                ) : (
                  <span className="cms-estado">Sin publicar</span>
                )
              ) : editado ? (
                <span className="cms-estado cms-estado-editado">Editado · {fechaCorta(actualizado)}</span>
              ) : (
                <span className="cms-estado">Contenido original</span>
              ))}
          </p>
        </div>
        {esPaginaNueva && estado === "listo" && (
          <button type="button" className="cms-boton-borrar" onClick={restablecer} disabled={guardando}>
            <span className="cms-boton-borrar-icono" aria-hidden="true"><Trash2 className="h-4 w-4" /></span>
            Borrar esta página
          </button>
        )}
      </header>

      {rescate && (
        <div className="cms-aviso-panel cms-aviso-panel-error" role="alert">
          <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="flex-1">
            <p className="font-semibold">Tienes cambios sin publicar de la última vez (se cerró la sesión).</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className={claseBotonSuave} onClick={() => { setDatos(combinar(porDefecto, rescate)); setRescate(null) }}>Recuperarlos</button>
              <button type="button" className={claseBotonSuave} onClick={() => { try { localStorage.removeItem(CLAVE_RESCATE + doc.clave) } catch {} setRescate(null) }}>Descartarlos</button>
            </div>
          </div>
        </div>
      )}

      {aviso && (
        <div className={`cms-aviso-panel ${aviso.tipo === "ok" ? "cms-aviso-panel-ok" : "cms-aviso-panel-error"}`} role={aviso.tipo === "ok" ? "status" : "alert"}>
          {aviso.tipo === "ok" ? <Check className="h-5 w-5 shrink-0" aria-hidden="true" /> : <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />}
          <div className="flex-1">
            <p>{aviso.texto}</p>
            {aviso.tipo === "conflicto" && (
              <button type="button" className={`${claseBotonSuave} mt-2`} onClick={cargar}>
                Cargar la última versión (se pierden tus cambios)
              </button>
            )}
          </div>
        </div>
      )}

      <div className="cms-editor-cuerpo">
        {estado === "cargando" && (
          <p role="status" className="cms-panel flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Cargando contenido…</p>
        )}
        {estado === "error" && (
          <div className="cms-panel">
            <p className="mb-3">No se ha podido cargar el contenido.</p>
            <button type="button" className={claseBotonSuave} onClick={cargar}>Reintentar</button>
          </div>
        )}
        {estado === "listo" && (
          <form
            className="cms-panel"
            onSubmit={(e) => {
              e.preventDefault()
              guardar()
            }}
            aria-labelledby="cms-titulo-form"
          >
            <h2 id="cms-titulo-form" className="sr-only">Contenido de {titulo}</h2>
            <EditorCampos campos={doc.campos} valor={datos} onCambio={setDatos} prefijo="cms" />
            {/* El botón real está en la barra inferior; este permite enviar con Intro */}
            <button type="submit" hidden tabIndex={-1} aria-hidden="true" />
          </form>
        )}
      </div>

      {/* Historial: panel lateral que se abre desde la barra */}
      <dialog
        ref={cajon}
        id="cms-historial"
        className="cms-cajon"
        aria-labelledby="cms-historial-titulo"
        onClose={() => {
          setVerHistorial(false)
          botonHistorial.current?.focus()
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) cerrarHistorial()
        }}
      >
        <div className="cms-cajon-cuerpo">
          <div className="mb-2 flex items-start justify-between gap-3">
            <h2 id="cms-historial-titulo" className="font-serif text-2xl">Historial</h2>
            <button type="button" className="cms-cajon-cerrar" onClick={cerrarHistorial}>
              <X className="h-5 w-5" aria-hidden="true" />
              <span className="sr-only">Cerrar el historial</span>
            </button>
          </div>
          <p className="mb-4 text-sm text-foreground/65">Cada vez que se publica se guarda cómo estaba antes. Se conservan las 30 últimas.</p>
          {revisiones.length === 0 ? (
            <p className="cms-vacio">Todavía no hay versiones anteriores.</p>
          ) : (
            <ol className="space-y-2">
              {revisiones.map((r) => (
                <li key={r.id} className="cms-revision">
                  <div>
                    <p className="font-semibold">{fechaCorta(r.creado_en)}</p>
                    <p className="text-sm text-foreground/65">{MOTIVOS[r.motivo] ?? r.motivo} · {r.autor}</p>
                  </div>
                  <button type="button" className={claseBotonSuave} onClick={() => cargarRevision(r)}>
                    Cargar<span className="sr-only"> la versión del {fechaCorta(r.creado_en)}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}

          <div className="mt-6 border-t border-foreground/10 pt-4">
            <button type="button" className={`${claseBotonSuave} w-full ${editado ? "border-error text-error" : ""}`} onClick={restablecer} disabled={!editado || guardando}>
              {esPaginaNueva ? <Trash2 className="h-4 w-4" aria-hidden="true" /> : <RotateCcw className="h-4 w-4" aria-hidden="true" />}
              {esPaginaNueva ? "Borrar esta página" : "Restablecer el contenido original"}
            </button>
            {!editado && !esPaginaNueva && <p className="mt-2 text-sm text-foreground/65">Ya se está mostrando el contenido original.</p>}
          </div>
        </div>
      </dialog>

      {/* Barra fija: herramientas a la izquierda, publicar a la derecha */}
      <div className={`cms-barra ${sucio ? "is-sucio" : ""}`} role="region" aria-label="Acciones de la página">
        <div className="cms-barra-herramientas">
          {doc.ruta && (
            <button type="button" className="cms-herramienta" onClick={vistaPrevia} disabled={estado !== "listo"}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span className="cms-herramienta-texto">Vista previa</span>
              <span className="sr-only"> (se abre en una pestaña nueva, sin publicar)</span>
            </button>
          )}
          {doc.ruta && (
            <a href={doc.ruta} target="_blank" rel="noopener noreferrer" className="cms-herramienta">
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span className="cms-herramienta-texto">Ver en la web</span>
              <span className="sr-only"> (se abre en una pestaña nueva)</span>
            </a>
          )}
          <button
            ref={botonHistorial}
            type="button"
            className="cms-herramienta"
            aria-haspopup="dialog"
            aria-expanded={verHistorial}
            aria-controls="cms-historial"
            onClick={abrirHistorial}
          >
            <History className="h-4 w-4" aria-hidden="true" />
            <span className="cms-herramienta-texto">Historial</span>
            {revisiones.length > 0 && <span className="cms-contador">{revisiones.length}</span>}
          </button>
        </div>

        <p className="cms-barra-estado" aria-live="polite">
          {guardando ? "Publicando…" : sucio ? "Cambios sin publicar" : editado ? "Todo publicado" : "Sin cambios"}
        </p>

        <div className="flex gap-2">
          {sucio && (
            <button type="button" className={claseBotonSuave} onClick={descartar} disabled={guardando}>
              Descartar
            </button>
          )}
          <button type="button" className="cms-boton-publicar" onClick={guardar} disabled={!sucio || guardando || estado !== "listo"}>
            {guardando ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />}
            <span>Publicar<span className="cms-herramienta-texto"> cambios</span></span>
          </button>
        </div>
      </div>
    </div>
  )
}
