import Link from 'next/link'
import type { IconType } from 'react-icons'
import { FaCalendarCheck, FaComments, FaEnvelopeOpenText, FaGlobe, FaTachometerAlt, FaWpforms } from 'react-icons/fa'
import { FiArrowRight, FiPlus } from 'react-icons/fi'

/** The packaged offer: a website plus the tools behind it. Opens Get Started with "system" selected. */
const INCLUDED: { icon: IconType; title: string; text: string }[] = [
  { icon: FaGlobe, title: 'Your website', text: 'Custom designed, fast, and easy to use on a phone.' },
  { icon: FaWpforms, title: 'Lead forms', text: 'Short forms that ask the right questions and save every answer.' },
  { icon: FaCalendarCheck, title: 'Online booking', text: 'Customers pick a time that’s open on your calendar.' },
  { icon: FaComments, title: 'AI chat assistant', text: 'Answers common questions from your own info, day or night.' },
  { icon: FaTachometerAlt, title: 'Customer dashboard', text: 'Every lead, booking and note in one private place.' },
  { icon: FaEnvelopeOpenText, title: 'Automatic follow-up', text: 'Confirmations and reminders go out by email on their own.' },
]

/** An example, not a client story: what the system does with one customer. */
const EXAMPLE = [
  { title: 'A customer asks a question', text: 'It’s 9 pm and you’re closed. The chat assistant answers from your own info.' },
  { title: 'They book a time', text: 'They choose an open spot without calling or waiting to hear back.' },
  { title: 'You both hear about it', text: 'They get a confirmation. You get an alert with their details.' },
  { title: 'Nothing gets lost', text: 'The customer is saved in your dashboard, and a reminder goes out before the visit.' },
]

const ADD_ONS = ['Missed-call text back', 'Text reminders', 'Google review requests', 'English and Spanish', 'Online deposits']

export default function WebsiteSystem() {
  return (
    <section id="website-system" className="section-y border-t border-line/10" aria-labelledby="system-heading">
      <div className="container-page">
        <header className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Website + customer system</p>
          <h2 id="system-heading" className="mt-3 text-h2 text-fg">A website that answers, books and follows up for you</h2>
          <p className="lead mt-4">
            Get the site and the tools behind it as one project, so new customers don’t slip away while you’re busy working.
          </p>
        </header>

        <div className="mt-12 grid gap-10 lg:grid-cols-[3fr_2fr] lg:gap-12">
          <div>
            <h3 className="text-h3 text-fg">What’s included</h3>
            <ul className="mt-6 grid list-none gap-x-8 gap-y-7 p-0 sm:grid-cols-2">
              {INCLUDED.map((f) => (
                <li key={f.title} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-accent/10 text-[1.15rem] text-accent-light" aria-hidden="true">
                    <f.icon />
                  </span>
                  <span>
                    <span className="block font-bold text-fg">{f.title}</span>
                    <span className="mt-1 block text-small text-muted">{f.text}</span>
                  </span>
                </li>
              ))}
            </ul>

            <h3 className="mt-10 font-bold text-fg">Optional add-ons</h3>
            <ul className="mt-3 flex list-none flex-wrap gap-2 p-0">
              {ADD_ONS.map((a) => (
                <li key={a} className="chip">
                  <FiPlus aria-hidden="true" className="mr-1 inline" />
                  {a}
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-6 sm:p-8">
            <h3 className="text-h3 text-fg">How it could work for you</h3>
            <ol className="mt-6 grid list-none gap-6 p-0">
              {EXAMPLE.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-ink" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-bold text-fg">{s.title}</span>
                    <span className="mt-1 block text-small text-muted">{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mt-12 flex justify-center">
          <Link href="/get-started?type=system" className="btn btn-primary group">
            Plan My System
            <FiArrowRight aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  )
}
