"use client"

// PDF dentro de una noticia: se lee en la propia página y, debajo, se puede abrir o descargar.
// En el móvil (y en navegadores sin visor de PDF) solo salen los botones: ahí un PDF
// incrustado se queda en blanco, enseña solo la primera página o se descarga solo.

import { useEffect, useState } from "react"
import { Download, ExternalLink, FileText } from "lucide-react"
import { urlArchivo } from "@/lib/noticias"
import { useIdioma } from "@/lib/idioma"
import { AvisoPestana } from "@/components/idioma/aviso-pestana"

export function PdfEmbebido({ src, titulo }: { src: string; titulo: string }) {
  const en = useIdioma() === "en"
  const [conVisor, setConVisor] = useState(false)
  const url = urlArchivo(src)

  useEffect(() => {
    // Mismo ancho que el «md:» de Tailwind
    const ancha = window.matchMedia("(min-width: 48rem)")
    const comprobar = () => setConVisor(ancha.matches && navigator.pdfViewerEnabled !== false)
    comprobar()
    ancha.addEventListener("change", comprobar)
    return () => ancha.removeEventListener("change", comprobar)
  }, [])

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-muted">
      {conVisor && (
        <iframe src={`${url}#view=FitH`} title={titulo} loading="lazy" className="block aspect-[3/4] max-h-[80vh] w-full border-0" />
      )}
      <div className="space-y-3 p-4">
        <p className="flex items-start gap-2 font-semibold">
          <FileText className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="min-w-0 break-words">{titulo} (PDF)</span>
        </p>
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <a href={url} target="_blank" rel="noopener noreferrer" className="text-link inline-flex min-h-11 items-center gap-2 font-semibold">
            {en ? "Open" : "Abrir"}<span className="sr-only"> {titulo}</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <AvisoPestana />
          </a>
          <a href={url} download={`${titulo}.pdf`} className="text-link inline-flex min-h-11 items-center gap-2 font-semibold">
            {en ? "Download" : "Descargar"}<span className="sr-only"> {titulo}</span>
            <Download className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  )
}
