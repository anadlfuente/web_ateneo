// Textos fijos que se repiten en muchos componentes, en los dos idiomas.
// Los textos propios de un componente van en ese componente:
//   const T = { es: { … }, en: { … } }
//   const t = T[useIdioma()]

import { useIdioma, type Idioma } from "@/lib/idioma"

export const COMUN = {
  es: {
    pestanaNueva: "se abre en una pestaña nueva",
    delAteneo: "del Ateneo",
    inicio: "Inicio",
    migas: "Ruta de navegación",
    cargando: "Cargando…",
    cerrar: "Cerrar",
    anterior: "Anterior",
    siguiente: "Siguiente",
    verMas: "Ver más",
  },
  en: {
    pestanaNueva: "opens in a new tab",
    delAteneo: "of the Ateneo",
    inicio: "Home",
    migas: "Breadcrumb",
    cargando: "Loading…",
    cerrar: "Close",
    anterior: "Previous",
    siguiente: "Next",
    verMas: "See more",
  },
} satisfies Record<Idioma, Record<string, string>>

export function useComun() {
  return COMUN[useIdioma()]
}
