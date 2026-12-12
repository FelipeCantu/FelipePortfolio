import Link from 'next/link'
import { FiArrowLeft } from 'react-icons/fi'
import { PageHeader, Panel } from '@/components/portal/ui'
import StateForm from '@/components/portal/admin/StateForm'
import { PROJECT_TYPES } from '@/lib/portal/intake'
import { FOUND_VIA, LEAD_STAGES, STAGE_ORDER, TOUCH_CHANNELS, today } from '@/lib/portal/outreach'
import { addLeadAction } from '@/app/portal/admin/actions'

export const metadata = { title: 'Add a lead' }

export default function AddLeadPage() {
  return (
    <div className="grid gap-6">
      <Link href="/portal/admin/requests?show=outreach" className="btn btn-ghost btn-sm w-fit !pl-2">
        <FiArrowLeft aria-hidden="true" /> Leads
      </Link>
      <PageHeader eyebrow="Leads" title="Add someone you reached out to">
        A business or person you&apos;ve contacted, or plan to. Only the name is required; fill in the rest as you learn it. Nothing is sent to them.
      </PageHeader>

      <Panel title="Lead">
        <StateForm action={addLeadAction} submitLabel="Add lead">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-small text-muted">Name or business<input name="name" required placeholder="e.g. Maria Lopez" className="field mt-1" /></label>
            <label className="text-small text-muted">Company <span className="text-subtle">(optional)</span><input name="company" placeholder="e.g. Lopez Bakery" className="field mt-1" /></label>
            <label className="text-small text-muted">Email <span className="text-subtle">(needed later to make them a client)</span><input name="email" type="email" className="field mt-1" /></label>
            <label className="text-small text-muted">Phone<input name="phone" type="tel" className="field mt-1" /></label>
            <label className="text-small text-muted">Their website<input name="website" type="url" inputMode="url" placeholder="https://" className="field mt-1" /></label>
            <label className="text-small text-muted">Profile link <span className="text-subtle">(Instagram, Facebook, LinkedIn…)</span><input name="profileUrl" type="url" inputMode="url" placeholder="https://" className="field mt-1" /></label>
            <label className="text-small text-muted">
              Where you found them
              <select name="foundVia" defaultValue="" className="field mt-1">
                <option value="">—</option>
                {FOUND_VIA.map((f) => <option key={f}>{f}</option>)}
              </select>
            </label>
            <label className="text-small text-muted">
              What they might need
              <select name="projectType" defaultValue="" className="field mt-1">
                <option value="">Not sure yet</option>
                {PROJECT_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
            </label>
          </div>
          <label className="text-small text-muted">
            Why they could use your help
            <textarea name="problem" rows={2} placeholder="e.g. Site is slow and not mobile-friendly; no online booking" className="field mt-1 !min-h-[4rem]" />
          </label>

          <fieldset className="grid gap-3 rounded-control border border-line/15 p-4">
            <legend className="px-1 text-small font-semibold text-fg">Follow-up</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-small text-muted">
                Where things stand
                <select name="stage" defaultValue="to_contact" className="field mt-1">
                  {STAGE_ORDER.map((s) => <option key={s} value={s}>{LEAD_STAGES[s].label} · {LEAD_STAGES[s].hint}</option>)}
                </select>
              </label>
              <label className="text-small text-muted">Next follow-up<input name="nextFollowUp" type="date" defaultValue={today()} className="field mt-1" /></label>
            </div>
            <div className="grid gap-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
              <label className="text-small text-muted">
                Already reached out by
                <select name="channel" defaultValue="" className="field mt-1">
                  <option value="">—</option>
                  {TOUCH_CHANNELS.map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label className="text-small text-muted">Note <span className="text-subtle">(optional, starts their history)</span><input name="note" placeholder="e.g. Sent a DM about their broken booking page" className="field mt-1" /></label>
            </div>
          </fieldset>
        </StateForm>
      </Panel>
    </div>
  )
}
