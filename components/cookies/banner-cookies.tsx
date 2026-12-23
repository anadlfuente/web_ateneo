"use client"

// Aviso de cookies.
// - Aparece si la persona aún no ha elegido (o si su elección ha caducado).
// - "Aceptar" y "Rechazar" tienen el mismo peso visual, como exige la AEPD.
// - "Configurar" permite elegir por categorías.
// - Se puede volver a abrir en cualquier momento desde el footer.

import { useEffect, useState } from "react"
import Link from "@/components/idioma/link"
import { usePathname } from "next/navigation"
import { Cookie, X } from "lucide-react"
import { useConsentimiento } from "./consentimiento-provider"
import { useIdioma } from "@/lib/idioma"

const T = {
  es: {
    configurar: "Configurar cookies", usamos: "Usamos cookies", cerrar: "Cerrar",
    texto: "Esta web usa cookies técnicas necesarias para funcionar. Además, algunos contenidos como los vídeos de YouTube son ofrecidos por terceros que pueden instalar sus propias cookies. Puedes aceptarlas, rechazarlas o elegir.",
    info: "Más información", rechazar: "Rechazar", aceptar: "Aceptar", configurarCorto: "Configurar",
    tecnicas: "Técnicas (necesarias)", tecnicasTexto: "Imprescindibles para que la web funcione, por ejemplo para recordar esta elección. No se pueden desactivar.",
    terceros: "Contenido de terceros", tercerosTexto: "Permiten ver vídeos de YouTube y otros contenidos incrustados. Estos servicios pueden instalar sus propias cookies.",
    rechazarTodas: "Rechazar todas", guardar: "Guardar selección",
  },
  en: {
    configurar: "Cookie settings", usamos: "We use cookies", cerrar: "Close",
    texto: "This website uses technical cookies that it needs to work. Some content, such as YouTube videos, is provided by third parties that may set their own cookies. You can accept them, reject them or choose.",
    info: "More information", rechazar: "Reject", aceptar: "Accept", configurarCorto: "Settings",
    tecnicas: "Technical (necessary)", tecnicasTexto: "Essential for the website to work, for example to remember this choice. They can't be turned off.",
    terceros: "Third-party content", tercerosTexto: "They let you watch YouTube videos and other embedded content. These services may set their own cookies.",
    rechazarTodas: "Reject all", guardar: "Save my choice",
  },
}

// Cambia esta ruta por la de vuestra política de cookies
const RUTA_POLITICA = "/legal?section=cookies"

export function BannerCookies() {
  const { consentimiento, listo, configAbierta, guardar, abrirConfiguracion, cerrarConfiguracion } =
    useConsentimiento()
  const t = T[useIdioma()]

  const [externos, setExternos] = useState(false)

  // Al abrir la configuración, los interruptores muestran lo que ya eligió
  useEffect(() => {
    if (configAbierta) setExternos(consentimiento?.externos ?? false)
  }, [configAbierta, consentimiento])

  const ruta = usePathname()
  const pendiente = listo && !consentimiento
  // El panel (/admin) no usa cookies de terceros: no hace falta el aviso
  if (ruta?.startsWith("/admin")) return null
  if (!pendiente && !configAbierta) return null

  return (
    <div
      role="dialog"
      aria-labelledby="cookies-titulo"
      className="fixed inset-x-0 bottom-0 z-[100] p-4 md:p-6 pointer-events-none"
    >
      <div className="pointer-events-auto max-w-3xl mx-auto bg-white rounded-2xl shadow-2xl p-6 md:p-8">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex items-center gap-3">
            <Cookie className="w-5 h-5 text-accent flex-shrink-0" />
            <h2 id="cookies-titulo" className="font-serif text-xl text-foreground">
              {configAbierta ? t.configurar : t.usamos}
            </h2>
          </div>
          {/* Solo se puede cerrar sin elegir si ya había una elección previa */}
          {configAbierta && consentimiento && (
            <button onClick={cerrarConfiguracion} aria-label={t.cerrar} className="text-muted-foreground hover:text-foreground">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {!configAbierta ? (
          // ── Vista simple ──────────────────────────────────
          <>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6">
              {t.texto}{" "}
              <Link href={RUTA_POLITICA} className="underline hover:text-accent">
                {t.info}
              </Link>
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => guardar(false)}
                className="flex-1 px-5 py-3 rounded-lg bg-foreground text-white text-sm font-semibold hover:bg-foreground/90 transition-colors"
              >
                {t.rechazar}
              </button>
              <button
                onClick={() => guardar(true)}
                className="flex-1 px-5 py-3 rounded-lg bg-foreground text-white text-sm font-semibold hover:bg-foreground/90 transition-colors"
              >
                {t.aceptar}
              </button>
              <button
                onClick={abrirConfiguracion}
                className="flex-1 px-5 py-3 rounded-lg border border-border text-sm font-semibold hover:border-accent hover:text-accent transition-colors"
              >
                {t.configurarCorto}
              </button>
            </div>
          </>
        ) : (
          // ── Vista de configuración ────────────────────────
          <>
            <div className="divide-y divide-border mb-6">
              <Categoria
                titulo={t.tecnicas}
                descripcion={t.tecnicasTexto}
                activa
                bloqueada
              />
              <Categoria
                titulo={t.terceros}
                descripcion={t.tercerosTexto}
                activa={externos}
                onChange={setExternos}
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => guardar(false)}
                className="flex-1 px-5 py-3 rounded-lg border border-border text-sm font-semibold hover:border-accent hover:text-accent transition-colors"
              >
                {t.rechazarTodas}
              </button>
              <button
                onClick={() => guardar(externos)}
                className="flex-1 px-5 py-3 rounded-lg bg-foreground text-white text-sm font-semibold hover:bg-foreground/90 transition-colors"
              >
                {t.guardar}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function Categoria({
  titulo,
  descripcion,
  activa,
  bloqueada = false,
  onChange,
}: {
  titulo: string
  descripcion: string
  activa: boolean
  bloqueada?: boolean
  onChange?: (v: boolean) => void
}) {
  return (
    <div className="flex items-start justify-between gap-6 py-4">
      <div>
        <p className="font-medium text-foreground text-sm">{titulo}</p>
        <p className="text-sm text-muted-foreground mt-1">{descripcion}</p>
      </div>
      <button
        role="switch"
        aria-checked={activa}
        aria-label={titulo}
        disabled={bloqueada}
        onClick={() => onChange?.(!activa)}
        className={`relative flex-shrink-0 w-11 h-6 rounded-full transition-colors disabled:opacity-60 ${
          activa ? "bg-accent" : "bg-muted-foreground/30"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
            activa ? "translate-x-5" : ""
          }`}
        />
      </button>
    </div>
  )
}