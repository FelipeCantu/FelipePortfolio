import Link from 'next/link'
import clsx from 'clsx'
import type { Tone } from '@/lib/portal/format'

const TONES: Record<Tone, string> = {
  neutral: 'text-muted',
  accent: 'text-muted',
  success: 'text-muted',
  warning: 'bg-warning/10 px-2.5 text-warning',
  danger: 'bg-danger/10 px-2.5 text-danger',
  muted: 'text-subtle',
}

/** Only things that need someone get a filled badge; the rest is a dot and plain text */
const DOTS: Partial<Record<Tone, string>> = { neutral: 'bg-subtle', accent: 'bg-accent-light', success: 'bg-success' }

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-pill py-0.5 text-xs font-medium',
        TONES[tone],
        className
      )}
    >
      {DOTS[tone] && <span className={clsx('h-1.5 w-1.5 flex-shrink-0 rounded-full', DOTS[tone])} aria-hidden="true" />}
      {children}
    </span>
  )
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  return (
    <div>
      {label && (
        <div className="mb-2 flex items-baseline justify-between text-small">
          <span className="text-muted">{label}</span>
          <span className="tabular-nums text-fg">{value}%</span>
        </div>
      )}
      <div
        className="h-1.5 w-full overflow-hidden rounded-pill bg-white/[0.06]"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Progress'}
      >
        <div
          className="h-full rounded-pill bg-accent transition-[width] duration-700 ease-out-expo"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}

export function Panel({
  title,
  action,
  children,
  className,
  id,
}: {
  title?: React.ReactNode
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
  id?: string
}) {
  return (
    <section id={id} className={clsx('card p-5 sm:p-6', className)}>
      {(title || action) && (
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="text-[1.05rem] font-semibold text-fg">{title}</h2>}
          {action}
        </header>
      )}
      {children}
    </section>
  )
}

export function Stat({ label, value, hint, href, tone }: { label: string; value: React.ReactNode; hint?: React.ReactNode; href?: string; tone?: Tone }) {
  const body = (
    <>
      <p className="text-[0.8rem] font-medium text-subtle">{label}</p>
      <p className={clsx('mt-1.5 font-display text-xl font-semibold tracking-tight tabular-nums', tone === 'warning' ? 'text-warning' : 'text-fg')}>
        {value}
      </p>
      {hint && <p className="mt-1 truncate text-[0.8rem] text-muted">{hint}</p>}
    </>
  )
  return href ? (
    <Link href={href} className="block bg-surface p-4 no-underline transition-colors hover:bg-raised sm:p-5">
      {body}
    </Link>
  ) : (
    <div className="bg-surface p-4 sm:p-5">{body}</div>
  )
}

/** A row of <Stat>s in one box with hairlines between them */
export function StatStrip({ children }: { children: React.ReactNode }) {
  return <div className="card grid grid-cols-2 gap-px overflow-hidden !bg-line/10 lg:grid-cols-4">{children}</div>
}

export function Empty({ icon, title, children }: { icon?: React.ReactNode; title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-card border border-dashed border-line/25 px-6 py-10 text-center">
      {icon && <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-accent/10 text-accent-light">{icon}</div>}
      <p className="font-semibold text-fg">{title}</p>
      {children && <div className="mx-auto mt-1.5 max-w-sm text-small text-muted">{children}</div>}
    </div>
  )
}

export function PageHeader({ eyebrow, title, children, action }: { eyebrow?: string; title: React.ReactNode; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-small text-subtle">{eyebrow}</p>}
        <h1 className="text-[1.75rem] leading-tight text-fg sm:text-[2rem] [overflow-wrap:anywhere]">{title}</h1>
        {children && <div className="mt-2 text-muted">{children}</div>}
      </div>
      {action}
    </header>
  )
}
