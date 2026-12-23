"use client"

// Pie de todas las páginas. Se edita en el panel: Contenido web › Toda la web › Pie de página.
import Image from "next/image"
import { BotonConfigurarCookies } from "@/components/cookies/boton-configurar-cookies"
import { EnlaceWeb, foto } from "@/components/cms/textos"
import { useRedes } from "@/components/cms/redes"
import { useDocumento } from "@/lib/cms/cliente"
import { PIE } from "@/lib/cms/documentos/global"
import { useComun } from "@/lib/i18n"

const linkClass = "footer-link flex min-h-8 items-center"

/** "Ateneo Musical de [Mieres]" → lo de los corchetes va en un <span> (azul en el pie). */
function Marca({ texto }: { texto: string }) {
  return <>{texto.split(/\[([^\]]+)\]/g).map((p, i) => (i % 2 === 1 ? <span key={i}>{p}</span> : p))}</>
}

export function Footer() {
  const d = useDocumento(PIE)
  const c = useComun()
  const redes = useRedes()
  const colaborador = d.colaborador

  return (
    <footer className="site-footer text-light">
      <div className="home-container grid grid-cols-2 gap-x-6 gap-y-6 py-6 sm:gap-x-8 sm:py-8 lg:grid-cols-[1.35fr_1fr_1fr_1fr_0.9fr]">
        <section className="col-span-2 lg:col-span-1">
          <h2 className="footer-brand-title mb-3">
            <Marca texto={d.marca} />
          </h2>
          {d.lema && <p className="mb-4 max-w-52 text-sm">{d.lema}</p>}
          <ul className="flex flex-wrap gap-2">
            {redes.map(({ nombre, href, Icon }) => (
              <li key={`${nombre}-${href}`}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${nombre} ${c.delAteneo} (${c.pestanaNueva})`}
                  className="footer-social-link flex h-11 w-11 items-center justify-center rounded-md"
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        {(d.columnas ?? []).map((columna, i) => (
          <section key={`${columna.titulo}-${i}`}>
            <h2 className="footer-heading">{columna.titulo}</h2>
            <ul className="footer-link-list">
              {(columna.enlaces ?? []).map((e, j) => (
                <li key={`${e.texto}-${j}`}>
                  <EnlaceWeb href={e.href} className={linkClass}>{e.texto}</EnlaceWeb>
                </li>
              ))}
              {columna.cookies && <li><BotonConfigurarCookies className={`${linkClass} text-left`} /></li>}
            </ul>
          </section>
        ))}

        {colaborador?.visible && colaborador.logo && (
          <section>
            <h2 className="footer-heading">{colaborador.titulo}</h2>
            <a
              href={colaborador.href || undefined}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${colaborador.nombre} (${c.pestanaNueva})`}
              className="footer-collaborator-logo inline-flex items-center justify-center rounded-sm p-2"
            >
              <Image
                src={foto(colaborador.logo)}
                alt={colaborador.nombre}
                width={160}
                height={60}
                className="h-10 w-auto"
              />
            </a>
          </section>
        )}
      </div>

      <div className="footer-bottom">
        <div className="home-container flex flex-col gap-1 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {d.derechos}</p>
          {d.lugar && <p>{d.lugar}</p>}
        </div>
      </div>
    </footer>
  )
}
