import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"
import OrganigramaDB from "@/components/organigrama-db"

export const metadata: Metadata = {
  title: "Members · Symphonic Band",
  description: "Musicians of the Symphonic Band of the Ateneo Musical de Mieres by instrument section. Rehearsals on Saturday mornings in Mieres.",
  alternates: alternativas("/banda/organigrama/", "en"),
}

export default function Pagina() {
  return (
    <section className="home-section pt-10!">
      <div className="home-container">
        <OrganigramaDB agrupacion="banda" titulo="Musicians of the Symphonic Band" descripcion="Tap each instrument to see who plays it." />
      </div>
    </section>
  )
}
