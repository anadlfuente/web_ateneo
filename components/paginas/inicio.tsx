"use client"

// Portada: una lista de secciones (bloques) que se ordenan, ocultan, quitan
// o añaden desde el panel (Contenido web › Portada).
import { HeroSection } from "@/components/hero-section"
import { GroupsSection } from "@/components/groups-section"
import { WidgetSocio } from "@/components/widget-socio"
import { VideosSection } from "@/components/youtube-section"
import { ParticipateSection } from "@/components/participate-section"
import { HomeAgendaNewsSection } from "@/components/home-agenda-news-section"
import { SponsorsSection } from "@/components/sponsors-section"
import { Bloques, type ComponenteBloque } from "@/components/cms/bloques"
import { useDocumento } from "@/lib/cms/cliente"
import { INICIO } from "@/lib/cms/documentos/paginas"

const SECCIONES_PORTADA: Record<string, ComponenteBloque> = {
  portada: HeroSection,
  agrupaciones: GroupsSection,
  socio: WidgetSocio,
  videos: VideosSection,
  participa: ParticipateSection,
  agenda: HomeAgendaNewsSection,
  patrocinadores: SponsorsSection,
}

export function Inicio() {
  const { bloques } = useDocumento(INICIO)
  return <Bloques lista={bloques} propios={SECCIONES_PORTADA} />
}
