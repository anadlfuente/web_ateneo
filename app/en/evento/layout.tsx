import type { Metadata } from "next"
import { alternativas } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Event",
  description: "Date, time and place of a concert or performance by the Ateneo Musical de Mieres.",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
