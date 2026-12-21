import { NextRequest, NextResponse } from 'next/server'
import { getPayload, type Payload } from 'payload'
import config from '@payload-config'

export async function requireAdminApi(
  req: NextRequest
): Promise<
  | { ok: true; payload: Payload; user: any }
  | { ok: false; response: NextResponse }
> {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })

  if (!user || (user as any).mustChangePassword) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    }
  }

  return { ok: true, payload, user }
}

export function extractErrorMessage(err: any, fallback = 'Operation failed.'): string {
  if (!err) return fallback
  const fieldMsg = err?.data?.errors?.[0]?.message
  if (typeof fieldMsg === 'string' && fieldMsg.trim()) return fieldMsg
  if (typeof err?.message === 'string' && err.message.trim()) return err.message
  return fallback
}
