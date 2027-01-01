'use client'

import { useState } from 'react'
import Link from 'next/link'
import { FiArrowRight, FiPlus } from 'react-icons/fi'

type Need = { need: string; answer: string; includes: string[]; cta: string; href: string }

/** Everything Felipe offers, grouped by what a client would say, not by technology. */
const NEEDS: Need[] = [
  {
    need: 'I need a website',
    answer: 'A custom site that loads fast, works on every phone and is set up so Google can find it. You see the design before I build it.',
    includes: ['Business websites', 'Band and artist sites', 'Landing pages', 'Text and photos you can edit yourself'],
    cta: 'Start your website',
    href: '/get-started?type=website',
  },
  {
    need: 'I want to sell online',
    answer: 'A store with secure checkout, stock tracking and automatic order emails, on Shopify or built just for you.',
    includes: ['Products and merch', 'Digital downloads', 'Pre-orders', 'Donations'],
    cta: 'Start your store',
    href: '/get-started?type=ecommerce',
  },
  {
    need: 'I want bookings and leads handled for me',
    answer: 'Your website answers questions, takes bookings and follows up, and every customer is saved in one dashboard.',
    includes: ['Online booking', 'AI chat', 'Customer dashboard', 'Automatic emails'],
    cta: 'See how it works',
    href: '#website-system',
  },
  {
    need: 'My site is old, slow or broken',
    answer: 'Start with a free video review of your site. I’ll show you the three fixes that matter most, and you decide what to do next.',
    includes: ['Redesigns and rebuilds', 'Speed and bug fixes', 'Security', 'Accessibility'],
    cta: 'Get a free site review',
    href: '/get-started?type=audit',
  },
  {
    need: 'I have an idea for an app',
    answer: 'I’ll turn it into something people can use, starting with a design you can click through and test.',
    includes: ['iPhone and Android apps', 'Web apps and client portals', 'Subscription products', 'Connections to tools you already use'],
    cta: 'Tell me your idea',
    href: '/get-started?type=web-app',
  },
  {
    need: 'I want someone to look after my site',
    answer: 'Pick only the help you want, from small changes to a monthly visitor report, and pay only for what you pick.',
    includes: ['Hosting and security updates', 'Small changes', 'Bug tracking', 'Visitor and lead reports'],
    cta: 'See monthly prices',
    href: '/services#monthly',
  },
]

export default function Services() {
  const [open, setOpen] = useState(0)

  return (
    <section id="services" className="section-y border-t border-line/10" aria-labelledby="services-heading">
      <div className="container-page grid gap-10 lg:grid-cols-[4fr_7fr] lg:gap-16">
        <header className="lg:sticky lg:top-[calc(var(--navbar-h)+3rem)] lg:self-start">
          <h2 id="services-heading" className="scroll-paint text-h1 text-fg [text-wrap:balance]">What do you need help with?</h2>
          <p className="lead mt-4 max-w-md">Pick the one that sounds like you.</p>
          <Link href="/services" className="btn btn-secondary mt-6">
            See services and prices
            <FiArrowRight aria-hidden="true" />
          </Link>
        </header>

        <ul className="m-0 list-none border-t border-line/20 p-0">
          {NEEDS.map((n, i) => {
            const isOpen = open === i
            return (
              <li key={n.need} className="border-b border-line/20">
                <h3 className="m-0">
                  <button
                    type="button"
                    id={`need-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`need-panel-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className="need-row"
                  >
                    <span className="need-label">{n.need}</span>
                    <FiPlus aria-hidden="true" className="need-icon" />
                  </button>
                </h3>
                <div
                  id={`need-panel-${i}`}
                  role="region"
                  aria-labelledby={`need-${i}`}
                  className="need-panel"
                  data-open={isOpen}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div className="pb-8 pr-2 sm:pr-14">
                      <p className="max-w-xl text-body text-muted">{n.answer}</p>
                      <ul className="mt-5 grid list-none gap-x-8 gap-y-2 p-0 text-small text-fg sm:grid-cols-2">
                        {n.includes.map((x) => (
                          <li key={x} className="flex gap-2.5">
                            <span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent-light" />
                            {x}
                          </li>
                        ))}
                      </ul>
                      {/* Gold is kept for the buttons that start a project */}
                      <Link href={n.href} className={`btn mt-6 ${n.cta.startsWith('Start') ? 'btn-gold shadow-none' : 'btn-secondary'}`}>
                        {n.cta}
                        <FiArrowRight aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
