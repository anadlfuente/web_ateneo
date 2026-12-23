"use client"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { ChevronDown } from "lucide-react"
import { PageHero } from "@/components/page-hero"

import { LegalNotice } from "@/components/legal/LegalNotice"
import { PrivacyPolicy } from "@/components/legal/PrivacyPolicy"
import { CookiesPolicy } from "@/components/legal/CookiesPolicy"
import { RedesFlotante } from "@/components/redes-flotante"
import { MigasDePan } from "@/components/migas-de-pan"
import { useIdioma } from "@/lib/idioma"
import { LegalNoticeEn } from "@/components/legal/en/LegalNoticeEn"
import { PrivacyPolicyEn } from "@/components/legal/en/PrivacyPolicyEn"
import { CookiesPolicyEn } from "@/components/legal/en/CookiesPolicyEn"

function AccordionItem({ title, isOpen, onClick, children }: any) {
  return (
    <div className="border rounded-xl mb-4 overflow-hidden">
      <button
        onClick={onClick}
        className="w-full p-4 flex items-center justify-between
    font-semibold bg-muted/40 hover:bg-muted
    transition-all duration-200"
      >
        <span>{title}</span>

        <ChevronDown
          className={`w-4 h-4 transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
      />
      </button>

      {isOpen && (
        <div className="p-6 bg-white">
          {children}
        </div>
      )}
    </div>
  )
}

export default function LegalClient() {
  const en = useIdioma() === "en"
  const searchParams = useSearchParams()
  const section = searchParams.get("section")

  const [open, setOpen] = useState<string | null>("legal")

  useEffect(() => {
    if (section) {
      setOpen(section)
    } else {
      setOpen("legal")
    }
  }, [section])

  return (
    <main className="min-h-screen">
          <Header />
    
          {/* Banner */}
          <PageHero
            imagen="/banner_2.png"
            altoMinimo="min-h-[40vh]"
            centrado
          >
            <h1 className="text-white text-5xl md:text-7xl font-serif leading-tight">
              {en ? "Legal information" : "Reglamento"}
            </h1>
          </PageHero>

          {/* Migas de pan */}
              <MigasDePan items={[{ nombre: en ? "Legal information" : "Reglamento" }]} />

          <section className="relative w-full">
            <div className="max-w-4xl mx-auto py-20 px-6">
            {en && (
              <p className="mb-6 text-sm text-muted-foreground">
                This is an English translation provided for information only. In the event of any discrepancy, the Spanish version prevails.
              </p>
            )}
            
            <AccordionItem
              title={en ? "Legal Notice" : "Aviso Legal"}
              isOpen={open === "legal"}
              onClick={() => setOpen(open === "legal" ? null : "legal")}
            >
              {en ? <LegalNoticeEn /> : <LegalNotice />}
            </AccordionItem>
    
            <AccordionItem
              title={en ? "Privacy Policy" : "Política de Privacidad"}
              isOpen={open === "privacy"}
              onClick={() => setOpen(open === "privacy" ? null : "privacy")}
            >
              {en ? <PrivacyPolicyEn /> : <PrivacyPolicy />}
            </AccordionItem>
    
            <AccordionItem
              title={en ? "Cookie Policy" : "Política de Cookies"}
              isOpen={open === "cookies"}
              onClick={() => setOpen(open === "cookies" ? null : "cookies")}
            >
              {en ? <CookiesPolicyEn /> : <CookiesPolicy />}
            </AccordionItem>
    
          </div>
          </section>
          <RedesFlotante />
          <Footer />
        </main>
  )
}