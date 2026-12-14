interface Bucket {
  tokens: number
  lastRefillMs: number
}

const DEFAULT_CAPACITY = 20
const WINDOW_MS = 60_000

export class TokenBucketRateLimiter {
  private buckets = new Map<string, Bucket>()
  private capacity: number
  private refillPerMs: number

  constructor(capacity: number = DEFAULT_CAPACITY, windowMs: number = WINDOW_MS) {
    this.capacity = capacity
    this.refillPerMs = capacity / windowMs
  }

  consume(key: string, nowMs: number = Date.now()): { allowed: boolean; retryAfterSec: number } {
    if (this.buckets.size > 5000) {
      this.cleanup(nowMs)
    }

    const existing = this.buckets.get(key)
    let bucket: Bucket

    if (!existing) {
      bucket = { tokens: this.capacity - 1, lastRefillMs: nowMs }
      this.buckets.set(key, bucket)
      return { allowed: true, retryAfterSec: 0 }
    }

    const elapsed = Math.max(0, nowMs - existing.lastRefillMs)
    const refilled = Math.min(this.capacity, existing.tokens + elapsed * this.refillPerMs)
    existing.lastRefillMs = nowMs

    if (refilled >= 1) {
      existing.tokens = refilled - 1
      return { allowed: true, retryAfterSec: 0 }
    }

    existing.tokens = refilled
    const missing = 1 - refilled
    const retryAfterSec = Math.ceil(missing / (this.refillPerMs * 1000))
    return { allowed: false, retryAfterSec: Math.max(1, retryAfterSec) }
  }

  private cleanup(nowMs: number) {
    const staleThreshold = WINDOW_MS * 2
    for (const [k, b] of this.buckets.entries()) {
      if (nowMs - b.lastRefillMs > staleThreshold) {
        this.buckets.delete(k)
      }
    }
  }
}

export const publicApiRateLimiter = new TokenBucketRateLimiter(20, 60_000)
