'use server'

import { timingSafeEqual } from 'crypto'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { del } from '@vercel/blob'
import { renderSVG } from 'uqr'
import {
  addFile, addMessage, billingSummary, createClient, createContract, createInvoice, createProject, deleteClient,
  deleteContract, deleteInvoice, deleteProject, deleteReview, getClient, getContract, getFile, getInvoice, getProject,
  getReview, getSettings, invoiceTotal, listFiles, listInvoices, logActivity, newClientTask, newMilestone, rateLimit,
  listProjects, removeFile, resetClientCode, saveContract, saveFile, saveInvoice, saveProject, saveReview, saveSettings, updateClient,
  getClientByEmail, getLead, saveLead, deleteLead, newAccessItem, createLead, newId,
} from '@/lib/portal/db'
import { EMPTY_INTAKE, PROJECT_TYPE_LABELS, milestonesFor } from '@/lib/portal/intake'
import { DAYS_BEFORE_MESSAGE, DAYS_BEFORE_NUDGE, FOUND_VIA, LEAD_STAGES, TOUCH_CHANNELS, addDays, outreachStep, platformOf, today } from '@/lib/portal/outreach'
import { ACCESS_BY_KEY, parseRecords, suggestAccess } from '@/lib/portal/access'
import { sendInvoiceReminder } from '@/lib/portal/reminders'
import { CARE_DEFAULT_INCLUDES, billCarePlan, firstBillingMonth } from '@/lib/portal/carePlans'
import { endSession, pendingAdminStep, requireAdmin, siteOrigin, startAdminSession, startAdminStep } from '@/lib/portal/session'
import { beginTwoStep, checkTwoStep, confirmTwoStep, turnOffTwoStep, twoStepId } from '@/lib/portal/twoStep'
import { emailEnabled, sendEmail } from '@/lib/portal/notify'
import { inviteNote } from '@/lib/portal/invites'
import { emailPeople } from '@/lib/portal/people'
import { disableAutopay } from '@/lib/portal/payments'
import { isProjectBlob } from '@/lib/portal/blob'
import { money } from '@/lib/portal/format'
import type { LeadStage, AccessStatus, EmailKind, InvoiceItem, InvoiceStatus, MilestoneStatus, Project, ProjectStatus } from '@/lib/portal/types'
import type { FormState } from '@/app/portal/actions'

export type CredentialState =
  | { error?: string; email?: string; code?: string; link?: string; projectId?: string; note?: string }
  | undefined

const str = (form: FormData, key: string) => String(form.get(key) ?? '').trim()
const opt = (form: FormData, key: string) => str(form, key) || undefined

async function accessLink(email: string, code: string) {
  return `${await siteOrigin()}/portal/access?email=${encodeURIComponent(email)}&code=${encodeURIComponent(code)}`
}

function refresh(...paths: string[]) {
  for (const p of paths) revalidatePath(p)
}

/* ───────────── admin auth ───────────── */

export async function adminLoginAction(_: FormState, form: FormData): Promise<FormState> {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local'
  if (!(await rateLimit(`admin:${ip}`, 8, 15 * 60))) return { error: 'Too many attempts. Try again in 15 minutes.' }

  const secret = process.env.ADMIN_SECRET
  const given = Buffer.from(str(form, 'password'))
  const ok = !!secret && given.length === Buffer.byteLength(secret) && timingSafeEqual(given, Buffer.from(secret))
  if (!ok) return { error: 'Wrong password.' }

  const remember = form.get('remember') === 'on'
  if (await twoStepId()) {
    await startAdminStep(remember)
    redirect('/portal/admin/login')
  }
  await startAdminSession(remember)
  redirect('/portal/admin')
}

/** Guesses are limited across all visitors, because a 6-digit code is short. */
const codeAttemptAllowed = () => rateLimit('admin-code', 10, 15 * 60)

export async function adminCodeAction(_: FormState, form: FormData): Promise<FormState> {
  const step = await pendingAdminStep()
  if (!step) redirect('/portal/admin/login')
  if (!(await codeAttemptAllowed())) return { error: 'Too many attempts. Try again in 15 minutes.' }
  const id = await checkTwoStep(str(form, 'code'))
  if (!id) return { error: 'That code didn’t work. Wait for a new one and try again.' }
  await startAdminSession(step.remember, id)
  redirect('/portal/admin')
}

/* ───────────── two-step sign-in settings ───────────── */

export type TwoStepState = { error?: string; secret?: string; qr?: string; codes?: string[]; off?: boolean } | undefined

export async function beginTwoStepAction(): Promise<TwoStepState> {
  await requireAdmin()
  if (await twoStepId()) return { error: 'Two-step sign-in is already on.' }
  const { secret, uri } = await beginTwoStep()
  return { secret, qr: renderSVG(uri, { border: 2 }) }
}

export async function confirmTwoStepAction(prev: TwoStepState, form: FormData): Promise<TwoStepState> {
  await requireAdmin()
  if (await twoStepId()) return { error: 'Two-step sign-in is already on.' }
  if (!(await codeAttemptAllowed())) return { ...prev, error: 'Too many attempts. Try again in 15 minutes.' }
  const result = await confirmTwoStep(str(form, 'code'))
  if (!result.codes) return { error: result.error }
  // Keep this browser signed in; every other admin session now needs a code
  await startAdminSession(false, result.id)
  return { codes: result.codes }
}

export async function turnOffTwoStepAction(_: TwoStepState, form: FormData): Promise<TwoStepState> {
  await requireAdmin()
  if (!(await codeAttemptAllowed())) return { error: 'Too many attempts. Try again in 15 minutes.' }
  if (!(await checkTwoStep(str(form, 'code')))) return { error: 'That code didn’t work.' }
  await turnOffTwoStep()
  return { off: true }
}

export async function adminLogoutAction() {
  await endSession('admin')
  redirect('/portal/admin/login')
}

/* ───────────── clients ───────────── */

export async function createClientAction(_: CredentialState, form: FormData): Promise<CredentialState> {
  await requireAdmin()
  const name = str(form, 'name')
  const email = str(form, 'email')
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return { error: 'Name and a valid email are required.' }
  try {
    const { client, code } = await createClient({ name, email, company: opt(form, 'company'), phone: opt(form, 'phone') })
    const projectName = opt(form, 'project')
    if (projectName) await createProject(client.id, { name: projectName, status: 'planning' })
    const link = await accessLink(client.email, code)
    const note = form.get('sendInvite') === 'on' ? inviteNote(await sendInvite(client.name, client.email, code, link), client.email) : undefined
    refresh('/portal/admin')
    return { email: client.email, code, link, note }
  } catch (err) {
    return { error: (err as Error).message }
  }
}

async function sendInvite(name: string, email: string, code: string, link: string) {
  return sendEmail(
    email,
    'Your client portal is ready',
    `Hi ${name.split(' ')[0]},\n\nI've set up a private portal for our project. You can follow progress, review and approve work, share files, message me and pay invoices there.\n\nClick "Open your portal" below. The first time, you'll create your own password, and after that you'll sign in at ${link.split('/portal')[0]}/portal with your email and password.\n\nIf the button doesn't work, go to the sign-in page and enter:\nEmail: ${email}\nOne-time code: ${code}\n\nTalk soon,\nFelipe`,
    link,
    'Open your portal'
  )
}

export async function updateClientAction(clientId: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()
  const name = str(form, 'name')
  const email = str(form, 'email')
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return { error: 'Name and a valid email are required.' }
  try {
    await updateClient(clientId, { name, email, company: opt(form, 'company'), phone: opt(form, 'phone') })
  } catch (err) {
    return { error: (err as Error).message }
  }
  refresh(`/portal/admin/clients/${clientId}`, '/portal/admin')
  return { ok: 'saved' }
}

export async function resetCodeAction(clientId: string, _: CredentialState, form: FormData): Promise<CredentialState> {
  await requireAdmin()
  const client = await getClient(clientId)
  if (!client) return { error: 'Client not found' }
  const code = await resetClientCode(clientId)
  const link = await accessLink(client.email, code)
  const note = form.get('sendInvite') === 'on' ? inviteNote(await sendInvite(client.name, client.email, code, link), client.email) : undefined
  return { email: client.email, code, link, note }
}

export async function deleteClientAction(clientId: string, form: FormData) {
  await requireAdmin()
  if (str(form, 'confirm') !== 'DELETE') return
  for (const p of await listProjects(clientId)) await deleteUploads(p.id)
  await deleteClient(clientId)
  refresh('/portal/admin')
  redirect('/portal/admin')
}

/* ───────────── projects ───────────── */

export async function createProjectAction(clientId: string, form: FormData) {
  await requireAdmin()
  const name = str(form, 'name')
  if (!name) return
  const template = str(form, 'template')
  const milestones = TEMPLATES[template]?.map((t) => newMilestone(t)) ?? []
  const project = await createProject(clientId, {
    name,
    summary: opt(form, 'summary'),
    startDate: opt(form, 'startDate'),
    dueDate: opt(form, 'dueDate'),
    status: 'planning',
    milestones,
    clientTasks: template ? DEFAULT_CLIENT_TASKS.map(newClientTask) : [],
  })
  await logActivity({ clientId, projectId: project.id, actor: 'admin', text: `Project “${name}” was created` })
  redirect(`/portal/admin/projects/${project.id}`)
}

const TEMPLATES: Record<string, string[]> = {
  website: ['Kickoff & discovery', 'Sitemap & wireframes', 'Visual design', 'Development', 'Content & SEO', 'Review & revisions', 'Launch'],
  webapp: ['Kickoff & requirements', 'UX flows & wireframes', 'UI design', 'Build: core features', 'Testing & QA', 'Beta review', 'Launch & handoff'],
  redesign: ['Audit of current site', 'Design direction', 'Page designs', 'Development', 'Content migration', 'Review & revisions', 'Launch'],
}
const DEFAULT_CLIENT_TASKS = ['Send logo and brand assets', 'Share website copy / content', 'Provide domain & hosting access']

export async function updateProjectAction(projectId: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()
  const project = await getProject(projectId)
  if (!project) return { error: 'Not found' }
  const status = str(form, 'status') as ProjectStatus
  const priceRaw = str(form, 'price').replace(/[$,\s]/g, '')
  const price = priceRaw ? Math.round(Number(priceRaw) * 100) : undefined
  if (price !== undefined && (!Number.isFinite(price) || price < 0)) return { error: 'Enter the price as a number, e.g. 2400' }
  let next = await saveProject({
    ...project,
    name: str(form, 'name') || project.name,
    summary: opt(form, 'summary'),
    status,
    price,
    startDate: opt(form, 'startDate'),
    dueDate: opt(form, 'dueDate'),
    stagingUrl: opt(form, 'stagingUrl'),
    liveUrl: opt(form, 'liveUrl'),
  })
  if (status !== project.status) {
    await logActivity({ clientId: project.clientId, projectId, actor: 'admin', text: `Project status changed to ${status.replace('_', ' ')}` })
    if (status === 'review') {
      await emailClient(project.clientId, projectId, `${next.name} is ready for your review`, `${next.name} is ready for your review. Take a look in your portal and let me know what you think.`)
    }
    if (status === 'completed') next = await completeProject(next)
  }
  refresh(`/portal/admin/projects/${projectId}`, `/portal/projects/${projectId}`)
  return { ok: 'saved' }
}

/** Thank the client and (once per project) ask for a review. */
async function completeProject(project: Project) {
  const ask = !project.reviewRequestedAt
  const next = ask ? await saveProject({ ...project, reviewRequestedAt: new Date().toISOString() }) : project
  await emailClient(
    project.clientId,
    project.id,
    `${project.name} is complete!`,
    ask
      ? `Great news — ${project.name} is complete. Thank you for working with me!\n\nIf you have a minute, I'd really appreciate a quick review of how the project went. It's two questions and helps me a lot.`
      : `Great news — ${project.name} is complete. Thank you for working with me!`,
    ask ? '#review' : '',
    ask ? 'Leave a quick review' : 'Open your portal'
  )
  return next
}

export async function requestReviewAction(projectId: string) {
  await requireAdmin()
  const project = await getProject(projectId)
  if (!project) return
  await saveProject({ ...project, reviewRequestedAt: new Date().toISOString() })
  await emailClient(
    project.clientId,
    projectId,
    `How did ${project.name} go?`,
    `I'd love to hear how working together on ${project.name} went. It's a quick rating and a few words, and it really helps me.`,
    '#review',
    'Leave a quick review'
  )
  await logActivity({ clientId: project.clientId, projectId, actor: 'admin', text: 'Felipe asked for your feedback' })
  refresh(`/portal/admin/projects/${projectId}`, `/portal/projects/${projectId}`)
}

export async function deleteProjectAction(projectId: string, form: FormData) {
  await requireAdmin()
  const project = await getProject(projectId)
  if (!project || str(form, 'confirm') !== 'DELETE') return
  await deleteUploads(projectId)
  await deleteProject(projectId)
  redirect(`/portal/admin/clients/${project.clientId}`)
}

/** Removes a project's uploaded files from Blob storage (their records go with the project). */
async function deleteUploads(projectId: string) {
  const blobs = (await listFiles(projectId)).filter((f) => f.kind === 'upload').map((f) => f.url)
  if (blobs.length) await del(blobs).catch((err) => console.error('[portal] could not delete uploads', projectId, err))
}

/* milestones */

export async function addMilestoneAction(projectId: string, form: FormData) {
  await requireAdmin()
  const project = await getProject(projectId)
  const title = str(form, 'title')
  if (!project || !title) return
  const m = { ...newMilestone(title, opt(form, 'dueDate')), description: opt(form, 'description') }
  await saveProject({ ...project, milestones: [...project.milestones, m] })
  refresh(`/portal/admin/projects/${projectId}`)
}

export async function setMilestoneStatusAction(projectId: string, milestoneId: string, status: MilestoneStatus) {
  await requireAdmin()
  const project = await getProject(projectId)
  const m = project?.milestones.find((x) => x.id === milestoneId)
  if (!project || !m) return
  await saveProject({ ...project, milestones: project.milestones.map((x) => (x.id === milestoneId ? { ...x, status, doneAt: status === 'done' ? new Date().toISOString() : undefined } : x)) })
  if (status === 'done') {
    await logActivity({ clientId: project.clientId, projectId, actor: 'admin', text: `Milestone completed: ${m.title}` })
    await emailClient(project.clientId, projectId, `Milestone complete: ${m.title}`, `“${m.title}” is done on ${project.name}. See the latest progress in your portal.`)
  } else if (status === 'in_progress') {
    await logActivity({ clientId: project.clientId, projectId, actor: 'admin', text: `Started: ${m.title}` })
  }
  refresh(`/portal/admin/projects/${projectId}`, `/portal/projects/${projectId}`)
}

export async function moveMilestoneAction(projectId: string, milestoneId: string, dir: -1 | 1) {
  await requireAdmin()
  const project = await getProject(projectId)
  if (!project) return
  const list = [...project.milestones]
  const i = list.findIndex((m) => m.id === milestoneId)
  const j = i + dir
  if (i < 0 || j < 0 || j >= list.length) return
  ;[list[i], list[j]] = [list[j], list[i]]
  await saveProject({ ...project, milestones: list })
  refresh(`/portal/admin/projects/${projectId}`)
}

export async function deleteMilestoneAction(projectId: string, milestoneId: string) {
  await requireAdmin()
  const project = await getProject(projectId)
  if (!project) return
  await saveProject({ ...project, milestones: project.milestones.filter((m) => m.id !== milestoneId) })
  refresh(`/portal/admin/projects/${projectId}`)
}

/* client to-dos */

export async function addClientTaskAction(projectId: string, form: FormData) {
  await requireAdmin()
  const project = await getProject(projectId)
  const title = str(form, 'title')
  if (!project || !title) return
  await saveProject({ ...project, clientTasks: [...project.clientTasks, newClientTask(title)] })
  await logActivity({ clientId: project.clientId, projectId, actor: 'admin', text: `New request: ${title}` })
  refresh(`/portal/admin/projects/${projectId}`)
}

export async function deleteClientTaskAction(projectId: string, taskId: string) {
  await requireAdmin()
  const project = await getProject(projectId)
  if (!project) return
  await saveProject({ ...project, clientTasks: project.clientTasks.filter((t) => t.id !== taskId) })
  refresh(`/portal/admin/projects/${projectId}`)
}

/* ───────────── messages & files ───────────── */

export async function adminMessageAction(projectId: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()
  const project = await getProject(projectId)
  const body = str(form, 'body')
  if (!project) return { error: 'Not found' }
  if (!body) return { error: 'Write a message first.' }
  await addMessage(projectId, 'admin', body)
  await logActivity({ clientId: project.clientId, projectId, actor: 'admin', text: 'Felipe sent a message' })
  await emailClient(project.clientId, projectId, `New message from Felipe — ${project.name}`, body, '#messages', undefined, 'messages')
  refresh(`/portal/admin/projects/${projectId}`)
  return { ok: 'sent' }
}

export async function adminRecordUploadAction(
  projectId: string,
  file: { url: string; name: string; size: number; contentType: string; note?: string; requiresApproval?: boolean }
): Promise<FormState> {
  await requireAdmin()
  const project = await getProject(projectId)
  if (!project) return { error: 'Not found' }
  if (!isProjectBlob(file.url, projectId)) return { error: 'Upload failed.' }
  await addFile({
    projectId,
    name: file.name.slice(0, 200),
    url: file.url,
    kind: 'upload',
    size: file.size,
    contentType: file.contentType,
    uploadedBy: 'admin',
    requiresApproval: !!file.requiresApproval,
  })
  await afterAdminFile(project.clientId, projectId, project.name, file.name, !!file.requiresApproval)
  return { ok: 'uploaded' }
}

export async function adminShareLinkAction(projectId: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()
  const project = await getProject(projectId)
  if (!project) return { error: 'Not found' }
  const url = str(form, 'url')
  const name = str(form, 'name') || url
  if (!/^https?:\/\//i.test(url)) return { error: 'Use a full https:// link.' }
  const requiresApproval = form.get('requiresApproval') === 'on'
  await addFile({ projectId, name: name.slice(0, 200), url, kind: 'link', uploadedBy: 'admin', requiresApproval })
  await afterAdminFile(project.clientId, projectId, project.name, name, requiresApproval)
  return { ok: 'shared' }
}

async function afterAdminFile(clientId: string, projectId: string, projectName: string, name: string, approval: boolean) {
  await logActivity({ clientId, projectId, actor: 'admin', text: approval ? `“${name}” is ready for your review` : `Felipe shared “${name}”` })
  await emailClient(
    clientId,
    projectId,
    approval ? `Ready for your review: ${name}` : `New file: ${name}`,
    approval
      ? `“${name}” is ready for your review on ${projectName}. You can approve it or request changes right from your portal.`
      : `I shared “${name}” on ${projectName}.`,
    '#files',
    undefined,
    'files'
  )
  refresh(`/portal/admin/projects/${projectId}`, `/portal/projects/${projectId}`)
}

export async function deleteFileAction(projectId: string, fileId: string) {
  await requireAdmin()
  const file = await getFile(projectId, fileId)
  if (!file) return
  if (file.kind === 'upload') await del(file.url).catch(() => {})
  await removeFile(projectId, fileId)
  refresh(`/portal/admin/projects/${projectId}`, `/portal/projects/${projectId}`)
}

export async function resetApprovalAction(projectId: string, fileId: string) {
  await requireAdmin()
  const file = await getFile(projectId, fileId)
  if (!file) return
  await saveFile({ ...file, requiresApproval: true, approval: { status: 'pending' } })
  refresh(`/portal/admin/projects/${projectId}`, `/portal/projects/${projectId}`)
}

/* ───────────── invoices ───────────── */

function parseItems(form: FormData): InvoiceItem[] {
  const desc = form.getAll('itemDescription').map(String)
  const qty = form.getAll('itemQuantity').map(Number)
  const rate = form.getAll('itemRate').map(Number)
  return desc
    .map((d, i) => ({ description: d.trim(), quantity: qty[i] || 0, unitAmount: Math.round((rate[i] || 0) * 100) }))
    .filter((it) => it.description && it.quantity > 0 && it.unitAmount > 0)
}

export async function createInvoiceAction(clientId: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()
  const items = parseItems(form)
  const title = str(form, 'title')
  if (!title) return { error: 'Give the invoice a title.' }
  if (!items.length) return { error: 'Add at least one line item with a quantity and rate.' }
  const send = form.get('intent') === 'send'
  const inv = await createInvoice({ clientId, projectId: opt(form, 'projectId'), title, items, dueDate: opt(form, 'dueDate'), notes: opt(form, 'notes'), send })
  if (send) await afterInvoiceSent(inv.id)
  redirect(`/portal/admin/invoices/${inv.id}`)
}

async function afterInvoiceSent(invoiceId: string) {
  const inv = await getInvoice(invoiceId)
  if (!inv) return
  await logActivity({ clientId: inv.clientId, projectId: inv.projectId, actor: 'admin', text: `Invoice ${inv.number} issued (${money(invoiceTotal(inv))})`, href: `/portal/invoices/${inv.id}` })
  const client = await getClient(inv.clientId)
  if (client) {
    await emailPeople(
      client.id,
      'billing',
      `Invoice ${inv.number} from Felipe Cantu Jr`,
      `Hi ${client.name.split(' ')[0]},\n\nInvoice ${inv.number} for ${inv.title} (${money(invoiceTotal(inv))}) is ready. You can view and pay it securely online.`,
      `${await siteOrigin()}/portal/invoices/${inv.id}`
    )
  }
}

export async function setInvoiceStatusAction(invoiceId: string, status: InvoiceStatus) {
  await requireAdmin()
  const inv = await getInvoice(invoiceId)
  if (!inv) return
  const now = new Date().toISOString()
  await saveInvoice({
    ...inv,
    status,
    sentAt: status === 'open' ? inv.sentAt ?? now : inv.sentAt,
    paidAt: status === 'paid' ? inv.paidAt ?? now : status === 'open' ? undefined : inv.paidAt,
  })
  if (status === 'open' && inv.status === 'draft') await afterInvoiceSent(invoiceId)
  if (status === 'paid' && inv.status !== 'paid') {
    await logActivity({ clientId: inv.clientId, projectId: inv.projectId, actor: 'admin', text: `Invoice ${inv.number} marked as paid` })
  }
  refresh(`/portal/admin/invoices/${invoiceId}`, `/portal/admin/clients/${inv.clientId}`, '/portal/invoices')
}

export async function deleteInvoiceAction(invoiceId: string) {
  await requireAdmin()
  const inv = await getInvoice(invoiceId)
  if (!inv) return
  await deleteInvoice(invoiceId)
  redirect(`/portal/admin/clients/${inv.clientId}`)
}

/* ───────────── helpers ───────────── */

async function emailClient(clientId: string, projectId: string, subject: string, text: string, hash = '', label?: string, kind: EmailKind = 'updates') {
  await emailPeople(clientId, kind, subject, text, `${await siteOrigin()}/portal/projects/${projectId}${hash}`, label)
}

/* ───────────── billing shortcuts & reminders ───────────── */

/** One click: deposit (settings %) or remaining balance, based on the project price. */
export async function quickInvoiceAction(projectId: string, kind: 'deposit' | 'balance', form: FormData) {
  await requireAdmin()
  const project = await getProject(projectId)
  if (!project?.price) return
  const settings = await getSettings()
  const pct = Number(str(form, 'percent')) || settings.depositPercent || 50
  const summary = billingSummary(project, await listInvoices(project.clientId))
  const amount = kind === 'deposit' ? Math.round((project.price * pct) / 100) : summary.remaining
  if (amount <= 0) return
  const due = new Date(Date.now() + (kind === 'deposit' ? 3 : 7) * 86400000).toISOString().slice(0, 10)
  const inv = await createInvoice({
    clientId: project.clientId,
    projectId,
    title: kind === 'deposit' ? `${project.name} — ${pct}% deposit` : `${project.name} — remaining balance`,
    items: [{ description: kind === 'deposit' ? `${pct}% deposit to begin work` : 'Remaining project balance', quantity: 1, unitAmount: amount }],
    dueDate: due,
    notes: kind === 'deposit' ? 'Work begins once the deposit is received. Thank you!' : 'Thank you for working with me!',
    send: form.get('intent') === 'send',
  })
  if (inv.status === 'open') await afterInvoiceSent(inv.id)
  redirect(`/portal/admin/invoices/${inv.id}`)
}

export async function sendReminderNowAction(invoiceId: string) {
  await requireAdmin()
  const inv = await getInvoice(invoiceId)
  if (!inv || inv.status !== 'open') return
  await sendInvoiceReminder(inv, `manual:${new Date().toISOString()}`, await siteOrigin())
  refresh(`/portal/admin/invoices/${invoiceId}`)
}

/* ───────────── contracts ───────────── */

export async function createContractAction(projectId: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()
  const project = await getProject(projectId)
  if (!project) return { error: 'Project not found' }
  const title = str(form, 'title')
  const body = String(form.get('body') ?? '').trim()
  if (!title || body.length < 20) return { error: 'Add a title and the agreement text.' }
  const contract = await createContract({ clientId: project.clientId, projectId, title, body })
  if (form.get('intent') === 'send') await sendContract(contract.id)
  redirect(`/portal/admin/contracts/${contract.id}`)
}

export async function updateContractAction(contractId: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()
  const c = await getContract(contractId)
  if (!c) return { error: 'Not found' }
  if (c.status !== 'draft') return { error: 'Only drafts can be edited. Void this one and create a new version instead.' }
  const title = str(form, 'title')
  const body = String(form.get('body') ?? '').trim()
  if (!title || body.length < 20) return { error: 'Add a title and the agreement text.' }
  await saveContract({ ...c, title, body })
  if (form.get('intent') === 'send') {
    await sendContract(c.id)
    refresh(`/portal/admin/contracts/${c.id}`)
    return { ok: 'Sent to the client for signature.' }
  }
  refresh(`/portal/admin/contracts/${c.id}`)
  return { ok: 'Draft saved.' }
}

async function sendContract(contractId: string) {
  const c = await getContract(contractId)
  if (!c || c.status !== 'draft') return
  await saveContract({ ...c, status: 'sent', sentAt: new Date().toISOString() })
  const client = await getClient(c.clientId)
  await logActivity({ clientId: c.clientId, projectId: c.projectId, actor: 'admin', text: `Agreement ready to sign: ${c.title}` })
  if (client) {
    await emailPeople(
      client.id,
      'billing',
      `Please review and sign: ${c.title}`,
      `Hi ${client.name.split(' ')[0]},\n\nOur project agreement is ready. Please read it over and sign it in your portal. If anything needs changing, just send me a message there before signing.`,
      `${await siteOrigin()}/portal/contracts/${c.id}`,
      'Review & sign'
    )
  }
  refresh(`/portal/admin/projects/${c.projectId}`, `/portal/projects/${c.projectId}`, '/portal')
}

export async function voidContractAction(contractId: string) {
  await requireAdmin()
  const c = await getContract(contractId)
  if (!c || c.status === 'void') return
  await saveContract({ ...c, status: 'void' })
  refresh(`/portal/admin/contracts/${contractId}`, `/portal/admin/projects/${c.projectId}`, `/portal/projects/${c.projectId}`)
}

export async function deleteContractAction(contractId: string) {
  await requireAdmin()
  const c = await getContract(contractId)
  if (!c) return
  if (c.status === 'signed') return // signed agreements are kept as a record; void instead
  await deleteContract(contractId)
  redirect(`/portal/admin/projects/${c.projectId}`)
}

/* ───────────── reviews ───────────── */

export async function setReviewPublishedAction(reviewId: string, published: boolean) {
  await requireAdmin()
  const r = await getReview(reviewId)
  if (!r) return
  if (published && !r.allowPublish) return
  await saveReview({ ...r, published })
  refresh('/portal/admin/reviews')
}

export async function deleteReviewAction(reviewId: string) {
  await requireAdmin()
  await deleteReview(reviewId)
  refresh('/portal/admin/reviews')
}

/* ───────────── settings ───────────── */

export async function saveSettingsAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()
  const bookingUrl = str(form, 'bookingUrl')
  if (bookingUrl && !/^https:\/\//i.test(bookingUrl)) return { error: 'Use a full https:// link (e.g. your Calendly page).' }
  const pct = Number(str(form, 'depositPercent'))
  if (!Number.isFinite(pct) || pct < 1 || pct > 100) return { error: 'Deposit must be between 1 and 100%.' }
  const accessEmail = str(form, 'accessEmail')
  if (accessEmail && !/^\S+@\S+\.\S+$/.test(accessEmail)) return { error: 'Enter a valid email for client invites.' }
  await saveSettings({ bookingUrl: bookingUrl || undefined, depositPercent: Math.round(pct), accessEmail: accessEmail || undefined })
  refresh('/portal/admin/settings', '/portal')
  return { ok: 'saved' }
}

/* ───────────── Get Started requests ───────────── */

export async function convertLeadAction(leadId: string, _: CredentialState, form: FormData): Promise<CredentialState> {
  await requireAdmin()
  const lead = await getLead(leadId)
  if (!lead) return { error: 'Request not found.' }
  if (lead.status === 'converted' && lead.projectId) return { error: 'Already converted.', projectId: lead.projectId }

  const name = str(form, 'name')
  const email = str(form, 'email').toLowerCase()
  const projectName = str(form, 'projectName')
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || !projectName) return { error: 'Name, email and project name are required.' }
  const priceRaw = str(form, 'price').replace(/[$,\s]/g, '')
  const price = priceRaw ? Math.round(Number(priceRaw) * 100) : undefined
  if (price !== undefined && (!Number.isFinite(price) || price < 0)) return { error: 'Enter the price as a number, e.g. 4800' }

  // Reuse the client if they already have a portal account
  let client = await getClientByEmail(email)
  let code: string | undefined
  if (!client) {
    const created = await createClient({ name, email, company: opt(form, 'company'), phone: lead.data.phone || undefined })
    client = created.client
    code = created.code
  }

  const d = lead.data
  const tasks = form.getAll('task').map(String).map((t) => t.trim()).filter(Boolean)
  const extra = String(form.get('extraTasks') ?? '').split('\n').map((t) => t.trim()).filter(Boolean)
  const summary = [d.description, d.goals && `Goals: ${d.goals}`].filter(Boolean).join('\n\n').slice(0, 2000)

  const project = await createProject(client.id, {
    name: projectName,
    summary,
    status: 'planning',
    // For a care plan, the price entered is the monthly amount; billing starts when Felipe turns it on
    price: d.projectType === 'care' ? undefined : price,
    carePlan: d.projectType === 'care'
      ? { active: false, amount: price ?? 0, billingDay: 1, includes: CARE_DEFAULT_INCLUDES, startedAt: new Date().toISOString() }
      : undefined,
    dueDate: d.deadline || undefined,
    milestones: milestonesFor(d.projectType).map((t) => newMilestone(t)),
    clientTasks: [...tasks, ...extra].slice(0, 30).map(newClientTask),
    brief: { ...d, submittedAt: lead.createdAt },
    access: suggestAccess(d).map((k) => newAccessItem(k, ACCESS_BY_KEY[k].name)),
  })
  await saveLead({ ...lead, status: 'converted', clientId: client.id, projectId: project.id, convertedAt: new Date().toISOString() })
  await logActivity({ clientId: client.id, projectId: project.id, actor: 'admin', text: lead.source === 'outreach' ? `Project “${projectName}” was set up` : `Project “${projectName}” was set up from your request` })

  let link: string | undefined
  let note: string | undefined
  if (code) {
    link = await accessLink(client.email, code)
    if (form.get('sendInvite') === 'on' && emailEnabled()) note = inviteNote(await sendInvite(client.name, client.email, code, link), client.email)
  } else if (form.get('sendInvite') === 'on') {
    await emailClient(
      client.id,
      project.id,
      `New project: ${projectName}`,
      `I've set up ${projectName} in your client portal, based on the details you sent. Take a look at the plan and the short list of things I'll need from you.`
    )
  }
  refresh('/portal/admin', '/portal/admin/requests', `/portal/admin/requests/${leadId}`)
  return code
    ? { email: client.email, code, link, projectId: project.id, note }
    : { projectId: project.id, note: `${client.name} already has a portal account, so the project was added to it.` }
}

export async function setLeadStatusAction(leadId: string, status: 'new' | 'archived') {
  await requireAdmin()
  const lead = await getLead(leadId)
  if (!lead || lead.status === 'converted') return
  await saveLead({ ...lead, status })
  refresh('/portal/admin/requests', `/portal/admin/requests/${leadId}`, '/portal/admin')
}

/* ───────────── outreach & follow-ups ───────────── */

const isStage = (v: string): v is LeadStage => v in LEAD_STAGES
const validDate = (v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined)

/** A lead Felipe found himself (not from a form). Lands in Requests → Outreach. */
export async function addLeadAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()
  const name = str(form, 'name').slice(0, 120)
  if (!name) return { error: 'Add their name (or the business name).' }
  const email = str(form, 'email').toLowerCase().slice(0, 200)
  if (email && !/^\S+@\S+\.\S+$/.test(email)) return { error: 'That email doesn’t look right. Leave it blank if you don’t have it yet.' }
  const projectType = str(form, 'projectType')
  const need = str(form, 'problem').slice(0, 4000)
  const note = str(form, 'note').slice(0, 2000)
  const stageRaw = str(form, 'stage')
  const stage: LeadStage = isStage(stageRaw) ? stageRaw : 'to_contact'
  const foundVia = str(form, 'foundVia')
  const lead = await createLead(
    {
      ...EMPTY_INTAKE,
      name,
      email,
      company: str(form, 'company').slice(0, 160),
      phone: str(form, 'phone').slice(0, 40),
      currentWebsite: str(form, 'website').slice(0, 300),
      projectType: PROJECT_TYPE_LABELS[projectType] ? projectType : '',
      problem: need,
      description: need,
    },
    undefined,
    { source: 'outreach' }
  )
  await saveLead({
    ...lead,
    stage,
    nextFollowUp: validDate(str(form, 'nextFollowUp')),
    foundVia: FOUND_VIA.includes(foundVia) ? foundVia : undefined,
    profileUrl: opt(form, 'profileUrl')?.slice(0, 300),
    touches: note ? [{ id: newId(), at: new Date().toISOString(), channel: TOUCH_CHANNELS.includes(str(form, 'channel')) ? str(form, 'channel') : undefined, text: note }] : [],
  })
  refresh('/portal/admin', '/portal/admin/requests')
  redirect(`/portal/admin/requests/${lead.id}`)
}

/** Stage and next follow-up date */
export async function saveFollowUpAction(leadId: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()
  const lead = await getLead(leadId)
  if (!lead) return { error: 'Lead not found.' }
  const stageRaw = str(form, 'stage')
  await saveLead({ ...lead, stage: isStage(stageRaw) ? stageRaw : lead.stage, nextFollowUp: validDate(str(form, 'nextFollowUp')) })
  refresh('/portal/admin', '/portal/admin/requests', `/portal/admin/requests/${leadId}`)
  return { ok: 'saved' }
}

/** "I reached out": log it and schedule the next follow-up in one go */
export async function logTouchAction(leadId: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()
  const lead = await getLead(leadId)
  if (!lead) return { error: 'Lead not found.' }
  const text = str(form, 'text').slice(0, 2000)
  const channel = str(form, 'channel')
  if (!text && !channel) return { error: 'Add a short note about what you sent or talked about.' }
  const days = Number(str(form, 'followUpIn'))
  const stageRaw = str(form, 'stage')
  await saveLead({
    ...lead,
    touches: [...(lead.touches ?? []), { id: newId(), at: new Date().toISOString(), channel: TOUCH_CHANNELS.includes(channel) ? channel : undefined, text: text || `${channel}` }].slice(-100),
    // Reaching out moves "To contact" forward; otherwise the stage only changes when picked
    stage: isStage(stageRaw) ? stageRaw : !lead.stage || lead.stage === 'to_contact' ? 'contacted' : lead.stage,
    nextFollowUp: Number.isFinite(days) ? (days > 0 ? addDays(today(), days) : undefined) : lead.nextFollowUp,
  })
  refresh('/portal/admin', '/portal/admin/requests', `/portal/admin/requests/${leadId}`)
  return { ok: 'saved' }
}

const refreshLead = (id: string) => refresh('/portal/admin', '/portal/admin/requests', '/portal/admin/requests/today', `/portal/admin/requests/${id}`)

/** Outreach step 1: followed them and commented. The first message comes up two days later. */
export async function warmLeadAction(leadId: string) {
  await requireAdmin()
  const lead = await getLead(leadId)
  if (!lead || outreachStep(lead) !== 'warm') return
  const at = new Date().toISOString()
  await saveLead({
    ...lead,
    stage: 'to_contact',
    warmedAt: at,
    nextFollowUp: addDays(today(), DAYS_BEFORE_MESSAGE),
    touches: [...(lead.touches ?? []), { id: newId(), at, channel: 'Other', text: `Followed and commented on ${platformOf(lead)}` }].slice(-100),
  })
  refreshLead(leadId)
}

/** Ticked step 1 by mistake: put them back on today's list */
export async function undoWarmAction(leadId: string) {
  await requireAdmin()
  const lead = await getLead(leadId)
  if (!lead || outreachStep(lead) !== 'message') return
  await saveLead({ ...lead, warmedAt: undefined, nextFollowUp: today(), touches: (lead.touches ?? []).filter((t) => t.at !== lead.warmedAt) })
  refreshLead(leadId)
}

/** The message box: "Save draft" keeps the text, "I sent it" logs it and schedules a follow-up. Nothing is sent from here. */
export async function outreachMessageAction(leadId: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()
  const lead = await getLead(leadId)
  if (!lead) return { error: 'Lead not found.' }
  const text = str(form, 'text').slice(0, 2000)
  if (str(form, 'intent') !== 'sent') {
    await saveLead({ ...lead, draftMessage: text || undefined })
    refreshLead(leadId)
    return { ok: 'saved' }
  }
  if (!text) return { error: 'Write what you sent, so you can look back at it.' }
  const channel = str(form, 'channel')
  await saveLead({
    ...lead,
    draftMessage: undefined,
    touches: [...(lead.touches ?? []), { id: newId(), at: new Date().toISOString(), channel: TOUCH_CHANNELS.includes(channel) ? channel : undefined, text }].slice(-100),
    // Answering a reply puts them back to "waiting to hear back"; a booked call or sent proposal stays as it is
    stage: !lead.stage || lead.stage === 'to_contact' || lead.stage === 'replied' ? 'contacted' : lead.stage,
    nextFollowUp: addDays(today(), DAYS_BEFORE_NUDGE),
  })
  refreshLead(leadId)
  return { ok: 'saved' }
}

/** They wrote back: goes to the top of today's list */
export async function leadRepliedAction(leadId: string) {
  await requireAdmin()
  const lead = await getLead(leadId)
  if (!lead || lead.status !== 'new') return
  await saveLead({
    ...lead,
    stage: 'replied',
    draftMessage: undefined,
    nextFollowUp: today(),
    touches: [...(lead.touches ?? []), { id: newId(), at: new Date().toISOString(), text: 'They replied' }].slice(-100),
  })
  refreshLead(leadId)
}

export async function deleteTouchAction(leadId: string, touchId: string) {
  await requireAdmin()
  const lead = await getLead(leadId)
  if (!lead) return
  await saveLead({ ...lead, touches: (lead.touches ?? []).filter((t) => t.id !== touchId) })
  refresh(`/portal/admin/requests/${leadId}`)
}

/** Fill in details as you learn them (an email after a DM, a phone number…) */
export async function updateLeadDetailsAction(leadId: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()
  const lead = await getLead(leadId)
  if (!lead) return { error: 'Lead not found.' }
  const name = str(form, 'name').slice(0, 120)
  if (!name) return { error: 'Name is required.' }
  const email = str(form, 'email').toLowerCase().slice(0, 200)
  if (email && !/^\S+@\S+\.\S+$/.test(email)) return { error: 'That email doesn’t look right.' }
  const projectType = str(form, 'projectType')
  const need = str(form, 'problem').slice(0, 4000)
  const foundVia = str(form, 'foundVia')
  await saveLead({
    ...lead,
    data: {
      ...lead.data,
      name,
      email,
      company: str(form, 'company').slice(0, 160),
      phone: str(form, 'phone').slice(0, 40),
      currentWebsite: str(form, 'website').slice(0, 300),
      projectType: PROJECT_TYPE_LABELS[projectType] ? projectType : '',
      problem: need,
      description: need || lead.data.description,
    },
    foundVia: FOUND_VIA.includes(foundVia) ? foundVia : undefined,
    profileUrl: opt(form, 'profileUrl')?.slice(0, 300),
  })
  refresh('/portal/admin/requests', `/portal/admin/requests/${leadId}`)
  return { ok: 'saved' }
}

export async function deleteLeadAction(leadId: string) {
  await requireAdmin()
  await deleteLead(leadId)
  redirect('/portal/admin/requests')
}


/* ───────────── accounts & access ───────────── */

async function updateAccess(projectId: string, fn: (p: Project) => Project['access']) {
  const project = await getProject(projectId)
  if (!project) return null
  const next = await saveProject({ ...project, access: fn(project) })
  refresh(`/portal/admin/projects/${projectId}`, `/portal/projects/${projectId}`, '/portal')
  return next
}

export async function addAccessAction(projectId: string, form: FormData) {
  await requireAdmin()
  const key = str(form, 'key')
  const custom = str(form, 'customName')
  const svc = ACCESS_BY_KEY[key]
  if (!svc && !custom) return
  await updateAccess(projectId, (p) => [...(p.access ?? []), newAccessItem(svc ? key : 'custom', svc ? svc.name : custom.slice(0, 80))])
}

export async function suggestAccessAction(projectId: string) {
  await requireAdmin()
  await updateAccess(projectId, (p) => {
    if (!p.brief) return p.access
    const have = new Set((p.access ?? []).map((a) => a.key))
    return [...(p.access ?? []), ...suggestAccess(p.brief).filter((k) => !have.has(k)).map((k) => newAccessItem(k, ACCESS_BY_KEY[k].name))]
  })
}

export async function setAccessStatusAction(projectId: string, itemId: string, status: AccessStatus) {
  await requireAdmin()
  const now = new Date().toISOString()
  const project = await updateAccess(projectId, (p) =>
    (p.access ?? []).map((a) =>
      a.id === itemId
        ? {
            ...a,
            status,
            confirmedAt: status === 'confirmed' ? now : a.confirmedAt,
            removedAt: status === 'removed' ? now : undefined,
            invitedAt: status === 'todo' ? undefined : a.invitedAt,
          }
        : a
    )
  )
  const item = project?.access?.find((a) => a.id === itemId)
  if (project && item && (status === 'confirmed' || status === 'removed')) {
    await logActivity({
      clientId: project.clientId,
      projectId,
      actor: 'admin',
      text: status === 'confirmed' ? `Felipe confirmed access to ${item.name}` : `Felipe removed his access to ${item.name}`,
    })
  }
}

export async function deleteAccessAction(projectId: string, itemId: string) {
  await requireAdmin()
  await updateAccess(projectId, (p) => (p.access ?? []).filter((a) => a.id !== itemId))
}

export async function saveAccessDetailsAction(projectId: string, itemId: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()
  const note = String(form.get('note') ?? '').trim().slice(0, 500) || undefined
  const recordsText = String(form.get('records') ?? '')
  const records = parseRecords(recordsText)
  if (recordsText.trim() && !records.length) return { error: 'Use one record per line: TYPE NAME VALUE (e.g. A @ 76.76.21.21)' }
  await updateAccess(projectId, (p) => (p.access ?? []).map((a) => (a.id === itemId ? { ...a, note, records: records.length ? records : undefined } : a)))
  return { ok: 'saved' }
}

/** Launch handoff: tells the client they own everything and Felipe has stepped out. */
export async function sendHandoffSummaryAction(projectId: string) {
  await requireAdmin()
  const project = await getProject(projectId)
  if (!project) return
  const client = await getClient(project.clientId)
  if (!client) return
  const items = project.access ?? []
  const lines = items.map((a) => `• ${a.name}: ${a.status === 'removed' ? 'Felipe’s access removed' : 'Felipe still has access (ask any time to remove it)'}`)
  await sendEmail(
    client.email,
    `Handoff: you own all your accounts for ${project.name}`,
    `Hi ${client.name.split(' ')[0]},\n\nThanks again for working with me on ${project.name}. A quick handoff note so you know everything is in your hands:\n\nYou are the owner of every account used for your site. I only ever had my own limited login, never your passwords.\n\n${lines.join('\n') || '• No outside accounts were needed.'}\n\nIf you ever want help again, just send a message in your portal.`,
    `${await siteOrigin()}/portal/projects/${projectId}#access`
  )
  await saveProject({ ...project, handoffSentAt: new Date().toISOString() })
  await logActivity({ clientId: client.id, projectId, actor: 'admin', text: 'Handoff summary sent: you own all your accounts' })
  refresh(`/portal/admin/projects/${projectId}`, `/portal/projects/${projectId}`)
}

/* ───────────── monthly care plans ───────────── */

export async function saveCarePlanAction(projectId: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()
  const project = await getProject(projectId)
  if (!project) return { error: 'Project not found.' }
  const amount = Math.round(Number(str(form, 'amount').replace(/[$,\s]/g, '') || 0) * 100)
  if (!Number.isFinite(amount) || amount < 0) return { error: 'Enter the monthly price, e.g. 150.' }
  const billingDay = Math.min(28, Math.max(1, Math.round(Number(str(form, 'billingDay')) || 1)))
  const includes = str(form, 'includes').split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 12).map((l) => l.slice(0, 160))
  const active = form.get('active') === 'on'
  if (active && !amount) return { error: 'Add a monthly price before turning billing on.' }
  const was = project.carePlan
  await saveProject({
    ...project,
    carePlan: {
      active, amount, billingDay, includes, lastBilled: was?.lastBilled, startedAt: was?.startedAt ?? new Date().toISOString(),
      autopay: was?.autopay, autopayError: was?.autopayError,
      // Switching on (or changing the day) starts automatic billing on the next billing day, never retroactively
      startsFrom: active && (!was?.active || was.billingDay !== billingDay) ? firstBillingMonth(billingDay) : was?.startsFrom,
    },
  })
  if (active && !was?.active) {
    await logActivity({ clientId: project.clientId, projectId, actor: 'admin', text: `Monthly care plan started (${money(amount)}/month)` })
  }
  refresh(`/portal/admin/projects/${projectId}`, `/portal/projects/${projectId}`)
  return { ok: 'Saved' }
}

export async function removeCarePlanAction(projectId: string) {
  await requireAdmin()
  const project = await getProject(projectId)
  if (!project) return
  await disableAutopay(projectId) // also removes the saved card from Stripe
  await saveProject({ ...project, carePlan: undefined })
  refresh(`/portal/admin/projects/${projectId}`, `/portal/projects/${projectId}`)
}

export async function startCarePlanAction(projectId: string) {
  await requireAdmin()
  const project = await getProject(projectId)
  if (!project || project.carePlan) return
  await saveProject({
    ...project,
    carePlan: { active: false, amount: 0, billingDay: 1, includes: CARE_DEFAULT_INCLUDES, startedAt: new Date().toISOString() },
  })
  refresh(`/portal/admin/projects/${projectId}`)
}

/** Sends this month's care-plan invoice right away (only once per month). */
export async function billCareNowAction(projectId: string) {
  await requireAdmin()
  const inv = await billCarePlan(projectId, await siteOrigin())
  if (inv) redirect(`/portal/admin/invoices/${inv.id}`)
  refresh(`/portal/admin/projects/${projectId}`)
}
