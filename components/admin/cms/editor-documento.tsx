"use client"

// Pantalla de edición de una parte de la web (un documento del registro).
// - Carga lo guardado y lo combina con el contenido original del código.
// - Guarda como versión nueva; si otra persona guardó antes, avisa (409).
// - Historial (panel lateral): cargar una versión anterior para revisarla y publicarla.
// - Vista previa, Ver en la web e Historial van en la barra fija de abajo, siempre a mano.
// - Publicar, descartar, cargar una versión y restablecer piden confirmación.
// - En las páginas nuevas, "restablecer" es borrar la página.
// - Pestañas «Español | Inglés»: la versión inglesa es otro documento ("en/<clave>")
//   con los mismos controles; no muestra los campos comunes (fotos, logos…), que se
//   toman siempre del español (lib/cms/ingles.ts).

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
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
import { PREFIJO_INGLES, versionInglesa } from "@/lib/cms/ingles"
import { rutaEnIdioma, type Idioma } from "@/lib/idioma"
import { IdiomaEdicion, quitarComunes } from "@/components/admin/cms/idioma-edicion"
import { useInglesActivo } from "@/components/idioma/guardia-ingles"

const CLAVE_RESCATE = "ateneo-cms-rescate:"
const MOTIVOS: Record<Revision["motivo"], string> = {
  guardar: "Guardado",
  restaurar: "Versión recuperada",
  restablecer: "Antes de restablecer el original",
}

export function EditorDocumento({ doc }: { doc: Documento<unknown> }) {
  return (
    <ProveedorAnuncios>
      <EditorConIdiomas doc={doc} />
    </ProveedorAnuncios>
  )
}

/** La versión inglesa de un documento, o null si es igual en los dos idiomas. */
function documentoIngles(doc: Documento<unknown>): Documento<unknown> | null {
  const v = versionInglesa(doc.clave)
  if (!v || v.sinIngles) return null
  return {
    ...doc,
    clave: PREFIJO_INGLES + doc.clave,
    campos: quitarComunes(doc.campos, v.comunes),
    porDefecto: v.porDefecto ?? doc.porDefecto,
    ruta: doc.ruta ? rutaEnIdioma(doc.ruta, "en") : undefined,
  }
}

const tieneBloques = (doc: Documento<unknown>) => doc.campos.some((c) => c.tipo === "bloques")

function EditorConIdiomas({ doc }: { doc: Documento<unknown> }) {
  const confirmar = useConfirmar()
  const parametros = useSearchParams()
  const docEn = useMemo(() => documentoIngles(doc), [doc])
  const [idioma, setIdioma] = useState<Idioma>(docEn && parametros.get("idioma") === "en" ? "en" : "es")
  const sucio = useRef(false)
  const inglesActivo = useInglesActivo()
  const esLibre = doc.clave.startsWith(PREFIJO_LIBRE)
  const alCambiar = useCallback((s: boolean) => { sucio.current = s }, [])
  // Las páginas nuevas no tienen texto en inglés de partida: se empieza con el español
  const semilla = useMemo(
    () => (esLibre ? async () => (await leerDocumento(doc.clave)).datos ?? undefined : undefined),
    [esLibre, doc.clave],
  )

  async function cambiar(nuevo: Idioma) {
    if (nuevo === idioma) return
    if (sucio.current) {
      const si = await confirmar({
        titulo: "¿Cambiar de idioma sin publicar?",
        texto: "Tienes cambios sin publicar en esta versión. Si cambias de idioma, se pierden.",
        accion: "Cambiar de idioma",
        cancelar: "Seguir editando",
        peligro: true,
      })
      if (!si) return
    }
    sucio.current = false
    setIdioma(nuevo)
    const url = new URL(window.location.href)
    if (nuevo === "en") url.searchParams.set("idioma", "en")
    else url.searchParams.delete("idioma")
    window.history.replaceState(window.history.state, "", url)
  }

  const pestanas = docEn ? (
    <div className="cms-idiomas">
      <div role="group" aria-label="Idioma del contenido" className="adm-pestanas">
        {(["es", "en"] as const).map((i) => (
          <button key={i} type="button" aria-pressed={idioma === i} onClick={() => cambiar(i)}>
            {i === "es" ? "Español" : "Inglés"}
          </button>
        ))}
      </div>
      {idioma === "en" && (
        <div className="cms-idiomas-nota" role="note">
          <p>
            Estás editando la <strong>versión en inglés</strong>. Las fotos, logotipos y otros datos comunes no salen aquí:
            se toman siempre de la versión en español.
            {tieneBloques(doc) && " Las secciones se añaden, quitan y ordenan por separado en cada idioma."}
            {esLibre && " Mientras no publiques la traducción, la página en inglés muestra el texto en español."}
          </p>
          {!inglesActivo && (
            <p className="mt-2">
              Ahora la web está solo en castellano (Toda la web › Idiomas): lo que publiques aquí se verá cuando actives el inglés.
            </p>
          )}
        </div>
      )}
    </div>
  ) : null

  return (
    <IdiomaEdicion.Provider value={idioma}>
      {idioma === "en" && docEn ? (
        <Editor key="en" doc={docEn} pestanas={pestanas} onSucio={alCambiar} semilla={semilla} />
      ) : (
        <Editor key="es" doc={doc} pestanas={pestanas} onSucio={alCambiar} />
      )}
    </IdiomaEdicion.Provider>
  )
}

type PropsEditor = {
  doc: Documento<unknown>
  pestanas?: ReactNode
  onSucio?: (sucio: boolean) => void
  // Contenido de partida si esta versión aún no se ha guardado (la inglesa de las páginas nuevas)
  semilla?: () => Promise<unknown>
}

type Aviso = { tipo: "ok" | "error" | "conflicto"; texto: string } | null

function Editor({ doc, pestanas, onSucio, semilla }: PropsEditor) {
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

  useEffect(() => {
    onSucio?.(sucio)
  }, [sucio, onSucio])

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
      let guardado: unknown = r.datos ?? undefined
      if (guardado === undefined && r.version === 0 && semilla) guardado = await semilla()
      const contenido = combinar(porDefecto, guardado)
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
  }, [doc.clave, porDefecto, fallo, semilla])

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
        : semilla
        ? {
            titulo: "¿Borrar la traducción al inglés?",
            texto: "La página en inglés volverá a mostrar el texto en español. Lo que hay ahora queda en el historial.",
            accion: "Borrar traducción",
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
      if (semilla) {
        // Sin traducción guardada se vuelve a partir del texto en español
        await cargar()
        setRevisiones(r.revisiones ?? [])
        setAviso({ tipo: "ok", texto: "Traducción borrada. La página en inglés muestra el texto en español." })
        anunciar("Traducción borrada.")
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
  const titulo = esPaginaNueva || semilla ? (datos as { titulo?: string }).titulo || "Página nueva" : doc.titulo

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
                <span className="cms-estado">{semilla ? "Sin traducir" : "Contenido original"}</span>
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

      {pestanas}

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
              {esPaginaNueva ? "Borrar esta página" : semilla ? "Borrar la traducción" : "Restablecer el contenido original"}
            </button>
            {!editado && !esPaginaNueva && (
              <p className="mt-2 text-sm text-foreground/65">{semilla ? "Todavía no hay traducción publicada." : "Ya se está mostrando el contenido original."}</p>
            )}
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
