// Cuerpo de una noticia: foto principal, resumen, bloques, fuentes y agrupaciones.
// Lo usan la página de la noticia y la vista previa del panel, para que se vean igual.

import { ExternalLink } from "lucide-react"
import {
  agrupaciones as nombresAgrupaciones,
  formatearFecha,
  nombreAgrupacionNoticia,
  urlArchivo,
  type Agrupacion,
  type BloqueContenido,
  type Fuente,
  type LadoMedio,
  type TamanoMedio,
} from "@/lib/noticias"
import TextoRico from "@/components/text-bold"
import { VideoYoutube } from "@/components/cookies/video-youtube"
import { PdfEmbebido } from "@/components/pdf-embebido"
import { useIdioma } from "@/lib/idioma"
import Link from "@/components/idioma/link"
import { AvisoPestana } from "@/components/idioma/aviso-pestana"
import { infoAgrupacion, type AgrupacionId } from "@/lib/eventos"

// Etiquetas de agrupación: mismos colores que en el calendario y, si la agrupación
// tiene página, enlazan a ella
const ETIQUETA: Record<Agrupacion, { clave: AgrupacionId; href?: string }> = {
  "banda-sinfonica": { clave: "banda", href: "/banda/historia" },
  "coral-cantares": { clave: "coral", href: "/coral/historia" },
  "charanga-new-paentamala": { clave: "charanga", href: "/charanga" },
  "claxon-boys": { clave: "claxon", href: "/claxon" },
  "grupos-camara": { clave: "camara" },
}

// Fotos, vídeos y PDF del cuerpo: en el móvil siempre van a todo el ancho; desde tableta, según lo elegido
const ANCHO_MEDIO: Record<Exclude<TamanoMedio, "completa">, string> = {
  pequena: "md:w-[30%]",
  mediana: "md:w-[45%]",
  grande: "md:w-[60%]",
}
// clear-both: una foto o un vídeo nunca se pone al lado de otro, para no dejar el texto en una columna estrecha
const LADO_MEDIO: Record<LadoMedio, string> = {
  izquierda: "my-6 md:mt-2 clear-both md:float-left md:mr-8",
  derecha: "my-6 md:mt-2 clear-both md:float-right md:ml-8",
  centro: "!my-10 clear-both md:!mx-auto",
}

function claseMedio(tamano?: TamanoMedio, lado?: LadoMedio) {
  const ancho = tamano && tamano !== "completa" ? ANCHO_MEDIO[tamano] : undefined
  if (!ancho) return "!my-10 clear-both"
  return `${ancho} ${LADO_MEDIO[lado ?? "derecha"] ?? LADO_MEDIO.derecha}`
}

type Props = {
  titulo: string
  resumen: string
  imagen: string | null              // foto principal propia (null si no tiene)
  imagenAlt?: string | null
  imagenLado?: "izquierda" | "derecha"
  pieImagen?: string | null
  contenido: BloqueContenido[]
  fuentes: Fuente[]
  agrupaciones: Agrupacion[]
}

export function NoticiaCuerpo({
  titulo, resumen, imagen, imagenAlt, imagenLado, pieImagen, contenido, fuentes, agrupaciones,
}: Props) {
  const idioma = useIdioma()
  const en = idioma === "en"
  // Lado de la foto flotante (por defecto, derecha)
  const claseLado = imagenLado === "izquierda" ? "md:float-left md:mr-8" : "md:float-right md:ml-8"

  return (
    <>
      {/* flow-root: hace que todo lo que va después empiece debajo de la foto flotante */}
      <div className="flow-root">
        {imagen && (
          <figure className={`mb-6 md:w-[45%] ${claseLado}`}>
            <img src={urlArchivo(imagen)} alt={imagenAlt || titulo} className="w-full object-cover" />
            {pieImagen && <figcaption className="mt-2 text-xs text-muted-foreground">{pieImagen}</figcaption>}
          </figure>
        )}

        <p className="text-xl text-foreground/80 leading-relaxed mb-8 font-serif">{resumen}</p>

        {/* Bloques del cuerpo, en el orden en que están en `contenido` */}
        <div className="space-y-6 text-base leading-relaxed text-foreground">
          {contenido.map((bloque, i) => {
            switch (bloque.tipo) {
              // Lo que va entre **dos asteriscos** sale en negrita
              case "parrafo":
                return (
                  <p key={i}>
                    <TextoRico texto={bloque.texto} />
                  </p>
                )

              case "subtitulo":
                return (
                  <h2 key={i} className="!mt-10 text-xl md:text-2xl font-bold text-foreground">                    {bloque.texto}
                  </h2>
                )

              // Foto: a todo el ancho o más pequeña, con el texto siguiente rodeándola
              case "imagen":
                if (!bloque.src) return null
                return (
                  <figure key={i} className={claseMedio(bloque.tamano, bloque.lado)}>
                    <img src={urlArchivo(bloque.src)} alt={bloque.alt} loading="lazy" className="w-full object-cover" />
                    {bloque.pie && (
                      <figcaption className="mt-3 text-center text-sm text-muted-foreground">{bloque.pie}</figcaption>
                    )}
                  </figure>
                )

              // Cita destacada
              case "cita":
                return (
                  <figure key={i} className="!my-10 flow-root border-l-4 border-accent-green pl-6 md:pl-8">
                    <blockquote className="text-2xl md:text-3xl leading-snug font-semibold text-foreground">
                      <p>
                        <span aria-hidden="true" className="text-accent-green">“</span>
                        {bloque.texto}
                        <span aria-hidden="true" className="text-accent-green">”</span>
                      </p>
                    </blockquote>
                    {bloque.autor && (
                      <figcaption className="mt-3 text-sm uppercase tracking-wider text-muted-foreground">— {bloque.autor}</figcaption>
                    )}
                  </figure>
                )

              // Enlace destacado (botón)
              case "enlace":
                return (
                  <p key={i}>
                    <a
                      href={bloque.url}
                      target="_blank"
                      rel="noopener noreferrer"
className="cta-primary gap-2"
                    >
                      {bloque.texto}
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      <AvisoPestana />
                    </a>
                  </p>
                )

              // Vídeo de YouTube: no carga nada de YouTube hasta que se aceptan las cookies de terceros
              case "video":
                if (!/^[\w-]{11}$/.test(bloque.id)) return null
                return (
                  <figure key={i} className={claseMedio(bloque.tamano, bloque.lado)}>
                    <VideoYoutube id={bloque.id} titulo={bloque.titulo} />
                    {bloque.pie && (
                      <figcaption className="mt-3 text-center text-sm text-muted-foreground">{bloque.pie}</figcaption>
                    )}
                  </figure>
                )

              // PDF: se lee en la página; en el móvil, botones para abrirlo o descargarlo
              case "pdf":
                if (!bloque.src) return null
                return (
                  <figure key={i} className={claseMedio(bloque.tamano, bloque.lado)}>
                    <PdfEmbebido src={bloque.src} titulo={bloque.titulo} />
                    {bloque.pie && (
                      <figcaption className="mt-3 text-center text-sm text-muted-foreground">{bloque.pie}</figcaption>
                    )}
                  </figure>
                )

              default:
                return null
            }
          })}
        </div>
      </div>

      {/* Fuentes de prensa: solo aparecen si la noticia tiene alguna */}
      {fuentes.length > 0 && (
        <div className="mt-12 border-t border-border pt-6 text-sm">
          <p className="font-semibold mb-2">{fuentes.length === 1 ? (en ? "Source" : "Fuente") : (en ? "Sources" : "Fuentes")}</p>
          <ul className="space-y-1">
            {fuentes.map((f, i) => (
              <li key={i}>
                {f.medio}
                {f.fecha && ` (${formatearFecha(f.fecha, idioma)})`}
                {" – "}
                <a
                  href={f.url}
                  target="_blank"
                  rel="noopener noreferrer"
className="text-link inline-flex items-center gap-1 font-semibold"
                >
                  {en ? "Read the full article" : "Leer noticia completa"}<span className="sr-only"> {en ? "on" : "en"} {f.medio}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-primary-blue" aria-hidden="true" />
                  <AvisoPestana />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Agrupaciones relacionadas */}
      {agrupaciones.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {agrupaciones.map((a) => {
            const nombre = nombreAgrupacionNoticia(a, nombresAgrupaciones[a]?.nombre ?? a, idioma)
            const e = ETIQUETA[a]
            const clase = `inline-flex min-h-8 items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${e ? infoAgrupacion(e.clave, idioma).badge : "bg-muted"}`
            return e?.href ? (
              <Link
                key={a}
                href={e.href}
                className={`${clase} underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--blue-border)]`}
              >
                {nombre}
              </Link>
            ) : (
              <span key={a} className={clase}>{nombre}</span>
            )
          })}
        </div>
      )}
    </>
  )
}