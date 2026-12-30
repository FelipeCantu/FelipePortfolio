import Link from 'next/link'
import { FiArrowRight, FiArrowUpRight } from 'react-icons/fi'
import { DEFAULT_BOOKING_URL } from '@/lib/portal/booking'

/**
 * Closing call to action: a big statement on the left, and two ways in on the
 * right, set as large rows like the portfolio list. Hovering a row paints a
 * tint down over it (the site's "load and paint" verb). `data-final-cta` lets
 * the mobile action bar step aside while this section is on screen.
 */
export default function FinalCta() {
  return (
    <section
      className="final-cta section-y relative isolate overflow-clip border-t border-line/10"
      aria-labelledby="final-cta-heading"
      data-final-cta=""
    >
      <div aria-hidden="true" className="final-cta-glow" />
      <div className="container-page grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-6">
        <div className="lg:col-span-7">
          <p className="flex items-center gap-2.5 font-mono text-eyebrow uppercase text-muted">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inset-0 rounded-full bg-success motion-safe:animate-pulse-ring" />
              <span className="relative h-2 w-2 rounded-full bg-success" />
            </span>
            Available for new projects
          </p>
          <h2 id="final-cta-heading" className="final-cta-title scroll-paint mt-6 text-fg">
            Tell me what you’re building.
          </h2>
          <p className="lead mt-6 max-w-xl">
            Send a few lines about your project and I’ll reply within 24 hours with next steps. Would
            you rather talk it through first? Pick a time for a free call.
          </p>
        </div>

        <ul className="m-0 list-none border-t border-line/20 p-0 lg:col-span-5">
          <li>
            <Link href="/get-started" className="cta-row cta-row-primary group">
              <span className="cta-row-fill" aria-hidden="true" />
              <span className="flex flex-col gap-1.5">
                <span className="font-mono text-eyebrow uppercase text-subtle">Online form</span>
                <span className="cta-row-label">Start your project</span>
              </span>
              <span className="cta-row-icon" aria-hidden="true">
                <FiArrowRight />
              </span>
            </Link>
          </li>
          <li>
            <a href={DEFAULT_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="cta-row group">
              <span className="cta-row-fill" aria-hidden="true" />
              <span className="flex flex-col gap-1.5">
                <span className="font-mono text-eyebrow uppercase text-subtle">On my calendar</span>
                <span className="cta-row-label">
                  Book a free call<span className="sr-only"> (opens in a new tab)</span>
                </span>
              </span>
              <span className="cta-row-icon" aria-hidden="true">
                <FiArrowUpRight />
              </span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  )
}
