import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"
import OrganigramaDB from "@/components/organigrama-db"

export const metadata: Metadata = {
  title: "Members · Coral Cantares",
  description: "Voices of the Coral Cantares of the Ateneo Musical de Mieres by voice part. Amateur four-part choir rehearsing on Mondays at 20:00.",
  alternates: alternativas("/coral/organigrama/", "en"),
}

export default function Pagina() {
  return (
    <section className="home-section pt-10!">
      <div className="home-container">
        <OrganigramaDB agrupacion="coral" titulo="Voices of the Coral Cantares" descripcion="Tap each voice part to see who sings in it." unidad="voices" />
      </div>
    </section>
  )
}
