import { getKigaliDate } from './visits'

export type LeaseStatus = 'upcoming' | 'active' | 'ended'

export function computeLeaseStatus(
  startDate: string | Date,
  endDate: string | Date,
  referenceDate: Date = new Date()
): LeaseStatus {
  const todayStr = getKigaliDate(referenceDate)
  const startStr = new Date(startDate).toISOString().slice(0, 10)
  const endStr = new Date(endDate).toISOString().slice(0, 10)

  if (todayStr < startStr) return 'upcoming'
  if (todayStr >= startStr && todayStr <= endStr) return 'active'
  return 'ended'
}

export function nextPropertyStatusFromLeases({
  listingCategory,
  currentPropertyStatus,
  activeLeaseCount,
}: {
  listingCategory: string
  currentPropertyStatus: string
  activeLeaseCount: number
}): string {
  if (listingCategory !== 'rent') {
    return currentPropertyStatus
  }
  if (activeLeaseCount > 0) {
    return 'occupied'
  }
  if (currentPropertyStatus === 'occupied' && activeLeaseCount === 0) {
    return 'available'
  }
  return currentPropertyStatus
}
