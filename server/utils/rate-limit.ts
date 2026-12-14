type Bucket = {
  count: number
  resetAt: number
}

/** How often expired buckets are dropped, so the map does not grow forever. */
const SWEEP_INTERVAL_MS = 60 * 1000

const buckets = new Map<string, Bucket>()
let nextSweep = 0

const sweep = (now: number) => {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key)
  }
}

/**
 * Simple in-memory fixed-window rate limiter.
 * Good enough for a single server process; returns false when the key is over its limit.
 */
export const consumeRateLimit = (key: string, limit: number, windowMs: number) => {
  const now = Date.now()
  if (now >= nextSweep) {
    sweep(now)
    nextSweep = now + SWEEP_INTERVAL_MS
  }

  const bucket = buckets.get(key)

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return true
  }

  if (bucket.count >= limit) return false

  bucket.count++
  return true
}
