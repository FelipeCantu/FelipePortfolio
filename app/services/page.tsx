import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { FiArrowRight, FiCheck } from 'react-icons/fi'
import FinalCta from '@/components/FinalCta'
import { EXTRAS, HOSTING, MONTHLY, PROJECTS, TIERS, type Row } from '@/components/servicesData'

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

function Split({ id, title, lead, children }: { id: string; title: string; lead: string; children: ReactNode }) {
  return (
    <section id={id} className="section-y border-t border-line/10" aria-labelledby={`${id}-heading`}>
      <div className="container-page grid gap-10 lg:grid-cols-[4fr_7fr] lg:gap-16">
        <header>
          <h2 id={`${id}-heading`} className="text-h2 text-fg [text-wrap:balance]">{title}</h2>
          <p className="mt-4 max-w-md text-body text-muted">{lead}</p>
        </header>
        <div>{children}</div>
      </div>
    </section>
  )
}

function PriceList({ rows, per }: { rows: Row[]; per?: string }) {
  return (
    <ul className="m-0 list-none border-t border-line/20 p-0">
      {rows.map((r) => (
        <li key={r.name} className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 border-b border-line/20 py-4">
          <div>
            <p className="font-semibold text-fg">{r.name}</p>
            {r.detail && <p className="mt-1 max-w-lg text-small text-muted">{r.detail}</p>}
          </div>
          <p className="whitespace-nowrap font-semibold tabular-nums text-fg">
            {r.price}
            {per && <span className="font-normal text-subtle"> {per}</span>}
          </p>
        </li>
      ))}
    </ul>
  )
}

export default function ServicesPage() {
  return (
    <>
      <div className="container-page page-top pb-section">
        <header className="max-w-3xl">
          <h1 className="text-h1 text-fg [text-wrap:balance]">Pick a website. Add only what you need.</h1>
          <p className="lead mt-5">
            Each website is a one-time price. You pay half to start and half at launch, and then it’s yours. If a small
            fix will do the job, I’ll tell you that before I suggest a new site.
          </p>
        </header>

        <ul className="m-0 mt-12 grid list-none gap-5 p-0 lg:grid-cols-3">
          {TIERS.map((t) => (
            <li key={t.name} className="card flex flex-col p-6 sm:p-7">
              <h2 className="text-h3 text-fg">{t.name}</h2>
              <p className="mt-1 text-small text-muted lg:min-h-[2.75rem]">{t.bestFor}</p>
              <p className="mt-5 font-display text-h1 text-fg">{t.price}</p>
              <p className="mt-1 text-small text-subtle">One time. {t.time}.</p>
              <div className="mt-6 flex-1 border-t border-line/15 pt-5">
                {t.intro && <p className="mb-3 text-small font-semibold text-fg">{t.intro}</p>}
                <ul className="m-0 grid list-none gap-2.5 p-0 text-small text-muted">
                  {t.includes.map((x) => (
                    <li key={x} className="flex gap-2.5">
                      <FiCheck aria-hidden="true" className="mt-[0.2em] shrink-0 text-accent-light" />
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
              <Link href={t.href} className="btn btn-secondary mt-7">
                Start with {t.name}
                <FiArrowRight aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-6 max-w-3xl text-small text-muted">
          You get the exact total in writing before any work starts. It stays the same unless you ask for something new
          and approve its price first. Domain names, card processing fees and paid tools are separate, and I’ll list any
          you need. Timelines start once I have your deposit, text, photos and logins.
        </p>
      </div>

      <Split id="extras" title="Add only the extras you want" lead="Start with any website above and add what it doesn’t already include. If your extras would cost as much as the next website up, I’ll tell you.">
        <PriceList rows={EXTRAS} />
      </Split>

      <Split id="projects" title="Other projects" lead="Not sure what you need? I’ll send you a free video of the three fixes that matter most on your current site, within 2 business days.">
        <PriceList rows={PROJECTS} />
        <p className="mt-5 max-w-2xl text-small text-muted">
          The tune-up suits a site of up to 5 pages that I can log in to. If it won’t help your site, I’ll tell you before
          you pay. I can’t promise a speed score or a place on Google.
        </p>
        <Link href="/get-started?type=audit" className="btn btn-secondary mt-7">
          Get a free site review
          <FiArrowRight aria-hidden="true" />
        </Link>
      </Split>

      <Split id="monthly" title="Build your own monthly plan" lead="Nothing here is required. Pick what you want and pay only for that. You can add, drop or cancel before any month’s bill. Unused time doesn’t carry over.">
        <PriceList rows={MONTHLY} per="a month" />
        <p className="mt-5 max-w-2xl text-small text-muted">
          For example, hosting with me plus small changes is <strong className="text-fg">$65 a month</strong>. Upkeep for
          a booking calendar, customer list, store or chat only applies if your site has one. If a change needs more time
          than your pick covers, I’ll give you a price first.
        </p>
        <p className="mt-4 max-w-2xl text-small text-muted">
          Monthly SEO is work on your website’s pages. Google profile updates are for your business listing on Google
          Search and Maps. The analytics report explains all your visitors, not only the ones from Google.
        </p>
      </Split>

      <Split id="hosting" title="Host it anywhere you like" lead="Your site needs hosting, which is what keeps it online. Use any company that can run it, or leave it to me. Putting your finished site live is part of the website price either way.">
        <ul className="m-0 list-none border-t border-line/20 p-0">
          {HOSTING.map((h) => (
            <li key={h.choice} className="border-b border-line/20 py-4">
              <p className="font-semibold text-fg">{h.choice}</p>
              <dl className="mt-2 grid gap-x-8 gap-y-1 text-small sm:grid-cols-2">
                <div className="flex gap-2"><dt className="text-subtle">One-time setup:</dt><dd className="m-0 text-fg">{h.setup}</dd></div>
                <div className="flex gap-2"><dt className="text-subtle">Each month:</dt><dd className="m-0 text-fg">{h.monthly}</dd></div>
              </dl>
            </li>
          ))}
        </ul>
        <p className="mt-5 max-w-2xl text-small text-muted">
          If your host needs more than an hour of setup, I’ll give you a price first, at $75 an hour. If you ever stop
          working with me, you keep your website, its content, its code and your domain name once the website is paid in
          full.
        </p>
      </Split>

      <FinalCta />
    </>
  )
}
