"use client"

// Campos que se añaden a un formulario desde el panel (Formularios › Campos añadidos).
// Se dibujan con los mismos estilos que los fijos (.contact-*) y se envían
// al PHP dentro de "extra": { id: valor }. El PHP vuelve a validarlos.

import { AlertCircle } from "lucide-react"
import { useIdioma, type Idioma } from "@/lib/idioma"
import { idCampo, type CampoFormulario } from "@/lib/cms/documentos/formularios"

export type ValoresExtra = Record<string, string | boolean>
export type ErroresExtra = Record<string, string>

const MAX = { parrafo: 2000, otro: 300 }

/** Campos con su identificador definitivo; en contacto, solo los del tema elegido. */
export function camposVisibles(campos: CampoFormulario[] | undefined, asunto?: string) {
  return (campos ?? [])
    .map((c, i) => ({ ...c, id: idCampo(c, i) }))
    .filter((c) => c.etiqueta?.trim())
    .filter((c) => asunto === undefined || !c.asuntos?.length || c.asuntos.includes(asunto))
}

const TE = {
  es: { casilla: "Marca esta casilla para continuar.", opcion: "Elige una opción.", rellena: "Rellena este campo.",
        email: "Revisa el correo: debe tener el formato nombre@ejemplo.com.", telefono: "Revisa el teléfono: solo números, espacios y +.",
        numero: "Escribe un número.", opciones: "Elige una de las opciones." },
  en: { casilla: "Tick this box to continue.", opcion: "Choose an option.", rellena: "Please fill in this field.",
        email: "Check your email address: it should look like name@example.com.", telefono: "Check the phone number: only numbers, spaces and +.",
        numero: "Enter a number.", opciones: "Choose one of the options." },
}

export function validarExtra(campos: CampoFormulario[], valores: ValoresExtra, idioma: Idioma = "es"): ErroresExtra {
  const errores: ErroresExtra = {}
  const t = TE[idioma]
  for (const c of campos) {
    const v = valores[c.id]
    if (c.tipo === "casilla") {
      if (c.obligatorio && v !== true) errores[c.id] = t.casilla
      continue
    }
    const texto = typeof v === "string" ? v.trim() : ""
    if (!texto) {
      if (c.obligatorio) errores[c.id] = c.tipo === "seleccion" ? t.opcion : t.rellena
      continue
    }
    if (c.tipo === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto)) errores[c.id] = t.email
    if (c.tipo === "telefono" && !/^[0-9 +()\-]{6,20}$/.test(texto)) errores[c.id] = t.telefono
    if (c.tipo === "numero" && !/^-?\d+([.,]\d+)?$/.test(texto)) errores[c.id] = t.numero
    if (c.tipo === "seleccion" && !c.opciones.includes(texto)) errores[c.id] = t.opciones
  }
  return errores
}

type Props = {
  campos: CampoFormulario[]
  valores: ValoresExtra
  errores: ErroresExtra
  prefijo: string                     // "contacto" → ids "contacto-extra-<id>"
  onCambio: (id: string, valor: string | boolean) => void
}

export function CamposFormulario({ campos, valores, errores, prefijo, onCambio }: Props) {
  const idioma = useIdioma()
  if (campos.length === 0) return null
  return (
    <>
      {campos.map((c) => {
        const id = `${prefijo}-extra-${c.id}`
        const error = errores[c.id]
        const describe = [error && `${id}-error`, c.ayuda && `${id}-ayuda`].filter(Boolean).join(" ") || undefined
        const comunes = {
          id,
          name: c.id,
          required: c.obligatorio,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": describe,
        }
        const valor = typeof valores[c.id] === "string" ? (valores[c.id] as string) : ""
        const etiqueta = (
          <>
            {c.etiqueta}{" "}
            {c.obligatorio ? <span aria-hidden="true">*</span> : <span className="font-normal text-muted-foreground">(opcional)</span>}
          </>
        )
        const mensajeError = error ? (
          <p id={`${id}-error`} className="contact-error">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        ) : null
        const ayuda = c.ayuda ? <p id={`${id}-ayuda`} className="contact-help">{c.ayuda}</p> : null

        if (c.tipo === "casilla") {
          return (
            <div key={c.id} className="contact-field">
              <label className="contact-check">
                <input type="checkbox" {...comunes} checked={valores[c.id] === true} onChange={(e) => onCambio(c.id, e.target.checked)} />
                <span>{etiqueta}</span>
              </label>
              {ayuda}
              {mensajeError}
            </div>
          )
        }

        let control
        if (c.tipo === "parrafo") {
          control = <textarea {...comunes} rows={4} maxLength={MAX.parrafo} value={valor} onChange={(e) => onCambio(c.id, e.target.value)} className="contact-input contact-textarea" />
        } else if (c.tipo === "seleccion") {
          control = (
            <select {...comunes} value={valor} onChange={(e) => onCambio(c.id, e.target.value)} className="contact-input">
              <option value="">{idioma === "en" ? "Choose an option" : "Elige una opción"}</option>
              {c.opciones.filter(Boolean).map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          )
        } else {
          const tipo = { email: "email", telefono: "tel", numero: "text", fecha: "date" }[c.tipo] ?? "text"
          const modo = { email: "email", telefono: "tel", numero: "decimal" }[c.tipo] as "email" | "tel" | "decimal" | undefined
          control = <input {...comunes} type={tipo} inputMode={modo} maxLength={MAX.otro} value={valor} onChange={(e) => onCambio(c.id, e.target.value)} className="contact-input" />
        }

        return (
          <div key={c.id} className="contact-field">
            <label htmlFor={id} className="contact-label">{etiqueta}</label>
            {ayuda}
            {control}
            {mensajeError}
          </div>
        )
      })}
    </>
  )
}
