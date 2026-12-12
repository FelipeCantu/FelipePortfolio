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
export const FOUND_VIA = ['Instagram', 'Facebook', 'Google Maps', 'LinkedIn', 'Referral', 'In person', 'Their website', 'Other']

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
