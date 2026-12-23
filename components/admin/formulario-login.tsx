"use client"

// Pantalla de acceso al panel. No está enlazada desde la web: solo se llega
// escribiendo /admin. Detrás de la tarjeta hay un pentagrama: cada carácter
// de la contraseña pone una nota; al entrar, las notas saltan y, si falla,
// se caen. Es decoración (aria-hidden) y respeta "reducir movimiento".
// Estilos: .acceso-* en globals.css.

import { useEffect, useRef, useState, type FormEvent } from "react"
import { Eye, EyeOff, Loader2 } from "lucide-react"
import { iniciarSesion, ErrorAdmin, type CuentaAdmin } from "@/lib/admin"

// Altura de cada nota en el pentagrama (0 = línea de arriba, 8 = línea de abajo):
// el arranque de una melodía sencilla que sube y baja
const MELODIA = [6, 5, 4, 3, 4, 2, 3, 1, 2, 4, 3, 5, 4, 6, 5, 7]
const NOTAS_VISIBLES = 16
const PASO_REM = 2.75

const reducirMovimiento = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

export function FormularioLogin({ alEntrar }: { alEntrar: (cuenta: CuentaAdmin) => void }) {
  const [usuario, setUsuario] = useState("")
  const [contrasena, setContrasena] = useState("")
  const [error, setError] = useState("")
  const [enviando, setEnviando] = useState(false)
  const [verContrasena, setVerContrasena] = useState(false)
  const [efecto, setEfecto] = useState<"" | "is-entrando" | "is-error">("")
  const [notas, setNotas] = useState(0)
  const campoUsuario = useRef<HTMLInputElement>(null)

  useEffect(() => {
    campoUsuario.current?.focus()
  }, [])

  function escribirContrasena(valor: string) {
    setContrasena(valor)
    setNotas(valor.length)
    if (efecto === "is-error") setEfecto("")
  }

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!usuario.trim() || !contrasena) {
      setError("Escribe el usuario y la contraseña.")
      return
    }
    setEnviando(true)
    setError("")
    try {
      const cuenta = await iniciarSesion(usuario.trim(), contrasena)
      setEfecto("is-entrando")
      setTimeout(() => alEntrar(cuenta), reducirMovimiento() ? 0 : 480)
    } catch (err) {
      setError(err instanceof ErrorAdmin ? err.message : "No se ha podido iniciar sesión.")
      setEfecto("is-error")
      setTimeout(() => {
        setContrasena("")
        setNotas(0)
        setEfecto("")
      }, reducirMovimiento() ? 0 : 520)
      setEnviando(false)
    }
  }

  // Solo se ven las últimas notas: la melodía "avanza" si la contraseña es larga
  const primera = Math.max(0, notas - NOTAS_VISIBLES)

  return (
    <main className={`acceso ${efecto}`}>
      <div className="acceso-partitura" aria-hidden="true">
        <div className="acceso-pentagrama" />
        <span className="acceso-clave">𝄞</span>
        <div className="absolute inset-0" style={{ left: "max(7.5rem, calc(4vw + 6.5rem))" }}>
          {Array.from({ length: notas - primera }, (_, j) => {
            const i = primera + j
            const altura = MELODIA[i % MELODIA.length]
            return (
              <span
                key={i}
                className="acceso-nota"
                style={{ left: `${j * PASO_REM}rem`, top: `calc(${altura} * 1.125rem - 0.5rem)` }}
              />
            )
          })}
        </div>
      </div>

      <form onSubmit={enviar} noValidate className="acceso-tarjeta" aria-labelledby="acceso-titulo" aria-describedby="acceso-texto">
        <img src="/logos/logo_ateneo_sin_texto-no-bg.png" alt="" className="acceso-logo" />
        <h1 id="acceso-titulo" className="acceso-titulo">Panel del Ateneo</h1>
        <p id="acceso-texto" className="mt-2 mb-6 text-foreground/70">Entra para cambiar la web, el calendario y las noticias.</p>

        <div className="space-y-4">
          <div>
            <label htmlFor="usuario" className="mb-1.5 block font-semibold">Usuario</label>
            <input
              ref={campoUsuario}
              id="usuario"
              name="usuario"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              aria-invalid={Boolean(error) || undefined}
              aria-describedby={error ? "acceso-error" : undefined}
              className="acceso-campo"
              required
            />
          </div>

          <div>
            <label htmlFor="contrasena" className="mb-1.5 block font-semibold">Contraseña</label>
            <div className="relative">
              <input
                id="contrasena"
                name="contrasena"
                type={verContrasena ? "text" : "password"}
                autoComplete="current-password"
                value={contrasena}
                onChange={(e) => escribirContrasena(e.target.value)}
                aria-invalid={Boolean(error) || undefined}
                aria-describedby={error ? "acceso-error" : undefined}
                className="acceso-campo pr-12"
                required
              />
              <button
                type="button"
                onClick={() => setVerContrasena((v) => !v)}
                aria-label={verContrasena ? "Ocultar contraseña" : "Mostrar contraseña"}
                aria-controls="contrasena"
                aria-pressed={verContrasena}
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-foreground focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-foreground"
              >
                {verContrasena ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>

        {error && (
          <p id="acceso-error" role="alert" className="mt-4 text-sm font-semibold text-error">{error}</p>
        )}

        <button type="submit" disabled={enviando} className="acceso-boton mt-6">
          {enviando && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {enviando ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </main>
  )
}
