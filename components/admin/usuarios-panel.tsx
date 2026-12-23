"use client"

// Inicio del panel › Usuarios: quién puede entrar al panel.
// Todos los ven; solo la cuenta principal (ateneo) crea, desactiva, cambia
// contraseñas y borra (el PHP lo comprueba también: api/admin/usuarios.php).

import { useCallback, useEffect, useState, type FormEvent } from "react"
import { KeyRound, Loader2, ShieldCheck, Trash2, UserPlus, UserRoundCheck, UserRoundX } from "lucide-react"
import { useSesionAdmin } from "@/components/admin/sesion-admin"
import { useConfirmar } from "@/components/admin/confirmar"
import { Rotulo, claseControl } from "@/components/admin/cms/controles"
import { ErrorAdmin } from "@/lib/admin"
import { fechaCorta } from "@/lib/cms/admin"
import {
  activarUsuario, borrarUsuario, cambiarContrasena, crearUsuario, listarUsuarios, type ListaUsuarios, type UsuarioPanel,
} from "@/lib/admin-usuarios"

const MIN_CONTRASENA = 10

export function UsuariosPanel() {
  const { sesionCaducada } = useSesionAdmin()
  const confirmar = useConfirmar()
  const [lista, setLista] = useState<ListaUsuarios | null>(null)
  const [error, setError] = useState("")
  const [aviso, setAviso] = useState("")
  const [ocupado, setOcupado] = useState<number | "nuevo" | null>(null)
  const [creando, setCreando] = useState(false)
  const [cambiandoClave, setCambiandoClave] = useState<number | null>(null)

  const fallo = useCallback(
    (err: unknown) => {
      if (err instanceof ErrorAdmin && err.estado === 401) return sesionCaducada()
      setError(err instanceof ErrorAdmin ? err.message : "No se ha podido completar la acción.")
    },
    [sesionCaducada],
  )

  useEffect(() => {
    listarUsuarios().then(setLista).catch(fallo)
  }, [fallo])

  async function ejecutar(id: number | "nuevo", accion: () => Promise<UsuarioPanel[]>, mensaje: string) {
    setOcupado(id)
    setError("")
    setAviso("")
    try {
      const usuarios = await accion()
      setLista((l) => (l ? { ...l, usuarios } : l))
      setAviso(mensaje)
      return true
    } catch (err) {
      if (err instanceof ErrorAdmin && err.estado === 422) throw err
      fallo(err)
      return false
    } finally {
      setOcupado(null)
    }
  }

  async function alternar(u: UsuarioPanel) {
    if (u.activo) {
      const si = await confirmar({
        titulo: `¿Desactivar a ${u.nombre}?`,
        texto: "No podrá entrar al panel, y si está dentro, saldrá en su próxima acción. Puedes volver a activarlo cuando quieras.",
        accion: "Desactivar",
        peligro: true,
      })
      if (!si) return
    }
    await ejecutar(u.id, () => activarUsuario(u.id, !u.activo), u.activo ? `${u.nombre} ya no puede entrar al panel.` : `${u.nombre} puede volver a entrar.`)
  }

  async function borrar(u: UsuarioPanel) {
    const si = await confirmar({
      titulo: `¿Borrar a ${u.nombre}?`,
      texto: (
        <>
          Se borra el usuario <strong>{u.usuario}</strong> y no podrá entrar. Lo que haya publicado se queda en la web. Si solo quieres
          quitarle el acceso por un tiempo, desactívalo.
        </>
      ),
      accion: "Borrar usuario",
      peligro: true,
    })
    if (!si) return
    await ejecutar(u.id, () => borrarUsuario(u.id), `${u.nombre} se ha borrado.`)
  }

  if (!lista) {
    return (
      <p role={error ? "alert" : "status"} className="cms-panel flex items-center gap-2">
        {error || (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Cargando usuarios…
          </>
        )}
      </p>
    )
  }

  const gestiona = lista.puedeGestionar

  return (
    <div className="cms-panel">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-[60ch] text-sm text-foreground/70">
          {gestiona
            ? "Crea un usuario para cada persona que vaya a editar la web: así el historial dice quién cambió qué."
            : "Solo la cuenta principal del Ateneo puede crear o quitar usuarios. Si necesitas uno, pídeselo a quien la gestione."}
        </p>
        {gestiona && !creando && (
          <button type="button" className="cms-boton-publicar" onClick={() => { setCreando(true); setAviso(""); setError("") }}>
            <UserPlus className="h-4 w-4" aria-hidden="true" /> Crear usuario
          </button>
        )}
      </div>

      {aviso && <p role="status" className="cms-aviso-panel cms-aviso-panel-ok">{aviso}</p>}
      {error && <p role="alert" className="cms-aviso-panel cms-aviso-panel-error">{error}</p>}

      {creando && (
        <FormularioUsuario
          ocupado={ocupado === "nuevo"}
          alCancelar={() => setCreando(false)}
          alEnviar={async (usuario, nombre, contrasena) => {
            const ok = await ejecutar("nuevo", () => crearUsuario(usuario, nombre, contrasena), `${nombre} ya puede entrar con el usuario «${usuario}».`)
            if (ok) setCreando(false)
          }}
        />
      )}

      <ul className="adm-usuarios">
        <li className="adm-usuario">
          <span className="adm-usuario-inicial is-principal" aria-hidden="true"><ShieldCheck className="h-5 w-5" /></span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">
              {lista.principal.nombre}
              {lista.yo === lista.principal.usuario && <span className="adm-usuario-tu">Tú</span>}
            </span>
            <span className="block text-sm text-foreground/65">{lista.principal.usuario} · Cuenta principal: gestiona los usuarios</span>
          </span>
        </li>

        {lista.usuarios.map((u) => (
          <li key={u.id} className={`adm-usuario ${u.activo ? "" : "is-inactivo"}`}>
            <span className="adm-usuario-inicial" aria-hidden="true">{(u.nombre || u.usuario).charAt(0).toUpperCase()}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">
                {u.nombre}
                {lista.yo === u.usuario && <span className="adm-usuario-tu">Tú</span>}
                {!u.activo && <span className="cms-estado ml-2">Desactivado</span>}
              </span>
              <span className="block text-sm text-foreground/65">
                {u.usuario} · {u.ultimo_acceso ? `Último acceso: ${fechaCorta(u.ultimo_acceso)}` : "Aún no ha entrado"}
              </span>
            </span>

            {gestiona && (
              <span className="flex flex-wrap gap-1.5">
                <button type="button" className="adm-usuario-accion" disabled={ocupado === u.id} onClick={() => setCambiandoClave(cambiandoClave === u.id ? null : u.id)} aria-expanded={cambiandoClave === u.id}>
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  <span>Contraseña</span>
                  <span className="sr-only"> de {u.nombre}</span>
                </button>
                <button type="button" className="adm-usuario-accion" disabled={ocupado === u.id} onClick={() => alternar(u)}>
                  {u.activo ? <UserRoundX className="h-4 w-4" aria-hidden="true" /> : <UserRoundCheck className="h-4 w-4" aria-hidden="true" />}
                  <span>{u.activo ? "Desactivar" : "Activar"}</span>
                  <span className="sr-only"> a {u.nombre}</span>
                </button>
                <button type="button" className="adm-usuario-accion is-peligro" disabled={ocupado === u.id} onClick={() => borrar(u)}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Borrar</span>
                  <span className="sr-only"> a {u.nombre}</span>
                </button>
              </span>
            )}

            {gestiona && cambiandoClave === u.id && (
              <NuevaContrasena
                usuario={u}
                ocupado={ocupado === u.id}
                alCancelar={() => setCambiandoClave(null)}
                alEnviar={async (clave) => {
                  const si = await confirmar({
                    titulo: `¿Cambiar la contraseña de ${u.nombre}?`,
                    texto: "La anterior deja de funcionar ahora mismo. Díle la nueva por un medio seguro.",
                    accion: "Cambiar contraseña",
                  })
                  if (!si) return
                  const ok = await ejecutar(u.id, () => cambiarContrasena(u.id, clave), `Contraseña de ${u.nombre} cambiada.`)
                  if (ok) setCambiandoClave(null)
                }}
              />
            )}
          </li>
        ))}
      </ul>

      {lista.usuarios.length === 0 && gestiona && !creando && (
        <p className="mt-3 text-sm text-foreground/65">Ahora solo existe la cuenta principal.</p>
      )}
      {!gestiona && (
        <p className="mt-3 text-sm text-foreground/65">Has entrado como <strong>{lista.yo}</strong>.</p>
      )}
    </div>
  )
}

function FormularioUsuario({ ocupado, alEnviar, alCancelar }: {
  ocupado: boolean
  alEnviar: (usuario: string, nombre: string, contrasena: string) => Promise<void>
  alCancelar: () => void
}) {
  const [usuario, setUsuario] = useState("")
  const [nombre, setNombre] = useState("")
  const [contrasena, setContrasena] = useState("")
  const [errores, setErrores] = useState<Record<string, string>>({})

  async function enviar(e: FormEvent) {
    e.preventDefault()
    const err: Record<string, string> = {}
    if (!/^[a-z0-9._-]{3,40}$/.test(usuario)) err.usuario = "Entre 3 y 40 letras minúsculas sin tildes, números, puntos o guiones."
    if (!nombre.trim()) err.nombre = "Escribe el nombre de la persona."
    if (contrasena.length < MIN_CONTRASENA) err.contrasena = `Al menos ${MIN_CONTRASENA} caracteres.`
    setErrores(err)
    const primero = ["nombre", "usuario", "contrasena"].find((k) => err[k])
    if (primero) return document.getElementById(`nuevo-${primero}`)?.focus()
    try {
      await alEnviar(usuario, nombre.trim(), contrasena)
    } catch (error) {
      if (error instanceof ErrorAdmin) {
        setErrores(error.campos)
        const k = ["nombre", "usuario", "contrasena"].find((c) => error.campos[c])
        if (k) document.getElementById(`nuevo-${k}`)?.focus()
      }
    }
  }

  const campo = (k: "nombre" | "usuario" | "contrasena", etiqueta: string, ayuda: string | undefined, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <Rotulo id={`nuevo-${k}`} etiqueta={etiqueta} ayuda={ayuda} />
      <input
        id={`nuevo-${k}`}
        className={`${claseControl} mt-1.5`}
        aria-invalid={!!errores[k]}
        aria-describedby={[ayuda && `nuevo-${k}-ayuda`, errores[k] && `nuevo-${k}-error`].filter(Boolean).join(" ") || undefined}
        {...props}
      />
      {errores[k] && <p id={`nuevo-${k}-error`} className="mt-1 text-sm font-semibold text-error">{errores[k]}</p>}
    </div>
  )

  return (
    <form className="cms-grupo mb-4" onSubmit={enviar} noValidate aria-labelledby="nuevo-usuario-titulo">
      <h3 id="nuevo-usuario-titulo" className="mb-3 font-bold">Usuario nuevo</h3>
      <div className="grid gap-4 md:grid-cols-3">
        {campo("nombre", "Nombre", undefined, { value: nombre, onChange: (e) => setNombre(e.target.value), autoComplete: "off", maxLength: 80, autoFocus: true })}
        {campo("usuario", "Usuario", "Con el que entrará: por ejemplo, maria.", {
          value: usuario,
          onChange: (e) => setUsuario(e.target.value.toLowerCase().trim()),
          autoComplete: "off",
          autoCapitalize: "none",
          spellCheck: false,
          maxLength: 40,
        })}
        {campo("contrasena", "Contraseña", `Al menos ${MIN_CONTRASENA} caracteres.`, {
          type: "text",
          value: contrasena,
          onChange: (e) => setContrasena(e.target.value),
          autoComplete: "new-password",
          spellCheck: false,
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="submit" className="cms-boton-publicar" disabled={ocupado}>
          {ocupado ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <UserPlus className="h-4 w-4" aria-hidden="true" />}
          Crear usuario
        </button>
        <button type="button" className="cms-boton-suave-texto" onClick={alCancelar}>Cancelar</button>
      </div>
    </form>
  )
}

function NuevaContrasena({ usuario, ocupado, alEnviar, alCancelar }: {
  usuario: UsuarioPanel
  ocupado: boolean
  alEnviar: (clave: string) => Promise<void>
  alCancelar: () => void
}) {
  const [clave, setClave] = useState("")
  const [error, setError] = useState("")
  const id = `clave-${usuario.id}`
  return (
    <form
      className="adm-usuario-clave"
      noValidate
      onSubmit={async (e) => {
        e.preventDefault()
        if (clave.length < MIN_CONTRASENA) {
          setError(`Al menos ${MIN_CONTRASENA} caracteres.`)
          return document.getElementById(id)?.focus()
        }
        setError("")
        try {
          await alEnviar(clave)
        } catch (err) {
          if (err instanceof ErrorAdmin) setError(err.campos.contrasena ?? err.message)
        }
      }}
    >
      <label htmlFor={id} className="text-sm font-semibold">Contraseña nueva de {usuario.nombre}</label>
      <div className="flex flex-wrap gap-2">
        <input
          id={id}
          value={clave}
          onChange={(e) => setClave(e.target.value)}
          autoComplete="new-password"
          spellCheck={false}
          autoFocus
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${claseControl} max-w-xs flex-1`}
        />
        <button type="submit" className="cms-boton-publicar" disabled={ocupado}>Guardar</button>
        <button type="button" className="cms-boton-suave-texto" onClick={alCancelar}>Cancelar</button>
      </div>
      {error && <p id={`${id}-error`} className="text-sm font-semibold text-error">{error}</p>}
    </form>
  )
}
