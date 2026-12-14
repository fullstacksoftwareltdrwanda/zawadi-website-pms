import type { Payload, PayloadRequest } from 'payload'

export type AuditAction = 'create' | 'update' | 'delete' | 'send' | 'login'

export async function writeAuditLog({
  payload,
  req,
  actorId,
  action,
  collection,
  documentId,
  summary,
}: {
  payload: Payload
  req?: PayloadRequest
  actorId?: string | number | null
  action: AuditAction
  collection?: string
  documentId?: string | number
  summary: string
}): Promise<void> {
  try {
    await payload.create({
      collection: 'audit-logs',
      ...(req ? { req } : {}),
      overrideAccess: true,
      data: {
        ...(actorId ? { actor: Number(actorId) || actorId } : {}),
        action,
        collection: collection || undefined,
        documentId: documentId !== undefined ? String(documentId) : undefined,
        summary,
      } as any,
    })
  } catch (err) {
    console.error('[AUDIT_LOG_ERROR]', err)
  }
}
