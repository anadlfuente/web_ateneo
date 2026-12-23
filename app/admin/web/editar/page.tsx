"use client"

// Editar una parte de la web: /admin/web/editar/?clave=pagina/inicio
// (con parámetro y no con carpeta por clave porque la web se exporta estática)
import { Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { EditorDocumento } from "@/components/admin/cms/editor-documento"
import { documentoPorClave } from "@/lib/cms/registro"

function Contenido() {
  const clave = useSearchParams().get("clave") ?? ""
  const doc = documentoPorClave(clave)
  if (!doc) {
    return (
      <div className="cms-panel">
        <h1 className="cms-titulo mb-2">No encontramos esa parte de la web</h1>
        <p className="mb-4">Puede que el enlace esté incompleto.</p>
        <Link href="/admin/web/" className="font-semibold underline underline-offset-4">Volver a Contenido web</Link>
      </div>
    )
  }
  // key: al cambiar de documento se empieza de cero
  return <EditorDocumento key={doc.clave} doc={doc} />
}

export default function EditarContenido() {
  return (
    <Suspense fallback={<p role="status">Cargando…</p>}>
      <Contenido />
    </Suspense>
  )
}
