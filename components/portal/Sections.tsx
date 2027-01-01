'use client'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import clsx from 'clsx'

export interface Section {
  id: string
  label: string
  /** Things waiting on the viewer in here */
  count?: number
  content: React.ReactNode
}

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * Splits a long page into tabs, one topic at a time. Every section stays mounted, so a
 * half-written message survives switching tabs. Links such as `/projects/x#files` (used in
 * emails and on the dashboard) open the section that holds that element, then scroll to it.
 */
export default function Sections({ sections, label }: { sections: Section[]; label: string }) {
  const [active, setActive] = useState(sections[0].id)
  const root = useRef<HTMLDivElement>(null)
  const row = useRef<HTMLDivElement>(null)
  const target = useRef<HTMLElement | null>(null)

  const openFromHash = useCallback(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (!id || !root.current) return
    const el = document.getElementById(id)
    const holder = el?.closest<HTMLElement>('[data-section]')
    const panels = Array.from(root.current.querySelectorAll<HTMLElement>('[data-section]'))
    const panel = holder && root.current.contains(holder) ? holder : panels.find((p) => p.dataset.section === id)
    if (!panel) return
    setActive(panel.dataset.section!)
    target.current = holder === panel ? el : null
    // Already open: nothing re-renders, so scroll from here
    if (!panel.hidden) target.current?.scrollIntoView({ block: 'start' })
  }, [])

  useBrowserLayoutEffect(() => {
    openFromHash()
    window.addEventListener('hashchange', openFromHash)
    return () => window.removeEventListener('hashchange', openFromHash)
  }, [openFromHash])

  useEffect(() => {
    // On a fresh load this runs once before the right section is showing: wait for that
    if (target.current && !target.current.closest<HTMLElement>('[data-section]')?.hidden) {
      target.current.scrollIntoView({ block: 'start' })
      target.current = null
    }
    // On phones the row scrolls sideways: bring the open tab into view
    const tab = row.current?.querySelector<HTMLElement>('[aria-selected=true]')
    if (row.current && tab) {
      const r = row.current.getBoundingClientRect()
      const t = tab.getBoundingClientRect()
      if (t.left < r.left || t.right > r.right) row.current.scrollLeft += t.left - r.left - 16
    }
  }, [active])

  const choose = (id: string) => {
    setActive(id)
    window.history.replaceState(null, '', `#${id}`)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const i = sections.findIndex((s) => s.id === active)
    const last = sections.length - 1
    const to = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key]
    if (to === undefined) return
    e.preventDefault()
    choose(sections[to].id)
    row.current?.querySelectorAll<HTMLElement>('[role=tab]')[to]?.focus()
  }

  return (
    <div ref={root}>
      <div ref={row} role="tablist" aria-label={label} onKeyDown={onKeyDown} className="section-tabs">
        {sections.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            id={`tab-${s.id}`}
            aria-selected={s.id === active}
            aria-controls={`section-${s.id}`}
            tabIndex={s.id === active ? 0 : -1}
            onClick={() => choose(s.id)}
            className="section-tab"
          >
            {s.label}
            {!!s.count && <span className="section-count">{s.count}<span className="sr-only"> waiting</span></span>}
          </button>
        ))}
      </div>
      {sections.map((s) => (
        <div
          key={s.id}
          role="tabpanel"
          id={`section-${s.id}`}
          data-section={s.id}
          aria-labelledby={`tab-${s.id}`}
          hidden={s.id !== active}
          className={clsx('pt-6', s.id === active && 'grid gap-5')}
        >
          {s.content}
        </div>
      ))}
    </div>
  )
}
