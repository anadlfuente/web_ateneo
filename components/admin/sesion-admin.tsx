"use client"

// Envuelve todas las páginas de /admin: si no hay sesión, enseña el login;
// si la hay, enseña el menú lateral del panel y la página.
// El panel no está enlazado desde la web: solo se llega escribiendo /admin.

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { CalendarDays, CircleHelp, ExternalLink, House, LayoutTemplate, LogOut, Menu, Newspaper, Users, X } from "lucide-react"
import { comprobarSesion, cerrarSesion, type CuentaAdmin } from "@/lib/admin"
import { FormularioLogin } from "@/components/admin/formulario-login"
import { ProveedorConfirmar } from "@/components/admin/confirmar"
import { BotonTema } from "@/components/tema/tema"

type Estado = "comprobando" | "fuera" | "dentro" | "error"

// Las páginas del panel usan sesionCaducada() cuando el PHP responde 401,
// y cuenta para saber quién ha entrado (solo la principal gestiona usuarios).
const SIN_CUENTA: CuentaAdmin = { usuario: "", nombre: "", principal: false }
const ContextoSesion = createContext<{ sesionCaducada: () => void; cuenta: CuentaAdmin }>({ sesionCaducada: () => {}, cuenta: SIN_CUENTA })
export const useSesionAdmin = () => useContext(ContextoSesion)

const MENU = [
  { href: "/admin/", texto: "Inicio", Icono: House, exacto: true },
  { href: "/admin/web/", texto: "Contenido web", Icono: LayoutTemplate },
  { href: "/admin/eventos/", texto: "Eventos", Icono: CalendarDays },
  { href: "/admin/noticias/", texto: "Noticias", Icono: Newspaper },
  { href: "/admin/organigrama/", texto: "Organigrama", Icono: Users },
  { href: "/admin/ayuda/", texto: "Ayuda", Icono: CircleHelp },
]

export function SesionAdmin({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>("comprobando")
  const [cuenta, setCuenta] = useState<CuentaAdmin>(SIN_CUENTA)
  const [menuAbierto, setMenuAbierto] = useState(false)
  const ruta = usePathname()

  useEffect(() => {
    comprobarSesion()
      .then((c) => {
        if (c) setCuenta(c)
        setEstado(c ? "dentro" : "fuera")
      })
      .catch(() => setEstado("error"))
  }, [])

  // Al cambiar de página se cierra el menú del móvil
  useEffect(() => setMenuAbierto(false), [ruta])

  const sesionCaducada = useCallback(() => setEstado("fuera"), [])

  async function salir() {
    try {
      await cerrarSesion()
    } finally {
      setEstado("fuera")
    }
  }

  if (estado === "comprobando") {
    return (
      <main className="acceso">
        <p role="status" aria-live="polite">Cargando…</p>
      </main>
    )
  }

  if (estado === "error") {
    return (
      <main className="acceso">
        <p role="alert" className="max-w-sm text-center">No se ha podido conectar con el servidor. Inténtalo de nuevo más tarde.</p>
      </main>
    )
  }

  if (estado === "fuera") {
    return <FormularioLogin
        alEntrar={(c) => {
          setCuenta(c)
          setEstado("dentro")
        }}
      />
  }

  const activo = (href: string, exacto?: boolean) =>
    exacto ? ruta === href || ruta === href.slice(0, -1) : ruta?.startsWith(href.slice(0, -1))

  return (
    <ContextoSesion.Provider value={{ sesionCaducada, cuenta }}>
      <ProveedorConfirmar>
      <a href="#contenido" className="skip-link">Saltar al contenido</a>
      <div className="adm">
        <header className="adm-lateral">
          <div className="flex items-center justify-between gap-3 px-4 lg:block lg:px-0">
            <Link href="/admin/" className="adm-marca lg:mb-6 lg:px-2">
              <img src="/logos/logo_ateneo_sin_texto-no-bg.png" alt="" />
              <span>Panel del Ateneo</span>
            </Link>
            <button
              type="button"
              className="adm-menu inline-flex h-11 w-11 items-center justify-center rounded-lg lg:hidden"
              aria-expanded={menuAbierto}
              aria-controls="adm-navegacion"
              onClick={() => setMenuAbierto((a) => !a)}
            >
              {menuAbierto ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
              <span className="sr-only">{menuAbierto ? "Cerrar el menú" : "Abrir el menú"}</span>
            </button>
          </div>

          <div id="adm-navegacion" className={`${menuAbierto ? "block" : "hidden"} px-3 pb-4 lg:block lg:px-0 lg:pb-0`}>
            <nav aria-label="Panel" className="adm-nav">
              <ul className="space-y-1">
                {MENU.map(({ href, texto, Icono, exacto }) => (
                  <li key={href}>
                    <Link href={href} aria-current={activo(href, exacto) ? "page" : undefined}>
                      <Icono className="h-5 w-5 shrink-0" aria-hidden="true" />
                      {texto}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="adm-nav-grupo">
                Sesión{cuenta.nombre && <span className="adm-cuenta">{cuenta.nombre}</span>}
              </p>
              <ul className="space-y-1">
                <li>
                  <a href="/" target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-5 w-5 shrink-0" aria-hidden="true" />
                    Ver la web<span className="sr-only"> (se abre en una pestaña nueva)</span>
                  </a>
                </li>
                <li>
                  <BotonTema conTexto />
                </li>
                <li>
                  <button type="button" onClick={salir}>
                    <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
                    Cerrar sesión
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        </header>

        <main id="contenido" className="adm-contenido">{children}</main>
      </div>
      </ProveedorConfirmar>
    </ContextoSesion.Provider>
  )
}
