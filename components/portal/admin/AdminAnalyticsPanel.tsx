import Link from 'next/link'
import { FiBarChart2, FiExternalLink, FiRefreshCw, FiTrash2 } from 'react-icons/fi'
import { Badge, Panel } from '@/components/portal/ui'
import StateForm from '@/components/portal/admin/StateForm'
import CopyButton from '@/components/portal/CopyButton'
import { fmtDate } from '@/lib/portal/format'
import { serviceAccountEmail } from '@/lib/portal/analytics'
import { checkAnalyticsAction, removeAnalyticsAction, saveAnalyticsAction } from '@/app/portal/admin/more-actions'
import type { Project } from '@/lib/portal/types'
import ConfirmButton from '@/components/portal/ConfirmButton'

/**
 * Connects the client's Google Analytics (or Firebase Analytics) property so their project
 * page shows "Your website, last 30 days". Clients only see it while their care plan is active.
 */
export default function AdminAnalyticsPanel({ project }: { project: Project }) {
  const email = serviceAccountEmail()
  const a = project.analytics
  const careOn = !!project.carePlan?.active
  const check = a?.lastCheck
  const title = <span className="flex items-center gap-2"><FiBarChart2 aria-hidden="true" /> Website stats</span>

  return (
    <Panel
      title={title}
      id="analytics"
      action={a ? <Badge tone={check?.ok ? (careOn ? 'success' : 'neutral') : 'warning'}>{check?.ok ? (careOn ? 'Client sees stats' : 'Connected (care plan off)') : 'Needs attention'}</Badge> : undefined}
    >
      <p className="mb-3 text-small text-muted">
        Shows the client a simple monthly summary from their Google Analytics (Firebase projects count too): visitors, top pages, where visitors come from and the links they click.
        {' '}Visible to the client only while their care plan is active.
      </p>

      {!email ? (
        <p className="rounded-control border border-warning/30 bg-warning/10 px-3 py-2 text-small text-muted">
          One-time setup needed: add <code className="text-fg">GA_SERVICE_ACCOUNT</code> in Vercel, then redeploy. The steps are in <code className="text-fg">CLIENT_PORTAL.md</code> under “Website stats”.
        </p>
      ) : (
        <div className="mb-4 rounded-control border border-line/15 bg-bg/40 px-3 py-2.5 text-small text-muted">
          <p className="mb-1.5">In the client’s Google Analytics: <strong className="text-fg">Admin → Property access management → +</strong>, add this email as a <strong className="text-fg">Viewer</strong>:</p>
          <p className="flex flex-wrap items-center gap-2">
            <code className="break-all text-fg">{email}</code>
            <CopyButton value={email} label="service account email" />
          </p>
        </div>
      )}

      {check && (
        <p className={`mb-3 text-small ${check.ok ? 'text-success' : 'text-warning'}`} role="status">
          {check.message} <span className="text-subtle">(checked {fmtDate(check.at)})</span>
        </p>
      )}

      <StateForm action={saveAnalyticsAction.bind(null, project.id)} submitLabel={a ? 'Save & check' : 'Connect & check'} pendingLabel="Checking with Google…" okLabel="Connected">
        <label className="text-small text-muted">
          Google Analytics property ID
          <input name="propertyId" defaultValue={a?.propertyId ?? ''} placeholder="e.g. 412345678" inputMode="numeric" className="field mt-1" />
          <span className="mt-1 block text-[0.8rem] text-subtle">Admin → Property details → Property ID. You can also paste the Analytics page URL.</span>
        </label>
      </StateForm>

      {a && (
        <div className="mt-3 flex flex-wrap gap-2 border-t border-line/10 pt-3">
          {check?.ok && (
            <Link href={`/portal/admin/projects/${project.id}/stats`} className="btn btn-secondary btn-sm"><FiExternalLink aria-hidden="true" /> Open full stats</Link>
          )}
          <form action={checkAnalyticsAction.bind(null, project.id)}>
            <button className="btn btn-ghost btn-sm"><FiRefreshCw aria-hidden="true" /> Check again</button>
          </form>
          <form action={removeAnalyticsAction.bind(null, project.id)}>
            <ConfirmButton className="btn btn-ghost btn-sm text-danger"><FiTrash2 aria-hidden="true" /> Disconnect</ConfirmButton>
          </form>
        </div>
      )}
    </Panel>
  )
}
