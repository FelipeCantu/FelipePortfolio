'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { DEFAULT_BOOKING_URL } from '@/lib/portal/booking'
import { FiArrowUpRight, FiArrowRight, FiGithub } from 'react-icons/fi'
import TransitionLink from '@/components/ui/TransitionLink'
import { STATUS_CONFIG, hostname, frameTransitionName, type ProjectImage } from '@/components/projectMeta'

// ─── Types ────────────────────────────────────────────────────────────────────

/** Shape returned by SHOWCASE_PROJECTS_QUERY (lib/sanity.ts). */
export interface ShowcaseProject {
  _id: string
  title: string
  slug: string
  excerpt?: string
  role?: string
  status?: string
  techStack?: string[]
  date?: string
  place?: string
  liveUrl?: string
  image?: ProjectImage
  /** The screenshot's vibrant color (Sanity palette): the light this project throws on the page. */
  tone?: string
  /** False for a concept or design study with no case study page: its links go to the live site. */
  caseStudy?: boolean
}

const hasCase = (p: ShowcaseProject) => p.caseStudy !== false

const GITHUB_URL = 'https://github.com/FelipeCantu'
const FALLBACK_TONE = '#0ea5e9'

/*
 * Concept: the screen is the only light in the room. The page is dark, and
 * whichever live site is on the monitor lights it in its own color. One
 * variable drives everything: `active` (set by scroll position, pointer and
 * focus) picks the monitor's page, the room light, the dimmed rows and the
 * frame that morphs into the case study. Motion verb: load and paint. A load
 * line runs across the address bar, then the site paints in top to bottom.
 */

// ─── Helpers ──────────────────────────────────────────────────────────────────

function yearRange(projects: ShowcaseProject[]) {
  const years = projects.map((p) => Number(p.date?.slice(0, 4))).filter(Boolean)
  if (years.length === 0) return null
  const [min, max] = [Math.min(...years), Math.max(...years)]
  return min === max ? `${min}` : `${min} to ${max}`
}

const statusOf = (p: ShowcaseProject) => STATUS_CONFIG[p.status ?? ''] ?? STATUS_CONFIG.completed
const ratioOf = (p: ShowcaseProject) =>
  p.image?.width && p.image?.height ? p.image.width / p.image.height : 2

function StatusDot({ project }: { project: ShowcaseProject }) {
  const cfg = statusOf(project)
  return (
    <span className="relative flex h-2 w-2 flex-shrink-0" aria-hidden="true">
      {project.status === 'inProgress' && (
        <span className={`absolute inset-0 animate-pulse-ring rounded-full ${cfg.dot}`} />
      )}
      <span className={`relative h-2 w-2 rounded-full ${cfg.dot}`} />
    </span>
  )
}

/** The address bar: status, the domain typing itself in, and the load line. */
function AddressBar({
  project,
  loadKey,
  pointerOnly = false,
}: {
  project: ShowcaseProject
  loadKey?: number
  /** Inside an aria-hidden copy: keep the link out of the tab order. */
  pointerOnly?: boolean
}) {
  const domain = hostname(project.liveUrl)
  return (
    <div className="relative flex h-10 items-center gap-3 border-b border-line/10 bg-surface/90 px-4 font-mono text-[0.75rem] text-subtle">
      <StatusDot project={project} />
      {domain ? (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={pointerOnly ? -1 : undefined}
          className="group/domain relative z-[3] -my-2 inline-flex min-w-0 items-center gap-1 py-2 text-muted transition-colors duration-200 hover:text-fg"
          aria-label={`Visit ${domain} (opens in a new tab)`}
        >
          <span key={loadKey} className="url-type truncate" style={{ '--chars': domain.length } as React.CSSProperties}>
            {domain}
          </span>
          <FiArrowUpRight
            aria-hidden="true"
            className="flex-shrink-0 transition-transform duration-300 ease-out-expo group-hover/domain:-translate-y-0.5 group-hover/domain:translate-x-0.5"
          />
        </a>
      ) : (
        <span className="truncate">{project.title}</span>
      )}
      <span className="ml-auto flex-shrink-0 uppercase tracking-[0.12em]">{statusOf(project).label}</span>
      {/* Load line: runs across the bar each time a new site comes up */}
      <span key={`l${loadKey}`} className="load-line" aria-hidden="true" />
    </div>
  )
}

/** Case studies open in the site with a morph; concepts and design studies open their live site in a new tab. */
function RowLink({ project, className, children }: { project: ShowcaseProject; className: string; children: React.ReactNode }) {
  if (hasCase(project)) {
    return (
      <TransitionLink href={`/project/${project.slug}`} className={className}>
        {children}
      </TransitionLink>
    )
  }
  return (
    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  )
}

function MonitorLink({ project, children }: { project: ShowcaseProject; children: React.ReactNode }) {
  const className = 'group/monitor block no-underline'
  if (hasCase(project)) {
    return (
      <TransitionLink href={`/project/${project.slug}`} tabIndex={-1} className={className}>
        {children}
      </TransitionLink>
    )
  }
  return (
    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" tabIndex={-1} className={className}>
      {children}
    </a>
  )
}

// ─── Monitor (desktop): one sticky screen, every site layered in it ───────────

function Monitor({ projects, active, previous }: { projects: ShowcaseProject[]; active: number; previous: number }) {
  const project = projects[active]
  return (
    <div
      className="monitor overflow-hidden rounded-l-card border border-r-0 border-line/15 bg-surface shadow-lift"
      style={{ viewTransitionName: frameTransitionName(project.slug), '--tone': project.tone ?? FALLBACK_TONE } as React.CSSProperties}
    >
      {/* The whole column is aria-hidden: each row carries these same links for keyboards and readers */}
      <AddressBar project={project} loadKey={active} pointerOnly />
      <MonitorLink project={project}>
        <div className="relative aspect-[16/10] overflow-hidden bg-bg">
          {projects.map((p, i) => (
            <div
              key={p._id}
              className="paint-layer absolute inset-0"
              data-state={i === active ? 'on' : i === previous ? 'under' : 'off'}
            >
              <div className="paint-inner">
                {/* Wider than the screen: the idle pan browses across the whole page */}
                <div className="screen-pan absolute inset-y-0 left-0" style={{ '--ar': ratioOf(p) } as React.CSSProperties}>
                  {p.image?.url && (
                    <Image
                      src={p.image.url}
                      alt={p.image.alt ?? `${p.title} website screenshot`}
                      fill
                      priority={i === 0}
                      // Every screen is one hover away: fetch them all up front
                      loading={i === 0 ? undefined : 'eager'}
                      // Hidden below lg: ask for a sliver there so phones never pay for it
                      sizes="(min-width: 1024px) 80vw, 1px"
                      placeholder={p.image.lqip ? 'blur' : 'empty'}
                      blurDataURL={p.image.lqip}
                      className="object-cover object-left-top"
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
          <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.04)]" />
          {/* Pointer affordance: the case study label rises from the bottom edge */}
          <span className="monitor-label pointer-events-none absolute bottom-5 left-5 z-[4] inline-flex items-center gap-2 rounded-pill bg-fg px-4 py-2 text-[0.85rem] font-semibold text-bg">
            {hasCase(project) ? 'Read the case study' : 'Visit the live site'}
            {hasCase(project) ? <FiArrowRight aria-hidden="true" /> : <FiArrowUpRight aria-hidden="true" />}
          </span>
        </div>
      </MonitorLink>
    </div>
  )
}

// ─── Inline frame (phones and tablets): each row carries its own screen ───────

function InlineFrame({ project, lead, painted }: { project: ShowcaseProject; lead: boolean; painted: boolean }) {
  return (
    <div
      className="overflow-hidden rounded-card border border-line/15 bg-surface shadow-card"
      style={{ viewTransitionName: frameTransitionName(project.slug) } as React.CSSProperties}
    >
      <AddressBar project={project} loadKey={painted ? 1 : 0} />
      <div
        className="paint-layer relative aspect-[var(--ar)] overflow-hidden bg-bg"
        data-state={painted ? 'on' : 'off'}
        style={{ '--ar': ratioOf(project) } as React.CSSProperties}
      >
        <div className="paint-inner">
          {project.image?.url && (
            <Image
              src={project.image.url}
              alt={project.image.alt ?? `${project.title} website screenshot`}
              fill
              priority={lead}
              sizes="(min-width: 1024px) 1px, 100vw"
              placeholder={project.image.lqip ? 'blur' : 'empty'}
              blurDataURL={project.image.lqip}
              className="object-cover object-top"
            />
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Row ──────────────────────────────────────────────────────────────────────

function ProjectRow({
  project,
  index,
  active,
  painted,
  onActivate,
}: {
  project: ShowcaseProject
  index: number
  active: boolean
  painted: boolean
  onActivate: (i: number) => void
}) {
  const year = project.date?.slice(0, 4)
  const meta = [project.role, year].filter(Boolean)
  const domain = hostname(project.liveUrl)
  const words = project.title.split(' ')
  const tail = words.pop()
  const head = words.join(' ')

  return (
    <li
      data-row={index}
      data-active={active}
      onPointerEnter={(e) => e.pointerType === 'mouse' && onActivate(index)}
      onFocusCapture={() => onActivate(index)}
      className="group/row relative lg:flex lg:min-h-[54svh] lg:items-center"
      style={{ '--tone': project.tone ?? FALLBACK_TONE } as React.CSSProperties}
    >
      <article
        className={[
          'relative w-full rounded-card',
          'has-[.card-link:focus-visible]:outline has-[.card-link:focus-visible]:outline-2',
          'has-[.card-link:focus-visible]:outline-offset-[10px] has-[.card-link:focus-visible]:outline-accent-light',
        ].join(' ')}
      >
        {/* Active marker: a rule in the site's own color, drawn top to bottom */}
        <span className="row-rule hidden lg:block" aria-hidden="true" />

        <div className="mb-6 lg:hidden">
          <InlineFrame project={project} lead={index === 0} painted={painted} />
        </div>

        {meta.length > 0 && (
          <p className="m-0 flex flex-wrap gap-x-2 font-mono text-[0.75rem] uppercase tracking-[0.1em] text-subtle">
            {meta.map((m, i) => (
              <span key={i} className="inline-flex gap-2">
                {m}
                {i < meta.length - 1 && <span aria-hidden="true">·</span>}
              </span>
            ))}
          </p>
        )}

        <h2 className="row-title m-0 mt-3 font-display text-[clamp(2.25rem,1.4rem+3.4vw,4.25rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">
          <RowLink
            project={project}
            className="card-link no-underline focus-visible:outline-none after:absolute after:inset-0 after:z-[1] after:rounded-card after:content-['']"
          >
            <span className="row-title-text inline-block">
              {head && `${head} `}
              {/* The arrow travels with the last word, never alone on a line */}
              <span className="whitespace-nowrap">
                {tail}
                <FiArrowUpRight aria-hidden="true" className="row-arrow ml-[0.1em] inline-block h-[0.55em] w-[0.55em] align-[0.38em]" />
              </span>
            </span>
            {!hasCase(project) && <span className="sr-only"> (live site, opens in a new tab)</span>}
          </RowLink>
        </h2>

        {project.excerpt && (
          <p className="row-copy m-0 mt-5 max-w-[34rem] text-body">{project.excerpt}</p>
        )}

        {project.techStack && project.techStack.length > 0 && (
          <ul className="m-0 mt-5 flex list-none flex-wrap gap-1.5 p-0" aria-label="Stack">
            {project.techStack.map((tag) => (
              <li
                key={tag}
                className="rounded-pill border border-line/20 px-2.5 py-1 font-mono text-[0.72rem] leading-none text-muted"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          {/* The whole row is the case-study link (the stretched title link); this names it */}
          <span
            aria-hidden="true"
            className="row-cta inline-flex items-center gap-2 text-[0.95rem] font-semibold text-fg"
          >
            <span className="row-live-text">{hasCase(project) ? 'Read the case study' : 'Visit the live site'}</span>
            {hasCase(project) ? <FiArrowRight className="row-cta-arrow" /> : <FiArrowUpRight className="row-cta-arrow" />}
          </span>
        {/* The live site, as its own tap target (phones also have it in the address bar) */}
        {domain && hasCase(project) && (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="row-live relative z-[2] -my-2.5 inline-flex min-h-[2.75rem] items-center gap-1.5 font-mono text-[0.75rem] uppercase tracking-[0.12em] text-muted no-underline"
          >
            <span className="row-live-text">Visit the live site</span>
            <FiArrowUpRight aria-hidden="true" className="row-live-arrow" />
            <span className="sr-only">: {domain} (opens in a new tab)</span>
          </a>
        )}
        </div>
      </article>
    </li>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ProjectIndex({ projects }: { projects: ShowcaseProject[] }) {
  const [active, setActive] = useState(0)
  const [previous, setPrevious] = useState(0)
  const [painted, setPainted] = useState<Set<number>>(() => new Set([0]))
  const listRef = useRef<HTMLOListElement>(null)
  const years = yearRange(projects)

  const activeRef = useRef(0)

  const activate = useCallback((i: number) => {
    if (activeRef.current === i) return
    setPrevious(activeRef.current)
    activeRef.current = i
    setActive(i)
  }, [])

  // Scroll drives `active`: the row crossing the middle of the viewport is on screen.
  // A second observer paints each phone frame the first time it comes into view.
  useEffect(() => {
    const rows = Array.from(listRef.current?.querySelectorAll<HTMLElement>('[data-row]') ?? [])
    if (rows.length === 0) return
    const index = (el: Element) => Number((el as HTMLElement).dataset.row)

    const center = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && activate(index(e.target))),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          setPainted((s) => (s.has(index(e.target)) ? s : new Set(s).add(index(e.target))))
          seen.unobserve(e.target)
        }),
      { rootMargin: '0px 0px -20% 0px' },
    )
    rows.forEach((r) => {
      center.observe(r)
      seen.observe(r)
    })
    return () => {
      center.disconnect()
      seen.disconnect()
    }
  }, [activate])

  if (projects.length === 0) {
    return (
      <div className="page-top w-full pb-section" data-route="/portfolio">
        <div className="container-page">
          <h1 className="m-0 text-display text-fg">Selected work</h1>
          <p className="mt-6 text-lead text-muted">New case studies are on the way.</p>
        </div>
      </div>
    )
  }

  return (
    // data-route: TransitionLink waits for it before finishing a morph back here
    <div className="page-top w-full pb-section" data-route="/portfolio">
      {/* The room light: one layer per site, cross-faded. Sits above the shared backdrop */}
      <div className="pointer-events-none fixed inset-0 -z-[1] overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0">
          {projects.map((p, i) => (
            <div
              key={p._id}
              className="room-light absolute inset-0 transition-opacity duration-[1400ms] ease-out-expo"
              style={{ '--tone': p.tone ?? FALLBACK_TONE, opacity: i === active ? 1 : 0 } as React.CSSProperties}
            />
          ))}
        </div>
      </div>

      <div className="container-page grid lg:grid-cols-12 lg:gap-x-8">
      <div className="lg:col-span-6 lg:pr-6">
      <header className="lg:flex lg:min-h-[calc(100svh-var(--navbar-h)-clamp(1.5rem,4vw,3rem))] lg:flex-col lg:justify-center lg:pb-[8svh]">
        <h1 className="work-title m-0 -ml-[0.055em] font-display font-extrabold text-fg">
          <span className="work-title-line">Selected</span>{' '}
          <span className="work-title-line">work</span>
        </h1>
        <div className="work-intro mt-8 lg:mt-10">
          <p className="m-0 max-w-[28rem] text-lead text-muted">
            Websites and web apps I design and build myself, from the first sketch to launch. Every one below is
            live on the web, finished or still in progress. The full builds open into the story of how they were made.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/get-started" className="btn btn-primary group">
              Start your project
              <FiArrowRight aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <a
              href={DEFAULT_BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="row-live inline-flex items-center gap-1.5 text-[0.95rem] font-semibold text-fg no-underline"
            >
              <span className="row-live-text">Book a free call</span>
              <FiArrowUpRight aria-hidden="true" className="row-live-arrow" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          <p className="m-0 mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.75rem] uppercase tracking-[0.12em] text-subtle">
            <span>{projects.length} live sites</span>
            {years && (
              <>
                <span aria-hidden="true">·</span>
                <span>{years}</span>
              </>
            )}
          </p>
        </div>
      </header>

      <section aria-label="Projects" className="mt-14 lg:mt-0">
        <ol
          ref={listRef}
          className="m-0 grid list-none gap-y-16 p-0 sm:gap-y-20 lg:gap-y-0 lg:pb-[18svh]"
        >
          {projects.map((project, i) => (
            <ProjectRow
              key={project._id}
              project={project}
              index={i}
              active={i === active}
              painted={painted.has(i)}
              onActivate={activate}
            />
          ))}
        </ol>
      </section>
      </div>

        {/* Sticky screen beside the title and every row, bleeding off the right edge */}
        <div className="monitor-col relative hidden lg:col-span-6 lg:block" aria-hidden="true">
          <div className="sticky top-nav flex h-[calc(100svh-var(--navbar-h))] items-center">
            <div className="w-full">
              <Monitor projects={projects} active={active} previous={previous} />
            </div>
          </div>
        </div>
      </div>

      <div className="container-page mt-16 lg:mt-8">
        <div className="flex flex-col gap-4 border-t border-line/15 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="m-0 text-muted">Older experiments and clones live on GitHub.</p>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="-my-2 inline-flex min-h-[2.75rem] items-center gap-2 self-start font-mono text-[0.8rem] text-muted underline decoration-line/40 underline-offset-4 transition-colors hover:text-fg hover:decoration-fg sm:self-auto"
          >
            <FiGithub aria-hidden="true" />
            github.com/FelipeCantu
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </div>
  )
}
