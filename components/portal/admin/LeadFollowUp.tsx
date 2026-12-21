import { FiTrash2 } from 'react-icons/fi'
import { Badge, Panel } from '@/components/portal/ui'
import StateForm from '@/components/portal/admin/StateForm'
import { fmtDate, timeAgo } from '@/lib/portal/format'
import { FOLLOW_UP_IN, LEAD_STAGES, STAGE_ORDER, TOUCH_CHANNELS, followUpLabel } from '@/lib/portal/outreach'
import { deleteTouchAction, logTouchAction, saveFollowUpAction } from '@/app/portal/admin/actions'
import type { Lead } from '@/lib/portal/types'
import ConfirmButton from '@/components/portal/ConfirmButton'

/** Stage, next follow-up date and a log of every time Felipe reached out. */
export default function LeadFollowUp({ lead }: { lead: Lead }) {
  const open = lead.status === 'new'
  const due = followUpLabel(lead)
  const touches = [...(lead.touches ?? [])].reverse()

  return (
    <Panel
      title="Follow-up"
      id="follow-up"
      action={open && due ? <Badge tone={due.tone}>{due.text}</Badge> : undefined}
    >
      {open && (
        <>
          <p className="mb-3 text-small text-muted">Reached out? Log it here and pick when to check back. It shows up under &ldquo;Follow up today&rdquo; and on your dashboard on that day.</p>
          <StateForm action={logTouchAction.bind(null, lead.id)} submitLabel="Log it" resetOnOk className="grid gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-small text-muted">
                How
                <select name="channel" defaultValue="Email" className="field mt-1">
                  {TOUCH_CHANNELS.map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label className="text-small text-muted">
                Next follow-up
                <select name="followUpIn" defaultValue="7" className="field mt-1">
                  {FOLLOW_UP_IN.map((o) => <option key={o.days} value={o.days}>{o.label}</option>)}
                </select>
              </label>
            </div>
            <label className="text-small text-muted">
              What happened
              <textarea name="text" rows={2} placeholder="e.g. Sent my intro email with 3 quick ideas for their site" className="field mt-1 !min-h-[4rem]" />
            </label>
            <label className="text-small text-muted">
              Move to
              <select name="stage" defaultValue="" className="field mt-1">
                <option value="">Keep as {lead.stage ? LEAD_STAGES[lead.stage].label : 'is'}{!lead.stage || lead.stage === 'to_contact' ? ' (→ Contacted)' : ''}</option>
                {STAGE_ORDER.map((s) => <option key={s} value={s}>{LEAD_STAGES[s].label}</option>)}
              </select>
            </label>
          </StateForm>

          <details className="mt-4 border-t border-line/10 pt-3">
            <summary className="cursor-pointer text-small text-accent-light">Change stage or date without logging</summary>
            <StateForm action={saveFollowUpAction.bind(null, lead.id)} className="mt-3 grid gap-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-small text-muted">
                  Stage
                  <select name="stage" defaultValue={lead.stage ?? 'to_contact'} className="field mt-1">
                    {STAGE_ORDER.map((s) => <option key={s} value={s}>{LEAD_STAGES[s].label}</option>)}
                  </select>
                </label>
                <label className="text-small text-muted">Next follow-up<input name="nextFollowUp" type="date" defaultValue={lead.nextFollowUp} className="field mt-1" /></label>
              </div>
              <p className="-mt-1 text-[0.75rem] text-subtle">Clear the date to stop reminders.</p>
            </StateForm>
          </details>
        </>
      )}

      {touches.length > 0 ? (
        <ol className={`grid gap-3 ${open ? 'mt-4 border-t border-line/10 pt-4' : ''}`}>
          {touches.map((t) => (
            <li key={t.id} className="group flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-accent-light" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-small text-fg [overflow-wrap:anywhere]">{t.text}</span>
                <span className="block text-[0.75rem] text-subtle" title={fmtDate(t.at)}>{[t.channel, timeAgo(t.at)].filter(Boolean).join(' · ')}</span>
              </span>
              {open && (
                <form action={deleteTouchAction.bind(null, lead.id, t.id)}>
                  <ConfirmButton className="btn btn-ghost btn-sm !min-h-0 !p-1.5 opacity-60 hover:opacity-100" aria-label="Delete this note"><FiTrash2 aria-hidden="true" /></ConfirmButton>
                </form>
              )}
            </li>
          ))}
        </ol>
      ) : (
        !open && <p className="text-small text-muted">No follow-ups were logged.</p>
      )}
    </Panel>
  )
}
