const SITE_URL = 'https://felipecantujr.com'

// Origins Stripe onboarding may redirect back to. Anything else falls back to SITE_URL,
// so a request can't turn the onboarding link into a redirect to an arbitrary site.
const ALLOWED_ORIGINS = new Set([
  SITE_URL,
  'https://www.felipecantujr.com',
  ...(process.env.NODE_ENV === 'development' ? ['http://localhost:3000'] : []),
])

export function safeBaseUrl(appUrl: unknown): string {
  if (typeof appUrl !== 'string') return SITE_URL
  try {
    const origin = new URL(appUrl).origin
    return ALLOWED_ORIGINS.has(origin) ? origin : SITE_URL
  } catch {
    return SITE_URL
  }
}
