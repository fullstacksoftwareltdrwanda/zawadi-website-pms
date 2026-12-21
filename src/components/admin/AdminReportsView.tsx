import React from 'react'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import AdminReportsClient from './AdminReportsClient'

export default async function AdminReportsView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const user = initPageResult?.req?.user
  const payload = initPageResult?.req?.payload

  if (!user || !payload) {
    redirect('/zawa/admin/login')
  }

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
    <DefaultTemplate
      i18n={initPageResult.req.i18n}
      locale={initPageResult.locale}
      params={params}
      payload={payload}
      permissions={initPageResult.permissions}
      searchParams={searchParams}
      user={user}
      viewActions={payload.config.admin?.components?.actions}
      visibleEntities={initPageResult.visibleEntities}
    >
      <AdminReportsClient owners={owners} />
    </DefaultTemplate>
  )
}
