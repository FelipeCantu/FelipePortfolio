'use client'
import { useCallback, useEffect, useRef, type FocusEvent, type MouseEvent } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NAV_LINKS } from './siteLinks'
import { inPortal } from './portalPaths'

interface Props {
  isCurrent: (href: string, also?: string) => boolean
}

const LINK =
  'block rounded-control px-3.5 py-2 text-[0.95rem] font-medium text-muted no-underline transition-colors duration-200 hover:text-fg aria-[current=page]:text-fg'

/**
 * Desktop links, over the right side of <Navbar>. One line marks the current
 * page and glides to whichever link is pointed at or focused, then back.
 */
export default function TopNav({ isCurrent }: Props) {
  const portal = inPortal(usePathname())
  const list = useRef<HTMLUListElement>(null)
  const line = useRef<HTMLSpanElement>(null)
  const aimed = useRef<HTMLElement | null>(null)

  const place = useCallback((glide: boolean) => {
    const el = line.current
    if (!el) return
    const target = aimed.current ?? list.current?.querySelector<HTMLElement>('a[data-nav][aria-current=page]')
    if (!target || !target.offsetWidth) {
      el.style.opacity = '0'
      return
    }
    // Coming out of hiding it fades in where it belongs instead of flying across
    const wasShown = el.style.opacity === '1'
    el.style.transitionProperty = glide && wasShown ? 'transform, opacity' : 'opacity'
    const pad = 14 // matches px-3.5
    el.style.transform = `translateX(${target.offsetLeft + pad}px) scaleX(${target.offsetWidth - pad * 2})`
    el.style.opacity = '1'
  }, [])

  // After a page change (isCurrent is new on every render), and whenever the row
  // changes size: fonts arriving, or the window crossing into the desktop layout
  useEffect(() => { place(true) })
  useEffect(() => {
    if (!list.current) return
    const resize = new ResizeObserver(() => place(false))
    resize.observe(list.current)
    return () => resize.disconnect()
  }, [place, portal])

  const aim = (e: MouseEvent | FocusEvent) => {
    aimed.current = (e.target as Element).closest<HTMLElement>('a[data-nav]')
    place(true)
  }
  const release = () => {
    aimed.current = null
    place(true)
  }

  // Inside the portal its own tabs are the navigation; one link leads back out
  if (portal) {
    return (
      <div className="pr-nav-gutter fixed right-0 top-0 z-[1300] flex h-nav items-center max-lg:hidden">
        <Link href="/" className="text-small text-subtle no-underline transition-colors hover:text-fg">Back to website</Link>
      </div>
    )
  }

  return (
    <nav aria-label="Primary" className="max-lg:hidden">
      <ul
        ref={list}
        onMouseOver={aim}
        onMouseLeave={release}
        onFocus={aim}
        onBlur={release}
        className="pr-nav-gutter fixed right-0 top-0 z-[1300] m-0 flex h-nav list-none items-center p-0"
      >
        {NAV_LINKS.map(({ href, label, also }) => (
          <li key={href}>
            <Link
              data-nav
              href={href}
              aria-current={isCurrent(href, also) ? 'page' : undefined}
              className={LINK}
            >
              {label}
            </Link>
          </li>
        ))}
        <li className="ml-3">
          <Link href="/get-started" className="btn btn-gold btn-sm min-h-10 px-5">
            Get Started
          </Link>
        </li>
        <li
          aria-hidden="true"
          role="presentation"
          className="pointer-events-none absolute bottom-3 left-0"
        >
          <span
            ref={line}
            style={{ opacity: 0 }}
            className="block h-0.5 w-px origin-left bg-accent-light duration-300 ease-out-expo"
          />
        </li>
      </ul>
    </nav>
  )
}
