'use client'
import { useId, useRef, useState } from 'react'

type Point = { key: string; label: string; visitors: number }

const fmt = (n: number) => n.toLocaleString('en-US')

/** A "nice" axis top (1, 2, 2.5, 5 × 10ⁿ) so gridlines land on round numbers. */
function niceMax(v: number) {
  if (v <= 4) return 4
  const p = 10 ** Math.floor(Math.log10(v))
  return ([1, 2, 2.5, 5, 10].find((m) => m * p >= v) ?? 10) * p
}

/**
 * Visitors over time: one series, so no legend; a 2px line over a faint area.
 * Hover/touch/arrow keys move a crosshair that snaps to the nearest day,
 * with the value in a tooltip; the same numbers are in the table below.
 */
export default function VisitorsChart({ points, unit = 'day' }: { points: Point[]; unit?: 'day' | 'month' }) {
  const [active, setActive] = useState<number | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const tableId = useId()
  if (!points.length) return null

  const W = 1000
  const H = 220
  const top = niceMax(Math.max(...points.map((p) => p.visitors)))
  const x = (i: number) => (points.length === 1 ? W / 2 : (i / (points.length - 1)) * W)
  const y = (v: number) => H - (v / top) * H
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.visitors).toFixed(1)}`).join(' ')
  const area = `${line} L${W},${H} L0,${H} Z`
  const ticks = [0, top / 2, top]
  const xLabels = [0, Math.floor((points.length - 1) / 2), points.length - 1].filter((v, i, a) => a.indexOf(v) === i)
  const total = points.reduce((s, p) => s + p.visitors, 0)
  const peak = points.reduce((best, p) => (p.visitors > best.visitors ? p : best), points[0])

  const indexAt = (clientX: number) => {
    const r = box.current?.getBoundingClientRect()
    if (!r) return null
    const f = Math.min(1, Math.max(0, (clientX - r.left) / r.width))
    return Math.round(f * (points.length - 1))
  }
  const a = active === null ? null : points[active]
  const pct = (i: number) => (points.length === 1 ? 50 : (i / (points.length - 1)) * 100)

  return (
    <div>
      <div className="flex gap-3">
        {/* y-axis labels (HTML so text never stretches) */}
        <div className="relative w-10 flex-shrink-0 text-right text-[0.75rem] tabular-nums text-subtle" style={{ height: H }} aria-hidden="true">
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - (t / top) * 100}%` }}>{fmt(t)}</span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div
            ref={box}
            className="relative cursor-crosshair touch-pan-y rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            style={{ height: H }}
            tabIndex={0}
            role="img"
            aria-label={`Visitors per ${unit}: ${fmt(total)} in total, highest ${fmt(peak.visitors)} on ${peak.label}. Use the left and right arrow keys to read each ${unit}, or open the table below.`}
            aria-describedby={tableId}
            onPointerMove={(e) => setActive(indexAt(e.clientX))}
            onPointerDown={(e) => setActive(indexAt(e.clientX))}
            onPointerLeave={() => setActive(null)}
            onBlur={() => setActive(null)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                e.preventDefault()
                const d = e.key === 'ArrowRight' ? 1 : -1
                setActive((i) => Math.min(points.length - 1, Math.max(0, (i ?? (d > 0 ? -1 : points.length)) + d)))
              }
              if (e.key === 'Escape') setActive(null)
            }}
          >
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
              {ticks.map((t) => (
                <line key={t} x1={0} x2={W} y1={y(t)} y2={y(t)} stroke="rgb(var(--c-fg) / 0.08)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
              ))}
              <path d={area} fill="rgb(var(--c-accent-light) / 0.12)" />
              <path d={line} fill="none" stroke="rgb(var(--c-accent-light))" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
            {a && active !== null && (
              <>
                <span className="pointer-events-none absolute inset-y-0 w-px bg-fg/30" style={{ left: `${pct(active)}%` }} aria-hidden="true" />
                <span
                  className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-accent-light"
                  style={{ left: `${pct(active)}%`, top: `${(y(a.visitors) / H) * 100}%` }}
                  aria-hidden="true"
                />
                <span
                  className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-control border border-line/20 bg-surface px-3 py-2 text-small shadow-lg"
                  style={{ left: `${pct(active)}%`, transform: `translateX(${pct(active) > 70 ? 'calc(-100% - 10px)' : '10px'})` }}
                  role="status"
                >
                  <span className="block font-semibold tabular-nums text-fg">{fmt(a.visitors)} visitor{a.visitors === 1 ? '' : 's'}</span>
                  <span className="block text-[0.8rem] text-muted">{a.label}</span>
                </span>
              </>
            )}
          </div>
          <div className="relative mt-2 h-4 text-[0.75rem] text-subtle" aria-hidden="true">
            {xLabels.map((i) => (
              <span
                key={i}
                className="absolute whitespace-nowrap"
                style={{ left: `${pct(i)}%`, transform: i === 0 ? 'none' : i === points.length - 1 ? 'translateX(-100%)' : 'translateX(-50%)' }}
              >
                {points[i].label}
              </span>
            ))}
          </div>
        </div>
      </div>
      <details id={tableId} className="mt-3 text-small">
        <summary className="cursor-pointer text-subtle hover:text-fg">Show as a table</summary>
        <div className="mt-2 max-h-64 overflow-auto rounded-control border border-line/15">
          <table className="w-full text-left">
            <thead className="sticky top-0 bg-surface text-subtle">
              <tr><th className="px-3 py-1.5 font-medium">{unit === 'month' ? 'Month' : 'Day'}</th><th className="px-3 py-1.5 text-right font-medium">Visitors</th></tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.key} className="border-t border-line/10"><td className="px-3 py-1 text-muted">{p.label}</td><td className="px-3 py-1 text-right tabular-nums text-fg">{fmt(p.visitors)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  )
}
