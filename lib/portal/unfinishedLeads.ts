import 'server-only'
import { listLeads, saveLead } from './db'
import { notifyAdmin } from './notify'
import { kv } from './kv'
import { LEAD_STAGES, followUpLabel, isDue, today } from './outreach'

/**
 * Daily (from the cron): one email listing people who gave their contact
 * details and what they're trying to solve, but didn't finish the form.
 * Each request is included once, and only after it has sat for an hour.
 */
export async function runUnfinishedLeads(origin: string, now = Date.now()) {
  const stale = (await listLeads()).filter(
    (l) => l.partial && l.status === 'new' && !l.nudgedAt && now - Date.parse(l.updatedAt ?? l.createdAt) > 60 * 60 * 1000
  )
  if (!stale.length) return 0
  const lines = stale.map((l) => {
    const d = l.data
    const reach = [d.email, d.phone && `${d.phone}${d.contactMethod && d.contactMethod !== 'Email' ? ` (prefers ${d.contactMethod.toLowerCase()})` : ''}`].filter(Boolean).join(' · ')
    return `• ${d.name}${d.company ? ` (${d.company})` : ''}${l.source === 'anakupto' ? ' [Anakupto]' : ''}\n  ${reach}\n  Trying to solve: ${(d.problem ?? '').slice(0, 240)}\n  ${origin}/portal/admin/requests/${l.id}`
  })
  await notifyAdmin(
    `${stale.length} unfinished request${stale.length > 1 ? 's' : ''} to follow up`,
    `These people started your Get Started form and left their contact details, but didn't finish. A quick personal follow-up usually wins them back.\n\n${lines.join('\n\n')}`,
    `${origin}/portal/admin/requests`
  )
  const at = new Date(now).toISOString()
  await Promise.all(stale.map((l) => saveLead({ ...l, nudgedAt: at })))
  return stale.length
}

/**
 * Daily (from the cron, 9am Central): one email listing the leads whose
 * follow-up date is today or overdue. Sent at most once a day.
 */
export async function runFollowUpDigest(origin: string, now = new Date()) {
  const day = today(now)
  const due = (await listLeads()).filter((l) => isDue(l, day))
  if (!due.length) return 0
  const key = 'portal:followup-digest'
  if ((await kv().get<string>(key)) === day) return 0
  await kv().set(key, day)
  due.sort((a, b) => (a.nextFollowUp ?? '').localeCompare(b.nextFollowUp ?? ''))
  const lines = due.map((l) => {
    const d = l.data
    const f = followUpLabel(l, day)
    const last = l.touches?.[l.touches.length - 1]
    const reach = [d.email, d.phone].filter(Boolean).join(' · ')
    return `• ${d.name}${d.company && d.company !== d.name ? ` (${d.company})` : ''}${f ? ` · ${f.text}` : ''}${l.stage ? ` · ${LEAD_STAGES[l.stage].label}` : ''}\n  ${reach || 'No email or phone yet'}${last ? `\n  Last: ${last.text.slice(0, 200)}` : ''}\n  ${origin}/portal/admin/requests/${l.id}`
  })
  await notifyAdmin(
    `${due.length} follow-up${due.length > 1 ? 's' : ''} for today`,
    `Here's who to reach out to today. After you do, log it on their page and pick when to check back.\n\n${lines.join('\n\n')}`,
    `${origin}/portal/admin/requests?show=followup`
  )
  return due.length
}
