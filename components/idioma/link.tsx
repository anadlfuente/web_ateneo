"use client"

// Igual que next/link, pero las direcciones internas se quedan en el idioma
// de la página: en la web en inglés, href="/calendar" lleva a /en/calendar.
// Los componentes de la web pública lo importan en lugar de next/link.

import NextLink from "next/link"
import type { ComponentProps } from "react"
import { rutaEnIdioma, useIdioma } from "@/lib/idioma"

type Props = ComponentProps<typeof NextLink>

export default function Link({ href, ...resto }: Props) {
  const idioma = useIdioma()
  const destino = typeof href === "string" ? rutaEnIdioma(href, idioma) : href
  return <NextLink href={destino} {...resto} />
}
