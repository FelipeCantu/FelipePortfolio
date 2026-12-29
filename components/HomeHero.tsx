'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useReducedMotion } from 'framer-motion'
import { FiArrowRight, FiArrowUpRight, FiPause, FiPlay } from 'react-icons/fi'
import { trackEvent } from '@/lib/analytics'
import { hostname, type ProjectImage } from '@/components/projectMeta'

export interface HeroSite {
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
 * The work is the hero: a screen that loads Felipe's live sites one after another, and lights the
 * page in each site's color (same "load and paint" motion as the portfolio). It stops for good once
 * the visitor picks a site or presses pause, and never plays by itself with reduced motion.
 */
export default function HomeHero({ sites }: { sites: HeroSite[] }) {
  const reduceMotion = useReducedMotion()
  const [{ active, previous }, setShown] = useState({ active: 0, previous: -1 })
  const [playing, setPlaying] = useState(true)
  const [onScreen, setOnScreen] = useState(true)
  const screen = useRef<HTMLDivElement>(null)
  const site = sites[active]

  const show = useCallback((i: number) => setShown((s) => (s.active === i ? s : { active: i, previous: s.active })), [])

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
      className="relative isolate overflow-hidden pb-16 pt-[calc(var(--navbar-h)+2.5rem)] lg:flex lg:min-h-svh lg:items-center lg:pb-20"
      aria-labelledby="hero-heading"
    >
      {sites.map((s, i) => (
        <div
          key={s.slug}
          aria-hidden="true"
          className="room-light absolute inset-0 -z-10 transition-opacity duration-1000"
          style={{ '--tone': s.tone, opacity: i === active ? 1 : 0 } as React.CSSProperties}
        />
      ))}

      <div className="container-page grid items-center gap-12 lg:grid-cols-[5fr_6fr] lg:gap-14">
        <div>
          <h1 id="hero-heading" className="text-display text-fg [text-wrap:balance]">
            I build websites that bring in customers
          </h1>
          <p className="lead mt-6 max-w-lg">
            I’m Felipe. I design, build and launch your site myself, and I work with businesses and bands anywhere.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/get-started"
              onClick={() => trackEvent('cta_click', { label: 'start_project' })}
              className="btn btn-primary group"
            >
              Start Your Project
              <FiArrowRight aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <Link href="/portfolio" onClick={() => trackEvent('cta_click', { label: 'view_work' })} className="btn btn-secondary">
              See My Work
            </Link>
          </div>
          <p className="mt-5 text-small text-muted">The first call is free, and I reply within 24 hours.</p>
        </div>

        {site && (
          <div ref={screen} className="min-w-0" role="group" aria-label="Websites I’ve built">
            <div
              className="overflow-hidden rounded-card border border-line/15 bg-surface shadow-lift"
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
                        priority={i === 0}
                        sizes="(min-width: 1152px) 600px, (min-width: 1024px) 52vw, 100vw"
                        className="object-cover object-top"
                      />
                    </div>
                  </div>
                ))}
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
                    className="hero-tab"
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
