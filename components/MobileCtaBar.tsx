'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FiArrowRight, FiCalendar } from 'react-icons/fi'
import { DEFAULT_BOOKING_URL } from '@/lib/portal/booking'

// Pages that are already the goal, tools, or that bring their own bottom bar (case studies, services)
const HIDDEN_ON = ['/services', '/get-started', '/contact', '/portal', '/admin', '/project']

/**
 * Phones only: a small action bar that rises once the first screen has
 * scrolled away, and steps aside again while the closing call to action
 * (`[data-final-cta]`) or the footer is on screen, so it never doubles them.
 */
export default function MobileCtaBar() {
  const pathname = usePathname()
  const sentinel = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const [pastTop, setPastTop] = useState(false)
  const [endsInView, setEndsInView] = useState(false)
  const hidden = HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`))

  useEffect(() => {
    if (hidden || !sentinel.current) return
    const top = new IntersectionObserver(([entry]) => setPastTop(!entry.isIntersecting))
    top.observe(sentinel.current)

    const visible = new Set<Element>()
    const ends = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target)
        else visible.delete(entry.target)
      }
      setEndsInView(visible.size > 0)
    })
    document.querySelectorAll('[data-final-cta], footer').forEach((el) => ends.observe(el))

    return () => {
      top.disconnect()
      ends.disconnect()
      setPastTop(false)
      setEndsInView(false)
    }
  }, [pathname, hidden])

  const show = !hidden && pastTop && !endsInView

  // A hidden bar leaves the tab order and the accessibility tree
  useEffect(() => {
    bar.current?.toggleAttribute('inert', !show)
  }, [show, hidden])

  if (hidden) return null

  return (
    <>
      {/* The first screen of the page: once it is gone, the bar may show */}
      <div ref={sentinel} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-[70svh] w-px" />
      <div
        ref={bar}
        className="mobile-cta lg:hidden"
        data-show={show ? '' : undefined}
        aria-hidden={!show}
      >
        <Link href="/get-started" className="btn btn-gold min-h-[3rem] flex-1">
          Start your project
          <FiArrowRight aria-hidden="true" />
        </Link>
        <a
          href={DEFAULT_BOOKING_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary min-h-[3rem] px-4"
        >
          <FiCalendar aria-hidden="true" />
          Book a call<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </>
  )
}
