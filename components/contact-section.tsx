"use client"

// Página de contacto: datos de contacto a la izquierda y formulario a la derecha.
// El formulario manda al PHP (api/contacto.php) los mismos campos de siempre:
// nombre, email, asunto, asuntoOtro, mensaje y web (campo trampa antispam).

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import {
  Mail, Phone, MapPin, Send, AlertCircle, Loader2, Copy, Check, ExternalLink, Info, ArrowRight,
} from "lucide-react"
import Link from "@/components/idioma/link"
import TextoRico from "@/components/text-bold"
import { ExitoEnviado } from "@/components/exito-enviado"
import { useSearchParams } from "next/navigation"
import { useRedes } from "@/components/cms/redes"
import { CamposFormulario, camposVisibles, validarExtra, type ErroresExtra, type ValoresExtra } from "@/components/cms/campos-formulario"
import { useDocumento } from "@/lib/cms/cliente"
import { CONTACTO } from "@/lib/cms/documentos/global"
import { CONTACTO_PAGINA } from "@/lib/cms/documentos/paginas"
import { FORMULARIO_CONTACTO } from "@/lib/cms/documentos/formularios"
import { rutaEnIdioma, useIdioma } from "@/lib/idioma"
import { useComun } from "@/lib/i18n"

const T = {
  es: {
    nombre: "Escribe tu nombre.", email: "Escribe tu correo electrónico para poder responderte.",
    emailFormato: "Revisa el correo: debe tener el formato nombre@ejemplo.com.", asuntoOtro: "Escribe de qué trata tu mensaje.",
    mensaje: "Escribe tu mensaje.", privacidad: "Debes aceptar la política de privacidad para enviar el mensaje.",
    errorEnvio: (e: string) => `No se ha podido enviar el mensaje. Inténtalo más tarde o escríbenos a ${e}.`,
    errorConexion: "No se ha podido conectar. Comprueba tu conexión e inténtalo de nuevo.",
    correo: "Correo electrónico", copiado: "Correo copiado", copiar: "Copiar el correo electrónico", copiadoCorto: "Copiado", copiarCorto: "Copiar",
    telefono: "Teléfono", direccion: "Dirección", llegar: "Cómo llegar", mapsNueva: "se abre Google Maps en otra pestaña", siguenos: "Síguenos",
    obligatorios: ["Los campos marcados con ", "asterisco", " son obligatorios."], para: "Para:", irSocio: "Ir a Hazte socio",
    asunto: "Asunto", nombreLabel: "Nombre", mensajeLabel: "Mensaje", acepto: "He leído y acepto la", politica: "política de privacidad", enviando: "Enviando…",
  },
  en: {
    nombre: "Please enter your name.", email: "Please enter your email address so we can reply.",
    emailFormato: "Check your email address: it should look like name@example.com.", asuntoOtro: "Tell us what your message is about.",
    mensaje: "Please write your message.", privacidad: "You must accept the privacy policy to send the message.",
    errorEnvio: (e: string) => `The message couldn't be sent. Please try again later or email us at ${e}.`,
    errorConexion: "We couldn't connect. Check your connection and try again.",
    correo: "Email", copiado: "Email copied", copiar: "Copy the email address", copiadoCorto: "Copied", copiarCorto: "Copy",
    telefono: "Phone", direccion: "Address", llegar: "Get directions", mapsNueva: "opens Google Maps in a new tab", siguenos: "Follow us",
    obligatorios: ["Fields marked with ", "an asterisk", " are required."], para: "For:", irSocio: "Go to Become a member",
    asunto: "Subject", nombreLabel: "Name", mensajeLabel: "Message", acepto: "I have read and accept the", politica: "privacy policy", enviando: "Sending…",
  },
}

// En local usa la dirección de .env.development.local; en el hosting, /api/contacto.php
const URL_CONTACTO = process.env.NEXT_PUBLIC_CONTACT_URL || "/api/contacto.php"

// Textos, temas y campos añadidos: se editan en el panel
//   Contenido web › Formularios › Formulario de contacto
//   Contenido web › Toda la web › Datos de contacto
// Los temas "socio" (es una CONSULTA, no una solicitud de alta: el alta va por /join/)
// y "otro" (asunto libre) tienen comportamiento propio.

// Agrupación que puede venir en el enlace (/contacto?asunto=contratar&agrupacion=claxon)
const AGRUPACIONES: Record<string, string> = {
  banda: "Banda Sinfónica",
  coral: "Coral Cantares",
  claxon: "Claxon Boys",
  charanga: "Charanga New Paentamala",
}

const MAX_MENSAJE = 5000

type Campo = "nombre" | "email" | "asuntoOtro" | "mensaje" | "privacidad"
type Errores = Partial<Record<Campo, string>>

const formularioVacio = (asunto = "") => ({ nombre: "", email: "", asunto, asuntoOtro: "", mensaje: "", web: "" })

export function ContactSection({ defaultSubject = "" }: { defaultSubject?: string }) {
  const idioma = useIdioma()
  const t = T[idioma]
  const c = useComun()
  const contacto = useDocumento(CONTACTO)
  const pagina = useDocumento(CONTACTO_PAGINA)
  const formulario = useDocumento(FORMULARIO_CONTACTO)
  const redesSociales = useRedes()
  const EMAIL = contacto.email
  const ASUNTOS = (formulario.asuntos ?? []).filter((a) => a?.valor && a.texto)
  const ASUNTOS_VALIDOS = ASUNTOS.map((a) => a.valor)
  const params = useSearchParams()
  const asuntoEnlace = params.get("asunto")
  const agrupacionEnlace = AGRUPACIONES[params.get("agrupacion") ?? ""] ?? null

  const [asuntoInicial, setAsuntoInicial] = useState(defaultSubject)
  const [form, setForm] = useState(() => formularioVacio(defaultSubject))
  const [privacidad, setPrivacidad] = useState(false)
  const [errores, setErrores] = useState<Errores>({})
  const [intentado, setIntentado] = useState(false)
  const [estado, setEstado] = useState<"inicial" | "enviando" | "enviado" | "error">("inicial")
  const [mensajeError, setMensajeError] = useState("")
  const [copiado, setCopiado] = useState(false)
  const [extra, setExtra] = useState<ValoresExtra>({})
  const [erroresExtra, setErroresExtra] = useState<ErroresExtra>({})
  const tituloExito = useRef<HTMLHeadingElement>(null)

  // Asunto que viene en el enlace (/contacto?asunto=banda)
  useEffect(() => {
    if (asuntoEnlace && ASUNTOS_VALIDOS.includes(asuntoEnlace)) {
      setAsuntoInicial(asuntoEnlace)
      setForm((f) => ({ ...f, asunto: asuntoEnlace }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asuntoEnlace, ASUNTOS_VALIDOS.join()])

  // Al enviar, el foco pasa al mensaje de confirmación (lo anuncian los lectores de pantalla)
  useEffect(() => {
    if (estado === "enviado") tituloExito.current?.focus()
  }, [estado])

  const asuntoActual = ASUNTOS.find((a) => a.valor === form.asunto)
  const pista = asuntoActual?.pista ?? ""
  const camposExtra = camposVisibles(formulario.campos, form.asunto)

  function validar(f = form, acepta = privacidad): Errores {
    const e: Errores = {}
    if (!f.nombre.trim()) e.nombre = t.nombre
    if (!f.email.trim()) e.email = t.email
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = t.emailFormato
    if (f.asunto === "otro" && !f.asuntoOtro.trim()) e.asuntoOtro = t.asuntoOtro
    if (!f.mensaje.trim()) e.mensaje = t.mensaje
    if (!acepta) e.privacidad = t.privacidad
    return e
  }

  // Guarda lo que se escribe; si ya se intentó enviar, actualiza los errores al momento
  function cambiar(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const nuevo = { ...form, [e.target.name]: e.target.value }
    setForm(nuevo)
    if (intentado) setErrores(validar(nuevo))
  }

  function cambiarExtra(id: string, valor: string | boolean) {
    const nuevo = { ...extra, [id]: valor }
    setExtra(nuevo)
    if (intentado) setErroresExtra(validarExtra(camposExtra, nuevo, idioma))
  }

  function cambiarPrivacidad(acepta: boolean) {
    setPrivacidad(acepta)
    if (intentado) setErrores(validar(form, acepta))
  }

  async function copiarEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      /* si el navegador no deja copiar, queda el enlace mailto */
    }
  }

  // Envía los datos al PHP
  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIntentado(true)
    const encontrados = validar()
    const encontradosExtra = validarExtra(camposExtra, extra, idioma)
    setErrores(encontrados)
    setErroresExtra(encontradosExtra)

    // Lleva el foco al primer campo con error (en el orden en que aparecen)
    const orden = ["asuntoOtro", "nombre", "email", "mensaje"] as Campo[]
    const primero = orden.find((c) => encontrados[c])
    const primeroExtra = camposExtra.find((c) => encontradosExtra[c.id])
    if (primero || primeroExtra || encontrados.privacidad) {
      const id = primero ? `contacto-${primero}` : primeroExtra ? `contacto-extra-${primeroExtra.id}` : "contacto-privacidad"
      document.getElementById(id)?.focus()
      return
    }

    setEstado("enviando")
    setMensajeError("")

    // Si se llegó desde la página de una agrupación, se indica al principio del mensaje
    const mensaje =
      form.asunto === "contratar" && agrupacionEnlace
        ? `Agrupación: ${agrupacionEnlace}\n\n${form.mensaje}`
        : form.mensaje

    try {
      const respuesta = await fetch(URL_CONTACTO, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          mensaje,
          idioma,
          extra: Object.fromEntries(camposExtra.map((c) => [c.id, extra[c.id] ?? (c.tipo === "casilla" ? false : "")])),
        }),
      })
      const datos = await respuesta.json().catch(() => null)

      if (respuesta.ok && datos?.ok) {
        setEstado("enviado")
        setForm(formularioVacio(asuntoInicial))
        setPrivacidad(false)
        setIntentado(false)
        setErrores({})
        setExtra({})
        setErroresExtra({})
      } else {
        setEstado("error")
        setMensajeError((idioma === "es" && datos?.error) || t.errorEnvio(EMAIL))
      }
    } catch {
      setEstado("error")
      setMensajeError(t.errorConexion)
    }
  }

  // Atributos de accesibilidad de cada campo según tenga error o ayuda
  const a11y = (campo: Campo, ayuda?: string) => ({
    "aria-invalid": errores[campo] ? true : undefined,
    "aria-describedby": [errores[campo] && `contacto-${campo}-error`, ayuda].filter(Boolean).join(" ") || undefined,
  })

  const ErrorCampo = ({ campo }: { campo: Campo }) =>
    errores[campo] ? (
      <p id={`contacto-${campo}-error`} className="contact-error">
        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        {errores[campo]}
      </p>
    ) : null

  return (
    <section id="contacto" className="contact-page">
      <div className="home-container contact-layout">
        {/* ── Columna izquierda: otras formas de contactar ── */}
        <div className="contact-aside">
          <h2 className="section-heading">{pagina.titulo}</h2>
          {pagina.entradilla && <p className="contact-lead">{pagina.entradilla}</p>}

          <ul className="contact-methods">
            <li>
              <span className="contact-method-icon" aria-hidden="true"><Mail className="h-5 w-5" /></span>
              <div>
                <p className="contact-method-label">{t.correo}</p>
                <a href={`mailto:${EMAIL}`} className="contact-method-value text-link join-email">{EMAIL}</a>
              </div>
              <button
                type="button"
                onClick={copiarEmail}
                className="contact-copy"
                aria-label={copiado ? t.copiado : t.copiar}
              >
                {copiado ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                <span>{copiado ? t.copiadoCorto : t.copiarCorto}</span>
              </button>
            </li>
            <li>
              <span className="contact-method-icon" aria-hidden="true"><Phone className="h-5 w-5" /></span>
              <div>
                <p className="contact-method-label">{t.telefono}</p>
                <a href={`tel:${contacto.telefonoEnlace}`} className="contact-method-value text-link">{contacto.telefono}</a>
              </div>
            </li>
            <li>
              <span className="contact-method-icon" aria-hidden="true"><MapPin className="h-5 w-5" /></span>
              <div>
                <p className="contact-method-label">{t.direccion}</p>
                <p className="contact-method-value">{contacto.direccion}</p>
                {contacto.mapa && <a href={contacto.mapa} target="_blank" rel="noopener noreferrer" className="text-link mt-1 inline-flex min-h-6 items-center gap-1.5 text-sm font-semibold">
                  {t.llegar}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sr-only">({t.mapsNueva})</span>
                </a>}
              </div>
            </li>
          </ul>

          {pagina.mostrarRedes && redesSociales.length > 0 && <div className="contact-social">
            <p className="contact-method-label">{t.siguenos}</p>
            <ul className="flex flex-wrap gap-2">
              {redesSociales.map(({ nombre, Icon: Icono, href: url }) => (
                <li key={`${nombre}-${url}`}>
                  <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${nombre} (${c.pestanaNueva})`} title={nombre} className="contact-social-link">
                    <Icono className="h-5 w-5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>}
        </div>

        {/* ── Columna derecha: formulario ── */}
        <div id="formulario" className="contact-card">
          {estado === "enviado" ? (
            <ExitoEnviado titulo={formulario.exito} tituloRef={tituloExito} />
          ) : (
            <>
              <h3 className="contact-card-title">{formulario.titulo}</h3>
              <p className="contact-card-note">{t.obligatorios[0]}<span aria-hidden="true">*</span><span className="sr-only">{t.obligatorios[1]}</span>{t.obligatorios[2]}</p>

              <form onSubmit={enviar} noValidate className="contact-form">
                {/* Asunto: opciones visibles en lugar de un desplegable */}
                <fieldset>
                  <legend className="contact-label">{formulario.pregunta}</legend>
                  <div className="contact-topics">
                    {ASUNTOS.map((a) => (
                      <label key={a.valor} className="contact-topic">
                        <input
                          type="radio"
                          name="asunto"
                          value={a.valor}
                          checked={form.asunto === a.valor}
                          onChange={cambiar}
                        />
                        <span>{a.texto}</span>
                      </label>
                    ))}
                  </div>
                  {form.asunto === "contratar" && agrupacionEnlace && (
                    <p className="contact-help mt-3">
                      {t.para} <strong>{agrupacionEnlace}</strong>
                    </p>
                  )}
                  {/* Dudas sobre ser socio: es una consulta; el alta tiene su propio formulario */}
                  {form.asunto === "socio" && (
                    <div className="contact-notice" role="status">
                      <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <div>
                        <p><TextoRico texto={formulario.avisoSocio} /></p>
                        <Link href="/join/#solicitar-alta" className="text-link mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold">
                          {t.irSocio} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  )}
                </fieldset>

                {/* Si elige "Otro tema", escribe su propio asunto */}
                {form.asunto === "otro" && (
                  <div className="contact-field">
                    <label htmlFor="contacto-asuntoOtro" className="contact-label">{t.asunto} <span aria-hidden="true">*</span></label>
                    <input
                      id="contacto-asuntoOtro"
                      name="asuntoOtro"
                      value={form.asuntoOtro}
                      onChange={cambiar}
                      maxLength={150}
                      required
                      className="contact-input"
                      {...a11y("asuntoOtro")}
                    />
                    <ErrorCampo campo="asuntoOtro" />
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="contact-field">
                    <label htmlFor="contacto-nombre" className="contact-label">{t.nombreLabel} <span aria-hidden="true">*</span></label>
                    <input
                      id="contacto-nombre"
                      name="nombre"
                      value={form.nombre}
                      onChange={cambiar}
                      maxLength={100}
                      required
                      autoComplete="name"
                      className="contact-input"
                      {...a11y("nombre")}
                    />
                    <ErrorCampo campo="nombre" />
                  </div>
                  <div className="contact-field">
                    <label htmlFor="contacto-email" className="contact-label">{t.correo} <span aria-hidden="true">*</span></label>
                    <input
                      id="contacto-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      value={form.email}
                      onChange={cambiar}
                      required
                      autoComplete="email"
                      spellCheck={false}
                      className="contact-input"
                      {...a11y("email")}
                    />
                    <ErrorCampo campo="email" />
                  </div>
                </div>

                <div className="contact-field">
                  <div className="flex items-baseline justify-between gap-4">
                    <label htmlFor="contacto-mensaje" className="contact-label">{t.mensajeLabel} <span aria-hidden="true">*</span></label>
                    {form.mensaje.length > MAX_MENSAJE * 0.8 && (
                      <span className="contact-help tabular-nums" aria-live="polite">
                        {form.mensaje.length} / {MAX_MENSAJE}
                      </span>
                    )}
                  </div>
                  {pista && <p id="contacto-mensaje-pista" className="contact-help">{pista}</p>}
                  <textarea
                    id="contacto-mensaje"
                    name="mensaje"
                    value={form.mensaje}
                    onChange={cambiar}
                    rows={6}
                    maxLength={MAX_MENSAJE}
                    required
                    className="contact-input contact-textarea"
                    {...a11y("mensaje", pista ? "contacto-mensaje-pista" : undefined)}
                  />
                  <ErrorCampo campo="mensaje" />
                </div>

                {/* Campos añadidos desde el panel */}
                <CamposFormulario campos={camposExtra} valores={extra} errores={erroresExtra} prefijo="contacto" onCambio={cambiarExtra} />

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

                {/* Aceptación de la política de privacidad */}
                <div className="contact-field">
                  <label className="contact-check">
                    <input
                      id="contacto-privacidad"
                      type="checkbox"
                      checked={privacidad}
                      onChange={(e) => cambiarPrivacidad(e.target.checked)}
                      required
                      {...a11y("privacidad")}
                    />
                    <span>
                      {t.acepto}{" "}
                      <a href={rutaEnIdioma("/legal/", idioma)} target="_blank" rel="noopener noreferrer" className="text-link">
                        {t.politica}
                        <span className="sr-only"> ({c.pestanaNueva})</span>
                      </a>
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

                <button type="submit" disabled={estado === "enviando"} className="cta-primary contact-submit">
                  {estado === "enviando" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      {t.enviando}
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      {formulario.boton}
                    </>
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
