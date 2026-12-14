import React from 'react'
import { NotFoundContent } from '@/components/site/NotFoundContent'
import { getCachedDistricts } from '@/lib/cms-cache'

export default async function LocaleNotFound() {
  const districts = await getCachedDistricts()

  return <NotFoundContent districts={districts} />
}
