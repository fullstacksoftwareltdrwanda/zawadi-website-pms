'use client'

import React, { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Menu, MessageCircle, X } from 'lucide-react'
import { Link, usePathname } from '@/i18n/routing'
import { LanguageSwitch } from './LanguageSwitch'
import { getGenericWhatsAppUrl } from '@/lib/whatsapp'

interface NavLinkItem {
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
  const [mobileOpen, setMobileOpen] = useState(false)

  const links: NavLinkItem[] =
    headerLinks && headerLinks.length > 0
      ? headerLinks
      : isFr
        ? [
            { label: 'Biens', url: '/properties' },
            { label: 'Développements', url: '/developments' },
            { label: 'Services', url: '/services' },
            { label: 'Blog', url: '/blog' },
            { label: 'À propos', url: '/about' },
            { label: 'Contact', url: '/contact' },
          ]
        : [
            { label: 'Properties', url: '/properties' },
            { label: 'Developments', url: '/developments' },
            { label: 'Services', url: '/services' },
            { label: 'Blog', url: '/blog' },
            { label: 'About', url: '/about' },
            { label: 'Contact', url: '/contact' },
          ]

  const whatsappUrl = getGenericWhatsAppUrl(whatsappNumber, locale)

  return (
    <header className="sticky top-0 z-40 bg-surface border-b border-border">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-primary font-display font-bold tracking-[0.06em] text-base sm:text-lg whitespace-nowrap shrink-0"
        >
          <img
            src="/brand/icon.svg"
            alt=""
            width={30}
            height={30}
            className="shrink-0"
            aria-hidden="true"
          />
          <span>ZAWADI HOMES</span>
        </Link>

        <nav
          aria-label={isFr ? 'Navigation principale' : 'Primary navigation'}
          className="hidden lg:flex items-center gap-6"
        >
          {links.map((item) => {
            const active =
              pathname === item.url || (item.url !== '/' && pathname.startsWith(item.url))
            return (
              <Link
                key={item.url}
                href={item.url as any}
                aria-current={active ? 'page' : undefined}
                className={`text-sm font-medium transition-colors duration-150 ${
                  active ? 'text-primary font-semibold' : 'text-ink hover:text-primary'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <LanguageSwitch currentLocale={locale} />
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-[8px] bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-[#0A2A3B] active:translate-y-[1px] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        </div>

        <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
          <Dialog.Trigger asChild>
            <button
              type="button"
              aria-label={isFr ? 'Ouvrir le menu' : 'Open menu'}
              className="lg:hidden h-11 w-11 inline-flex items-center justify-center rounded-[8px] border border-border text-ink hover:bg-canvas transition-colors duration-150 cursor-pointer"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="zawa-overlay-enter fixed inset-0 z-50 bg-[#071E2B]/65 lg:hidden" />
            <Dialog.Content className="zawa-sheet-enter fixed inset-y-0 right-0 z-50 w-[85vw] max-w-sm bg-surface border-l border-border p-6 flex flex-col justify-between lg:hidden focus:outline-none">
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-border">
                  <Dialog.Title className="font-display font-bold tracking-[0.06em] text-base text-primary">
                    ZAWADI HOMES
                  </Dialog.Title>
                  <Dialog.Close
                    aria-label={isFr ? 'Fermer le menu' : 'Close menu'}
                    className="h-11 w-11 rounded-[8px] border border-border inline-flex items-center justify-center text-ink hover:bg-canvas cursor-pointer"
                  >
                    <X className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                  </Dialog.Close>
                </div>

                <nav
                  aria-label={isFr ? 'Menu mobile' : 'Mobile menu'}
                  className="flex flex-col space-y-1"
                >
                  {links.map((item) => {
                    const active = pathname === item.url
                    return (
                      <Link
                        key={item.url}
                        href={item.url as any}
                        onClick={() => setMobileOpen(false)}
                        className={`min-h-[44px] flex items-center px-3 rounded-[8px] text-base font-medium transition-colors duration-150 ${
                          active ? 'bg-accent-soft text-primary font-semibold' : 'text-ink hover:bg-canvas'
                        }`}
                      >
                        {item.label}
                      </Link>
                    )
                  })}
                </nav>
              </div>

              <div className="space-y-4 pt-6 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted">{isFr ? 'Langue' : 'Language'}</span>
                  <LanguageSwitch currentLocale={locale} />
                </div>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-[8px] bg-primary px-4 text-sm font-medium text-white hover:bg-[#0A2A3B]"
                >
                  <MessageCircle className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>{isFr ? 'Écrire sur WhatsApp' : 'Message on WhatsApp'}</span>
                </a>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  )
}
