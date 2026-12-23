import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Concert and performance calendar",
  description: "Upcoming concerts, parades, processions and performances by the Symphonic Band, the Coral Cantares choir, Claxon Boys and the Charanga New Paentamala, with date, time and place.",
  alternates: alternativas("/calendar/", "en"),
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
