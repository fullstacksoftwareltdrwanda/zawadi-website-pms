import React from 'react'
import CampaignSendButtonClient from './CampaignSendButtonClient'

export default function CampaignSendButton({ id }: { id?: string | number }) {
  if (!id) return null
  return <CampaignSendButtonClient campaignId={String(id)} />
}
