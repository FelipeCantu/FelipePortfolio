import Link from 'next/link'
import { FiChevronRight } from 'react-icons/fi'
import clsx from 'clsx'

export interface Todo {
  key: string
  text: string
  sub?: string
  /** `#id` opens another section of the same page */
  href: string
  tone?: 'accent' | 'warning' | 'danger'
}

const DOT = { accent: 'bg-accent-light', warning: 'bg-warning', danger: 'bg-danger' }

function Row({ t }: { t: Todo }) {
  const body = (
    <>
      <span className={clsx('h-2 w-2 flex-shrink-0 rounded-full', DOT[t.tone ?? 'accent'])} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block text-fg [overflow-wrap:anywhere] sm:truncate">{t.text}</span>
        {t.sub && <span className={clsx('block truncate text-[0.8rem]', t.tone === 'danger' ? 'text-danger' : 'text-subtle')}>{t.sub}</span>}
      </span>
      <FiChevronRight className="flex-shrink-0 text-subtle transition-colors group-hover:text-fg" aria-hidden="true" />
    </>
  )
  const cls = 'group flex items-center gap-3.5 py-3 no-underline'
  return <li>{t.href.startsWith('#') ? <a href={t.href} className={cls}>{body}</a> : <Link href={t.href} className={cls}>{body}</Link>}</li>
}

/** What's waiting, most urgent first. Past `limit`, the rest fold away. */
export default function TodoList({ items, limit = 6 }: { items: Todo[]; limit?: number }) {
  const rank = { danger: 0, warning: 1, accent: 2 }
  const sorted = [...items].sort((a, b) => rank[a.tone ?? 'accent'] - rank[b.tone ?? 'accent'])
  // Never fold away just one row: the "show more" line would take the same space
  const cut = sorted.length > limit + 1 ? limit : sorted.length
  const rest = sorted.slice(cut)
  return (
    <div className="-my-2">
      <ul className="divide-y divide-line/10">{sorted.slice(0, cut).map((t) => <Row key={t.key} t={t} />)}</ul>
      {rest.length > 0 && (
        <details className="group/more border-t border-line/10">
          <summary className="cursor-pointer list-none py-3 text-small text-muted hover:text-fg">
            <span className="group-open/more:hidden">Show {rest.length} more</span>
            <span className="hidden group-open/more:inline">Show fewer</span>
          </summary>
          <ul className="divide-y divide-line/10 border-t border-line/10">{rest.map((t) => <Row key={t.key} t={t} />)}</ul>
        </details>
      )}
    </div>
  )
}
