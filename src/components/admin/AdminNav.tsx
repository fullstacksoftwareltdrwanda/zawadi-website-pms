import React from 'react'
import { fetchAdminNavData } from '@/lib/dashboard'
import AdminNavClient from './AdminNavClient'

export default async function AdminNav(props: any) {
  const payload = props?.payload || props?.req?.payload
  const user = props?.user || props?.req?.user

  if (!user || !payload) {
    return null
  }

  const navData = await fetchAdminNavData(payload)

  return <AdminNavClient navData={navData} userName={user.name || 'Michelle Samatha'} />
}
