import { createHash, randomBytes, timingSafeEqual } from 'crypto'
import { createLead, getLead, rateLimit, saveLead } from '@/lib/portal/db'
import { cleanIntake, intakeSummary, PROJECT_TYPE_LABELS, visitorSections, type IntakeData } from '@/lib/portal/intake'
import { ADMIN_EMAIL, notifyAdmin, sendEmail } from '@/lib/portal/notify'
import type { Lead, LeadSource } from '@/lib/portal/types'

/**
 * Public endpoint for the Get Started wizard (felipecantujr.com) and, with the
 * shared LEADS_API_KEY, for Anakupto's Start form (server to server).
 *
 * stage "partial": saved after the contact step and every step after it, so a
 *   visitor who stops halfway is still in /portal/admin/requests. Returns { leadId, editKey }.
 * stage "final" (default): the finished form. With the leadId/editKey from the
 *   partial save it completes that same request instead of creating a second one.
 */
const sha = (v: string) => createHash('sha256').update(v).digest('hex')

function sameSecret(given: string | null, want: string | undefined) {
  if (!given || !want) return false
  const a = Buffer.from(given)
  const b = Buffer.from(want)
  return a.length === b.length && timingSafeEqual(a, b)
}

/** The lead this browser may still edit: same key, still new and unfinished. */
async function ownPartial(body: Record<string, unknown>): Promise<Lead | null> {
  const id = typeof body.leadId === 'string' ? body.leadId.slice(0, 40) : ''
  const key = typeof body.editKey === 'string' ? body.editKey.slice(0, 80) : ''
  if (!id || !key) return null
  const lead = await getLead(id)
  if (!lead?.editKeyHash || !sameSecret(sha(key), lead.editKeyHash)) return null
  return lead
}

function subjectFor(d: IntakeData, source: LeadSource) {
  const who = `${d.name}${d.company ? ` (${d.company})` : ''}`
  const what = d.projectType === 'audit' ? (source === 'anakupto' ? 'band site check' : 'audit') : 'project'
  const type = PROJECT_TYPE_LABELS[d.projectType] ?? 'Type not chosen'
  return `${source === 'anakupto' ? '[Anakupto] ' : ''}New ${what} request: ${who} — ${type}`
}

/** Anakupto visitors get their confirmation from here (the site has no verified sender yet). */
async function confirmAnakupto(d: IntakeData) {
  const first = d.name.split(' ')[0] || 'there'
  const how = d.contactMethod === 'Text' ? `text you at ${d.phone}` : d.contactMethod === 'Phone call' ? `call you at ${d.phone}` : 'email you'
  const check = d.projectType === 'audit'
  return sendEmail(
    d.email,
    check ? 'Got it, your free band site check is on the way' : 'Got it, your Anakupto request is in',
    check
      ? `Hi ${first},\n\nThanks for asking for a band site check for ${d.company || 'your music'}. I'll go through ${d.currentWebsite} and record a short video with the 3 fixes that matter most, usually within two business days. You'll get an email with a link to watch it in your own client portal.\n\nWhat you told me you're trying to solve:\n${d.problem}\n\nFelipe\nAnakupto · websites for bands & musicians`
      : `Hi ${first},\n\nThanks for reaching out about ${d.company || 'your music'}. I read every request myself and I'll ${how} within one business day to set up a free call.\n\nWhat you told me you're trying to solve:\n${d.problem || d.description}\n\nIf anything changes, just reply to this email.\n\nFelipe\nAnakupto · websites for bands & musicians`
  )
}

/** felipecantujr.com visitors: the copy of their answers that the success screen promises. */
async function confirmSite(d: IntakeData) {
  const first = d.name.split(' ')[0] || 'there'
  const audit = d.projectType === 'audit'
  const sections = visitorSections(d)
  const subject = audit ? `Got it, ${first}: your free website audit is on the way` : `Thanks, ${first}: your project details are in`
  const intro = audit
    ? `Hi ${first},\n\nThanks for asking for a free website audit. I'll go through your site and record a short video walkthrough of what to fix, usually within 2 business days. You'll get an email with a link to watch it in your own client portal.\n\nHere's a copy of what you sent me.`
    : `Hi ${first},\n\nThanks for telling me about your project. I read every request myself, and I'll get back to you within 24 hours to set up a time to talk that works for both of us.\n\nIf we move forward, you'll get an invite to your own client portal, where you can follow the project, share files and see every update.\n\nHere's a copy of what you sent me.`
  const outro = `Want to change or add something? Just reply to this email.\n\nTalk soon,\nFelipe Cantu Jr`
  const copy = sections.map((s) => `${s.title.toUpperCase()}\n${s.rows.map(([k, v]) => (k ? `${k}: ${v}` : v)).join('\n')}`).join('\n\n')
  return sendEmail(d.email, subject, intro, 'https://felipecantujr.com/portfolio', 'See my recent work', {
    replyTo: ADMIN_EMAIL,
    sections,
    outro,
    brandLine: 'Web design & development',
    linkFallback: false,
    plainText: `${intro}\n\n${copy}\n\n${outro}\n\nSee my recent work: https://felipecantujr.com/portfolio`,
  })
}

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 })
  }
  // Honeypot: real visitors never see or fill this field. Pretend success.
  if (typeof body.website_url === 'string' && body.website_url.trim()) return Response.json({ ok: true })

  // Anakupto's server sends the shared key and the visitor's IP; everyone else is the public wizard
  const trusted = sameSecret(request.headers.get('x-leads-key'), process.env.LEADS_API_KEY?.trim())
  const source: LeadSource = trusted && body.source === 'anakupto' ? 'anakupto' : 'site'
  const forwardedIp = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local'
  const ip = trusted ? (request.headers.get('x-client-ip')?.trim().slice(0, 64) || forwardedIp) : forwardedIp

  const partial = body.stage === 'partial'
  const { data, error } = cleanIntake(body, { partial })
  if (!data) return Response.json({ error }, { status: 400 })

  try {
    const existing = await ownPartial(body)
    // A double-click on "Send" after the request is already finished: nothing more to do
    if (existing && !existing.partial) return Response.json({ ok: true, leadId: existing.id })

    if (!existing && !(await rateLimit(`lead${partial ? 'p' : ''}:${ip}`, partial ? 10 : 5, 60 * 60))) {
      return Response.json({ error: 'Too many submissions. Please email me directly.' }, { status: 429 })
    }
    const origin = process.env.PORTAL_BASE_URL?.replace(/\/$/, '') ?? new URL(request.url).origin

    if (partial) {
      if (existing) {
        // Keep anything they answered before, update what they just typed
        await saveLead({ ...existing, data: { ...existing.data, ...data }, updatedAt: new Date().toISOString() })
        return Response.json({ ok: true, leadId: existing.id })
      }
      const editKey = randomBytes(24).toString('base64url')
      const lead = await createLead(data, ip, { source, partial: true, editKeyHash: sha(editKey) })
      return Response.json({ ok: true, leadId: lead.id, editKey })
    }

    const lead = existing
      ? await saveLead({ ...existing, data, partial: false, source: existing.source ?? source, updatedAt: new Date().toISOString() })
      : await createLead(data, ip, { source })
    await notifyAdmin(subjectFor(data, lead.source ?? source), intakeSummary(data), `${origin}/portal/admin/requests/${lead.id}`)
    // The visitor's confirmation. The wizard only promises "check your inbox" when this is true.
    const confirmationSent = await (lead.source === 'anakupto' ? confirmAnakupto(data) : confirmSite(data))
    return Response.json({ ok: true, leadId: lead.id, confirmationSent })
  } catch (err) {
    console.error('[portal] lead save failed', err)
    return Response.json({ error: 'Could not save your request' }, { status: 500 })
  }
}
