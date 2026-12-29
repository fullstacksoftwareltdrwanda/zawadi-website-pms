import React from 'react'
import Link from 'next/link'
import { requireControlRoomUser } from '@/lib/control-room-auth'
import AdminReportsClient from '@/components/admin/AdminReportsClient'

export const dynamic = 'force-dynamic'

export default async function ControlRoomReportsPage() {
  const { payload } = await requireControlRoomUser()

  const ownersRes = await payload.find({
    collection: 'owners',
    sort: 'name',
    limit: 200,
    depth: 0,
    overrideAccess: true,
  })

  const owners = ownersRes.docs.map((o: any) => ({
    id: o.id,
    name: o.name,
    email: o.email,
    phone: o.phone,
  }))

  return (
    <div>
      <div className="zawa-admin-wrap" style={{ paddingBottom: 0 }}>
        <Link href="/zawa/admin/pms" className="zawa-link">
          ← Back to Property Management
        </Link>
      </div>
      <AdminReportsClient owners={owners} />
    </div>
  )
}
