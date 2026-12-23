// Organigrama de la junta directiva, dibujado como una partitura:
// la Presidencia arriba y, debajo, dos pentagramas de los que "cuelgan"
// los miembros como notas (cabeza de nota + plica hasta su tarjeta).
//   1.er pentagrama: cargos (Vicepresidencia, Secretaría, Tesorería, Inspector…)
//   2.º pentagrama: vocales
// Los datos salen de data/transparencia.js. Estilos en globals.css (.junta-*).

"use client"

import { useIdioma } from "@/lib/idioma"

type Miembro = { cargo: string; nombre: string }

// «Vocal» en español; en la versión inglesa del panel, «Board member»
const esVocal = (cargo: string) => ["vocal", "board member"].includes(cargo.trim().toLowerCase())

type Props = {
  presidencia: { cargo: string; nombre: string; foto?: string }
  junta: Miembro[]
}

function Pentagrama({ titulo, miembros, id }: { titulo: string; miembros: Miembro[]; id: string }) {
  if (miembros.length === 0) return null
  return (
    <div className="junta-tier" aria-labelledby={id}>
      <h3 id={id} className="sr-only">{titulo}</h3>
      {/* Las cinco líneas y la clave de sol son decorativas */}
      <div className="junta-staff" aria-hidden="true">
        <span className="junta-clef">𝄞</span>
      </div>
      <ul className="junta-row" style={{ "--cols": miembros.length } as React.CSSProperties}>
        {miembros.map((m) => (
          <li key={m.nombre} className="junta-member">
            <span className="junta-note" aria-hidden="true" />
            <p className="junta-role">{m.cargo}</p>
            <p className="junta-name">{m.nombre}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function OrganigramaJunta({ presidencia, junta }: Props) {
  const en = useIdioma() === "en"
  const cargos = junta.filter((m) => !esVocal(m.cargo))
  const vocales = junta.filter((m) => esVocal(m.cargo))

  return (
    <div className="junta">
      {/* Presidencia */}
      <div className="junta-head">
        {presidencia.foto && (
          <img
            src={presidencia.foto}
            alt={en ? `${presidencia.nombre}, president of the Ateneo Musical de Mieres` : `${presidencia.nombre}, presidente del Ateneo Musical de Mieres`}
            className="junta-head-photo"
          />
        )}
        <div>
          <p className="junta-head-role">{presidencia.cargo}</p>
          <p className="junta-head-name">{presidencia.nombre}</p>
        </div>
      </div>

      <Pentagrama id="junta-cargos" titulo={en ? "Board officers" : "Cargos de la junta"} miembros={cargos} />
      <Pentagrama id="junta-vocales" titulo={en ? "Board members" : "Vocales"} miembros={vocales} />
    </div>
  )
}
