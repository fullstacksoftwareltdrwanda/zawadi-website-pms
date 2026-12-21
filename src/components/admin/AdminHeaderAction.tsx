'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function AdminHeaderAction() {
  const pathname = usePathname()

  // Do not show "+ Add property" on the property creation form itself.
  if (pathname?.includes('/collections/properties/create')) {
    return null
  }

  return (
    <Link
      href="/zawa/admin/collections/properties/create"
      className="zawa-admin-primary-btn"
    >
      + Add property
    </Link>
  )
}
