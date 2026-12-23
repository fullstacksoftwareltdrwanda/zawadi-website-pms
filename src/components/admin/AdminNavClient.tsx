'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NavWrapper, NavHamburger } from '@payloadcms/next/client'
import {
  Activity,
  BarChart3,
  Bell,
  ExternalLink,
  FileText,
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
  const pathname = usePathname() || '/zawa/cms'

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

  const requestCount = (navData.openIntents || 0) + (navData.newInquiries || 0)

  const groups: NavGroup[] = [
    {
      label: 'Control Room',
      items: [{ href: '/zawa/admin', label: 'Back to Control Room', icon: LayoutDashboard }],
    },
    {
      label: 'Property management',
      items: [
        { href: '/zawa/cms/collections/owners', label: 'Owners', icon: UserCheck },
        { href: '/zawa/cms/collections/tenants', label: 'Tenants', icon: Users },
        { href: '/zawa/cms/collections/units', label: 'Units', icon: Layers },
        { href: '/zawa/cms/collections/leases', label: 'Leases', icon: KeyRound },
        { href: '/zawa/cms/collections/maintenance', label: 'Maintenance', icon: Wrench },
        { href: '/zawa/cms/collections/documents', label: 'Documents', icon: FileText },
        {
          href: '/zawa/cms/collections/notifications',
          label: 'Notifications',
          badge: navData.unreadNotifications,
          icon: Bell,
        },
        { href: '/zawa/cms/reports', label: 'Reports', icon: BarChart3 },
      ],
    },
    {
      label: 'Advanced CMS',
      badge: requestCount,
      items: [
        { href: '/zawa/cms/collections/services', label: 'Services list', icon: ListChecks },
        { href: '/zawa/cms/collections/locations', label: 'Districts & sectors', icon: MapPin },
        { href: '/zawa/cms/collections/media', label: 'Media library', icon: Images },
        { href: '/zawa/cms/collections/campaigns', label: 'Newsletters', icon: Mail },
        { href: '/zawa/cms/globals/navigation', label: 'Menus & footer', icon: Menu },
        { href: '/zawa/cms/collections/intents', label: 'WhatsApp requests', badge: navData.openIntents, icon: MessageCircle },
        { href: '/zawa/cms/collections/inquiries', label: 'Inquiries & messages', badge: navData.newInquiries, icon: Inbox },
        { href: '/zawa/cms/collections/subscribers', label: 'Subscribers', icon: Users },
        { href: '/zawa/cms/collections/audit-logs', label: 'Activity log', icon: Activity },
      ],
    },
    {
      label: 'System',
      items: [
        { href: '/zawa/cms/globals/settings', label: 'Full settings', icon: Settings },
        { href: '/zawa/cms/account', label: 'Account', icon: UserCog },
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
