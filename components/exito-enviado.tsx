// Mensaje de éxito de los formularios (Contacto y Hazte socio).
// El ✓ entra de un salto y se marca un bailecito, como el 20 € de /join/,
// y le salen tres notas musicales. Se ve una sola vez, al enviar.
// Sin movimiento si el sistema pide reducirlo. Estilos: .success-* en globals.css.

import type { Ref } from "react"
import { CheckCircle2 } from "lucide-react"

type Props = {
  titulo: string
  tituloRef?: Ref<HTMLHeadingElement>
}

export function ExitoEnviado({ titulo, tituloRef }: Props) {
  return (
    <div className="contact-success" role="status">
      <span className="success-icon" aria-hidden="true">
        <CheckCircle2 className="h-10 w-10" />
        <span className="success-note success-note-1">♪</span>
        <span className="success-note success-note-2">♫</span>
        <span className="success-note success-note-3">♪</span>
      </span>
      <h3 ref={tituloRef} tabIndex={-1} className="success-title">
        {titulo}
      </h3>
    </div>
  )
}
