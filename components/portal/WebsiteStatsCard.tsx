import Link from 'next/link'
import { FiArrowDownRight, FiArrowRight, FiArrowUpRight, FiBarChart2, FiMinus } from 'react-icons/fi'
import { Panel } from '@/components/portal/ui'
import { fmtDate } from '@/lib/portal/format'
import { websiteStatsFor } from '@/lib/portal/analytics'
import type { Project } from '@/lib/portal/types'

const n = (v: number) => v.toLocaleString('en-US')

/**
 * "Your website, last 30 days" for care-plan clients. Server component: renders nothing
 * unless the plan is active and a Google Analytics property is connected and readable.
 */
export default async function WebsiteStatsCard({ project }: { project: Project }) {
  const s = await websiteStatsFor(project)
  if (!s) return null

  const change = s.visitorsBefore ? Math.round(((s.visitors - s.visitorsBefore) / s.visitorsBefore) * 100) : null
  const Trend = change === null || change === 0 ? FiMinus : change > 0 ? FiArrowUpRight : FiArrowDownRight
  const trendTone = change === null || change === 0 ? 'text-muted' : change > 0 ? 'text-success' : 'text-warning'
  const maxViews = Math.max(1, ...s.topPages.map((p) => p.views))

  return (
    <Panel
      id="website-stats"
      title={<span className="flex items-center gap-2"><FiBarChart2 aria-hidden="true" /> Your website, last 30 days</span>}
      action={
        <Link href={`/portal/projects/${project.id}/stats`} className="btn btn-secondary btn-sm">
          See all stats <FiArrowRight aria-hidden="true" />
        </Link>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-control border border-line/15 bg-bg/40 p-4">
          <p className="text-[0.8rem] font-medium text-subtle">Visitors</p>
          <p className="mt-1 font-display text-3xl font-bold tracking-tight text-fg">{n(s.visitors)}</p>
          <p className={`mt-1 flex items-center gap-1 text-small ${trendTone}`}>
            <Trend aria-hidden="true" />
            {change === null ? 'First month of numbers' : change === 0 ? 'Same as the 30 days before' : `${Math.abs(change)}% ${change > 0 ? 'more' : 'fewer'} than the 30 days before`}
          </p>
        </div>
        <div className="rounded-control border border-line/15 bg-bg/40 p-4">
          <p className="text-[0.8rem] font-medium text-subtle">Pages viewed</p>
          <p className="mt-1 font-display text-3xl font-bold tracking-tight text-fg">{n(s.pageViews)}</p>
          <p className="mt-1 text-small text-muted">
            {s.visitors ? `About ${(s.pageViews / s.visitors).toFixed(1)} pages per visitor` : 'No visits yet'}
          </p>
        </div>
      </div>

      {(s.keyEvents > 0 || s.revenue > 0) && (
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-small text-muted">
          {s.keyEvents > 0 && <span><strong className="text-fg tabular-nums">{n(s.keyEvents)}</strong> leads &amp; actions (forms, calls, bookings)</span>}
          {s.revenue > 0 && (
            <span>
              <strong className="text-fg tabular-nums">{new Intl.NumberFormat('en-US', { style: 'currency', currency: s.currency || 'USD', maximumFractionDigits: 0 }).format(s.revenue)}</strong> in online sales ({n(s.orders)} orders)
            </span>
          )}
        </p>
      )}

      {s.topPages.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-2 text-small font-semibold text-fg">Most visited pages</h3>
          <ul className="grid gap-2">
            {s.topPages.map((p) => (
              <li key={p.path} className="grid gap-1">
                <span className="flex items-baseline justify-between gap-3 text-small">
                  <span className="truncate text-fg" title={p.path}>{p.title}</span>
                  <span className="flex-shrink-0 tabular-nums text-muted">{n(p.views)}</span>
                </span>
                <span className="h-1.5 overflow-hidden rounded-pill bg-line/10" aria-hidden="true">
                  <span className="block h-full rounded-pill bg-accent/70" style={{ width: `${Math.max(4, (p.views / maxViews) * 100)}%` }} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        {s.sources.length > 0 && (
          <div>
            <h3 className="mb-2 text-small font-semibold text-fg">How people found you</h3>
            <ul className="grid gap-1.5 text-small">
              {s.sources.slice(0, 5).map((x) => (
                <li key={x.label} className="flex justify-between gap-3"><span className="text-muted">{x.label}</span><span className="tabular-nums text-fg">{x.share}%</span></li>
              ))}
            </ul>
          </div>
        )}
        {s.devices.length > 0 && (
          <div>
            <h3 className="mb-2 text-small font-semibold text-fg">What they used</h3>
            <ul className="grid gap-1.5 text-small">
              {s.devices.map((x) => (
                <li key={x.label} className="flex justify-between gap-3"><span className="text-muted">{x.label}</span><span className="tabular-nums text-fg">{x.share}%</span></li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {s.linkClicks.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-2 text-small font-semibold text-fg">Links visitors clicked</h3>
          <ul className="flex flex-wrap gap-2">
            {s.linkClicks.map((l) => (
              <li key={l.label} className="rounded-pill border border-line/20 bg-white/[0.03] px-3 py-1 text-small text-muted">
                <span className="text-fg">{l.label}</span> · {n(l.clicks)}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-5 text-[0.8rem] text-subtle">
        {fmtDate(s.start, { month: 'short', day: 'numeric' })} – {fmtDate(s.end, { month: 'short', day: 'numeric' })}, from your Google Analytics, updated every few hours. Questions about the numbers? Just send Felipe a message.
      </p>
    </Panel>
  )
}
