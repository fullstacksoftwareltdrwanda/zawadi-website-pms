'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  BarChart3,
  Building2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderKanban,
  HelpCircle,
  Home,
  LayoutDashboard,
  LayoutTemplate,
  ListChecks,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  MessageSquareQuote,
  Newspaper,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react'

export interface ControlRoomCounts {
  drafts: number
  unreadContacts: number
  openInquiries: number
}

interface SidebarItem {
  href: string
  label: string
  icon: React.ComponentType<any>
  badge?: number
  exact?: boolean
}

export default function ControlRoomShell({
  userName,
  counts,
  children,
}: {
  userName: string
  counts: ControlRoomCounts
  children: React.ReactNode
}) {
  const pathname = usePathname() || '/zawa/admin'
  const [mobileOpen, setMobileOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(
    pathname.startsWith('/zawa/admin/pages') ||
      pathname.startsWith('/zawa/admin/testimonials') ||
      pathname.startsWith('/zawa/admin/pms') ||
      pathname.startsWith('/zawa/admin/reports')
  )
  const [logoutModal, setLogoutModal] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  // Flat 13-item Elimo-parity navigation
  const items: SidebarItem[] = [
    { href: '/zawa/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { href: '/zawa/admin/properties', label: 'Properties', icon: Home },
    { href: '/zawa/admin/developments', label: 'Developments', icon: Building2 },
    { href: '/zawa/admin/blog', label: 'Blog', icon: Newspaper },
    { href: '/zawa/admin/drafts', label: 'Drafts', icon: FileText, badge: counts.drafts },
    { href: '/zawa/admin/team', label: 'Team', icon: Users },
    { href: '/zawa/admin/faqs', label: 'FAQs', icon: HelpCircle },
    {
      href: '/zawa/admin/contacts',
      label: 'Contacts',
      icon: Mail,
      badge: counts.unreadContacts,
    },
    {
      href: '/zawa/admin/inquiries',
      label: 'Inquiries',
      icon: MessageSquare,
      badge: counts.openInquiries,
    },
    { href: '/zawa/admin/subscribers', label: 'Subscribers', icon: UserCheck },
    { href: '/zawa/admin/features', label: 'Features & Amenities', icon: ListChecks },
    { href: '/zawa/admin/settings', label: 'Settings', icon: Settings },
  ]

  const isActive = (item: SidebarItem) =>
    item.exact
      ? pathname === '/zawa/admin' || pathname === '/zawa/admin/'
      : pathname === item.href || pathname.startsWith(item.href + '/')

  const handleLogout = async () => {
    setLoggingOut(true)
    await fetch('/api/users/logout', { method: 'POST', credentials: 'include' }).catch(() => {})
    window.location.href = '/zawa/admin/login'
  }

  return (
    <div className="cr-shell">
      <div
        className={`cr-backdrop${mobileOpen ? ' is-open' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <aside
        className={`cr-sidebar${mobileOpen ? ' is-open' : ''}`}
        aria-label="Control room navigation"
      >
        <div className="cr-sidebar__brand">
          <Link
            href="/zawa/admin"
            className="cr-sidebar__brand-link"
            onClick={() => setMobileOpen(false)}
          >
            <img src="/brand/icon-dark.svg" alt="" width={26} height={26} aria-hidden="true" />
            <span>ZAWADI</span>
          </Link>
          <button
            type="button"
            className="cr-sidebar__close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        <nav className="cr-nav">
          {items.map((item) => {
            const Icon = item.icon
            const active = isActive(item)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`cr-nav__link${active ? ' is-active' : ''}`}
              >
                <span className="cr-nav__left">
                  <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="cr-nav__badge">{item.badge}</span>
                )}
              </Link>
            )
          })}

          <div className="cr-nav__divider" />

          <button
            type="button"
            className="cr-nav__more-toggle"
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen((v) => !v)}
          >
            <span>More tools</span>
            {moreOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>

          {moreOpen && (
            <div className="cr-nav__sub">
              <Link
                href="/zawa/admin/pages"
                onClick={() => setMobileOpen(false)}
                className={`cr-nav__link${pathname.startsWith('/zawa/admin/pages') ? ' is-active' : ''}`}
              >
                <span className="cr-nav__left">
                  <LayoutTemplate size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Website Pages</span>
                </span>
              </Link>
              <Link
                href="/zawa/admin/testimonials"
                onClick={() => setMobileOpen(false)}
                className={`cr-nav__link${pathname.startsWith('/zawa/admin/testimonials') ? ' is-active' : ''}`}
              >
                <span className="cr-nav__left">
                  <MessageSquareQuote size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Testimonials</span>
                </span>
              </Link>
              <Link
                href="/zawa/admin/pms"
                onClick={() => setMobileOpen(false)}
                className={`cr-nav__link${pathname.startsWith('/zawa/admin/pms') ? ' is-active' : ''}`}
              >
                <span className="cr-nav__left">
                  <FolderKanban size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Property Management</span>
                </span>
              </Link>
              <Link
                href="/zawa/admin/reports"
                onClick={() => setMobileOpen(false)}
                className={`cr-nav__link${pathname.startsWith('/zawa/admin/reports') ? ' is-active' : ''}`}
              >
                <span className="cr-nav__left">
                  <BarChart3 size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Owner Reports</span>
                </span>
              </Link>
            </div>
          )}
        </nav>

        <div className="cr-sidebar__footer">
          <a href="/" target="_blank" rel="noopener noreferrer" className="cr-nav__link">
            <span className="cr-nav__left">
              <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>View Website</span>
            </span>
          </a>
          <button
            type="button"
            onClick={() => setLogoutModal(true)}
            className="cr-nav__link cr-nav__link--danger"
          >
            <span className="cr-nav__left">
              <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Logout</span>
            </span>
          </button>
          <div
            style={{
              padding: '6px 12px 2px',
              fontSize: 12,
              color: '#8AA6B8',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {userName}
          </div>
        </div>
      </aside>

      <div className="cr-main">
        <header className="cr-mobile-bar">
          <button
            type="button"
            className="cr-mobile-bar__btn"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} strokeWidth={1.75} />
          </button>
          <span className="cr-mobile-bar__brand">ZAWADI HOMES</span>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="cr-mobile-bar__btn"
            aria-label="View website"
          >
            <ExternalLink size={16} strokeWidth={1.75} />
          </a>
        </header>

        <main style={{ flex: 1 }}>{children}</main>
      </div>

      {logoutModal && (
        <div
          className="cr-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-modal-title"
          onClick={() => !loggingOut && setLogoutModal(false)}
        >
          <div className="cr-modal cr-modal--sm" onClick={(e) => e.stopPropagation()}>
            <div className="cr-modal__head">
              <h2 id="logout-modal-title" className="cr-modal__title">
                Log out
              </h2>
              <button
                type="button"
                className="zawa-icon-btn"
                onClick={() => setLogoutModal(false)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="cr-modal__body">
              <p style={{ margin: 0 }}>Are you sure you want to sign out of the control room?</p>
            </div>
            <div className="cr-modal__foot">
              <button
                type="button"
                className="zawa-btn-secondary"
                disabled={loggingOut}
                onClick={() => setLogoutModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="zawa-btn-danger"
                disabled={loggingOut}
                onClick={handleLogout}
              >
                {loggingOut ? 'Signing out...' : 'Logout'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
