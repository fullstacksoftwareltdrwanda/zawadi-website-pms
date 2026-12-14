import React from 'react'
import OwnerReportActionsClient from './OwnerReportActionsClient'

export default function OwnerReportActions({ id }: { id?: string | number }) {
  if (!id) return null
  return <OwnerReportActionsClient ownerId={String(id)} />
}
