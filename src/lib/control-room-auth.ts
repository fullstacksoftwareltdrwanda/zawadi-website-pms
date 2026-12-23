import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload, type Payload } from 'payload'
import config from '@payload-config'

export interface ControlRoomAuth {
  payload: Payload
  user: any
}

export async function getControlRoomSession(): Promise<{
  payload: Payload
  user: any | null
}> {
  const payload = await getPayload({ config })
  const reqHeaders = await headers()
  const { user } = await payload.auth({ headers: reqHeaders })
  return { payload, user: user || null }
}

export async function requireControlRoomUser(options?: {
  allowPasswordChange?: boolean
}): Promise<ControlRoomAuth> {
  const { payload, user } = await getControlRoomSession()
  if (!user) {
    redirect('/zawa/admin/login')
  }
  if (!options?.allowPasswordChange && Boolean((user as any).mustChangePassword)) {
    redirect('/zawa/admin/settings?forcePassword=1')
  }
  return { payload, user }
}
