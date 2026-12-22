/**
 * Follow-up tracking for leads: people Felipe reaches out to himself
 * ("outreach") and inbound requests he's following up on.
 * Shared by server and client code: no server-only imports.
 */
import type { Lead, LeadStage } from './types'

export const LEAD_STAGES: Record<LeadStage, { label: string; hint: string; tone: 'neutral' | 'accent' | 'warning' | 'success' }> = {
  to_contact: { label: 'To contact', hint: 'Haven’t reached out yet', tone: 'neutral' },
  contacted: { label: 'Contacted', hint: 'Reached out, waiting to hear back', tone: 'accent' },
  replied: { label: 'Replied', hint: 'They wrote back', tone: 'warning' },
  call: { label: 'Call booked', hint: 'A call or meeting is set', tone: 'warning' },
  proposal: { label: 'Proposal sent', hint: 'Waiting on their yes', tone: 'success' },
}
export const STAGE_ORDER = Object.keys(LEAD_STAGES) as LeadStage[]

export const TOUCH_CHANNELS = ['Email', 'Text', 'Call', 'DM', 'In person', 'Other']
export const FOUND_VIA = ['Instagram', 'Facebook', 'TikTok', 'LinkedIn', 'Google Maps', 'Referral', 'In person', 'Their website', 'Other']

/** "Next follow-up in…" choices; 0 = clear the date */
export const FOLLOW_UP_IN = [
  { days: 2, label: 'In 2 days' },
  { days: 7, label: 'In 1 week' },
  { days: 14, label: 'In 2 weeks' },
  { days: 30, label: 'In 1 month' },
  { days: 0, label: 'No follow-up' },
]

/** Today, YYYY-MM-DD, in Felipe's time zone */
export const today = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: 'America/Chicago' })

export function addDays(iso: string, days: number) {
  const d = new Date(`${iso}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000)

/** Open lead with a follow-up date of today or earlier */
export const isDue = (l: Lead, now = today()) => l.status === 'new' && !!l.nextFollowUp && l.nextFollowUp <= now

/** "Follow up today" / "3 days overdue" / "Follow up Dec 15" */
export function followUpLabel(l: Lead, now = today()) {
  if (!l.nextFollowUp) return null
  const diff = daysBetween(now, l.nextFollowUp)
  if (diff === 0) return { text: 'Follow up today', tone: 'warning' as const }
  if (diff < 0) return { text: `${-diff} day${diff === -1 ? '' : 's'} overdue`, tone: 'danger' as const }
  if (diff === 1) return { text: 'Follow up tomorrow', tone: 'neutral' as const }
  const date = new Date(`${l.nextFollowUp}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
  return { text: `Follow up ${date}`, tone: 'neutral' as const }
}

/** Last time Felipe logged a contact */
export const lastTouch = (l: Lead) => l.touches?.[l.touches.length - 1]

/* ───────────── daily outreach plan ───────────── */

/** New people to follow per day: the apps can limit accounts that contact many people at once */
export const NEW_PER_DAY = 5
/** Days between following someone and messaging them */
export const DAYS_BEFORE_MESSAGE = 2
/** Days to wait for an answer before a follow-up */
export const DAYS_BEFORE_NUDGE = 5

const PLATFORMS: [host: string, name: string][] = [
  ['instagram.com', 'Instagram'],
  ['facebook.com', 'Facebook'],
  ['fb.com', 'Facebook'],
  ['tiktok.com', 'TikTok'],
  ['linkedin.com', 'LinkedIn'],
  ['bandcamp.com', 'Bandcamp'],
]

/** The app their profile link is on, or null when there's no link to a social profile */
export function platformOf(l: Lead) {
  if (!l.profileUrl) return null
  try {
    const host = new URL(l.profileUrl).hostname.toLowerCase()
    return PLATFORMS.find(([h]) => host === h || host.endsWith(`.${h}`))?.[1] ?? null
  } catch {
    return null
  }
}

/** warm = follow and comment · message = first message · reply = they wrote back · nudge = follow up · contact = first contact outside social media */
export type OutreachStep = 'warm' | 'message' | 'reply' | 'nudge' | 'contact'

/** What to do next with an open lead. Form requests join once they have a stage. */
export function outreachStep(l: Lead): OutreachStep | null {
  if (l.status !== 'new' || (l.source !== 'outreach' && !l.stage)) return null
  if (l.stage === 'replied') return 'reply'
  if (l.stage && l.stage !== 'to_contact') return 'nudge'
  if (!platformOf(l)) return 'contact'
  return l.warmedAt ? 'message' : 'warm'
}

/** Today's to-do list: replies first, new people last and only a few a day. */
export function outreachPlan(leads: Lead[], now = today()) {
  const due = leads
    // A reply with no date still needs an answer
    .filter((l) => isDue(l, now) || (l.stage === 'replied' && !l.nextFollowUp))
    .sort((a, b) => (a.nextFollowUp ?? '').localeCompare(b.nextFollowUp ?? ''))
  const at = (...steps: OutreachStep[]) => due.filter((l) => steps.includes(outreachStep(l)!))
  const startedToday = leads.filter((l) => l.warmedAt && today(new Date(l.warmedAt)) === now).length
  const waiting = at('warm')
  const warm = waiting.slice(0, Math.max(0, NEW_PER_DAY - startedToday))
  return { reply: at('reply'), message: at('message'), followUp: at('nudge', 'contact'), warm, later: waiting.length - warm.length, startedToday }
}

const isBand = (l: Lead) => l.source === 'anakupto' || platformOf(l) === 'Bandcamp' || /\bband\b|\bEPK\b|\balbum\b|bandcamp/i.test(l.data.problem ?? '')

/** A starting point for the next message. [Brackets] are for Felipe to fill in. */
export function suggestedMessage(l: Lead) {
  const step = outreachStep(l)
  const { name, company } = l.data
  // With no separate company, the name is usually the business or band itself
  const person = company && company !== name ? name.split(' ')[0] : ''
  const hi = `Hi${person ? ` ${person}` : ''}`
  if (step === 'reply') return `[Answer what they said first.] By the way, I build websites, and I had one idea for ${company || name}: [your idea]. Want me to send you a quick example?`
  if (step === 'nudge') return `${hi}, just checking that you saw my last message about ${company || name}. Is a website something you're thinking about right now? No problem if not.`
  if (step === 'contact') return `${hi}, I'm Felipe and I build websites. I came across ${company || name} and noticed [detail]. Would it help if I showed you a quick example of what a site could look like?`
  if (isBand(l)) return `Hey${person ? ` ${person}` : ''}, I just listened to [song] and love the [detail]. Do you have any shows coming up? Where do you send people for dates and music?`
  return `${hi}, I saw your post about [detail], and it looks great. How do most new customers find you right now?`
}
