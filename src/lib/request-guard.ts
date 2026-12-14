import { NextRequest, NextResponse } from 'next/server'
import { z, type ZodTypeAny } from 'zod'
import { computeVisitorHash } from './visits'
import { publicApiRateLimiter } from './rate-limit'

const MAX_BODY_BYTES = 16 * 1024 // 16 KB (Section 12.1)

export interface GuardSuccess<T> {
  ok: true
  data: T
  visitorHash: string
  userAgent: string
}

export interface GuardFailure {
  ok: false
  response: NextResponse
}

export async function guardPublicPost<TSchema extends ZodTypeAny>(
  req: NextRequest,
  schema: TSchema,
  options?: { honeypotField?: string; successOnHoneypotStatus?: number }
): Promise<GuardSuccess<z.infer<TSchema>> | GuardFailure> {
  // 1. Method and content type
  const contentType = req.headers.get('content-type') || ''
  if (!contentType.toLowerCase().includes('application/json')) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Content-Type must be application/json.' }, { status: 415 }),
    }
  }

  // 2. Body size limit (16 KB)
  const contentLengthHeader = req.headers.get('content-length')
  if (contentLengthHeader && Number.parseInt(contentLengthHeader, 10) > MAX_BODY_BYTES) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Request payload is too large.' }, { status: 413 }),
    }
  }

  let rawText: string
  try {
    rawText = await req.text()
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }),
    }
  }

  if (Buffer.byteLength(rawText, 'utf8') > MAX_BODY_BYTES) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Request payload exceeds 16 KB limit.' }, { status: 413 }),
    }
  }

  // 3. Origin check (Section 12.1: Origin must equal NEXT_PUBLIC_SITE_URL or be absent for same-site fetches)
  const originHeader = req.headers.get('origin')
  if (originHeader) {
    const allowedOrigin = (() => {
      try {
        return new URL(process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin).origin
      } catch {
        return req.nextUrl.origin
      }
    })()

    const isLocalAllowed =
      process.env.NODE_ENV !== 'production' &&
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(originHeader)

    let requestOrigin = ''
    try {
      requestOrigin = new URL(originHeader).origin
    } catch {
      requestOrigin = ''
    }

    if (requestOrigin !== allowedOrigin && requestOrigin !== req.nextUrl.origin && !isLocalAllowed) {
      return {
        ok: false,
        response: NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 }),
      }
    }
  }

  // Compute daily visitor hash for rate limit key
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1'
  const userAgent = req.headers.get('user-agent') || ''
  const visitorHash = computeVisitorHash(ip, userAgent)

  // 4. Rate limit: 20 requests per minute per visitor hash
  const limitResult = publicApiRateLimiter.consume(visitorHash)
  if (!limitResult.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Too many requests. Try again in a moment.' },
        {
          status: 429,
          headers: { 'Retry-After': String(limitResult.retryAfterSec) },
        }
      ),
    }
  }

  // Parse JSON
  let parsedJson: any
  try {
    parsedJson = JSON.parse(rawText)
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Malformed JSON body.' }, { status: 400 }),
    }
  }

  // 5. Honeypot check before schema
  const hpField = options?.honeypotField || 'website'
  if (parsedJson && typeof parsedJson[hpField] === 'string' && parsedJson[hpField].trim().length > 0) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: true },
        { status: options?.successOnHoneypotStatus || 202 }
      ),
    }
  }

  // 6. zod validation
  const validation = schema.safeParse(parsedJson)
  if (!validation.success) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: validation.error.issues[0]?.message || 'Validation failed.',
          issues: validation.error.issues.map((i) => ({ path: i.path, message: i.message })),
        },
        { status: 400 }
      ),
    }
  }

  return {
    ok: true,
    data: validation.data,
    visitorHash,
    userAgent,
  }
}
