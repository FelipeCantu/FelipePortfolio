import { FiCheck } from 'react-icons/fi'
import clsx from 'clsx'
import type { Milestone } from '@/lib/portal/types'
import { MILESTONE_STATUS, fmtDate, isOverdue } from '@/lib/portal/format'
import { Badge } from './ui'

export default function Timeline({ milestones, renderActions }: { milestones: Milestone[]; renderActions?: (m: Milestone) => React.ReactNode }) {
  // Finished steps at the start fold into one line, so the page opens on what's happening now
  let folded = 0
  while (folded < milestones.length && milestones[folded].status === 'done') folded++
  if (folded < 2) folded = 0
  const allDone = folded === milestones.length

  const row = (m: Milestone, i: number) => {
        const st = MILESTONE_STATUS[m.status]
        const last = i === milestones.length - 1 || i === folded - 1
        const late = m.status !== 'done' && isOverdue(m.dueDate)
        return (
          <li key={m.id} className="relative flex gap-4 pb-6 last:pb-0">
            {!last && (
              <span
                className={clsx('absolute left-[0.94rem] top-8 h-[calc(100%-2rem)] w-px', m.status === 'done' ? 'bg-success/30' : 'bg-line/20')}
                aria-hidden="true"
              />
            )}
            <span
              className={clsx(
                'relative z-[1] flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border text-[0.8rem] font-semibold',
                m.status === 'done' && 'border-success/30 text-success',
                m.status === 'in_progress' && 'border-accent-light bg-accent/15 text-accent-light',
                m.status === 'todo' && 'border-line/30 bg-bg text-subtle'
              )}
              aria-hidden="true"
            >
              {m.status === 'done' ? <FiCheck /> : i + 1}
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className={clsx('font-semibold', m.status === 'done' ? 'text-muted' : 'text-fg')}>{m.title}</p>
                {(late || m.status === 'in_progress') && <Badge tone={late ? 'warning' : st.tone}>{late ? 'Past target date' : st.label}</Badge>}
                {m.status !== 'in_progress' && <span className="sr-only">{st.label}</span>}
                {m.status !== 'in_progress' && renderActions && <div className="ml-auto">{renderActions(m)}</div>}
              </div>
              {m.dueDate && <p className="text-[0.8rem] text-subtle">{m.status === 'done' ? 'Planned for' : 'Target'} {fmtDate(m.dueDate)}</p>}
              {m.description && <p className="mt-1 text-small text-muted">{m.description}</p>}
              {m.status === 'in_progress' && renderActions?.(m)}
            </div>
          </li>
        )
  }

  return (
    <div className="grid gap-5">
      {folded > 0 && (
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center gap-4 text-muted hover:text-fg">
            <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-success/30 text-success" aria-hidden="true"><FiCheck /></span>
            <span className="text-small">{allDone ? `All ${folded} steps done` : `${folded} steps done`}</span>
            <span className="text-small text-subtle group-open:hidden">Show</span>
            <span className="hidden text-small text-subtle group-open:inline">Hide</span>
          </summary>
          <ol className="relative mt-5 grid gap-0">{milestones.slice(0, folded).map((m, i) => row(m, i))}</ol>
        </details>
      )}
      {!allDone && <ol className="relative grid gap-0">{milestones.slice(folded).map((m, i) => row(m, folded + i))}</ol>}
    </div>
  )
}
