import Link from 'next/link'
import { FiArrowDownRight, FiArrowUpRight, FiMinus } from 'react-icons/fi'
import { Panel } from '@/components/portal/ui'
import VisitorsChart from '@/components/portal/VisitorsChart'
import { fmtDate } from '@/lib/portal/format'
import { STATS_RANGES, type StatsDetail } from '@/lib/portal/analytics'

const n = (v: number) => v.toLocaleString('en-US')
const cash = (v: number, currency: string) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: currency || 'USD', maximumFractionDigits: v >= 1000 ? 0 : 2 }).format(v)
const duration = (s: number) => (s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`)

function Change({ now, before, label }: { now: number; before: number; label: string }) {
  if (!before) return <p className="mt-1 flex items-center gap-1 text-[0.8rem] text-muted"><FiMinus aria-hidden="true" /> No earlier numbers to compare</p>
  const pct = Math.round(((now - before) / before) * 100)
  const Icon = pct === 0 ? FiMinus : pct > 0 ? FiArrowUpRight : FiArrowDownRight
  return (
    <p className={`mt-1 flex items-center gap-1 text-[0.8rem] ${pct === 0 ? 'text-muted' : pct > 0 ? 'text-success' : 'text-warning'}`}>
      <Icon aria-hidden="true" /> {pct === 0 ? `Same as the ${label} before` : `${Math.abs(pct)}% ${pct > 0 ? 'up' : 'down'} vs the ${label} before`}
    </p>
  )
}

function Tile({ label, value, children }: { label: string; value: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="rounded-control border border-line/15 bg-bg/40 p-4">
      <p className="text-[0.8rem] font-medium text-subtle">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold tracking-tight text-fg tabular-nums">{value}</p>
      {children}
    </div>
  )
}

/** Labelled bars, longest first. Values are text next to the bar, never color-only. */
function Bars({ rows, empty }: { rows: { label: string; value: number; hint?: string; title?: string }[]; empty: string }) {
  if (!rows.length) return <p className="text-small text-muted">{empty}</p>
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <ul className="grid gap-2.5">
      {rows.map((r) => (
        <li key={r.label} className="grid gap-1">
          <span className="flex items-baseline justify-between gap-3 text-small">
            <span className="truncate text-fg" title={r.title ?? r.label}>{r.label}</span>
            <span className="flex-shrink-0 tabular-nums text-muted">{r.hint ?? n(r.value)}</span>
          </span>
          <span className="h-1.5 overflow-hidden rounded-pill bg-line/10" aria-hidden="true">
            <span className="block h-full rounded-pill bg-accent-light/70" style={{ width: `${Math.max(3, (r.value / max) * 100)}%` }} />
          </span>
        </li>
      ))}
    </ul>
  )
}

function List({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <ul className="grid gap-1.5 text-small">
      {rows.map((r) => (
        <li key={r.label} className="flex justify-between gap-3"><span className="truncate text-muted">{r.label}</span><span className="flex-shrink-0 tabular-nums text-fg">{r.value}</span></li>
      ))}
    </ul>
  )
}

/**
 * The full website stats page (client and admin share it). Everything comes from the
 * client's Google Analytics; sections that the site doesn't track are left out, or say
 * what would need setting up.
 */
export default function StatsReport({ s, live, basePath, audience }: { s: StatsDetail; live: number | null; basePath: string; audience: 'client' | 'admin' }) {
  const rangeLabel = STATS_RANGES.find((r) => r.key === s.range)?.label ?? '30 days'
  const sales = s.revenue > 0 || s.orders > 0 || s.products.length > 0
  const tracksActions = s.keyEvents > 0 || s.keyEventsBefore > 0 || s.actions.length > 0
  const returning = Math.max(0, s.visitors - s.newVisitors)

  return (
    <div className="grid gap-6">
      {/* One row of filters, above everything they scope */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Time range" className="flex flex-wrap gap-1.5">
          {STATS_RANGES.map((r) => (
            <Link
              key={r.key}
              href={`${basePath}?range=${r.key}`}
              aria-current={r.key === s.range ? 'page' : undefined}
              scroll={false}
              className={`rounded-pill border px-3.5 py-1.5 text-small font-medium no-underline transition-colors ${r.key === s.range ? 'border-accent-light/60 bg-accent/20 text-accent-light' : 'border-line/20 text-muted hover:border-line/40 hover:text-fg'}`}
            >
              {r.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-wrap items-center gap-3 text-[0.8rem] text-subtle">
          {live !== null && (
            <span className="flex items-center gap-1.5 rounded-pill border border-success/30 bg-success/10 px-3 py-1 text-small text-fg">
              <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
              {live === 0 ? 'No one on the site right now' : `${n(live)} ${live === 1 ? 'person' : 'people'} on the site right now`}
            </span>
          )}
          <span>{fmtDate(s.start, { month: 'short', day: 'numeric', year: 'numeric' })} – {fmtDate(s.end, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="Visitors" value={n(s.visitors)}><Change now={s.visitors} before={s.visitorsBefore} label={rangeLabel} /></Tile>
        <Tile label="New vs returning" value={s.visitors ? `${Math.round((s.newVisitors / s.visitors) * 100)}% new` : '—'}>
          <p className="mt-1 text-[0.8rem] text-muted">{n(s.newVisitors)} new · {n(returning)} came back</p>
        </Tile>
        <Tile label="Pages viewed" value={n(s.pageViews)}>
          <p className="mt-1 text-[0.8rem] text-muted">{s.visitors ? `${(s.pageViews / s.visitors).toFixed(1)} per visitor` : 'No visits yet'}</p>
        </Tile>
        <Tile label="Average visit" value={duration(s.avgVisitSeconds)}>
          <p className="mt-1 text-[0.8rem] text-muted">{n(s.sessions)} visits in total</p>
        </Tile>
        {tracksActions && (
          <Tile label="Leads & actions" value={n(s.keyEvents)}><Change now={s.keyEvents} before={s.keyEventsBefore} label={rangeLabel} /></Tile>
        )}
        {sales && (
          <Tile label="Online sales" value={cash(s.revenue, s.currency)}>
            <Change now={s.revenue} before={s.revenueBefore} label={rangeLabel} />
          </Tile>
        )}
      </div>

      <Panel title={`Visitors per ${s.range === '12m' ? 'month' : 'day'}`}>
        <VisitorsChart points={s.series} unit={s.range === '12m' ? 'month' : 'day'} />
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Most visited pages">
          <Bars rows={s.topPages.map((p) => ({ label: p.title, value: p.views, title: p.path }))} empty="No page views in this period." />
        </Panel>
        <Panel title="How people found the site">
          <Bars rows={s.channels.map((c) => ({ label: c.label, value: c.sessions, hint: `${c.share}%` }))} empty="No visits in this period." />
          {s.sites.length > 0 && (
            <div className="mt-5 border-t border-line/10 pt-4">
              <h3 className="mb-2 text-small font-semibold text-fg">Sites that sent visitors</h3>
              <List rows={s.sites.map((x) => ({ label: x.label, value: `${n(x.sessions)} visits` }))} />
            </div>
          )}
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Where visitors are">
          <Bars rows={s.cities.map((c) => ({ label: c.label, value: c.visitors }))} empty="Not enough visits to show locations yet." />
          {s.countries.length > 1 && (
            <div className="mt-5 border-t border-line/10 pt-4">
              <h3 className="mb-2 text-small font-semibold text-fg">Countries</h3>
              <List rows={s.countries.map((c) => ({ label: c.label, value: `${c.share}%` }))} />
            </div>
          )}
        </Panel>
        <Panel title="What they used">
          <Bars rows={s.devices.map((d) => ({ label: d.label, value: d.share, hint: `${d.share}%` }))} empty="No visits in this period." />
          {s.linkClicks.length > 0 && (
            <div className="mt-5 border-t border-line/10 pt-4">
              <h3 className="mb-2 text-small font-semibold text-fg">Links visitors clicked</h3>
              <List rows={s.linkClicks.map((l) => ({ label: l.label, value: `${n(l.clicks)} clicks` }))} />
            </div>
          )}
        </Panel>
      </div>

      <Panel title="Leads & actions">
        {s.actions.length ? (
          <Bars rows={s.actions.map((x) => ({ label: x.label, value: x.count }))} empty="" />
        ) : (
          <p className="text-small text-muted">
            {audience === 'client'
              ? 'The site isn’t counting leads yet (form sends, phone taps, bookings). Ask Felipe to set this up and they’ll show here.'
              : 'Not tracked yet. Mark form sends, phone taps or bookings as “key events” in this client’s Google Analytics (Admin → Events) and they’ll show here.'}
          </p>
        )}
      </Panel>

      {sales && (
        <Panel title="Sales">
          <div className="mb-5 grid gap-3 sm:grid-cols-3">
            <Tile label="Revenue" value={cash(s.revenue, s.currency)} />
            <Tile label="Orders" value={n(s.orders)} />
            <Tile label="Average order" value={s.orders ? cash(s.revenue / s.orders, s.currency) : '—'} />
          </div>
          <h3 className="mb-2 text-small font-semibold text-fg">Best sellers</h3>
          {s.products.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-small">
                <thead className="text-subtle">
                  <tr><th className="py-1.5 pr-3 font-medium">Product</th><th className="px-3 py-1.5 text-right font-medium">Sold</th><th className="py-1.5 pl-3 text-right font-medium">Revenue</th></tr>
                </thead>
                <tbody>
                  {s.products.map((p) => (
                    <tr key={p.name} className="border-t border-line/10">
                      <td className="py-1.5 pr-3 text-fg">{p.name}</td>
                      <td className="px-3 py-1.5 text-right tabular-nums text-muted">{n(p.quantity)}</td>
                      <td className="py-1.5 pl-3 text-right tabular-nums text-fg">{cash(p.revenue, s.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-small text-muted">Sales are counted, but product names aren’t sent to Google Analytics yet.</p>
          )}
        </Panel>
      )}

      <p className="text-[0.8rem] text-subtle">
        From {audience === 'client' ? 'your' : 'the client’s'} Google Analytics, updated every few hours (live count: every minute). Today isn’t included until it’s over.
      </p>
    </div>
  )
}
