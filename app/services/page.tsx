import type { Metadata } from 'next'
import Link from 'next/link'
import { FiArrowRight, FiArrowUpRight } from 'react-icons/fi'
import FinalCta from '@/components/FinalCta'
import PlanBuilder from '@/components/PlanBuilder'
import { PROJECTS } from '@/components/servicesData'
import { EMPTY_PLAN, planLink, priceOf } from '@/lib/plan'

const DESCRIPTION =
  'Websites from $600, with the price up front. Pick a website, add only the extras you want, and choose a monthly plan or none. Web designer in Oklahoma City.'

export const metadata: Metadata = {
  title: 'Services and Prices',
  description: DESCRIPTION,
  alternates: { canonical: 'https://felipecantujr.com/services' },
  openGraph: {
    title: 'Services and Prices | Felipe Cantu Jr',
    description: DESCRIPTION,
    url: 'https://felipecantujr.com/services',
    images: [{ url: '/images/felipe.jpg' }],
  },
}

const TERMS = [
  { title: 'Half to start, half at launch', text: 'Each website is a one-time price. Timelines start once I have your deposit, text, photos and logins.' },
  { title: 'The total stays put', text: 'You get the exact total in writing before any work starts. It only changes if you ask for something new and approve its price first.' },
  { title: 'Billed separately', text: 'Domain names, card processing fees and paid tools. I’ll list any you need before we start.' },
  { title: 'It’s yours', text: 'If you ever stop working with me, you keep your website, its content, its code and your domain name once the website is paid in full.' },
]

export default function ServicesPage() {
  return (
    <>
      <PlanBuilder>
        <h1 className="plan-title">
          <span className="work-title-line">Pick a website.</span>
          <span className="work-title-line text-muted">Add only what you need.</span>
        </h1>
        <p className="lead work-intro mt-5 max-w-xl">
          Watch it come together and see the price as you go. If a small fix will do the job, I’ll tell you that before I suggest a new site.
        </p>
      </PlanBuilder>

      <section id="projects" className="section-y border-t border-line/10" aria-labelledby="projects-heading">
        <div className="container-page">
          <h2 id="projects-heading" className="scroll-paint max-w-3xl text-h1 text-fg">Need something else?</h2>
          <ul className="m-0 mt-10 list-none border-t border-line/20 p-0">
            {PROJECTS.map((p) => (
              <li key={p.id} className="other">
                <h3 className="other-name">
                  <Link href={planLink({ ...EMPTY_PLAN, base: p.id })} className="other-link">{p.name}</Link>
                </h3>
                <div className="other-text">
                  <p className="m-0 max-w-md text-muted">{p.detail}.</p>
                  {p.id === 'tuneup' && (
                    <p className="mt-2 max-w-md text-small text-subtle">
                      It suits a site of up to 5 pages that I can log in to. If it won’t help yours, I’ll tell you before you pay. I can’t promise
                      a speed score or a place on Google.
                    </p>
                  )}
                  {p.example && (
                    <a href={p.example.href} target="_blank" rel="noopener noreferrer" className="other-example">
                      {p.example.label}<FiArrowUpRight aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                </div>
                <p className="other-price">{priceOf(p)}</p>
                <FiArrowRight aria-hidden="true" className="other-arrow" />
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <p className="m-0 max-w-xl text-muted">
              <span className="font-semibold text-fg">Not sure what you need?</span> I’ll send you a free video of the three fixes that matter most on
              your current site, within 2 business days.
            </p>
            <Link href="/get-started?type=audit" className="btn btn-secondary self-start md:self-auto">
              Get a free site review
              <FiArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section id="terms" className="section-y border-t border-line/10" aria-labelledby="terms-heading">
        <div className="container-page grid gap-10 lg:grid-cols-[4fr_7fr] lg:gap-16">
          <h2 id="terms-heading" className="scroll-paint text-h1 text-fg">How paying works</h2>
          <dl className="m-0 grid gap-x-12 gap-y-9 sm:grid-cols-2">
            {TERMS.map((t) => (
              <div key={t.title}>
                <dt className="text-h3 font-display text-fg">{t.title}</dt>
                <dd className="m-0 mt-2 text-muted">{t.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <FinalCta />
    </>
  )
}
