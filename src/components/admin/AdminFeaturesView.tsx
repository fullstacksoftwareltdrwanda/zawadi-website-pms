import React from 'react'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import AdminFeaturesClient from './AdminFeaturesClient'

export default async function AdminFeaturesView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const user = initPageResult?.req?.user
  const payload = initPageResult?.req?.payload
  if (!user || !payload) {
    redirect('/zawa/admin/login')
  }

  const res = await payload.find({
    collection: 'features',
    locale: 'en',
    sort: 'sort,name',
    limit: 200,
    overrideAccess: true,
  })

  const items = res.docs.map((f: any) => ({
    id: String(f.id),
    name: typeof f.name === 'string' ? f.name : f.slug,
    kind: (f.kind || 'feature') as 'feature' | 'amenity' | 'ideal_for',
    icon: f.icon || 'shield-check',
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
      <AdminFeaturesClient initialItems={items} />
    </DefaultTemplate>
  )
}
