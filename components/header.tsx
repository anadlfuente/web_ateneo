"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "@/components/idioma/link"
import { usePathname } from "next/navigation"
import { ChevronDown, Menu, X } from "lucide-react"
import { useRedes } from "@/components/cms/redes"
import { EnlaceWeb } from "@/components/cms/textos"
import { useDocumento } from "@/lib/cms/cliente"
import { CABECERA } from "@/lib/cms/documentos/global"
import { rutaSinIdioma, useIdioma } from "@/lib/idioma"
import { useComun } from "@/lib/i18n"
import { BotonTema } from "@/components/tema/tema"
import { SelectorIdioma } from "@/components/idioma/selector-idioma"

const T = {
  es: { abrir: "Abrir", cerrar: "Cerrar", menu: "menú", abrirMenu: "Abrir menú", cerrarMenu: "Cerrar menú", inicio: "Ateneo Musical de Mieres, inicio", nav: "Navegación principal", navMovil: "Navegación principal móvil", redes: "Redes sociales", ajustes: "Idioma y apariencia" },
  en: { abrir: "Open", cerrar: "Close", menu: "menu", abrirMenu: "Open menu", cerrarMenu: "Close menu", inicio: "Ateneo Musical de Mieres, home", nav: "Main navigation", navMovil: "Main navigation (mobile)", redes: "Social media", ajustes: "Language and appearance" },
}

// Menú, botones y redes: se editan en el panel (Contenido web › Toda la web).

function currentPage(pathname: string, href: string) {
  const path = href.split(/[?#]/)[0].replace(/\/$/, "") || "/"
  const actual = rutaSinIdioma(pathname).replace(/\/$/, "") || "/"
  return path === actual
}

export function Header() {
  const pathname = usePathname()
  const idioma = useIdioma()
  const t = T[idioma]
  const c = useComun()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const cabecera = useDocumento(CABECERA)
  const socialLinks = useRedes()
  const navigation = (cabecera.menu ?? []).map((item) => ({
    name: item.nombre,
    href: item.href || "/",
    submenu: item.submenu?.length ? item.submenu.map((sub) => ({ name: sub.nombre, href: sub.href || "/" })) : undefined,
  }))
  const principal = cabecera.botonPrincipal
  const secundario = cabecera.botonSecundario?.visible && cabecera.botonSecundario.texto ? cabecera.botonSecundario : null

  useEffect(() => {
    if (!mobileMenuOpen && activeDropdown === null) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false)
        setActiveDropdown(null)
      }
    }
    window.addEventListener("keydown", closeOnEscape)
    return () => window.removeEventListener("keydown", closeOnEscape)
  }, [mobileMenuOpen, activeDropdown])

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [mobileMenuOpen])

  const renderNav = (mobile = false) => (
    <ul className={mobile ? "space-y-1" : "flex items-center gap-5"}>
      {navigation.map((item) => {
        const isActive = item.href.includes("#") ? false : currentPage(pathname, item.href)
        const isOpen = activeDropdown === item.name
        return (
          <li key={item.name} className={mobile ? "border-b border-primary-blue/30" : "relative"}>
            <div className={mobile ? "flex items-center" : "flex items-center gap-0"}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => {
                  setMobileMenuOpen(false)
                  setActiveDropdown(null)
                }}
                className={`nav-link ${mobile ? "flex-1 py-3 text-base" : "py-2 text-[0.9375rem]"} ${isActive ? "nav-link-active" : ""}`}
              >
                {item.name}
              </Link>
              {item.submenu && (
                <button
                  type="button"
                  aria-label={`${isOpen ? t.cerrar : t.abrir} ${t.menu} ${item.name}`}
                  aria-expanded={isOpen}
                  aria-controls={`submenu-${mobile ? "mobile-" : ""}${item.name.replace(/\s+/g, "-").toLowerCase()}`}
                  onClick={() => setActiveDropdown(isOpen ? null : item.name)}
                  className={`flex min-h-11 items-center justify-center text-foreground hover:bg-primary-blue/15 focus-visible:outline ${mobile ? "min-w-11" : "min-w-6"}`}
                >
                  <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </button>
              )}
            </div>
            {item.submenu && isOpen && (
              <ul
                id={`submenu-${mobile ? "mobile-" : ""}${item.name.replace(/\s+/g, "-").toLowerCase()}`}
                className={mobile
                  ? "mb-3 ml-3 border-l-2 border-blue-border pl-3"
                  : "absolute left-0 top-full z-50 mt-1 min-w-64  bg-background p-2 shadow-2xl"}
              >
                {item.submenu.map((subItem) => (
                  <li key={subItem.name}>
                    <Link
                      href={subItem.href}
                      aria-current={currentPage(pathname, subItem.href) ? "page" : undefined}
                      onClick={() => {
                        setMobileMenuOpen(false)
                        setActiveDropdown(null)
                      }}
                      className="nav-link block min-h-11 px-3 py-2 text-sm"
                    >
                      {subItem.name}
                    </Link>
                    
                  </li>
                ))}
              </ul>
            )}
          </li>
        )
      })}
    </ul>
  )

  return (
    <header className="site-header fixed top-0 z-50 text-foreground">
      <div className="home-container">
        <div className="flex min-h-16 items-center gap-2 xl:min-h-20 xl:justify-between">
          <button
            type="button"
            aria-label={mobileMenuOpen ? t.cerrarMenu : t.abrirMenu}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => {
              setMobileMenuOpen(!mobileMenuOpen)
              setActiveDropdown(null)
            }}
            className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md hover:bg-primary-blue/10 xl:hidden"
          >
            {mobileMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>

          <Link href="/" aria-label={t.inicio} aria-current={currentPage(pathname, "/") ? "page" : undefined} className="flex min-w-0 shrink items-center gap-2 xl:gap-3">
            <Image src="/logos/logo_ateneo_sin_texto-no-bg.png" alt="" width={44} height={44} className="h-9 w-9 shrink-0 object-contain xl:h-10 xl:w-10" priority />
            <span className="min-w-0 max-w-[8rem] font-[family-name:var(--font-dm-serif-display)] text-sm font-normal leading-tight sm:max-w-none sm:text-sm xl:text-lg">
              {cabecera.marca}
            </span>
          </Link>

          <nav aria-label={t.nav} className="hidden xl:ml-12 xl:block">
            {renderNav()}
          </nav>

          <div className="ml-auto hidden items-center gap-2 xl:flex">
            <div role="group" aria-label={t.ajustes} className="flex items-center">
              <SelectorIdioma />
              <BotonTema idioma={idioma} />
            </div>
            {principal?.texto && <EnlaceWeb href={principal.href} data-cta="contratanos" data-cta-location="cabecera" className="cta-primary header-cta">{principal.texto}</EnlaceWeb>}
            {secundario && <EnlaceWeb href={secundario.href} data-cta="hazte-socio" data-cta-location="cabecera" className="cta-secondary header-cta">{secundario.texto}</EnlaceWeb>}
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1 xl:hidden">
            {principal?.texto && <EnlaceWeb href={principal.href} data-cta="contratanos" data-cta-location="cabecera" className="cta-primary header-cta">{principal.texto}</EnlaceWeb>}
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="mobile-nav-backdrop absolute inset-x-0 top-full z-40 h-[calc(100dvh-4rem)] bg-dark/40 xl:hidden"
        >
          <button
            type="button"
            aria-label={t.cerrarMenu}
            tabIndex={-1}
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 h-full w-full cursor-default"
          />
          <div className="mobile-nav-drawer absolute inset-y-0 left-0 w-[min(88vw,22rem)] overflow-y-auto border-r border-blue-border px-5 py-6">
            <nav aria-label={t.navMovil}>{renderNav(true)}</nav>
            {secundario && (
              <Link
                href={secundario.href || "/"}
                aria-current={currentPage(pathname, secundario.href) ? "page" : undefined}
                data-cta="hazte-socio"
                data-cta-location="cabecera"
                onClick={() => setMobileMenuOpen(false)}
                className="cta-secondary mt-4 w-full"
              >
                {secundario.texto}
              </Link>
            )}
            <div role="group" aria-label={t.ajustes} className="mt-6 flex flex-wrap items-center gap-2 border-t border-blue-border pt-4">
              <SelectorIdioma conTexto />
              <BotonTema idioma={idioma} />
            </div>
            <nav aria-label={t.redes} className="mt-4 flex flex-wrap items-center gap-2 border-t border-blue-border pt-4">
              {socialLinks.map(({ nombre, href, Icon }) => (
                <a
                  key={`${nombre}-${href}`}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${nombre} (${c.pestanaNueva})`}
                  className="header-social-link flex h-11 w-11 items-center justify-center rounded-md focus-visible:outline"
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </a>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}
