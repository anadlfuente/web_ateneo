"use client"

// Editor de texto del panel, hecho con TipTap (ProseMirror): se escribe como en
// un procesador de textos (Intro = párrafo nuevo, botones o Ctrl+B / Ctrl+I / Ctrl+K)
// y se guarda con el formato de siempre (lib/cms/formato.ts): **negrita**, *cursiva*,
// [enlace](url). En los títulos solo hay "Resaltar", que guarda [palabras].
//
// modo "parrafos": string[] (un elemento por párrafo)
// modo "parrafo":  string (los párrafos separados por saltos de línea)
// modo "titulo":   string de una línea

import { useEffect, useId, useRef, useState } from "react"
import { EditorContent, useEditor, useEditorState, type Editor, type JSONContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Document from "@tiptap/extension-document"
import Highlight from "@tiptap/extension-highlight"
import { Bold, Highlighter, Italic, Link2, Unlink } from "lucide-react"
import { claseControl } from "@/components/admin/cms/controles"
import { analizarFormato, enlaceSeguro, type Trozo } from "@/lib/cms/formato"

type Modo = "parrafos" | "parrafo" | "titulo"

type Props = {
  id: string
  modo: Modo
  valor: string | string[]
  onCambio: (v: string | string[]) => void
  etiquetadoPor: string   // id del texto de la etiqueta
  describe?: string
  filas?: number
}

export function EditorTexto({ id, modo, valor, onCambio, etiquetadoPor, describe, filas = 3 }: Props) {
  const titulo = modo === "titulo"
  const ultimo = useRef(JSON.stringify(valor))
  const alCambiar = useRef(onCambio)
  alCambiar.current = onCambio
  const abrirEnlaceRef = useRef<() => void>(() => {})

  const [pidiendoEnlace, setPidiendoEnlace] = useState(false)
  const [url, setUrl] = useState("")
  const [errorUrl, setErrorUrl] = useState("")
  const idUrl = useId()

  const editor = useEditor({
    immediatelyRender: false, // la web se exporta estática: se monta en el navegador
    extensions: [
      StarterKit.configure({
        // Solo lo que la web sabe pintar
        heading: false, blockquote: false, bulletList: false, orderedList: false, listItem: false, listKeymap: false,
        code: false, codeBlock: false, horizontalRule: false, strike: false, underline: false, hardBreak: false, trailingNode: false,
        bold: titulo ? false : {},
        italic: titulo ? false : {},
        link: titulo
          ? false
          : { openOnClick: false, autolink: false, linkOnPaste: false, HTMLAttributes: { rel: null, target: null }, isAllowedUri: (u) => enlaceSeguro(u) },
        document: titulo ? false : undefined,
      }),
      ...(titulo ? [Document.extend({ content: "paragraph" }), Highlight.configure({ multicolor: false })] : []),
    ],
    content: aDocumento(valor, modo),
    editorProps: {
      attributes: {
        id,
        role: "textbox",
        "aria-multiline": String(!titulo),
        "aria-labelledby": etiquetadoPor,
        ...(describe ? { "aria-describedby": describe } : {}),
        class: `cms-texto-caja ${titulo ? "is-titulo" : ""}`,
        style: titulo ? "" : `min-height: ${Math.max(2, filas) * 1.7 + 1.5}rem`,
        spellcheck: "true",
      },
      handleKeyDown: (_vista, e) => {
        const mod = e.ctrlKey || e.metaKey
        if (titulo && e.key === "Enter") return true
        if (mod && e.key.toLowerCase() === "u") return true
        if (!titulo && mod && e.key.toLowerCase() === "k") {
          e.preventDefault()
          abrirEnlaceRef.current()
          return true
        }
        return false
      },
      // Se pega solo el texto, sin los estilos de Word o de otra web
      handlePaste: (_vista, e) => {
        const plano = e.clipboardData?.getData("text/plain")
        if (plano == null || !editorActual.current) return false
        const lineas = plano.replace(/\r/g, "").split(titulo ? /$^/ : /\n+/)
        const contenido = titulo
          ? plano.replace(/\s*\n\s*/g, " ")
          : lineas.map((l) => ({ type: "paragraph", content: l ? [{ type: "text", text: l }] : [] }))
        editorActual.current.chain().focus().insertContent(contenido).run()
        return true
      },
    },
    onUpdate: ({ editor }) => {
      const nuevo = deDocumento(editor.getJSON(), modo)
      ultimo.current = JSON.stringify(nuevo)
      alCambiar.current(nuevo)
    },
  })

  const editorActual = useRef<Editor | null>(null)
  editorActual.current = editor

  // Solo se reescribe el contenido si el valor cambia desde fuera (deshacer, cargar versión…)
  useEffect(() => {
    const clave = JSON.stringify(valor)
    if (!editor || clave === ultimo.current) return
    ultimo.current = clave
    editor.commands.setContent(aDocumento(valor, modo), { emitUpdate: false })
  }, [editor, valor, modo])

  const activo = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      b: e?.isActive("bold") ?? false,
      i: e?.isActive("italic") ?? false,
      enlace: (e?.getAttributes("link").href as string | undefined) ?? "",
      mark: e?.isActive("highlight") ?? false,
    }),
  }) ?? { b: false, i: false, enlace: "", mark: false }

  function abrirEnlace() {
    setUrl(activo.enlace)
    setErrorUrl("")
    setPidiendoEnlace(true)
    requestAnimationFrame(() => document.getElementById(idUrl)?.focus())
  }
  abrirEnlaceRef.current = abrirEnlace

  function aplicarEnlace() {
    if (!editor) return
    let direccion = url.trim()
    if (/^www\./i.test(direccion)) direccion = "https://" + direccion
    if (/^[^\s@/]+@[^\s@]+\.[a-z]{2,}$/i.test(direccion)) direccion = "mailto:" + direccion
    if (!enlaceSeguro(direccion)) {
      setErrorUrl("Escribe una página de la web (/contacto) o una dirección completa (https://…).")
      document.getElementById(idUrl)?.focus()
      return
    }
    const cadena = editor.chain().focus()
    if (editor.state.selection.empty && !activo.enlace) {
      // Sin texto seleccionado: se escribe la propia dirección como enlace
      cadena.insertContent({ type: "text", text: url.trim(), marks: [{ type: "link", attrs: { href: direccion } }] }).run()
    } else {
      cadena.extendMarkRange("link").setLink({ href: direccion }).run()
    }
    setPidiendoEnlace(false)
  }

  function quitarEnlace() {
    editor?.chain().focus().extendMarkRange("link").unsetLink().run()
    setPidiendoEnlace(false)
  }

  function cancelarEnlace() {
    setPidiendoEnlace(false)
    editor?.commands.focus()
  }

  const boton = "cms-texto-boton"

  return (
    <div className="cms-texto">
      <div role="toolbar" aria-label="Formato del texto" aria-controls={id} className="cms-texto-barra">
        {titulo ? (
          <button type="button" className={boton} aria-pressed={activo.mark} disabled={!editor} onClick={() => editor?.chain().focus().toggleHighlight().run()}>
            <Highlighter className="h-4 w-4" aria-hidden="true" />
            Resaltar
          </button>
        ) : (
          <>
            <button type="button" className={boton} aria-pressed={activo.b} disabled={!editor} onClick={() => editor?.chain().focus().toggleBold().run()} title="Negrita (Ctrl+B)">
              <Bold className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Negrita</span>
            </button>
            <button type="button" className={boton} aria-pressed={activo.i} disabled={!editor} onClick={() => editor?.chain().focus().toggleItalic().run()} title="Cursiva (Ctrl+I)">
              <Italic className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Cursiva</span>
            </button>
            <span className="cms-texto-separador" aria-hidden="true" />
            <button type="button" className={boton} aria-pressed={!!activo.enlace} aria-expanded={pidiendoEnlace} disabled={!editor} onClick={abrirEnlace} title="Enlace (Ctrl+K)">
              <Link2 className="h-4 w-4" aria-hidden="true" />
              <span className="cms-texto-etiqueta">{activo.enlace ? "Editar enlace" : "Enlace"}</span>
            </button>
          </>
        )}
      </div>

      {pidiendoEnlace && (
        <div className="cms-texto-enlace" role="group" aria-label="Dirección del enlace">
          <label htmlFor={idUrl} className="text-sm font-semibold">Lleva a</label>
          <input
            id={idUrl}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                aplicarEnlace()
              }
              if (e.key === "Escape") {
                e.preventDefault()
                cancelarEnlace()
              }
            }}
            placeholder="/contacto o https://…"
            inputMode="url"
            spellCheck={false}
            list="cms-rutas-web"
            aria-invalid={!!errorUrl}
            aria-describedby={errorUrl ? `${idUrl}-error` : undefined}
            className={`${claseControl} min-h-10 flex-1 py-1.5`}
          />
          <button type="button" className="cms-texto-aplicar" onClick={aplicarEnlace}>Aplicar</button>
          {activo.enlace && (
            <button type="button" className={boton} onClick={quitarEnlace}>
              <Unlink className="h-4 w-4" aria-hidden="true" />
              <span className="cms-texto-etiqueta">Quitar</span>
            </button>
          )}
          <button type="button" className="cms-texto-cancelar" onClick={cancelarEnlace}>Cancelar</button>
          {errorUrl && <p id={`${idUrl}-error`} className="basis-full text-sm font-semibold text-error">{errorUrl}</p>}
        </div>
      )}

      {editor ? (
        <EditorContent editor={editor} />
      ) : (
        // Mientras carga TipTap, una caja del mismo tamaño (sin salto al aparecer)
        <div className={`cms-texto-caja ${titulo ? "is-titulo" : ""}`} style={titulo ? undefined : { minHeight: `${Math.max(2, filas) * 1.7 + 1.5}rem` }} aria-hidden="true" />
      )}
    </div>
  )
}

// ── Texto guardado → documento de TipTap ──
type Marca = { type: string; attrs?: Record<string, unknown> }

function trozosANodos(trozos: Trozo[], marcas: Marca[] = []): JSONContent[] {
  return trozos.flatMap((t): JSONContent[] => {
    switch (t.tipo) {
      case "texto": return t.texto ? [{ type: "text", text: t.texto, ...(marcas.length ? { marks: marcas } : {}) }] : []
      case "negrita": return trozosANodos(t.hijos, [...marcas, { type: "bold" }])
      case "cursiva": return trozosANodos(t.hijos, [...marcas, { type: "italic" }])
      case "ambas": return trozosANodos(t.hijos, [...marcas, { type: "bold" }, { type: "italic" }])
      case "enlace": return trozosANodos(t.hijos, [...marcas, { type: "link", attrs: { href: t.href } }])
    }
  })
}

function aDocumento(valor: string | string[], modo: Modo): JSONContent {
  if (modo === "titulo") {
    const t = typeof valor === "string" ? valor : ""
    const content = t
      .split(/\[([^\]]+)\]/g)
      .map((p, i): JSONContent | null => (p ? { type: "text", text: p, ...(i % 2 ? { marks: [{ type: "highlight" }] } : {}) } : null))
      .filter((n): n is JSONContent => n !== null)
    return { type: "doc", content: [{ type: "paragraph", content }] }
  }
  const parrafos = (Array.isArray(valor) ? valor : (valor ?? "").split("\n")).filter((p) => p.trim())
  return {
    type: "doc",
    content: parrafos.length
      ? parrafos.map((p) => ({ type: "paragraph", content: trozosANodos(analizarFormato(p)) }))
      : [{ type: "paragraph" }],
  }
}

// ── Documento de TipTap → texto guardado ──
type Tramo = { t: string; b: boolean; i: boolean; href: string; mark: boolean }

function deDocumento(doc: JSONContent, modo: Modo): string | string[] {
  const titulo = modo === "titulo"
  const parrafos = (doc.content ?? [])
    .map((p) =>
      escribir(
        (p.content ?? []).map((n) => {
          const m = n.marks ?? []
          return {
            t: (n.text ?? "").replace(/ /g, " "),
            b: m.some((x) => x.type === "bold"),
            i: m.some((x) => x.type === "italic"),
            href: String(m.find((x) => x.type === "link")?.attrs?.href ?? ""),
            mark: m.some((x) => x.type === "highlight"),
          }
        }),
        titulo,
      ).trim(),
    )
    .filter(Boolean)
  return modo === "parrafos" ? parrafos : parrafos.join(titulo ? " " : "\n")
}

const separar = (t: string) => {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(t)
  return m ? [m[1], m[2], m[3]] : ["", t, ""]
}

/** Escribe un párrafo con las marcas: los espacios quedan fuera de los asteriscos. */
function escribir(tramos: Tramo[], titulo: boolean): string {
  const juntos: Tramo[] = []
  for (const t of tramos) {
    const prev = juntos[juntos.length - 1]
    if (prev && prev.b === t.b && prev.i === t.i && prev.href === t.href && prev.mark === t.mark) prev.t += t.t
    else juntos.push({ ...t })
  }

  const envolver = (t: Tramo) => {
    const [antes, centro, despues] = separar(t.t)
    if (!centro) return t.t
    const marca = t.b && t.i ? "***" : t.b ? "**" : t.i ? "*" : ""
    return `${antes}${marca}${centro}${marca}${despues}`
  }

  let salida = ""
  for (let k = 0; k < juntos.length; ) {
    const clave = titulo ? String(juntos[k].mark) : juntos[k].href
    let j = k
    while (j < juntos.length && (titulo ? String(juntos[j].mark) : juntos[j].href) === clave) j++
    const grupo = juntos.slice(k, j)
    if (titulo) {
      const t = grupo.map((x) => x.t).join("").replace(/[[\]]/g, "")
      const [antes, centro, despues] = separar(t)
      salida += juntos[k].mark && centro ? `${antes}[${centro}]${despues}` : t
    } else if (clave && enlaceSeguro(clave)) {
      const dentro = grupo.map(envolver).join("").replace(/[[\]]/g, "")
      const [antes, centro, despues] = separar(dentro)
      salida += centro ? `${antes}[${centro}](${clave})${despues}` : dentro
    } else {
      salida += grupo.map(envolver).join("")
    }
    k = j
  }
  return salida.replace(/ {2,}/g, " ")
}
