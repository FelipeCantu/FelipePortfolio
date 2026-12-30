'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useReducedMotion } from 'framer-motion'
import { FiArrowRight, FiBell, FiCalendar, FiMail, FiMessageCircle } from 'react-icons/fi'

/** What the package does with one customer. The customer is made up. */
const STEPS = [
  { title: 'A customer asks a question', text: 'It’s 9 pm and you’re closed. Your site still answers.' },
  { title: 'They book a time', text: 'No phone tag. They pick an open spot in the chat.' },
  { title: 'You both get the details', text: 'They get a confirmation and you get an alert.' },
  { title: 'The reminder sends itself', text: 'They hear from you the day before the visit.' },
]

const CHAT: { step: number; from: 'customer' | 'site' | 'email'; text: string }[] = [
  { step: 0, from: 'customer', text: 'Do you have anything open Saturday?' },
  { step: 0, from: 'site', text: 'Yes! We have 10:30 am and 2:00 pm.' },
  { step: 1, from: 'customer', text: '2:00 pm, please' },
  { step: 1, from: 'site', text: 'You’re booked for Saturday at 2:00 pm.' },
  { step: 2, from: 'email', text: 'Booking confirmed: Saturday, 2:00 pm' },
  { step: 3, from: 'email', text: 'Reminder: see you tomorrow at 2:00 pm' },
]

const DASHBOARD = [
  { Icon: FiMessageCircle, title: 'New lead: Dana', text: 'Asked about Saturday' },
  { Icon: FiCalendar, title: 'Haircut, Saturday 2:00 pm', text: 'Booked by Dana from the website' },
  { Icon: FiBell, title: 'Alert sent to you', text: 'Dana’s details are saved' },
  { Icon: FiMail, title: 'Reminder sent', text: 'Emailed to Dana on Friday' },
]

const ADD_ONS = 'missed-call text back, text reminders, Google review requests, English and Spanish, and online deposits'
const STEP_MS = 2800

export default function WebsiteSystem() {
  const reduceMotion = useReducedMotion()
  // -1 until the demo is on screen, so the first message is seen arriving
  const [step, setStep] = useState(-1)
  const [auto, setAuto] = useState(false)
  const demo = useRef<HTMLDivElement>(null)

  // Plays through once when it comes into view, then waits for the visitor
  useEffect(() => {
    if (!demo.current) return
    if (reduceMotion) {
      setStep(STEPS.length - 1)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setStep((s) => Math.max(s, 0))
        setAuto(true)
        io.disconnect()
      },
      { threshold: 0.35 }
    )
    io.observe(demo.current)
    return () => io.disconnect()
  }, [reduceMotion])

  useEffect(() => {
    if (!auto || step < 0 || step >= STEPS.length - 1) return
    const t = setTimeout(() => setStep((s) => s + 1), STEP_MS)
    return () => clearTimeout(t)
  }, [auto, step])

  return (
    <section id="website-system" className="section-y border-t border-line/10" aria-labelledby="system-heading">
      <div className="container-page">
        <header className="max-w-3xl">
          <h2 id="system-heading" className="scroll-paint text-h1 text-fg [text-wrap:balance]">Your website can handle customers while you work</h2>
          <p className="lead mt-4 max-w-2xl">
            The Website + Customer System puts your site, booking, AI chat and customer list together as one project.
          </p>
        </header>

        <div className="mt-12 grid gap-8 lg:grid-cols-[4fr_7fr] lg:gap-14">
          <ol className="m-0 grid list-none content-start gap-1 p-0">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <button
                  type="button"
                  aria-current={i === step ? 'step' : undefined}
                  onClick={() => {
                    setAuto(false)
                    setStep(i)
                  }}
                  className="demo-step"
                >
                  <span className="demo-step-number" aria-hidden="true">{i + 1}</span>
                  <span>
                    <span className="block font-bold text-fg">{s.title}</span>
                    <span className="mt-1 block text-small text-muted">{s.text}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>

          {/* The steps say the same thing in words, so the picture is skipped by screen readers */}
          <div ref={demo} aria-hidden="true" className="order-first grid content-start gap-4 sm:grid-cols-2 lg:order-none">
            <div className="rounded-card border border-line/15 bg-surface p-5">
              <p className="text-small font-semibold text-fg">What your customer sees</p>
              <div className="mt-5 flex flex-col gap-2.5">
                {CHAT.map((c) => (
                  <p key={c.text} className="demo-item demo-bubble" data-from={c.from} data-on={c.step <= step}>
                    {c.from === 'email' && <FiMail className="mt-0.5 shrink-0" />}
                    {c.from === 'site' && <span className="demo-dots"><i /><i /><i /></span>}
                    <span className="demo-text">{c.text}</span>
                  </p>
                ))}
              </div>
            </div>
            <div className="rounded-card border border-line/15 bg-raised p-5">
              <p className="text-small font-semibold text-fg">What you see</p>
              <ul className="mt-3 list-none p-0">
                {DASHBOARD.map(({ Icon, title, text }, i) => (
                  <li key={title} className="demo-item flex gap-3 border-b border-line/15 py-4 last:border-0" data-on={i <= step}>
                    <Icon className="mt-1 shrink-0 text-accent-light" />
                    <span>
                      <span className="block text-small font-semibold text-fg">{title}</span>
                      <span className="block text-[0.8rem] text-muted">{text}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-6 border-t border-line/15 pt-8 md:flex-row md:items-center md:justify-between">
          <p className="m-0 max-w-xl text-muted">
            <span className="font-semibold text-fg">You can also add</span> {ADD_ONS}.
          </p>
          <Link href="/get-started?type=system" className="btn btn-primary group self-start md:self-auto">
            Plan My System
            <FiArrowRight aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  )
}
