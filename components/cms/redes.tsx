// Iconos de las redes sociales (global/redes). La lista se edita en el panel.
import type { IconType } from "react-icons"
import { FaFacebookF, FaInstagram, FaLink, FaTiktok, FaXTwitter, FaYoutube } from "react-icons/fa6"
import { useDocumento } from "@/lib/cms/cliente"
import { REDES, type Red } from "@/lib/cms/documentos/global"

const ICONOS: Record<string, IconType> = {
  instagram: FaInstagram,
  facebook: FaFacebookF,
  youtube: FaYoutube,
  x: FaXTwitter,
  tiktok: FaTiktok,
}

export const iconoRed = (red: string): IconType => ICONOS[red] ?? FaLink

/** Redes con dirección, listas para pintar. */
export function useRedes(): (Red & { Icon: IconType })[] {
  const { redes } = useDocumento(REDES)
  return (redes ?? []).filter((r) => r?.href).map((r) => ({ ...r, Icon: iconoRed(r.red) }))
}
