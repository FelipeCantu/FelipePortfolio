import 'server-only'
import { createSign } from 'crypto'
import { kv } from './kv'
import type { Project } from './types'

/**
 * Website stats for care-plan clients, read from their Google Analytics 4 property
 * (Firebase Analytics projects are GA4 properties too).
 *
 * Setup (once): a Google Cloud service account with the "Google Analytics Data API"
 * enabled; its JSON key goes in GA_SERVICE_ACCOUNT (the JSON itself, or base64 of it).
 * Per client: add the service account's email as a Viewer on their GA property and
 * paste the property ID on the admin project page.
 *
 * Stats are cached in Redis for a few hours, so a page view never waits on Google
 * more than once per refresh.
 */

export interface WebsiteStats {
  /** YYYY-MM-DD, inclusive */
  start: string
  end: string
  visitors: number
  /** visitors in the 30 days before, for the up/down arrow */
  visitorsBefore: number
  pageViews: number
  topPages: { title: string; path: string; views: number }[]
  sources: { label: string; sessions: number; share: number }[]
  devices: { label: string; share: number }[]
  /** clicks on links to other sites (Spotify, tickets, Instagram…), from GA4 enhanced measurement */
  linkClicks: { label: string; clicks: number }[]
  /** key events (leads, sign-ups…) and online sales, last 30 days; 0 when the site doesn't track them */
  keyEvents: number
  revenue: number
  orders: number
  currency: string
  fetchedAt: string
}

const CACHE_HOURS = 6

/** Accepts "123456789", "properties/123456789" or a GA URL containing "p123456789". */
export function parsePropertyId(input: string) {
  const v = input.trim()
  if (v === 'demo') return 'demo'
  const m = v.match(/^(?:properties\/)?(\d{6,14})$/) ?? v.match(/[/#]p(\d{6,14})(?:\/|$)/)
  return m ? m[1] : null
}

interface ServiceAccount {
  client_email: string
  private_key: string
}

export function serviceAccount(): ServiceAccount | null {
  const raw = process.env.GA_SERVICE_ACCOUNT?.trim()
  if (!raw) return null
  try {
    const json = raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8')
    const sa = JSON.parse(json) as Partial<ServiceAccount>
    if (!sa.client_email || !sa.private_key) return null
    return { client_email: sa.client_email, private_key: sa.private_key.replace(/\\n/g, '\n') }
  } catch {
    return null
  }
}

/** The email Felipe adds as a Viewer on each client's GA property. */
export const serviceAccountEmail = () => serviceAccount()?.client_email ?? null

let token: { value: string; expires: number } | null = null

/** OAuth access token for the service account (signed JWT exchanged at Google), reused until near expiry. */
async function accessToken(sa: ServiceAccount) {
  if (token && token.expires > Date.now() + 60_000) return token.value
  const now = Math.floor(Date.now() / 1000)
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url')
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/analytics.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })}`
  const signature = createSign('RSA-SHA256').update(unsigned).sign(sa.private_key, 'base64url')
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${signature}` }),
    signal: AbortSignal.timeout(8000),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok || !json.access_token) throw new AnalyticsError('auth', `Google sign-in failed: ${json.error_description ?? json.error ?? res.status}`)
  token = { value: json.access_token, expires: Date.now() + (json.expires_in ?? 3600) * 1000 }
  return token.value
}

export class AnalyticsError extends Error {
  constructor(public kind: 'setup' | 'auth' | 'permission' | 'not_found' | 'invalid' | 'google', message: string) {
    super(message)
  }
}

type Row = { dimensionValues?: { value: string }[]; metricValues?: { value: string }[] }
type Report = { rows?: Row[]; metadata?: { currencyCode?: string } }

const range30 = { startDate: '30daysAgo', endDate: 'yesterday' }
const rangeBefore = { startDate: '60daysAgo', endDate: '31daysAgo' }

const REPORTS = [
  { dateRanges: [range30, rangeBefore], metrics: [{ name: 'activeUsers' }, { name: 'screenPageViews' }, { name: 'keyEvents' }, { name: 'purchaseRevenue' }, { name: 'transactions' }] },
  { dateRanges: [range30], dimensions: [{ name: 'pagePath' }, { name: 'pageTitle' }], metrics: [{ name: 'screenPageViews' }], orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }], limit: 5 },
  { dateRanges: [range30], dimensions: [{ name: 'sessionDefaultChannelGroup' }], metrics: [{ name: 'sessions' }], orderBys: [{ metric: { metricName: 'sessions' }, desc: true }], limit: 6 },
  { dateRanges: [range30], dimensions: [{ name: 'deviceCategory' }], metrics: [{ name: 'activeUsers' }] },
  {
    dateRanges: [range30], dimensions: [{ name: 'linkDomain' }], metrics: [{ name: 'eventCount' }],
    dimensionFilter: { filter: { fieldName: 'eventName', stringFilter: { value: 'click' } } },
    orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }], limit: 5,
  },
]

async function callGoogle(propertyId: string, method: string, body: unknown) {
  const sa = serviceAccount()
  if (!sa) throw new AnalyticsError('setup', 'GA_SERVICE_ACCOUNT is not set (or not valid JSON) in Vercel.')
  const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:${method}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${await accessToken(sa)}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  })
  const json = await res.json().catch(() => ({}))
  if (res.ok) return json
  const msg: string = json.error?.message ?? `HTTP ${res.status}`
  if (res.status === 403) throw new AnalyticsError('permission', msg)
  if (res.status === 404) throw new AnalyticsError('not_found', msg)
  throw new AnalyticsError(res.status === 400 ? 'invalid' : 'google', msg)
}

/**
 * Up to 5 reports in one call. If Google rejects one of them (a field this property
 * doesn't support), each runs on its own and the rejected ones come back empty,
 * so one missing feature never hides the rest.
 */
async function runReports(propertyId: string, requests: unknown[]): Promise<Report[]> {
  try {
    const json = await callGoogle(propertyId, 'batchRunReports', { requests })
    return json.reports ?? []
  } catch (err) {
    if (!(err instanceof AnalyticsError) || err.kind !== 'invalid') throw err
    const each = await Promise.allSettled(requests.map((r) => callGoogle(propertyId, 'runReport', r)))
    return each.map((x) => (x.status === 'fulfilled' ? x.value : {}))
  }
}

async function fetchFromGoogle(propertyId: string): Promise<WebsiteStats> {
  const reports = await runReports(propertyId, REPORTS)
  return summarize(reports, reports[0]?.metadata?.currencyCode)
}

const num = (v?: string) => Number(v ?? 0) || 0
const dim = (r: Row, i = 0) => r.dimensionValues?.[i]?.value ?? ''
const met = (r: Row, i = 0) => num(r.metricValues?.[i]?.value)

/** Plain-language names for GA's channel groups */
const SOURCE_LABELS: Record<string, string> = {
  'Organic Search': 'Google & other search',
  Direct: 'Typed your address or a bookmark',
  'Organic Social': 'Social media',
  Referral: 'Links on other sites',
  'Paid Search': 'Search ads',
  'Paid Social': 'Social media ads',
  Email: 'Email',
  'Organic Video': 'YouTube & video',
  Unassigned: 'Other',
}

const LINK_LABELS: [RegExp, string][] = [
  [/spotify\.com$/, 'Spotify'], [/music\.apple\.com$|itunes\.apple\.com$/, 'Apple Music'], [/bandcamp\.com$/, 'Bandcamp'],
  [/youtube\.com$|youtu\.be$/, 'YouTube'], [/instagram\.com$/, 'Instagram'], [/tiktok\.com$/, 'TikTok'], [/facebook\.com$/, 'Facebook'],
  [/(ticketmaster|eventbrite|dice\.fm|seetickets|axs|bandsintown|songkick)/, 'Tickets'], [/soundcloud\.com$/, 'SoundCloud'],
  [/google\.[a-z.]+$|goo\.gl$/, 'Google Maps'], [/linktr\.ee$/, 'Linktree'],
]

const linkLabel = (domain: string) => LINK_LABELS.find(([re]) => re.test(domain))?.[1] ?? domain.replace(/^www\./, '')

const DEVICE_LABELS: Record<string, string> = { mobile: 'Phone', desktop: 'Computer', tablet: 'Tablet' }

export function summarize(reports: Report[], currency = 'USD'): WebsiteStats {
  const [totals, pages, channels, devices, links] = reports
  // With two date ranges GA adds a "dateRange" dimension: date_range_0 is the last 30 days
  const totalRows = totals?.rows ?? []
  const rangeOf = (r: Row) => dim(r, (r.dimensionValues?.length ?? 1) - 1)
  const now = totalRows.find((r) => rangeOf(r) === 'date_range_0') ?? (totalRows.length === 1 ? totalRows[0] : undefined)
  const before = totalRows.find((r) => rangeOf(r) === 'date_range_1')

  const sourceRows = (channels?.rows ?? []).map((r) => ({ label: SOURCE_LABELS[dim(r)] ?? dim(r), sessions: met(r) }))
  const allSessions = sourceRows.reduce((s, r) => s + r.sessions, 0) || 1
  const deviceRows = (devices?.rows ?? []).map((r) => ({ label: DEVICE_LABELS[dim(r)] ?? dim(r), users: met(r) }))
  const allDeviceUsers = deviceRows.reduce((s, r) => s + r.users, 0) || 1

  // Merge link domains that share a label (e.g. open.spotify.com + spotify.com)
  const clicks = new Map<string, number>()
  for (const r of links?.rows ?? []) {
    const d = dim(r)
    if (!d || d === '(not set)') continue
    clicks.set(linkLabel(d), (clicks.get(linkLabel(d)) ?? 0) + met(r))
  }

  const day = (offset: number) => new Date(Date.now() - offset * 86400000).toISOString().slice(0, 10)
  return {
    start: day(30),
    end: day(1),
    visitors: now ? met(now, 0) : 0,
    visitorsBefore: before ? met(before, 0) : 0,
    pageViews: now ? met(now, 1) : 0,
    topPages: (pages?.rows ?? []).map((r) => ({ path: dim(r, 0), title: dim(r, 1) && dim(r, 1) !== '(not set)' ? dim(r, 1) : dim(r, 0), views: met(r) })),
    sources: sourceRows.map((r) => ({ ...r, share: Math.round((r.sessions / allSessions) * 100) })),
    devices: deviceRows.map((r) => ({ label: r.label, share: Math.round((r.users / allDeviceUsers) * 100) })),
    linkClicks: [...clicks].map(([label, n]) => ({ label, clicks: n })).sort((a, b) => b.clicks - a.clicks).slice(0, 5),
    keyEvents: now ? met(now, 2) : 0,
    revenue: now ? met(now, 3) : 0,
    orders: now ? met(now, 4) : 0,
    currency,
    fetchedAt: new Date().toISOString(),
  }
}

/** Sample numbers for the demo client and local testing (property ID "demo"). */
function demoStats(): WebsiteStats {
  return summarize([
    { rows: [
      { dimensionValues: [{ value: 'date_range_0' }], metricValues: [{ value: '412' }, { value: '1187' }, { value: '23' }, { value: '1340.50' }, { value: '31' }] },
      { dimensionValues: [{ value: 'date_range_1' }], metricValues: [{ value: '351' }, { value: '963' }, { value: '17' }, { value: '980' }, { value: '24' }] },
    ] },
    { rows: [
      { dimensionValues: [{ value: '/' }, { value: 'Home' }], metricValues: [{ value: '540' }] },
      { dimensionValues: [{ value: '/schedule' }, { value: 'Class schedule' }], metricValues: [{ value: '301' }] },
      { dimensionValues: [{ value: '/pricing' }, { value: 'Prices' }], metricValues: [{ value: '144' }] },
      { dimensionValues: [{ value: '/about' }, { value: 'About us' }], metricValues: [{ value: '96' }] },
      { dimensionValues: [{ value: '/contact' }, { value: 'Contact' }], metricValues: [{ value: '61' }] },
    ] },
    { rows: [
      { dimensionValues: [{ value: 'Organic Search' }], metricValues: [{ value: '233' }] },
      { dimensionValues: [{ value: 'Organic Social' }], metricValues: [{ value: '141' }] },
      { dimensionValues: [{ value: 'Direct' }], metricValues: [{ value: '98' }] },
      { dimensionValues: [{ value: 'Referral' }], metricValues: [{ value: '22' }] },
    ] },
    { rows: [
      { dimensionValues: [{ value: 'mobile' }], metricValues: [{ value: '301' }] },
      { dimensionValues: [{ value: 'desktop' }], metricValues: [{ value: '99' }] },
      { dimensionValues: [{ value: 'tablet' }], metricValues: [{ value: '12' }] },
    ] },
    { rows: [
      { dimensionValues: [{ value: 'www.instagram.com' }], metricValues: [{ value: '58' }] },
      { dimensionValues: [{ value: 'maps.google.com' }], metricValues: [{ value: '31' }] },
    ] },
  ])
}

interface Cached {
  propertyId: string
  at: number
  stats: WebsiteStats
}

/** Fresh stats straight from Google (no cache). Used by the admin "check connection". */
export async function fetchWebsiteStats(propertyId: string) {
  return propertyId === 'demo' ? demoStats() : fetchFromGoogle(propertyId)
}

/**
 * Stats for a project's client card: only for an active care plan with a property
 * connected. Returns null when there's nothing to show (errors are logged, not shown
 * to the client; Felipe sees them on the admin page).
 */
export async function websiteStatsFor(project: Project): Promise<WebsiteStats | null> {
  if (!project.carePlan?.active) return null
  return cardStats(project)
}

/** Same cached 30-day numbers without the care-plan check (Felipe's dashboard overview). */
export async function cardStats(project: Project): Promise<WebsiteStats | null> {
  const propertyId = project.analytics?.propertyId
  if (!propertyId) return null
  const key = `ga:${project.id}`
  const cached = await kv().get<Cached>(key)
  if (cached && cached.propertyId === propertyId && Date.now() - cached.at < CACHE_HOURS * 3600_000) return cached.stats
  try {
    const stats = await fetchWebsiteStats(propertyId)
    await kv().set(key, { propertyId, at: Date.now(), stats } satisfies Cached)
    return stats
  } catch (err) {
    console.error('[portal] website stats failed', project.id, err)
    // Showing slightly old numbers beats showing nothing
    return cached?.propertyId === propertyId ? cached.stats : null
  }
}

/** Forget cached stats (after the property changes). */
export const clearWebsiteStats = (projectId: string) =>
  Promise.all([`ga:${projectId}`, `ga:${projectId}:live`, ...['7d', '30d', '90d', '12m'].map((r) => `ga:${projectId}:${r}`)].map((k) => kv().del(k)))

/** What Felipe should do about a failed check, in plain words. */
export function explainError(err: unknown) {
  const email = serviceAccountEmail()
  if (err instanceof AnalyticsError) {
    if (err.kind === 'setup') return 'Analytics isn’t set up yet: add GA_SERVICE_ACCOUNT in Vercel (see CLIENT_PORTAL.md), then redeploy.'
    if (err.kind === 'permission') return `Google says no access. In the client’s Google Analytics: Admin → Property access management → add ${email ?? 'the portal’s service account email'} as a Viewer, then check again.`
    if (err.kind === 'not_found') return 'Google can’t find that property ID. In Google Analytics, open Admin → Property details and copy the number under “Property ID”.'
    if (err.kind === 'auth') return `${err.message}. The GA_SERVICE_ACCOUNT key may be wrong or deleted.`
    return `Google Analytics error: ${err.message}`
  }
  return 'Couldn’t reach Google Analytics. Try again in a minute.'
}

/* ───────────── full stats page ───────────── */

export type StatsRange = '7d' | '30d' | '90d' | '12m'
export const STATS_RANGES: { key: StatsRange; label: string; days: number }[] = [
  { key: '7d', label: '7 days', days: 7 },
  { key: '30d', label: '30 days', days: 30 },
  { key: '90d', label: '90 days', days: 90 },
  { key: '12m', label: '12 months', days: 365 },
]
export const toRange = (v?: string): StatsRange => (STATS_RANGES.some((r) => r.key === v) ? (v as StatsRange) : '30d')

export interface StatsDetail {
  range: StatsRange
  start: string
  end: string
  visitors: number
  visitorsBefore: number
  newVisitors: number
  pageViews: number
  sessions: number
  avgVisitSeconds: number
  keyEvents: number
  keyEventsBefore: number
  revenue: number
  revenueBefore: number
  orders: number
  currency: string
  /** one point per day (per month for 12 months), zero-filled */
  series: { key: string; label: string; visitors: number }[]
  topPages: { title: string; path: string; views: number }[]
  channels: { label: string; sessions: number; share: number }[]
  sites: { label: string; sessions: number }[]
  cities: { label: string; visitors: number }[]
  countries: { label: string; visitors: number; share: number }[]
  devices: { label: string; share: number }[]
  actions: { label: string; count: number }[]
  linkClicks: { label: string; clicks: number }[]
  products: { name: string; revenue: number; quantity: number }[]
  fetchedAt: string
}

/** Friendly names for common GA4 key events; anything else is tidied ("book_class" → "Book class"). */
const EVENT_LABELS: Record<string, string> = {
  generate_lead: 'Leads (forms sent)', form_submit: 'Forms sent', purchase: 'Purchases', sign_up: 'Sign-ups',
  contact: 'Contact clicks', click_to_call: 'Phone taps', phone_call: 'Phone taps', call: 'Phone taps',
  book: 'Bookings', booking: 'Bookings', book_appointment: 'Bookings', schedule: 'Bookings', subscribe: 'Newsletter sign-ups',
  file_download: 'Downloads', add_to_cart: 'Added to cart', begin_checkout: 'Started checkout', close_convert_lead: 'Leads won',
}
const eventLabel = (e: string) => EVENT_LABELS[e] ?? (e.replace(/[_-]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase()))
const notSet = (v: string) => !v || v === '(not set)' || v === '(other)'

function dayList(days: number) {
  const out: string[] = []
  for (let i = days; i >= 1; i--) out.push(new Date(Date.now() - i * 86400000).toISOString().slice(0, 10))
  return out
}
function monthList() {
  const out: string[] = []
  const d = new Date()
  for (let i = 11; i >= 0; i--) {
    const m = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - i, 1))
    out.push(m.toISOString().slice(0, 7))
  }
  return out
}

function detailRequests(range: StatsRange) {
  const days = STATS_RANGES.find((r) => r.key === range)!.days
  const cur = { startDate: `${days}daysAgo`, endDate: 'yesterday' }
  const prev = { startDate: `${days * 2}daysAgo`, endDate: `${days + 1}daysAgo` }
  const monthly = range === '12m'
  const top = (metric: string) => ({ orderBys: [{ metric: { metricName: metric }, desc: true }] })
  return {
    days, monthly,
    a: [
      { dateRanges: [cur, prev], metrics: ['activeUsers', 'newUsers', 'screenPageViews', 'sessions', 'averageSessionDuration', 'keyEvents', 'purchaseRevenue', 'transactions'].map((name) => ({ name })) },
      { dateRanges: [monthly ? { startDate: '365daysAgo', endDate: 'today' } : cur], dimensions: [{ name: monthly ? 'yearMonth' : 'date' }], metrics: [{ name: 'activeUsers' }], limit: 400 },
      { dateRanges: [cur], dimensions: [{ name: 'pagePath' }, { name: 'pageTitle' }], metrics: [{ name: 'screenPageViews' }], ...top('screenPageViews'), limit: 10 },
      { dateRanges: [cur], dimensions: [{ name: 'sessionDefaultChannelGroup' }], metrics: [{ name: 'sessions' }], ...top('sessions'), limit: 8 },
      { dateRanges: [cur], dimensions: [{ name: 'sessionSource' }], metrics: [{ name: 'sessions' }], ...top('sessions'), limit: 10 },
    ],
    b: [
      { dateRanges: [cur], dimensions: [{ name: 'city' }, { name: 'region' }], metrics: [{ name: 'activeUsers' }], ...top('activeUsers'), limit: 12 },
      { dateRanges: [cur], dimensions: [{ name: 'country' }], metrics: [{ name: 'activeUsers' }], ...top('activeUsers'), limit: 6 },
      { dateRanges: [cur], dimensions: [{ name: 'deviceCategory' }], metrics: [{ name: 'activeUsers' }] },
      {
        dateRanges: [cur], dimensions: [{ name: 'eventName' }], metrics: [{ name: 'keyEvents' }], ...top('keyEvents'), limit: 8,
        metricFilter: { filter: { fieldName: 'keyEvents', numericFilter: { operation: 'GREATER_THAN', value: { int64Value: '0' } } } },
      },
      {
        dateRanges: [cur], dimensions: [{ name: 'linkDomain' }], metrics: [{ name: 'eventCount' }], ...top('eventCount'), limit: 8,
        dimensionFilter: { filter: { fieldName: 'eventName', stringFilter: { value: 'click' } } },
      },
    ],
    c: [
      { dateRanges: [cur], dimensions: [{ name: 'itemName' }], metrics: [{ name: 'itemRevenue' }, { name: 'itemsPurchased' }], ...top('itemRevenue'), limit: 10 },
    ],
  }
}

export function summarizeDetail(range: StatsRange, a: Report[], b: Report[], c: Report[], currency = 'USD'): StatsDetail {
  const { days, monthly } = detailRequests(range)
  const totals = a[0]?.rows ?? []
  const rangeOf = (r: Row) => dim(r, (r.dimensionValues?.length ?? 1) - 1)
  const now = totals.find((r) => rangeOf(r) === 'date_range_0') ?? (totals.length === 1 ? totals[0] : undefined)
  const before = totals.find((r) => rangeOf(r) === 'date_range_1')
  const t = (r: Row | undefined, i: number) => (r ? met(r, i) : 0)

  // Zero-fill: GA leaves out days with no visits
  const byKey = new Map((a[1]?.rows ?? []).map((r) => [dim(r), met(r)]))
  const keys = monthly ? monthList() : dayList(days)
  const series = keys.map((k) => {
    const gaKey = k.replace(/-/g, '')
    const d = monthly ? new Date(`${k}-15T12:00:00Z`) : new Date(`${k}T12:00:00Z`)
    return {
      key: k,
      label: d.toLocaleDateString('en-US', monthly ? { month: 'short', year: 'numeric', timeZone: 'UTC' } : { month: 'short', day: 'numeric', timeZone: 'UTC' }),
      visitors: byKey.get(gaKey) ?? 0,
    }
  })

  const channelRows = (a[3]?.rows ?? []).map((r) => ({ label: SOURCE_LABELS[dim(r)] ?? dim(r), sessions: met(r) }))
  const allSessions = channelRows.reduce((x, r) => x + r.sessions, 0) || 1
  const countryRows = (b[1]?.rows ?? []).filter((r) => !notSet(dim(r))).map((r) => ({ label: dim(r), visitors: met(r) }))
  const allCountry = countryRows.reduce((x, r) => x + r.visitors, 0) || 1
  const deviceRows = (b[2]?.rows ?? []).map((r) => ({ label: DEVICE_LABELS[dim(r)] ?? dim(r), users: met(r) }))
  const allDevices = deviceRows.reduce((x, r) => x + r.users, 0) || 1

  const actions = new Map<string, number>()
  for (const r of b[3]?.rows ?? []) actions.set(eventLabel(dim(r)), (actions.get(eventLabel(dim(r))) ?? 0) + met(r))
  const clicks = new Map<string, number>()
  for (const r of b[4]?.rows ?? []) {
    if (notSet(dim(r))) continue
    clicks.set(linkLabel(dim(r)), (clicks.get(linkLabel(dim(r))) ?? 0) + met(r))
  }

  const day = (offset: number) => new Date(Date.now() - offset * 86400000).toISOString().slice(0, 10)
  return {
    range,
    start: day(days),
    end: day(1),
    visitors: t(now, 0),
    visitorsBefore: t(before, 0),
    newVisitors: t(now, 1),
    pageViews: t(now, 2),
    sessions: t(now, 3),
    avgVisitSeconds: Math.round(t(now, 4)),
    keyEvents: t(now, 5),
    keyEventsBefore: t(before, 5),
    revenue: t(now, 6),
    revenueBefore: t(before, 6),
    orders: t(now, 7),
    currency,
    series,
    topPages: (a[2]?.rows ?? []).map((r) => ({ path: dim(r, 0), title: !notSet(dim(r, 1)) ? dim(r, 1) : dim(r, 0), views: met(r) })),
    channels: channelRows.map((r) => ({ ...r, share: Math.round((r.sessions / allSessions) * 100) })),
    sites: (a[4]?.rows ?? []).filter((r) => !notSet(dim(r)) && dim(r) !== '(direct)').map((r) => ({ label: dim(r).replace(/^www\./, ''), sessions: met(r) })).slice(0, 8),
    cities: (b[0]?.rows ?? []).filter((r) => !notSet(dim(r, 0))).map((r) => ({ label: notSet(dim(r, 1)) ? dim(r, 0) : `${dim(r, 0)}, ${dim(r, 1)}`, visitors: met(r) })).slice(0, 10),
    countries: countryRows.map((r) => ({ ...r, share: Math.round((r.visitors / allCountry) * 100) })),
    devices: deviceRows.map((r) => ({ label: r.label, share: Math.round((r.users / allDevices) * 100) })),
    actions: [...actions].map(([label, count]) => ({ label, count })).sort((x, y) => y.count - x.count),
    linkClicks: [...clicks].map(([label, n]) => ({ label, clicks: n })).sort((x, y) => y.clicks - x.clicks).slice(0, 8),
    products: (c[0]?.rows ?? []).filter((r) => !notSet(dim(r))).map((r) => ({ name: dim(r), revenue: met(r, 0), quantity: met(r, 1) })),
    fetchedAt: new Date().toISOString(),
  }
}

/** Demo / local preview numbers for the full page, shaped like Google's answer. */
function demoDetail(range: StatsRange): StatsDetail {
  const { days, monthly } = detailRequests(range)
  const keys = monthly ? monthList() : dayList(days)
  // Deterministic gentle wave with weekend bumps, so the demo chart looks like a real site
  const visitorsOn = (i: number) => Math.round((monthly ? 380 : 14) * (1 + 0.35 * Math.sin(i / (monthly ? 2 : 4)) + (monthly ? i * 0.04 : ((i % 7) > 4 ? 0.3 : 0))))
  const rows = (pairs: [string | string[], ...number[]][]) => ({ rows: pairs.map(([d, ...m]) => ({ dimensionValues: (Array.isArray(d) ? d : [d]).map((value) => ({ value })), metricValues: m.map((v) => ({ value: String(v) })) })) })
  const scale = days / 30
  const v = Math.round(412 * scale)
  return summarizeDetail(range, [
    rows([['date_range_0', v, Math.round(v * 0.71), Math.round(1187 * scale), Math.round(560 * scale), 94, Math.round(23 * scale), Math.round(1340.5 * scale), Math.round(31 * scale)], ['date_range_1', Math.round(351 * scale), 0, 0, 0, 0, Math.round(17 * scale), Math.round(980 * scale), 0]]),
    rows(keys.map((k, i) => [k.replace(/-/g, ''), visitorsOn(i)])),
    rows([[['/', 'Home'], 540], [['/schedule', 'Class schedule'], 301], [['/pricing', 'Prices'], 144], [['/shop', 'Shop'], 120], [['/about', 'About us'], 96], [['/contact', 'Contact'], 61], [['/blog/morning-flow', 'Blog: a 10-minute morning flow'], 44]].map(([d, n]): [string[], number] => [d as string[], Math.round((n as number) * scale)])),
    rows([['Organic Search', 233], ['Organic Social', 141], ['Direct', 98], ['Referral', 22], ['Email', 12]]),
    rows([['google', 220], ['instagram.com', 96], ['(direct)', 98], ['facebook.com', 45], ['yelp.com', 14], ['bing', 13]]),
  ], [
    rows([[['Oklahoma City', 'Oklahoma'], 188], [['Edmond', 'Oklahoma'], 74], [['Norman', 'Oklahoma'], 31], [['Tulsa', 'Oklahoma'], 18], [['Dallas', 'Texas'], 11]]),
    rows([['United States', 391], ['Mexico', 9], ['Canada', 6]]),
    rows([['mobile', 301], ['desktop', 99], ['tablet', 12]]),
    rows([['generate_lead', 14], ['click_to_call', 6], ['sign_up', 3]]),
    rows([['www.instagram.com', 58], ['maps.google.com', 31], ['open.spotify.com', 12]]),
  ], [
    rows([['10-class pass', 640, 8], ['Monthly unlimited', 450, 5], ['Yoga mat', 168.5, 4], ['Gift card', 82, 2]]),
  ])
}

interface CachedDetail { propertyId: string; at: number; stats: StatsDetail }

/** Full stats for one range, straight from Google (3 calls in parallel). */
export async function fetchStatsDetail(propertyId: string, range: StatsRange): Promise<StatsDetail> {
  if (propertyId === 'demo') return demoDetail(range)
  const req = detailRequests(range)
  const [a, b, c] = await Promise.all([runReports(propertyId, req.a), runReports(propertyId, req.b), runReports(propertyId, req.c)])
  return summarizeDetail(range, a, b, c, a[0]?.metadata?.currencyCode)
}

/** Cached full stats for a connected project (same 6-hour cache as the card). Throws so the page can explain. */
export async function statsDetailFor(project: Project, range: StatsRange): Promise<StatsDetail> {
  const propertyId = project.analytics?.propertyId
  if (!propertyId) throw new AnalyticsError('setup', 'No Google Analytics property connected.')
  const key = `ga:${project.id}:${range}`
  const cached = await kv().get<CachedDetail>(key)
  if (cached && cached.propertyId === propertyId && Date.now() - cached.at < CACHE_HOURS * 3600_000) return cached.stats
  try {
    const stats = await fetchStatsDetail(propertyId, range)
    await kv().set(key, { propertyId, at: Date.now(), stats } satisfies CachedDetail)
    return stats
  } catch (err) {
    if (cached?.propertyId === propertyId) return cached.stats
    throw err
  }
}

/** People on the site right now (Google's realtime report, last 30 minutes). Cached 1 minute; null if unavailable. */
export async function liveVisitors(project: Project): Promise<number | null> {
  const propertyId = project.analytics?.propertyId
  if (!propertyId) return null
  if (propertyId === 'demo') return 3
  const key = `ga:${project.id}:live`
  const cached = await kv().get<{ at: number; n: number }>(key)
  if (cached && Date.now() - cached.at < 60_000) return cached.n
  try {
    const json = await callGoogle(propertyId, 'runRealtimeReport', { metrics: [{ name: 'activeUsers' }] })
    const n = num(json.rows?.[0]?.metricValues?.[0]?.value)
    await kv().set(key, { at: Date.now(), n })
    return n
  } catch (err) {
    console.error('[portal] live visitors failed', project.id, err)
    return null
  }
}
