import React from 'react'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import AdminDraftsClient from './AdminDraftsClient'

export default async function AdminDraftsView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const user = initPageResult?.req?.user
  const payload = initPageResult?.req?.payload
  if (!user || !payload) {
    redirect('/zawa/admin/login')
  }

  const [propsRes, devsRes, postsRes, teamRes] = await Promise.all([
    payload.find({
      collection: 'properties',
      locale: 'en',
      where: { published: { equals: false } },
      sort: '-updatedAt',
      limit: 100,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'developments',
      locale: 'en',
      where: { published: { equals: false } },
      sort: '-updatedAt',
      limit: 100,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'posts',
      locale: 'en',
      where: { published: { equals: false } },
      sort: '-updatedAt',
      limit: 100,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'team-members',
      locale: 'en',
      where: { published: { equals: false } },
      sort: '-updatedAt',
      limit: 100,
      depth: 0,
      overrideAccess: true,
    }),
  ])

  const data = {
    properties: propsRes.docs.map((d: any) => ({
      id: String(d.id),
      title: typeof d.title === 'string' ? d.title : d.reference || 'Untitled property',
      meta: d.reference || d.propertyType || 'Property',
      updatedAt: d.updatedAt,
      editHref: `/zawa/admin/properties/edit?id=${d.id}`,
    })),
    developments: devsRes.docs.map((d: any) => ({
      id: String(d.id),
      title: typeof d.name === 'string' ? d.name : 'Untitled development',
      meta: d.progressStage || 'Development',
      updatedAt: d.updatedAt,
      editHref: `/zawa/admin/collections/developments/${d.id}`,
    })),
    posts: postsRes.docs.map((d: any) => ({
      id: String(d.id),
      title: typeof d.title === 'string' ? d.title : 'Untitled post',
      meta: d.category || 'Blog post',
      updatedAt: d.updatedAt,
      editHref: `/zawa/admin/blog/edit?id=${d.id}`,
    })),
    team: teamRes.docs.map((d: any) => ({
      id: String(d.id),
      title: String(d.name || 'Team member'),
      meta: typeof d.role === 'string' ? d.role : 'Team',
      updatedAt: d.updatedAt,
      editHref: `/zawa/admin/collections/team-members/${d.id}`,
    })),
  }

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
      <AdminDraftsClient initialData={data} />
    </DefaultTemplate>
  )
}
