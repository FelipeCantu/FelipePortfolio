import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FiArchive, FiArrowLeft, FiArrowRight, FiMail, FiMessageSquare, FiPhone, FiRotateCcw, FiTrash2 } from 'react-icons/fi'
import { getClientByEmail, getLead } from '@/lib/portal/db'
import { PROJECT_TYPE_LABELS, clientTasksFor, taskHint } from '@/lib/portal/intake'
import { fmtDate } from '@/lib/portal/format'
import { emailEnabled } from '@/lib/portal/notify'
import { Badge, PageHeader, Panel } from '@/components/portal/ui'
import BriefView from '@/components/portal/BriefView'
import CredentialForm from '@/components/portal/admin/CredentialForm'
import OutreachCard from '@/components/portal/admin/OutreachCard'
import LeadFollowUp from '@/components/portal/admin/LeadFollowUp'
import StateForm from '@/components/portal/admin/StateForm'
import { PROJECT_TYPES } from '@/lib/portal/intake'
import { FOUND_VIA, LEAD_STAGES, outreachStep } from '@/lib/portal/outreach'
import { convertLeadAction, deleteLeadAction, setLeadStatusAction, updateLeadDetailsAction } from '@/app/portal/admin/actions'
import ConfirmButton from '@/components/portal/ConfirmButton'

export const metadata = { title: 'Request' }

export default async function RequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const lead = await getLead(id)
  if (!lead) notFound()
  const d = lead.data
  const existing = d.email ? await getClientByEmail(d.email) : null
  const outreach = lead.source === 'outreach'
  const type = lead.source === 'anakupto' && d.projectType === 'audit' ? 'Band Site Check' : PROJECT_TYPE_LABELS[d.projectType] ?? 'Project'
  const suggestedName = d.company ? `${d.company} ${d.projectType === 'web-app' ? 'web app' : d.projectType === 'mobile' ? 'app' : d.projectType === 'ecommerce' ? 'online store' : d.projectType === 'design' ? 'design' : d.projectType === 'audit' ? (lead.source === 'anakupto' ? 'band site check' : 'website audit') : 'website'}` : `${d.name.split(' ')[0]}'s ${type.toLowerCase()}`
  const tasks = clientTasksFor(d)

  return (
    <div className="grid gap-6">
      <Link href={`/portal/admin/requests${outreach ? '?show=outreach' : ''}`} className="btn btn-ghost btn-sm w-fit !pl-2">
        <FiArrowLeft aria-hidden="true" /> All leads
      </Link>
      <PageHeader
        eyebrow={`${outreach ? 'Added by you' : 'Request'} · ${fmtDate(lead.createdAt)}`}
        title={`${d.name}${d.company ? ` · ${d.company}` : ''}`}
        action={
          <div className="flex flex-wrap gap-2">
            {d.email && <a href={`mailto:${d.email}`} className="btn btn-secondary btn-sm"><FiMail aria-hidden="true" /> Email</a>}
            {d.phone && <a href={`sms:${d.phone}`} className="btn btn-secondary btn-sm"><FiMessageSquare aria-hidden="true" /> Text</a>}
            {d.phone && <a href={`tel:${d.phone}`} className="btn btn-secondary btn-sm"><FiPhone aria-hidden="true" /> Call</a>}
          </div>
        }
      >
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {lead.partial && <Badge tone="warning">Unfinished</Badge>}
          {lead.stage && lead.status === 'new' && <Badge tone={LEAD_STAGES[lead.stage].tone}>{LEAD_STAGES[lead.stage].label}</Badge>}
          <Badge tone={lead.status === 'new' ? 'warning' : lead.status === 'converted' ? 'success' : 'muted'}>{lead.status === 'new' ? 'New' : lead.status === 'converted' ? 'Converted' : 'Archived'}</Badge>
          <span className="text-small">
            {[
              PROJECT_TYPE_LABELS[d.projectType] && type,
              d.budget,
              d.timeline,
              d.contactMethod && `prefers ${d.contactMethod.toLowerCase()}`,
              lead.source === 'anakupto' && 'from Anakupto',
              outreach && 'my outreach',
            ].filter(Boolean).join(' · ')}
          </span>
        </span>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        {outreach ? (
          <Panel title="About them" className="self-start">
            <dl className="grid gap-3 text-small sm:grid-cols-2">
              {[
                ['Email', d.email || 'Not added yet'],
                ['Phone', d.phone],
                ['Website', d.currentWebsite && <a href={d.currentWebsite} target="_blank" rel="noopener noreferrer" className="text-accent-light [overflow-wrap:anywhere]">{d.currentWebsite}</a>],
                ['Profile', lead.profileUrl && <a href={lead.profileUrl} target="_blank" rel="noopener noreferrer" className="text-accent-light [overflow-wrap:anywhere]">{lead.profileUrl}</a>],
                ['Found via', lead.foundVia],
                ['Might need', PROJECT_TYPE_LABELS[d.projectType]],
              ].filter(([, v]) => v).map(([k, v]) => (
                <div key={String(k)}><dt className="text-subtle">{k}</dt><dd className="text-fg">{v}</dd></div>
              ))}
            </dl>
            {d.problem && <p className="mt-4 whitespace-pre-line text-small text-fg"><span className="block text-subtle">Why they could use your help</span>{d.problem}</p>}
            {lead.status !== 'converted' && (
              <details className="mt-5 border-t border-line/10 pt-3">
                <summary className="cursor-pointer text-small text-accent-light">Edit details</summary>
                <StateForm action={updateLeadDetailsAction.bind(null, id)} className="mt-3 grid gap-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="text-small text-muted">Name<input name="name" required defaultValue={d.name} className="field mt-1" /></label>
                    <label className="text-small text-muted">Company<input name="company" defaultValue={d.company} className="field mt-1" /></label>
                    <label className="text-small text-muted">Email<input name="email" type="email" defaultValue={d.email} className="field mt-1" /></label>
                    <label className="text-small text-muted">Phone<input name="phone" type="tel" defaultValue={d.phone} className="field mt-1" /></label>
                    <label className="text-small text-muted">Website<input name="website" type="url" defaultValue={d.currentWebsite} className="field mt-1" /></label>
                    <label className="text-small text-muted">Profile link<input name="profileUrl" type="url" defaultValue={lead.profileUrl} className="field mt-1" /></label>
                    <label className="text-small text-muted">
                      Found via
                      <select name="foundVia" defaultValue={lead.foundVia ?? ''} className="field mt-1">
                        <option value="">—</option>
                        {FOUND_VIA.map((f) => <option key={f}>{f}</option>)}
                      </select>
                    </label>
                    <label className="text-small text-muted">
                      Might need
                      <select name="projectType" defaultValue={d.projectType} className="field mt-1">
                        <option value="">Not sure yet</option>
                        {PROJECT_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                      </select>
                    </label>
                  </div>
                  <label className="text-small text-muted">Why they could use your help<textarea name="problem" rows={2} defaultValue={d.problem} className="field mt-1 !min-h-[4rem]" /></label>
                </StateForm>
              </details>
            )}
          </Panel>
        ) : (
        <Panel title="What they told you" className="self-start">
          {lead.partial && (
            <p className="mb-4 rounded-control border border-warning/30 bg-warning/10 px-3 py-2 text-small text-muted">
              They didn&apos;t finish the form{lead.updatedAt ? ` (last saved ${fmtDate(lead.updatedAt)})` : ''}. Everything they answered up to then is below, so a short personal follow-up is worth sending.
            </p>
          )}
          <BriefView data={d} />
        </Panel>
        )}

        <div className="grid content-start gap-6">
          {outreachStep(lead) && <Panel title="Next step"><OutreachCard lead={lead} /></Panel>}
          <LeadFollowUp lead={lead} />

          <Panel title={lead.status === 'converted' ? 'Became a client' : outreach ? 'They said yes? Make them a client' : 'Start the project'}>
            {lead.status !== 'converted' && d.projectType === 'audit' && (
              <p className="mb-3 rounded-control border border-accent-light/30 bg-accent/[0.08] px-3 py-2 text-small text-muted">
                Free {lead.source === 'anakupto' ? 'band site check' : 'audit'}: create the client and project here (no price needed), then share the video on the project&apos;s Files (upload it, or paste a Loom or YouTube link). They get an email to watch it in their portal, and you can send a proposal for the fixes from the same project.
              </p>
            )}
            {lead.status !== 'converted' && (
              <p className="mb-4 text-small text-muted">
                {existing
                  ? `${existing.name} already has a portal account, so the project will be added to it.`
                  : `Creates their portal account and a project with milestones${outreach ? '' : ', the brief'} and a checklist of what you need from them. Tick the box below to email their portal invite.${outreach && !d.email ? ' You’ll need their email for this.' : ''}`}
              </p>
            )}
              <CredentialForm
                action={convertLeadAction.bind(null, id)}
                submitLabel={existing ? 'Create project' : 'Create client & project'}
                emailEnabled={emailEnabled()}
                inviteLabel={existing ? 'Email them about the new project' : 'Email the portal invite to the client'}
                closed={
                  lead.status === 'converted' && lead.projectId ? (
                    <div>
                      <p className="text-small text-muted">This request became a project {lead.convertedAt ? fmtDate(lead.convertedAt) : ''}.</p>
                      <Link href={`/portal/admin/projects/${lead.projectId}`} className="btn btn-primary btn-sm mt-3">Open project <FiArrowRight aria-hidden="true" /></Link>
                    </div>
                  ) : undefined
                }
              >
                <div className="grid gap-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="text-small text-muted">Name<input name="name" required defaultValue={existing?.name ?? d.name} className="field mt-1" /></label>
                    <label className="text-small text-muted">Email<input name="email" type="email" required defaultValue={d.email} className="field mt-1" /></label>
                  </div>
                  <label className="text-small text-muted">Company<input name="company" defaultValue={d.company} className="field mt-1" /></label>
                  <label className="text-small text-muted">Project name<input name="projectName" required defaultValue={suggestedName} className="field mt-1" /></label>
                  <label className="text-small text-muted">
                    {d.projectType === 'care' ? 'Monthly care plan price ($, optional)' : 'Project price ($, optional)'}
                    <input name="price" inputMode="decimal" placeholder={d.budget ? `They said: ${d.budget}` : 'e.g. 4800'} className="field mt-1" />
                  </label>
                  <details className="rounded-control border border-line/10 p-3.5">
                    <summary className="cursor-pointer text-small text-fg">“Needed from you” checklist <span className="text-subtle">· {tasks.length} picked from their answers</span></summary>
                    <fieldset className="mt-3 grid gap-1.5">
                      <legend className="sr-only">“Needed from you” checklist</legend>
                      <p className="mb-1 text-[0.75rem] text-subtle">Based on their answers. Each comes with a plain-English “how to” for the client. Untick anything that doesn&apos;t apply.</p>
                      {tasks.map((t) => (
                        <label key={t} className="flex items-start gap-2 text-small text-fg">
                          <input type="checkbox" name="task" value={t} defaultChecked className="mt-1 h-4 w-4 flex-shrink-0 accent-[rgb(var(--c-accent))]" />
                          <span>
                            {t}
                            {taskHint(t) && <span className="block text-[0.72rem] leading-snug text-subtle">Client sees: {taskHint(t)}</span>}
                          </span>
                        </label>
                      ))}
                      <textarea name="extraTasks" rows={2} placeholder="Add more, one per line" className="field mt-1 !min-h-[4rem] text-small" aria-label="Extra requests, one per line" />
                    </fieldset>
                  </details>
                </div>
              </CredentialForm>
          </Panel>

          <Panel title="Manage">
            <div className="flex flex-wrap gap-2">
              {lead.status === 'new' && (
                <form action={setLeadStatusAction.bind(null, id, 'archived')}>
                  <button className="btn btn-secondary btn-sm"><FiArchive aria-hidden="true" /> Archive (not interested)</button>
                </form>
              )}
              {lead.status === 'archived' && (
                <form action={setLeadStatusAction.bind(null, id, 'new')}>
                  <button className="btn btn-secondary btn-sm"><FiRotateCcw aria-hidden="true" /> Move back to New</button>
                </form>
              )}
              <form action={deleteLeadAction.bind(null, id)}>
                <ConfirmButton className="btn btn-ghost btn-sm hover:!text-danger"><FiTrash2 aria-hidden="true" /> Delete</ConfirmButton>
              </form>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}
