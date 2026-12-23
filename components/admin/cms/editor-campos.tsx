"use client"

// Editor genérico: dibuja los campos de cualquier documento a partir de su
// esquema (lib/cms/esquema.ts). Ningún documento tiene un editor hecho a mano.
//   <EditorCampos campos={doc.campos} valor={datos} onCambio={setDatos} prefijo="cms" />

import { CampoFoto } from "@/components/admin/campo-foto"
import { CampoLista } from "@/components/admin/cms/campo-lista"
import { CampoBloques } from "@/components/admin/cms/campo-bloques"
import { Interruptor, Rotulo, claseControl } from "@/components/admin/cms/controles"
import { EditorTexto } from "@/components/admin/cms/editor-texto"
import type { Campo, Datos } from "@/lib/cms/esquema"

type Props = {
  campos: Campo[]
  valor: Datos
  onCambio: (valor: Datos) => void
  prefijo: string      // para ids únicos: "cms-bloques-2"
}

export function EditorCampos({ campos, valor, onCambio, prefijo }: Props) {
  const datos = esObjeto(valor) ? valor : {}
  return (
    <div className="cms-campos">
      {campos.map((campo) => (
        <EditorCampo
          key={campo.clave}
          campo={campo}
          valor={datos[campo.clave]}
          id={`${prefijo}-${campo.clave}`}
          onCambio={(v) => onCambio({ ...datos, [campo.clave]: v })}
        />
      ))}
    </div>
  )
}

const RUTAS_WEB = [
  "/", "/historia", "/banda/historia", "/banda/directores", "/banda/organigrama", "/coral/historia", "/coral/director",
  "/coral/organigrama", "/claxon", "/charanga", "/calendar", "/noticias", "/galeria", "/transparencia", "/join",
  "/join/#solicitar-alta", "/contacto", "/contacto?asunto=contratar", "/contacto?asunto=patrocinio", "/legal",
]

export function EditorCampo({ campo, valor, id, onCambio }: { campo: Campo; valor: unknown; id: string; onCambio: (v: unknown) => void }) {
  const describe = campo.ayuda ? `${id}-ayuda` : undefined

  switch (campo.tipo) {
    case "texto": {
      if (campo.resaltado) {
        const ayuda = [campo.ayuda, "Selecciona palabras y pulsa «Resaltar» para subrayarlas en azul."].filter(Boolean).join(" ")
        return (
          <div>
            <Rotulo id={id} etiqueta={campo.etiqueta} ayuda={ayuda} como="p" />
            <div className="mt-1.5">
              <EditorTexto id={id} modo="titulo" valor={texto(valor)} onCambio={onCambio} etiquetadoPor={`${id}-rotulo`} describe={`${id}-ayuda`} />
            </div>
          </div>
        )
      }
      return (
        <div>
          <Rotulo id={id} etiqueta={campo.etiqueta} ayuda={campo.ayuda} />
          <input
            id={id}
            value={texto(valor)}
            maxLength={campo.max ?? 300}
            onChange={(e) => onCambio(e.target.value)}
            aria-describedby={describe}
            className={`${claseControl} mt-1.5`}
          />
        </div>
      )
    }

    case "parrafo": {
      if (campo.negritas) {
        return (
          <div>
            <Rotulo id={id} etiqueta={campo.etiqueta} ayuda={campo.ayuda} como="p" />
            <div className="mt-1.5">
              <EditorTexto id={id} modo="parrafo" valor={texto(valor)} onCambio={onCambio} etiquetadoPor={`${id}-rotulo`} describe={describe} filas={campo.filas ?? 3} />
            </div>
          </div>
        )
      }
      return (
        <div>
          <Rotulo id={id} etiqueta={campo.etiqueta} ayuda={campo.ayuda} />
          <textarea
            id={id}
            value={texto(valor)}
            rows={campo.filas ?? 4}
            onChange={(e) => onCambio(e.target.value)}
            aria-describedby={describe}
            className={`${claseControl} mt-1.5 leading-relaxed`}
          />
        </div>
      )
    }

    case "parrafos": {
      const ayuda = [campo.ayuda, "Pulsa Intro para empezar un párrafo nuevo."].filter(Boolean).join(" ")
      return (
        <div>
          <Rotulo id={id} etiqueta={campo.etiqueta} ayuda={ayuda} como="p" />
          <div className="mt-1.5">
            <EditorTexto id={id} modo="parrafos" valor={listaTextos(valor)} onCambio={onCambio} etiquetadoPor={`${id}-rotulo`} describe={`${id}-ayuda`} filas={4} />
          </div>
        </div>
      )
    }

    case "lineas":
      return (
        <div>
          <Rotulo id={id} etiqueta={campo.etiqueta} ayuda={campo.ayuda ?? "Una por línea."} />
          <textarea
            id={id}
            value={listaTextos(valor).join("\n")}
            rows={Math.min(8, Math.max(3, listaTextos(valor).length + 1))}
            onChange={(e) => onCambio(e.target.value.split("\n"))}
            onBlur={(e) => onCambio(e.target.value.split("\n").map((l) => l.trim()).filter(Boolean))}
            aria-describedby={`${id}-ayuda`}
            className={`${claseControl} mt-1.5`}
          />
        </div>
      )

    case "imagen":
      return (
        <div className="cms-campo-foto">
          <CampoFoto id={id} etiqueta={campo.etiqueta} ruta={texto(valor)} alCambiar={onCambio} destino="web" />
          {campo.ayuda && <p className="mt-1 text-sm text-foreground/65">{campo.ayuda}</p>}
          <details className="mt-2 text-sm">
            <summary className="inline-flex min-h-8 cursor-pointer items-center font-semibold underline decoration-foreground/30 underline-offset-4">
              Escribir la ruta a mano
            </summary>
            <label htmlFor={`${id}-ruta`} className="sr-only">Ruta de {campo.etiqueta}</label>
            <input
              id={`${id}-ruta`}
              value={texto(valor)}
              onChange={(e) => onCambio(e.target.value)}
              placeholder="/banda/foto.jpg"
              spellCheck={false}
              className={`${claseControl} mt-2 font-mono text-sm`}
            />
          </details>
        </div>
      )

    case "enlace":
      return (
        <div>
          <Rotulo id={id} etiqueta={campo.etiqueta} ayuda={campo.ayuda ?? "Una página de la web (/contacto) o una dirección completa (https://…)."} />
          <input
            id={id}
            value={texto(valor)}
            onChange={(e) => onCambio(e.target.value.trim())}
            list="cms-rutas-web"
            inputMode="url"
            spellCheck={false}
            aria-describedby={`${id}-ayuda`}
            className={`${claseControl} mt-1.5`}
          />
          <datalist id="cms-rutas-web">
            {RUTAS_WEB.map((r) => <option key={r} value={r} />)}
          </datalist>
        </div>
      )

    case "booleano":
      return <Interruptor id={id} etiqueta={campo.etiqueta} ayuda={campo.ayuda} valor={valor === true} onCambio={onCambio} />

    case "numero":
      return (
        <div>
          <Rotulo id={id} etiqueta={campo.etiqueta} ayuda={campo.ayuda} />
          <input
            id={id}
            type="number"
            inputMode="numeric"
            min={campo.min}
            max={campo.max}
            value={typeof valor === "number" ? valor : ""}
            onChange={(e) => onCambio(e.target.value === "" ? 0 : Number(e.target.value))}
            aria-describedby={describe}
            className={`${claseControl} mt-1.5 max-w-40 tabular-nums`}
          />
        </div>
      )

    case "seleccion": {
      const actual = texto(valor)
      if (campo.opciones.length <= 4) {
        return (
          <fieldset aria-describedby={describe}>
            <Rotulo id={id} etiqueta={campo.etiqueta} ayuda={campo.ayuda} como="legend" />
            <div className="cms-segmentos mt-1.5">
              {campo.opciones.map((o) => (
                <label key={o.valor}>
                  <input type="radio" name={id} value={o.valor} checked={actual === o.valor} onChange={() => onCambio(o.valor)} />
                  <span>{o.texto}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )
      }
      return (
        <div>
          <Rotulo id={id} etiqueta={campo.etiqueta} ayuda={campo.ayuda} />
          <select id={id} value={actual} onChange={(e) => onCambio(e.target.value)} aria-describedby={describe} className={`${claseControl} mt-1.5 max-w-sm`}>
            {campo.opciones.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
          </select>
        </div>
      )
    }

    case "grupo":
      return (
        <fieldset className="cms-grupo" aria-describedby={describe}>
          <legend className="cms-grupo-titulo">{campo.etiqueta}</legend>
          {campo.ayuda && <p id={`${id}-ayuda`} className="-mt-1 mb-3 text-sm text-foreground/65">{campo.ayuda}</p>}
          <EditorCampos campos={campo.campos} valor={esObjeto(valor) ? valor : {}} onCambio={onCambio} prefijo={id} />
        </fieldset>
      )

    case "lista":
      return <CampoLista campo={campo} valor={Array.isArray(valor) ? valor : []} onCambio={onCambio} id={id} />

    case "bloques":
      return <CampoBloques campo={campo} valor={Array.isArray(valor) ? valor : []} onCambio={onCambio} id={id} />
  }
}

// ── utilidades ──
export const esObjeto = (v: unknown): v is Datos => typeof v === "object" && v !== null && !Array.isArray(v)
const texto = (v: unknown) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "")
const listaTextos = (v: unknown) => (Array.isArray(v) ? v.map((x) => (typeof x === "string" ? x : "")) : [])
