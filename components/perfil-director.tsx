// Ficha de un director o directora: foto con pie verde (cargo y agrupación)
// y biografía al lado. En ordenador la foto se queda fija mientras se lee.
// Se usa en app/banda/directores y app/coral/director.
// Datos: data/directores-banda.js y data/director-coral.js. Estilos: .director-* en globals.css.

import { useIdioma } from "@/lib/idioma"
import TextoRico from "@/components/text-bold"

type Props = {
  titulo: string
  cargo?: string
  nombre?: string
  imagen?: string | null
  alt?: string
  parrafos: string[]
  agrupacion: string   // "Banda Sinfónica"
  invertido?: boolean  // foto a la derecha
}

export function PerfilDirector({ titulo, cargo, nombre, imagen, alt = "", parrafos, agrupacion, invertido = false }: Props) {
  const nombreVisible = nombre ?? titulo
  const en = useIdioma() === "en"
  const cargoVisible = cargo ?? titulo
  const [entradilla, ...resto] = parrafos
  // "Julián Oliver López" → "director-julian-oliver-lopez"
  const idTitulo =
    "director-" +
    nombreVisible.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-")

  return (
    <article className={`director ${invertido ? "director-invertido" : ""}`} aria-labelledby={idTitulo}>
      {imagen && (
        <figure className="director-figure">
          <img src={imagen} alt={alt} loading="lazy" className="director-photo" />
          <figcaption className="director-caption">
            <span className="director-caption-role">{cargoVisible}</span>
            <span>{en ? `of the ${agrupacion}` : `de la ${agrupacion}`}</span>
          </figcaption>
        </figure>
      )}

      <div className="director-body">
        <h2 id={idTitulo} className="director-name">{nombreVisible}</h2>
        {entradilla && (
          <p className="director-lead">
            <TextoRico texto={entradilla} />
          </p>
        )}
        <div className="director-text">
          {resto.map((p, i) => (
            <p key={i}>
              <TextoRico texto={p} />
            </p>
          ))}
        </div>
      </div>
    </article>
  )
}
