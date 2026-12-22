'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function AdminHeaderAction() {
  const pathname = usePathname() || ''

  // Keep one primary action per screen — hide header CTA on creation/edit forms and Blog/FAQ managers.
  if (
    pathname.includes('/properties/new') ||
    pathname.includes('/properties/edit') ||
    pathname.includes('/collections/properties/create') ||
    pathname.includes('/developments') ||
    pathname.includes('/blog') ||
    pathname.includes('/faqs') ||
    pathname.includes('/features') ||
    pathname.includes('/team') ||
    pathname.includes('/testimonials') ||
    pathname.includes('/pages')
  ) {
    return null
  }

  return (
    <Link href="/zawa/admin/properties/new" className="zawa-admin-primary-btn">
      + Add property
    </Link>
  )
}
