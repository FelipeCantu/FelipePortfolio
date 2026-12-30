'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useReducedMotion } from 'framer-motion'
import { FiArrowRight, FiArrowUpRight, FiPause, FiPlay } from 'react-icons/fi'
import { trackEvent } from '@/lib/analytics'
import { hostname, type ProjectImage } from '@/components/projectMeta'

export interface HomeSite {
  slug: string
  title: string
  /** What it is, honestly: client work, a concept or a design with a made-up brand. */
  kind: string
  liveUrl: string
  tone: string
  image: ProjectImage & { url: string }
}

const HOLD_MS = 5500

/**
 * A screen that loads Felipe's live sites one after another, and lights the
 * section in each site's color (same "load and paint" motion as the portfolio). It stops for good once
 * the visitor picks a site or presses pause, and never plays by itself with reduced motion.
 */
export default function HomeWork({ sites }: { sites: HomeSite[] }) {
  const reduceMotion = useReducedMotion()
  const [{ active, previous }, setShown] = useState({ active: 0, previous: -1 })
  const [playing, setPlaying] = useState(true)
  const [onScreen, setOnScreen] = useState(false)
  const screen = useRef<HTMLDivElement>(null)
  const site = sites[active]

  const show = useCallback((i: number) => setShown((s) => (s.active === i ? s : { active: i, previous: s.active })), [])

  // The screen leans gently toward the mouse; touch and reduced motion leave it flat
  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || reduceMotion) return
    const box = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--ry', `${((e.clientX - box.left) / box.width - 0.5) * 7}deg`)
    e.currentTarget.style.setProperty('--rx', `${((e.clientY - box.top) / box.height - 0.5) * -5}deg`)
  }
  const settle = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty('--ry', '0deg')
    e.currentTarget.style.setProperty('--rx', '0deg')
  }

  useEffect(() => {
    if (!screen.current) return
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting))
    io.observe(screen.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!playing || !onScreen || reduceMotion || sites.length < 2) return
    const t = setTimeout(() => show((active + 1) % sites.length), HOLD_MS)
    return () => clearTimeout(t)
  }, [playing, onScreen, reduceMotion, active, sites.length, show])

  return (
    <section
      id="work"
      className="section-y relative isolate overflow-clip border-t border-line/10"
      aria-labelledby="work-heading"
    >
      {sites.map((s, i) => (
        <div
          key={s.slug}
          aria-hidden="true"
          className="room-light absolute inset-0 -z-10 transition-opacity duration-1000"
          style={{ '--tone': s.tone, opacity: i === active ? 1 : 0 } as React.CSSProperties}
        />
      ))}

      <div className="container-page grid gap-10 lg:grid-cols-[4fr_7fr] lg:items-center lg:gap-16">
        <header>
          <h2 id="work-heading" className="scroll-paint text-h1 text-fg [text-wrap:balance]">See what I’ve built</h2>
          <p className="lead mt-4 max-w-md">Every site here is live. Pick one, then open it and look around.</p>
          <Link href="/portfolio" onClick={() => trackEvent('cta_click', { label: 'view_work_section' })} className="btn btn-secondary mt-6">
            See All My Work
            <FiArrowRight aria-hidden="true" />
          </Link>
        </header>

        {site && (
          <div ref={screen} className="min-w-0" role="group" aria-label="Websites I’ve built">
            <div className="work-stage" onPointerMove={tilt} onPointerLeave={settle}>
            <div
              className="work-screen overflow-hidden rounded-card border border-line/15 bg-surface shadow-lift"
              style={{ '--tone': site.tone } as React.CSSProperties}
            >
              <div className="relative flex h-11 items-center gap-3 border-b border-line/10 px-4 text-small">
                <a
                  href={site.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-w-0 items-center gap-1.5 py-2 text-muted no-underline transition-colors hover:text-fg"
                >
                  <span key={site.slug} className="url-type truncate" style={{ '--chars': hostname(site.liveUrl)?.length ?? 16 } as React.CSSProperties}>
                    {hostname(site.liveUrl)}
                  </span>
                  <FiArrowUpRight aria-hidden="true" className="shrink-0" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                {!reduceMotion && sites.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? 'Pause the slideshow' : 'Play the slideshow'}
                    className="-mr-2 ml-auto grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-white/[0.06] hover:text-fg"
                  >
                    {playing ? <FiPause aria-hidden="true" /> : <FiPlay aria-hidden="true" />}
                  </button>
                )}
                <span key={`line-${site.slug}`} className="load-line" aria-hidden="true" />
              </div>
              <div className="relative aspect-[16/10] overflow-hidden bg-bg">
                {sites.map((s, i) => (
                  <div
                    key={s.slug}
                    className="paint-layer absolute inset-0"
                    data-state={i === active ? 'on' : i === previous ? 'under' : 'off'}
                    aria-hidden={i !== active}
                  >
                    <div className="paint-inner">
                      <Image
                        src={s.image.url}
                        alt={s.image.alt ?? `${s.title} home page`}
                        fill
                        sizes="(min-width: 1152px) 660px, (min-width: 1024px) 60vw, 100vw"
                        className="object-cover object-left-top"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            </div>

            <ul className="mt-4 grid list-none grid-cols-2 gap-x-4 gap-y-1 p-0 sm:grid-cols-4">
              {sites.map((s, i) => (
                <li key={s.slug}>
                  <button
                    type="button"
                    aria-pressed={i === active}
                    onClick={() => {
                      setPlaying(false)
                      show(i)
                    }}
                    style={{ '--tone': s.tone } as React.CSSProperties}
                    className="work-tab"
                  >
                    <span className="block font-semibold text-fg">{s.title}</span>
                    <span className="mt-0.5 block text-[0.8rem] leading-snug text-muted">{s.kind}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
