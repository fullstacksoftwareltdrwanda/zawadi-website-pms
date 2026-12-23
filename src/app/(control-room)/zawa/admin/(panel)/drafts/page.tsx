import React from 'react'
import { requireControlRoomUser } from '@/lib/control-room-auth'
import AdminDraftsClient from '@/components/admin/AdminDraftsClient'

export const dynamic = 'force-dynamic'

export default async function ControlRoomDraftsPage() {
  const { payload } = await requireControlRoomUser()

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
      editHref: `/zawa/admin/developments/edit?id=${d.id}`,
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
      editHref: `/zawa/admin/team`,
    })),
  }

  return <AdminDraftsClient initialData={data} />
}
