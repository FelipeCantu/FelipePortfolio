'use client'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import clsx from 'clsx'

export interface Tab {
  href: string
  label: string
  exact?: boolean
  count?: number
}

export default function PortalTabs({ tabs, label = 'Portal' }: { tabs: Tab[]; label?: string }) {
  const pathname = usePathname()
  const nav = useRef<HTMLElement>(null)
  // On phones the row scrolls sideways: bring the current tab into view
  useEffect(() => {
    const current = nav.current?.querySelector<HTMLElement>('[aria-current]')
    if (!nav.current || !current) return
    const row = nav.current.getBoundingClientRect()
    const tab = current.getBoundingClientRect()
    if (tab.left < row.left || tab.right > row.right) nav.current.scrollLeft += tab.left - row.left - 16
  }, [pathname])
  return (
    <nav ref={nav} aria-label={label} className="-mx-1 min-w-0 max-w-full overflow-x-auto">
      <ul className="flex gap-1 px-1">
        {tabs.map((t) => {
          const current = t.exact ? pathname === t.href : pathname === t.href || pathname.startsWith(`${t.href}/`)
          return (
            <li key={t.href} className="flex-shrink-0">
              <Link
                href={t.href}
                aria-current={current ? 'page' : undefined}
                className={clsx(
                  'inline-flex max-w-[14rem] items-center gap-2 rounded-pill px-4 py-2 text-[0.9rem] font-medium no-underline transition-colors',
                  current ? 'bg-accent/15 text-fg' : 'text-muted hover:bg-white/[0.05] hover:text-fg'
                )}
              >
                <span className="truncate">{t.label}</span>
                {!!t.count && (
                  <span className="rounded-pill bg-gold px-1.5 py-px font-mono text-[0.7rem] font-semibold text-gold-ink">{t.count}</span>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
