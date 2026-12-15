'use client'

import React, { Suspense, useEffect, useState } from 'react'
import Image from 'next/image'
import { Menu, MessageCircle } from 'lucide-react'
import { Link, usePathname } from '@/i18n/routing'
import { LanguageSwitch } from './LanguageSwitch'
import { ZawaModal } from '@/components/ui/primitives'
import { getGenericWhatsAppUrl } from '@/lib/whatsapp'

export interface NavLinkItem {
  label: string
  url: string
}

export function SiteHeader({
  locale,
  headerLinks,
  whatsappNumber = '250788211515',
}: {
  locale: string
  headerLinks?: NavLinkItem[]
  whatsappNumber?: string
}) {
  const isFr = locale === 'fr'
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const defaultLinks: NavLinkItem[] = [
    { url: '/properties', label: isFr ? 'Biens' : 'Properties' },
    { url: '/developments', label: isFr ? 'Développements' : 'Developments' },
    { url: '/services', label: 'Services' },
    { url: '/about', label: isFr ? 'À propos' : 'About' },
    { url: '/contact', label: 'Contact' },
  ]

  const navLinks = headerLinks && headerLinks.length > 0 ? headerLinks : defaultLinks
  const whatsappUrl = getGenericWhatsAppUrl(whatsappNumber, locale)

  const isLinkActive = (url: string) => {
    if (!pathname) return false
    if (url === '/') return pathname === '/'
    return pathname === url || pathname.startsWith(`${url}/`)
  }

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 ${
        scrolled
          ? 'bg-surface/95 backdrop-blur-xl border-b border-border shadow-[0_8px_28px_rgba(10,42,54,0.08)]'
          : 'bg-surface/92 backdrop-blur-lg border-b border-border/80'
      }`}
    >
      <div className="h-[2px] w-full bg-gradient-to-r from-[#0F3B4C] via-[#C9A66B] to-[#0F3B4C]" aria-hidden="true" />
      <div className="max-w-[1200px] mx-auto px-6 lg:px-10 h-[76px] flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 shrink-0 min-h-[44px] group">
          <Image
            src="/brand/icon.svg"
            alt="ZAWADI HOMES"
            width={40}
            height={40}
            priority
            className="transition-transform duration-200 group-hover:scale-[1.03]"
          />
          <span className="font-display font-bold text-lg sm:text-xl tracking-[0.08em] text-primary">
            ZAWADI HOMES
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label={isFr ? 'Navigation principale' : 'Main navigation'}
          className="hidden lg:flex items-center gap-7"
        >
          {navLinks.map((link, idx) => {
            const active = isLinkActive(link.url)
            return (
              <Link
                key={idx}
                href={link.url as any}
                className={`relative py-2 text-[15px] transition-colors ${
                  active
                    ? 'text-primary font-semibold'
                    : 'text-ink/85 hover:text-primary font-medium'
                }`}
              >
                {link.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-[2px] rounded-full bg-accent"
                  />
                )}
              </Link>
            )
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="hidden sm:block">
            <Suspense fallback={<span className="inline-block w-[76px] h-[42px]" aria-hidden="true" />}>
              <LanguageSwitch currentLocale={locale} />
            </Suspense>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={isFr ? 'Écrivez-nous sur WhatsApp' : 'WhatsApp us'}
            className="lg:hidden h-11 w-11 rounded-[10px] bg-primary text-white flex items-center justify-center shrink-0 shadow-sm"
          >
            <MessageCircle className="w-5 h-5" />
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden lg:inline-flex items-center justify-center gap-2 min-h-[44px] bg-primary text-white px-5 rounded-[10px] text-[15px] font-medium hover:bg-[#0b2d3a] shadow-sm hover:shadow-md transition-all shrink-0"
          >
            <MessageCircle className="w-4 h-4 text-accent" aria-hidden="true" />
            <span>{isFr ? 'Écrivez-nous' : 'WhatsApp us'}</span>
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={isFr ? 'Ouvrir le menu' : 'Open menu'}
            className="lg:hidden h-11 w-11 rounded-[10px] border border-border bg-surface text-ink flex items-center justify-center cursor-pointer hover:bg-canvas"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile navigation sheet */}
      <ZawaModal
        open={menuOpen}
        onOpenChange={setMenuOpen}
        title="ZAWADI HOMES"
        drawer
      >
        <div className="space-y-6">
          <nav aria-label={isFr ? 'Menu mobile' : 'Mobile menu'} className="flex flex-col gap-1">
            {navLinks.map((link, idx) => {
              const active = isLinkActive(link.url)
              return (
                <Link
                  key={idx}
                  href={link.url as any}
                  onClick={() => setMenuOpen(false)}
                  className={`min-h-[48px] flex items-center px-3.5 rounded-[10px] text-base transition-colors ${
                    active
                      ? 'bg-primary/8 text-primary font-semibold'
                      : 'font-medium text-ink hover:bg-canvas hover:text-primary'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          <div className="pt-4 border-t border-border flex items-center justify-between gap-4">
            <Suspense fallback={<span className="inline-block w-[76px] h-[42px]" aria-hidden="true" />}>
              <LanguageSwitch currentLocale={locale} />
            </Suspense>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 bg-primary text-white px-5 rounded-[10px] text-sm font-medium"
            >
              <MessageCircle className="w-4 h-4 text-accent" />
              <span>{isFr ? 'Écrivez-nous sur WhatsApp' : 'WhatsApp us'}</span>
            </a>
          </div>
        </div>
      </ZawaModal>
    </header>
  )
}
