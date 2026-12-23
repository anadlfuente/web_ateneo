// Pinta los textos con formato: **negrita**, *cursiva* y [enlaces](https://…).
// La sintaxis está en lib/cms/formato.ts; en el panel se escribe con los botones del editor.
import Link from "@/components/idioma/link"
import { AvisoPestana } from "@/components/idioma/aviso-pestana"
import { analizarFormato, enlaceExterno } from "@/lib/cms/formato"

function Trozos({ trozos }) {
  return trozos.map((t, i) => {
    switch (t.tipo) {
      case "texto":
        return t.texto
      case "negrita":
        return <strong key={i} className="text-foreground"><Trozos trozos={t.hijos} /></strong>
      case "cursiva":
        return <em key={i}><Trozos trozos={t.hijos} /></em>
      case "ambas":
        return <strong key={i} className="text-foreground"><em><Trozos trozos={t.hijos} /></em></strong>
      case "enlace":
        if (enlaceExterno(t.href)) {
          return (
            <a key={i} href={t.href} target="_blank" rel="noopener noreferrer" className="text-link font-semibold">
              <Trozos trozos={t.hijos} />
              <AvisoPestana />
            </a>
          )
        }
        if (t.href.startsWith("/")) {
          return <Link key={i} href={t.href} className="text-link font-semibold"><Trozos trozos={t.hijos} /></Link>
        }
        return <a key={i} href={t.href} className="text-link font-semibold"><Trozos trozos={t.hijos} /></a>
      default:
        return null
    }
  })
}

export default function TextoRico({ texto }) {
  return <Trozos trozos={analizarFormato(texto ?? "")} />
}
