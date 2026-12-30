'use client'

import Link from 'next/link'
import { m as motion, type Variants } from 'framer-motion'
import { FaGithub, FaLinkedin, FaInstagram, FaFacebook } from 'react-icons/fa'
import { FiArrowRight } from 'react-icons/fi'
import { trackEvent } from '@/lib/analytics'
import Typewriter from '@/components/ui/Typewriter'

// ─── Data ─────────────────────────────────────────────────────────────────────

const socialLinks = [
  { href: 'https://github.com/FelipeCantu', icon: FaGithub, label: 'GitHub profile' },
  { href: 'https://www.linkedin.com/in/felipe-cantu-jr-308bab457/', icon: FaLinkedin, label: 'LinkedIn profile' },
  { href: 'https://instagram.com/son_of_robot_', icon: FaInstagram, label: 'Instagram profile' },
  { href: 'https://facebook.com/profile.php?id=100064306140476', icon: FaFacebook, label: 'Facebook profile' },
]

// Headline endings the typewriter cycles through, after a fixed "I build websites that"
const headlinePhrases = ['grow your business', 'bring in new clients']

// ─── Motion ───────────────────────────────────────────────────────────────────

const EASE = [0.22, 1, 0.36, 1] as const

const stack: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } },
}

const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
}

const avatarIn: Variants = {
  hidden: { opacity: 0, scale: 0.85 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.9, ease: EASE } },
}

// ─── Decorative orbit ─────────────────────────────────────────────────────────
// Three slow, low-contrast rings with a few travelling dots. Purely decorative
// (aria-hidden) and static for reduced-motion users via `motion-safe:`.

function OrbitRing({
  size,
  duration,
  reverse,
  dot,
}: {
  size: string
  duration: string
  reverse?: boolean
  dot?: 'accent' | 'gold' | 'white'
}) {
  const dotColor = dot === 'gold' ? 'bg-gold' : dot === 'white' ? 'bg-fg' : 'bg-accent-light'
  return (
    <div
      className="absolute left-1/2 top-1/2 rounded-full border border-dashed border-accent-light/[0.14] motion-safe:animate-[orbit_var(--d)_linear_infinite]"
      style={
        {
          width: size,
          height: size,
          marginLeft: `calc(${size} / -2)`,
          marginTop: `calc(${size} / -2)`,
          '--d': duration,
          animationDirection: reverse ? 'reverse' : 'normal',
        } as React.CSSProperties
      }
    >
      {dot && (
        <span
          className={`absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ${dotColor} shadow-[0_0_14px_2px_rgb(var(--c-accent)/0.55)]`}
        />
      )}
    </div>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function HomeHero() {
  return (
    <section className="home-hero relative isolate flex min-h-svh w-full items-center overflow-hidden pb-16 pt-[calc(var(--navbar-h)+2rem)]">
      {/* Ambient orbit decoration */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute left-1/2 top-1/2 h-0 w-0 lg:left-[28%]">
          <OrbitRing size="min(70vw, 420px)" duration="60s" dot="accent" />
          <OrbitRing size="min(100vw, 640px)" duration="90s" reverse dot="gold" />
          <OrbitRing size="min(140vw, 900px)" duration="140s" dot="white" />
        </div>
        {/* Soft vignette so text always sits on a calm field */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgb(var(--c-bg)/0.7)_100%)]" />
      </div>

      <motion.div
        className="hero-grid container-page grid items-center gap-10 lg:grid-cols-[auto_1fr] lg:gap-20"
        variants={stack}
        initial="hidden"
        animate="show"
      >
        {/* Hexagonal avatar */}
        <motion.div variants={avatarIn} className="mx-auto lg:mx-0">
          <div className="relative">
            <div
              className="absolute -inset-4 rounded-full bg-accent/20 blur-3xl motion-safe:animate-pulse"
              aria-hidden="true"
            />
            <div className="hero-avatar hex-clip relative h-[190px] w-[170px] bg-gradient-to-br from-accent-light/70 via-accent/30 to-accent-dark/10 p-[3px] sm:h-[250px] sm:w-[220px] lg:h-[330px] lg:w-[290px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/avatarpic.webp"
                alt="Felipe Cantu Jr"
                width={290}
                height={330}
                className="hex-clip h-full w-full bg-surface object-cover"
              />
            </div>
          </div>
        </motion.div>

        {/* Copy */}
        <div className="text-center lg:text-left">
          <motion.p variants={rise} className="eyebrow">
            Web designer &amp; developer
            <span className="max-sm:hidden"> &middot; Working with clients everywhere</span>
          </motion.p>

          <motion.h1 variants={rise} className="hero-title mt-4 text-display text-fg">
            <span className="sr-only">I build websites that grow your business and bring in new clients</span>
            <span aria-hidden="true">I build websites that </span>
            <Typewriter phrases={headlinePhrases} />
          </motion.h1>

          <motion.p variants={rise} className="hero-lead lead mx-auto mt-6 max-w-xl lg:mx-0">
            Wherever your business is, I can build your website. I work remotely from Oklahoma City. I design and
            build fast, polished sites and apps for bands, artists and small businesses, and you can follow every step
            in your own client portal.
          </motion.p>

          <motion.div variants={rise} className="hero-actions mt-9 flex flex-wrap justify-center gap-3 lg:justify-start">
            <Link
              href="/get-started"
              onClick={() => trackEvent('cta_click', { label: 'start_project' })}
              className="btn btn-gold group"
            >
              Start Your Project
              <FiArrowRight
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
            <Link
              href="/portfolio"
              onClick={() => trackEvent('cta_click', { label: 'view_work' })}
              className="btn btn-secondary"
            >
              See My Work
            </Link>
          </motion.div>

          <motion.p variants={rise} className="hero-note mt-4 text-small text-subtle">
            Free project chat &middot; Reply within 24 hours &middot; No obligation
          </motion.p>
          {/* TODO(Felipe): add a real proof point here (e.g. number of sites launched, a client logo or a short quote). */}

          {/* On phones these live in the menu and the footer, so the opening fits one screen */}
          <motion.ul variants={rise} className="mt-10 flex max-sm:hidden justify-center gap-3 lg:justify-start">
            {socialLinks.map(({ href, icon: Icon, label }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  onClick={() => trackEvent('social_click', { platform: label.toLowerCase() })}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-line/25 bg-white/[0.04] text-muted transition-[color,border-color,background-color,transform] duration-200 hover:-translate-y-1 hover:border-accent-light/60 hover:bg-accent/10 hover:text-fg"
                >
                  <Icon size={18} aria-hidden="true" />
                </a>
              </li>
            ))}
          </motion.ul>
        </div>
      </motion.div>
    </section>
  )
}
