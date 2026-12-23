import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Legal notice, privacy and cookies",
  description: "Legal notice, privacy policy and cookie policy of the Ateneo Musical de Mieres website.",
  alternates: alternativas("/legal/", "en"),
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
