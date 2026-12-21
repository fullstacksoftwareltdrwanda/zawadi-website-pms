'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NavWrapper, NavHamburger } from '@payloadcms/next/client'
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  Compass,
  ExternalLink,
  FileText,
  HelpCircle,
  Home,
  Images,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Layers,
  ListChecks,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  MessageSquareQuote,
  Newspaper,
  Phone,
  Settings,
  UserCheck,
  UserCog,
  Users,
  Wrench,
} from 'lucide-react'

export interface AdminNavData {
  openIntents: number
  newInquiries: number
  unreadNotifications: number
  draftCount?: number
  pageIds: Record<string, string | number>
}

interface NavItem {
  href: string
  label: string
  badge?: number
  icon: React.ComponentType<any>
}

interface NavGroup {
  label: string
  badge?: number
  items: NavItem[]
}

export default function AdminNavClient({
  navData,
  userName,
}: {
  navData: AdminNavData
  userName: string
}) {
  const pathname = usePathname() || '/zawa/admin'
  const pageIds = navData.pageIds || {}

  // Keep the control room sidebar open persistently on desktop viewports (>= 1024px)
  useEffect(() => {
    if (typeof window === 'undefined' || window.innerWidth < 1024) return
    const ensureOpen = () => {
      const aside = document.querySelector('aside.nav')
      if (aside?.hasAttribute('inert')) {
        const toggler = document.querySelector(
          '.template-default__nav-toggler'
        ) as HTMLButtonElement | null
        toggler?.click()
      }
    }
    ensureOpen()
    const t1 = window.setTimeout(ensureOpen, 120)
    const t2 = window.setTimeout(ensureOpen, 350)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [pathname])

  const pageHref = (slug: string) =>
    pageIds[slug] ? `/zawa/admin/collections/pages/${pageIds[slug]}` : '/zawa/admin/collections/pages'

  const requestCount = (navData.openIntents || 0) + (navData.newInquiries || 0)

  const groups: NavGroup[] = [
    {
      label: 'Overview',
      items: [{ href: '/zawa/admin', label: 'Dashboard', icon: LayoutDashboard }],
    },
    {
      label: 'Properties',
      items: [
        { href: '/zawa/admin/properties', label: 'Properties', icon: Home },
        {
          href: '/zawa/admin/drafts',
          label: 'Drafts',
          badge: navData.draftCount,
          icon: FileText,
        },
        { href: '/zawa/admin/collections/developments', label: 'Developments', icon: Building2 },
        { href: '/zawa/admin/collections/units', label: 'Units', icon: Layers },
        { href: '/zawa/admin/features', label: 'Features & amenities', icon: ListChecks },
        { href: '/zawa/admin/collections/locations', label: 'Districts & sectors', icon: MapPin },
      ],
    },
    {
      label: 'Requests',
      badge: requestCount,
      items: [
        {
          href: '/zawa/admin/collections/intents',
          label: 'WhatsApp requests',
          badge: navData.openIntents,
          icon: MessageCircle,
        },
        {
          href: '/zawa/admin/collections/inquiries',
          label: 'Inquiries & messages',
          badge: navData.newInquiries,
          icon: Inbox,
        },
      ],
    },
    {
      label: 'Property management',
      items: [
        { href: '/zawa/admin/collections/owners', label: 'Owners', icon: UserCheck },
        { href: '/zawa/admin/collections/tenants', label: 'Tenants', icon: Users },
        { href: '/zawa/admin/collections/leases', label: 'Leases', icon: KeyRound },
        { href: '/zawa/admin/collections/maintenance', label: 'Maintenance', icon: Wrench },
        { href: '/zawa/admin/collections/documents', label: 'Documents', icon: FileText },
        {
          href: '/zawa/admin/collections/notifications',
          label: 'Notifications',
          badge: navData.unreadNotifications,
          icon: Bell,
        },
        { href: '/zawa/admin/reports', label: 'Reports', icon: BarChart3 },
      ],
    },
    {
      label: 'Website',
      items: [
        { href: pageHref('home'), label: 'Home page', icon: Home },
        { href: pageHref('about'), label: 'About page', icon: Compass },
        { href: pageHref('services'), label: 'Services page', icon: Layers },
        { href: pageHref('contact'), label: 'Contact page', icon: Phone },
        { href: '/zawa/admin/collections/services', label: 'Services list', icon: ListChecks },
        {
          href: '/zawa/admin/collections/testimonials',
          label: 'Testimonials',
          icon: MessageSquareQuote,
        },
        { href: '/zawa/admin/blog', label: 'Blog', icon: Newspaper },
        { href: '/zawa/admin/faqs', label: 'FAQs', icon: HelpCircle },
        { href: '/zawa/admin/collections/team-members', label: 'Team', icon: Users },
        { href: '/zawa/admin/globals/navigation', label: 'Menus & footer', icon: Menu },
        { href: '/zawa/admin/collections/media', label: 'Media library', icon: Images },
        { href: '/zawa/admin/collections/subscribers', label: 'Subscribers', icon: Users },
        { href: '/zawa/admin/collections/campaigns', label: 'Newsletters', icon: Mail },
      ],
    },
    {
      label: 'Settings',
      items: [
        { href: '/zawa/admin/globals/settings', label: 'Site settings', icon: Settings },
        { href: '/zawa/admin/account', label: 'Profile', icon: UserCog },
        { href: '/zawa/admin/collections/audit-logs', label: 'Activity log', icon: Activity },
      ],
    },
  ]

  const handleSignOut = async () => {
    await fetch('/api/users/logout', { method: 'POST', credentials: 'include' }).catch(() => {})
    window.location.href = '/zawa/admin/login'
  }

  return (
    <NavWrapper baseClass="nav">
      <nav className="zawa-sb" aria-label="Control room navigation">
        <div className="zawa-sb__brand">
          <Link href="/zawa/admin" className="zawa-sb__brand-link">
            <img src="/brand/icon-dark.svg" alt="" width={28} height={28} aria-hidden="true" />
            <span>ZAWADI HOMES</span>
          </Link>
          <div className="zawa-sb__hamburger">
            <NavHamburger baseClass="nav" />
          </div>
        </div>

        <div className="zawa-sb__scroll">
          {groups.map((group) => (
            <div key={group.label} className="zawa-sb__group">
              <div className="zawa-sb__group-head">
                <span>{group.label}</span>
                {typeof group.badge === 'number' && group.badge > 0 && (
                  <span className="zawa-sb__badge">{group.badge}</span>
                )}
              </div>
              <div className="zawa-sb__items">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const isDashboard = item.href === '/zawa/admin'
                  const isActive = isDashboard
                    ? pathname === '/zawa/admin' || pathname === '/zawa/admin/'
                    : pathname === item.href ||
                      (item.href !== '/zawa/admin/collections/pages' &&
                        pathname.startsWith(item.href + '/'))

                  return (
                    <Link
                      key={item.href + item.label}
                      href={item.href}
                      className={`zawa-sb__item${isActive ? ' is-active' : ''}`}
                    >
                      <span className="zawa-sb__item-left">
                        <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                        <span>{item.label}</span>
                      </span>
                      {typeof item.badge === 'number' && item.badge > 0 && (
                        <span className="zawa-sb__item-badge">{item.badge}</span>
                      )}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="zawa-sb__footer">
          <div className="zawa-sb__user">{userName}</div>
          <a href="/" target="_blank" rel="noopener noreferrer" className="zawa-sb__footer-link">
            <span>View site</span>
            <ExternalLink size={14} strokeWidth={1.75} aria-hidden="true" />
          </a>
          <button type="button" onClick={handleSignOut} className="zawa-sb__signout">
            <LogOut size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </nav>
    </NavWrapper>
  )
}
