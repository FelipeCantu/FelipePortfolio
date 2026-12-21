import { timingSafeEqual } from 'crypto'
import { rateLimit, rateLimited } from '@/lib/portal/db'

const SITE_URL = 'https://felipecantujr.com'

// Origins Stripe onboarding may redirect back to. Anything else falls back to SITE_URL,
// so a request can't turn the onboarding link into a redirect to an arbitrary site.
const ALLOWED_ORIGINS = new Set([
  SITE_URL,
  'https://www.felipecantujr.com',
  ...(process.env.NODE_ENV === 'development' ? ['http://localhost:3000'] : []),
])

function unauthorized() {
  return Response.json({ error: 'Unauthorized' }, { status: 401 })
}

const MAX_WRONG = 8

/**
 * Returns the error response for a request without the right x-admin-key, or null when it may go on.
 * Wrong passwords are limited per visitor, like the portal's admin sign-in, so ADMIN_SECRET can't be guessed here.
 */
export async function denyUnlessAdmin(request: Request): Promise<Response | null> {
  const bucket = `stripe-admin:${request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local'}`
  try {
    if (await rateLimited(bucket, MAX_WRONG)) {
      return Response.json({ error: 'Too many attempts. Try again in 15 minutes.' }, { status: 429 })
    }
    if (isAdmin(request)) return null
    await rateLimit(bucket, MAX_WRONG, 15 * 60)
  } catch (err) {
    // Storage is down: the password check still applies
    console.error('[admin] rate limit check failed', err)
    if (isAdmin(request)) return null
  }
  return unauthorized()
}

/** Constant-time check of the x-admin-key header against ADMIN_SECRET. */
function isAdmin(request: Request): boolean {
  const secret = process.env.ADMIN_SECRET
  const key = request.headers.get('x-admin-key')
  if (!secret || !key) return false

  const a = Buffer.from(key)
  const b = Buffer.from(secret)
  return a.length === b.length && timingSafeEqual(a, b)
}

export function safeBaseUrl(appUrl: unknown): string {
  if (typeof appUrl !== 'string') return SITE_URL
  try {
    const origin = new URL(appUrl).origin
    return ALLOWED_ORIGINS.has(origin) ? origin : SITE_URL
  } catch {
    return SITE_URL
  }
}
