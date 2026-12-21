import Link from 'next/link'
import { FiArrowDownRight, FiArrowUpRight, FiBarChart2, FiMinus } from 'react-icons/fi'
import { Panel } from '@/components/portal/ui'
import { cardStats } from '@/lib/portal/analytics'
import type { Client, Project } from '@/lib/portal/types'

const n = (v: number) => v.toLocaleString('en-US')
const cash = (v: number, currency: string) => new Intl.NumberFormat('en-US', { style: 'currency', currency: currency || 'USD', maximumFractionDigits: 0 }).format(v)

/**
 * One row per care-plan site: visitors in the last 30 days and the change, leads and sales.
 * A drop of 30% or more is flagged, so Felipe can check on the site before the client notices.
 * Uses the same 6-hour cache as the client card; streamed in so the dashboard never waits on Google.
 */
export default async function AdminSiteStatsOverview({ items }: { items: { project: Project; client: Client }[] }) {
  if (!items.length) return null
  const rows = await Promise.all(items.map(async (x) => ({ ...x, stats: x.project.analytics ? await cardStats(x.project) : null })))

  return (
    <Panel title={<span className="flex items-center gap-2"><FiBarChart2 aria-hidden="true" /> Care-plan websites · last 30 days</span>}>
      <ul className="-my-2 divide-y divide-line/10">
        {rows.map(({ project: p, client: c, stats: s }) => {
          const change = s?.visitorsBefore ? Math.round(((s.visitors - s.visitorsBefore) / s.visitorsBefore) * 100) : null
          const drop = change !== null && change <= -30
          const Icon = change === null || change === 0 ? FiMinus : change > 0 ? FiArrowUpRight : FiArrowDownRight
          const href = p.analytics ? `/portal/admin/projects/${p.id}/stats` : `/portal/admin/projects/${p.id}#analytics`
          return (
            <li key={p.id}>
              <Link href={href} className="group flex flex-wrap items-center gap-x-4 gap-y-1 py-3 no-underline">
                <span className="min-w-0 flex-1 basis-full sm:basis-0">
                  <span className="block truncate font-medium text-fg">{c.name}</span>
                  <span className="block truncate text-[0.8rem] text-subtle">{p.name}{p.carePlan?.active ? '' : ' · care plan off'}</span>
                </span>
                {!p.analytics ? (
                  <span className="text-small text-accent-light group-hover:underline">Connect stats</span>
                ) : !s ? (
                  <span className="text-small text-warning">Couldn’t load: check the connection</span>
                ) : (
                  <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-small tabular-nums">
                    <span className="text-fg"><strong>{n(s.visitors)}</strong> <span className="text-subtle">visitors</span></span>
                    <span className={`flex items-center gap-0.5 ${drop ? 'font-semibold text-warning' : change && change > 0 ? 'text-success' : 'text-muted'}`}>
                      <Icon aria-hidden="true" />{change === null ? 'new' : `${Math.abs(change)}%`}{drop ? ' drop' : ''}
                    </span>
                    {s.keyEvents > 0 && <span className="text-muted">{n(s.keyEvents)} leads</span>}
                    {s.revenue > 0 && <span className="text-muted">{cash(s.revenue, s.currency)} sales</span>}
                  </span>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}
