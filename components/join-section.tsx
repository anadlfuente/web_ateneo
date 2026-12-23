"use client"

// Página "Hazte socio".
// 1. Arriba: por qué hacerse socio, precio y pasos (izquierda) + formulario (derecha).
//    En el móvil: titular y precio → formulario → pasos.
// 2. A qué se destina la cuota, junto a la foto de la banda.
// El formulario manda a api/socios.php los mismos campos de siempre
// (nombre, apellidos, email, telefono y web, el campo trampa antispam).

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { ExitoEnviado } from "@/components/exito-enviado"
import { usePrecioBailarin } from "@/lib/use-precio-bailarin"
import { ArrowRight, AlertCircle, Loader2, Music, Drum, House, Bus, GraduationCap, Heart, Users, Star, type LucideIcon } from "lucide-react"
import { Bloques } from "@/components/cms/bloques"
import { foto } from "@/components/cms/textos"
import { CamposFormulario, camposVisibles, validarExtra, type ErroresExtra, type ValoresExtra } from "@/components/cms/campos-formulario"
import { useDocumento } from "@/lib/cms/cliente"
import { CONTACTO } from "@/lib/cms/documentos/global"
import { HAZTE_SOCIO } from "@/lib/cms/documentos/paginas"
import { FORMULARIO_SOCIOS } from "@/lib/cms/documentos/formularios"

// En local usa la dirección de .env.development.local; en el hosting, /api/socios.php
const URL_SOCIOS = process.env.NEXT_PUBLIC_SOCIOS_URL || "/api/socios.php"

// Textos, precio, pasos y destinos: Contenido web › Páginas › Hazte socio.
// Formulario: Contenido web › Formularios › Formulario de Hazte socio.
const ICONOS: Record<string, LucideIcon> = {
  music: Music, drum: Drum, house: House, bus: Bus, graduation: GraduationCap, heart: Heart, users: Users, star: Star,
}

type Campo = "nombre" | "apellidos" | "email" | "telefono" | "privacidad"
type Errores = Partial<Record<Campo, string>>

const formularioVacio = { nombre: "", apellidos: "", email: "", telefono: "", web: "" }

export function JoinSection() {
  const pagina = useDocumento(HAZTE_SOCIO)
  const formulario = useDocumento(FORMULARIO_SOCIOS)
  const { emailSocios: EMAIL_SOCIOS } = useDocumento(CONTACTO)
  const camposExtra = camposVisibles(formulario.campos)
  const pideTelefono = formulario.telefono !== false
  const [extra, setExtra] = useState<ValoresExtra>({})
  const [erroresExtra, setErroresExtra] = useState<ErroresExtra>({})
  const [form, setForm] = useState(formularioVacio)
  const [privacidad, setPrivacidad] = useState(false)
  const [errores, setErrores] = useState<Errores>({})
  const [intentado, setIntentado] = useState(false)
  const [estado, setEstado] = useState<"inicial" | "enviando" | "enviado" | "error">("inicial")
  const [mensajeError, setMensajeError] = useState("")
  const tituloExito = useRef<HTMLHeadingElement>(null)
  const precio = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (estado === "enviado") tituloExito.current?.focus()
  }, [estado])

  // El "20 €" baila con notas musicales de vez en cuando (ver lib/use-precio-bailarin.ts)
  usePrecioBailarin(precio)

  function validar(f = form, acepta = privacidad): Errores {
    const e: Errores = {}
    if (!f.nombre.trim()) e.nombre = "Escribe tu nombre."
    if (!f.apellidos.trim()) e.apellidos = "Escribe tus apellidos."
    if (!f.email.trim()) e.email = "Escribe tu correo electrónico para poder contactarte."
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Revisa el correo: debe tener el formato nombre@ejemplo.com."
    // Mismo criterio que api/socios.php
    if (pideTelefono && f.telefono.trim() && !/^[0-9 +()\-]{6,20}$/.test(f.telefono.trim())) e.telefono = "Revisa el teléfono: solo números, espacios y +."
    if (!acepta) e.privacidad = "Debes aceptar la política de privacidad para enviar la solicitud."
    return e
  }

  function cambiar(e: ChangeEvent<HTMLInputElement>) {
    const nuevo = { ...form, [e.target.name]: e.target.value }
    setForm(nuevo)
    if (intentado) setErrores(validar(nuevo))
  }

  function cambiarExtra(id: string, valor: string | boolean) {
    const nuevo = { ...extra, [id]: valor }
    setExtra(nuevo)
    if (intentado) setErroresExtra(validarExtra(camposExtra, nuevo))
  }

  function cambiarPrivacidad(acepta: boolean) {
    setPrivacidad(acepta)
    if (intentado) setErrores(validar(form, acepta))
  }

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIntentado(true)
    const encontrados = validar()
    const encontradosExtra = validarExtra(camposExtra, extra)
    setErrores(encontrados)
    setErroresExtra(encontradosExtra)

    const primero = (["nombre", "apellidos", "email", "telefono"] as Campo[]).find((c) => encontrados[c])
    const primeroExtra = camposExtra.find((c) => encontradosExtra[c.id])
    if (primero || primeroExtra || encontrados.privacidad) {
      const id = primero ? `socio-${primero}` : primeroExtra ? `socio-extra-${primeroExtra.id}` : "socio-privacidad"
      document.getElementById(id)?.focus()
      return
    }

    setEstado("enviando")
    setMensajeError("")

    try {
      const respuesta = await fetch(URL_SOCIOS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          telefono: pideTelefono ? form.telefono : "",
          extra: Object.fromEntries(camposExtra.map((c) => [c.id, extra[c.id] ?? (c.tipo === "casilla" ? false : "")])),
        }),
      })
      const datos = await respuesta.json().catch(() => null)

      if (respuesta.ok && datos?.ok) {
        setEstado("enviado")
        setForm(formularioVacio)
        setPrivacidad(false)
        setIntentado(false)
        setErrores({})
        setExtra({})
        setErroresExtra({})
      } else {
        setEstado("error")
        setMensajeError(datos?.error || `No se ha podido enviar la solicitud. Inténtalo más tarde o escribe a ${EMAIL_SOCIOS}.`)
      }
    } catch {
      setEstado("error")
      setMensajeError("No se ha podido conectar. Comprueba tu conexión e inténtalo de nuevo.")
    }
  }

  const a11y = (campo: Campo) => ({
    "aria-invalid": errores[campo] ? true : undefined,
    "aria-describedby": errores[campo] ? `socio-${campo}-error` : undefined,
  })

  const ErrorCampo = ({ campo }: { campo: Campo }) =>
    errores[campo] ? (
      <p id={`socio-${campo}-error`} className="contact-error">
        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        {errores[campo]}
      </p>
    ) : null

  return (
    <>
      {/* ── 1. Propuesta + formulario ── */}
      <section id="hazte-socio" className="join-top" aria-labelledby="socio-titulo">
        <div className="home-container join-top-grid">
          {/* Titular y precio */}
          <div className="join-pitch">
            <h2 id="socio-titulo" className="join-title">{pagina.titulo}</h2>
            {pagina.entradilla && <p className="join-lead">{pagina.entradilla}</p>}

            {/* El 20 se pone a bailar y le salen notas musicales (usePrecioBailarin) */}
            <div ref={precio} className="join-price">
              <p className="sr-only">Cuota: {pagina.precio} euros al año{pagina.precioMes ? `, ${pagina.precioMes.replace("€", "euros")}` : ""}.</p>
              <p className="join-price-amount" aria-hidden="true">
                <span className="join-price-number">{pagina.precio}</span>
                <span className="join-price-currency">€</span>
                <span className="join-price-note join-price-note-1">♪</span>
                <span className="join-price-note join-price-note-2">♫</span>
                <span className="join-price-note join-price-note-3">♪</span>
              </p>
              <div className="join-price-detail" aria-hidden="true">
                <span className="join-price-period">al año</span>
                {pagina.precioMes && <span className="join-price-month">{pagina.precioMes}</span>}
              </div>
            </div>
          </div>

          {/* Formulario */}
          <div id="solicitar-alta" className="contact-card join-form">
            {estado === "enviado" ? (
              <ExitoEnviado titulo={formulario.exito} tituloRef={tituloExito} />
            ) : (
              <>
                <h3 className="contact-card-title">{formulario.titulo}</h3>
                <p className="contact-card-note">
                  {formulario.nota}{formulario.nota && " "}Los campos con <span aria-hidden="true">*</span><span className="sr-only">asterisco</span> son obligatorios.
                </p>

                <form onSubmit={enviar} noValidate className="contact-form">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="contact-field">
                      <label htmlFor="socio-nombre" className="contact-label">Nombre <span aria-hidden="true">*</span></label>
                      <input id="socio-nombre" name="nombre" value={form.nombre} onChange={cambiar} maxLength={100} required autoComplete="given-name" className="contact-input" {...a11y("nombre")} />
                      <ErrorCampo campo="nombre" />
                    </div>
                    <div className="contact-field">
                      <label htmlFor="socio-apellidos" className="contact-label">Apellidos <span aria-hidden="true">*</span></label>
                      <input id="socio-apellidos" name="apellidos" value={form.apellidos} onChange={cambiar} maxLength={150} required autoComplete="family-name" className="contact-input" {...a11y("apellidos")} />
                      <ErrorCampo campo="apellidos" />
                    </div>
                  </div>

                  <div className={`grid gap-4 ${pideTelefono ? "sm:grid-cols-2" : ""}`}>
                    <div className="contact-field">
                      <label htmlFor="socio-email" className="contact-label">Correo electrónico <span aria-hidden="true">*</span></label>
                      <input id="socio-email" name="email" type="email" inputMode="email" value={form.email} onChange={cambiar} required autoComplete="email" spellCheck={false} className="contact-input" {...a11y("email")} />
                      <ErrorCampo campo="email" />
                    </div>
                    {pideTelefono && <div className="contact-field">
                      <label htmlFor="socio-telefono" className="contact-label">
                        Teléfono <span className="font-normal text-muted-foreground">(opcional)</span>
                      </label>
                      <input id="socio-telefono" name="telefono" type="tel" inputMode="tel" value={form.telefono} onChange={cambiar} maxLength={20} autoComplete="tel" className="contact-input" {...a11y("telefono")} />
                      <ErrorCampo campo="telefono" />
                    </div>}
                  </div>

                  {/* Campos añadidos desde el panel */}
                  <CamposFormulario campos={camposExtra} valores={extra} errores={erroresExtra} prefijo="socio" onCambio={cambiarExtra} />

                  {/* Campo trampa antispam: invisible para las personas, los robots lo rellenan */}
                  <input
                    type="text"
                    name="web"
                    value={form.web}
                    onChange={cambiar}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="absolute -left-[9999px] h-px w-px opacity-0"
                  />

                  <div className="contact-field">
                    <label className="contact-check">
                      <input id="socio-privacidad" type="checkbox" checked={privacidad} onChange={(e) => cambiarPrivacidad(e.target.checked)} required {...a11y("privacidad")} />
                      <span>
                        He leído y acepto la{" "}
                        <Link href="/legal?section=privacy" target="_blank" rel="noopener noreferrer" className="text-link">
                          política de privacidad
                          <span className="sr-only"> (se abre en otra pestaña)</span>
                        </Link>
                        . <span aria-hidden="true">*</span>
                      </span>
                    </label>
                    <ErrorCampo campo="privacidad" />
                  </div>

                  {estado === "error" && (
                    <div className="contact-alert" role="alert">
                      <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <p>{mensajeError}</p>
                    </div>
                  )}

                  <button type="submit" disabled={estado === "enviando"} className="cta-primary contact-submit join-submit">
                    {estado === "enviando" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Enviando…
                      </>
                    ) : (
                      <>
                        {formulario.boton} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                  {formulario.notaPie && <p className="contact-help join-form-note">{formulario.notaPie}</p>}
                </form>
              </>
            )}
          </div>

          {/* Pasos */}
          <div className="join-how">
            <h3 className="join-how-title">{pagina.pasosTitulo}</h3>
            <ol className="join-steps-list">
              {(pagina.pasos ?? []).map((paso, i) => (
                <li key={`${paso.titulo}-${i}`}>
                  <span className="join-step-number" aria-hidden="true">{i + 1}</span>
                  <div>
                    <p className="join-step-title">{paso.titulo}</p>
                    <p className="join-step-text">{paso.texto}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="join-alt">
              {pagina.alternativa}
              {/* El correo va en su propia línea y nunca se parte (ver .join-email) */}
              <a href={`mailto:${EMAIL_SOCIOS}`} className="text-link join-email">{EMAIL_SOCIOS}</a>
            </p>
          </div>
        </div>
      </section>

      {/* ── 2. A qué se destina la cuota ── */}
      <section className="join-uses" aria-labelledby="cuota-titulo">
        <div className="home-container join-uses-grid">
          <div className="join-photo relative">
            {pagina.cuota.foto && <Image
              src={foto(pagina.cuota.foto)}
              alt={pagina.cuota.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />}
          </div>
          <div>
            <h2 id="cuota-titulo" className="section-heading">{pagina.cuota.titulo}</h2>
            {pagina.cuota.subtitulo && <p className="join-subtitle">{pagina.cuota.subtitulo}</p>}
            <ul className="join-uses-list">
              {(pagina.cuota.destinos ?? []).map(({ icono, titulo, texto }, i) => {
                const Icono = ICONOS[icono] ?? Music
                return (
                <li key={`${titulo}-${i}`}>
                  <span className="join-use-icon" aria-hidden="true"><Icono className="h-5 w-5" /></span>
                  <div>
                    <h3>{titulo}</h3>
                    <p>{texto}</p>
                  </div>
                </li>
                )
              })}
            </ul>
          </div>
        </div>
      </section>

      <Bloques lista={pagina.extra} />
    </>
  )
}
