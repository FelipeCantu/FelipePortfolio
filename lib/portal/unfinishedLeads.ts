import 'server-only'
import { listLeads, saveLead } from './db'
import { notifyAdmin } from './notify'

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
