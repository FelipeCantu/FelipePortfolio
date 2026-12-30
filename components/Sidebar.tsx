'use client'
import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import clsx from 'clsx'
import { FiArrowRight, FiCalendar } from 'react-icons/fi'
import { DEFAULT_BOOKING_URL } from '@/lib/portal/booking'
import { NAV_LINKS, PORTAL_LINK, SOCIAL } from './siteLinks'

interface Props {
  open: boolean
  onClose: () => void
}

/** A swipe closes the menu past this many px, or sooner if it was a quick flick */
const SWIPE_CLOSE = 90
const FLICK_CLOSE = 30
const FLICK_SPEED = 0.5 // px per ms

const row = (i: number) => ({ '--i': i }) as CSSProperties

/**
 * Primary navigation. Desktop: a row pinned to the right of the top bar.
 * Below lg: a slide-in menu toggled by <HamburgerButton>, closed by the button,
 * the scrim, Escape, choosing a link, or swiping it back to the right.
 */
export default function Sidebar({ open, onClose }: Props) {
  const pathname = usePathname()
  const panel = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: number; x: number; at: number } | null>(null)

  // A link is current for its own path, any nested path beneath it, and its detail routes
  const within = (base: string) => pathname === base || pathname.startsWith(`${base}/`)
  const isCurrent = (href: string, also?: string) =>
    href === '/' ? pathname === '/' : within(href) || (also !== undefined && within(also))

  // Always open at the top, even if a short screen was left scrolled down
  useEffect(() => {
    if (open) panel.current?.scrollTo(0, 0)
  }, [open])

  // Swipe to close. Vertical moves stay with the browser (touch-action: pan-y),
  // which then cancels the pointer, so scrolling a short screen never drags the menu.
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' || !e.isPrimary) return
    drag.current = { id: e.pointerId, x: e.clientX, at: e.timeStamp }
  }
  const onPointerMove = (e: PointerEvent) => {
    if (drag.current?.id !== e.pointerId || !panel.current) return
    panel.current.style.transition = 'none'
    panel.current.style.translate = `${Math.max(0, e.clientX - drag.current.x)}px 0`
  }
  const endDrag = (e: PointerEvent, cancelled = false) => {
    const start = drag.current
    if (start?.id !== e.pointerId) return
    drag.current = null
    panel.current?.style.removeProperty('transition')
    panel.current?.style.removeProperty('translate')
    const dx = e.clientX - start.x
    const speed = dx / Math.max(1, e.timeStamp - start.at)
    if (!cancelled && (dx > SWIPE_CLOSE || (dx > FLICK_CLOSE && speed > FLICK_SPEED))) onClose()
  }

  const foot = NAV_LINKS.length

  return (
    <>
      {/* Desktop: row aligned with the content column */}
      <nav aria-label="Primary" className="max-lg:hidden">
        <ul className="pr-nav-gutter fixed right-0 top-0 z-[1300] m-0 flex h-nav list-none items-center gap-1 p-0">
          {NAV_LINKS.map(({ href, label, also }) => {
            const current = isCurrent(href, also)
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={current ? 'page' : undefined}
                  className="group relative block rounded-pill px-3.5 py-2 text-[0.95rem] font-medium text-muted no-underline transition-colors duration-200 hover:text-fg aria-[current=page]:text-fg"
                >
                  {label}
                  <span
                    aria-hidden="true"
                    className={clsx(
                      'absolute inset-x-3.5 -bottom-0.5 h-0.5 origin-left rounded-full bg-accent-light transition-transform duration-300 ease-out-expo',
                      current ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    )}
                  />
                </Link>
              </li>
            )
          })}
          <li className="ml-3">
            <Link href="/get-started" className="btn btn-gold btn-sm">
              Get Started
            </Link>
          </li>
        </ul>
      </nav>

      {/* Phones and tablets */}
      <div
        ref={panel}
        id="mobile-sidebar"
        data-open={open ? '' : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={(e) => endDrag(e, true)}
        className="menu-panel fixed right-0 top-0 z-[1300] flex h-dvh w-[min(88vw,24rem)] flex-col overflow-y-auto overscroll-contain border-l border-line/20 bg-bg px-6 shadow-[-16px_0_48px_rgba(0,0,0,0.6)] lg:hidden"
      >
        {/* Same height as the top bar, so the brand lines up with the close button */}
        <Link
          href="/"
          onClick={onClose}
          aria-label="Felipe Cantu Jr, home"
          className="flex h-nav flex-shrink-0 items-center gap-3 self-start no-underline"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/mainwlogo-96.png" alt="" width={32} height={32} className="h-8 w-8 flex-shrink-0 object-contain" />
          <span className="font-display text-base font-bold tracking-tight text-fg">Felipe Cantu Jr</span>
        </Link>

        <nav aria-label="Primary" className="mt-2">
          <ul className="m-0 list-none p-0">
            {NAV_LINKS.map(({ href, label, also }, i) => {
              const current = isCurrent(href, also)
              return (
                <li key={href} style={row(i)} className="relative">
                  <Link
                    href={href}
                    onClick={onClose}
                    aria-current={current ? 'page' : undefined}
                    className="menu-link group block font-display font-bold leading-[1.15] tracking-[-0.03em] no-underline focus-visible:outline-offset-[-2px]"
                  >
                    <span
                      className={clsx(
                        'menu-label block group-hover:text-fg group-active:text-accent-light',
                        current ? 'text-fg' : 'text-muted'
                      )}
                    >
                      {label}
                    </span>
                  </Link>
                  <span
                    aria-hidden="true"
                    className={clsx(
                      'menu-rule absolute inset-x-0 bottom-0',
                      current ? 'h-0.5 bg-accent-light' : 'h-px bg-line/15'
                    )}
                  />
                </li>
              )
            })}
          </ul>
        </nav>

        <div
          style={row(foot)}
          className="menu-foot mt-auto pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-8"
        >
          <Link href="/get-started" onClick={onClose} className="btn btn-gold min-h-[3.25rem] w-full text-base">
            Get Started
            <FiArrowRight aria-hidden="true" />
          </Link>
          <a
            href={DEFAULT_BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary mt-2.5 min-h-[3rem] w-full"
          >
            <FiCalendar aria-hidden="true" />
            Book a call<span className="sr-only"> (opens in a new tab)</span>
          </a>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3">
            <Link
              href={PORTAL_LINK.href}
              onClick={onClose}
              aria-current={within(PORTAL_LINK.href) ? 'page' : undefined}
              className="inline-flex min-h-11 items-center text-small text-muted no-underline transition-colors hover:text-fg aria-[current=page]:text-fg"
            >
              {PORTAL_LINK.label}
            </Link>
            <ul className="-mr-3 flex list-none p-0">
              {SOCIAL.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${label} (opens in a new tab)`}
                    className="flex h-11 w-11 items-center justify-center text-muted transition-colors hover:text-fg"
                  >
                    <Icon size={18} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  )
}
