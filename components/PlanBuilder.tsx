'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { useReducedMotion } from 'framer-motion'
import { FiArrowRight, FiCheck, FiMinus, FiPlus } from 'react-icons/fi'
import PlanPreview from '@/components/PlanPreview'
import { EXTRAS, HOSTING, MONTHLY, PROJECTS, TIERS, type MonthlyRow } from '@/components/servicesData'
import { trackEvent } from '@/lib/analytics'
import {
  EMPTY_PLAN, MAX_EXTRA_PAGES, MONTHLY_PICKS, SWITCH_EXTRAS, betterPlan, encodePlan, monthlyFits, parsePlan, planLines, planLink, planPrice,
  planTotals, priceOf, tidyPlan, usd, type Plan,
} from '@/lib/plan'

const PAGE = EXTRAS.find((e) => e.id === 'page')!
const HOSTING_DETAIL = MONTHLY.find((m) => m.id === 'hosting')?.detail

/** Counts from the last number to the new one. The real number is there at once for reduced motion. */
function Amount({ value }: { value: number }) {
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(value)
  const now = useRef(value)
  useEffect(() => {
    const from = now.current
    if (from === value) return
    let frame = 0
    const start = performance.now()
    const tick = (t: number) => {
      const k = reduce ? 1 : Math.min(1, Math.max(0, (t - start) / 450))
      now.current = Math.round(from + (value - from) * (1 - (1 - k) ** 3))
      setShown(now.current)
      if (k < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, reduce])
  return <>{usd(shown)}</>
}

function Step({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <fieldset id={id} className="plan-step">
      <legend className="text-h2 font-display text-fg">{title}</legend>
      {lead && <p className="mt-3 max-w-xl text-muted">{lead}</p>}
      <div className="mt-6 border-t border-line/20">{children}</div>
    </fieldset>
  )
}

/** One line you can pick: the whole row is the label of a real checkbox or radio button. */
function Pick({ type, name, checked, disabled, onChange, title, detail, price }: {
  type: 'checkbox' | 'radio'; name: string; checked: boolean; disabled?: boolean; onChange: () => void
  title: string; detail?: string; price: ReactNode
}) {
  return (
    <label className="pick" data-on={checked} data-off={disabled}>
      <input type={type} name={name} checked={checked} disabled={disabled} onChange={onChange} className="pick-input" />
      <span className="pick-box" data-type={type} aria-hidden="true"><FiCheck /></span>
      <span className="min-w-0">
        <span className="block font-semibold text-fg">{title}</span>
        {detail && <span className="mt-1 block text-small text-muted">{detail}</span>}
      </span>
      <span className="pick-price">{price}</span>
    </label>
  )
}

/**
 * Upkeep for something the website doesn't have yet. It still answers a click: one press adds both,
 * with the price of the other part in plain view. A store is its own project, so that one opens the form.
 */
function PickWith({ row, onAdd }: { row: MonthlyRow; onAdd: (id: string) => void }) {
  const id = row.needs![0]
  const other = [...EXTRAS, ...PROJECTS].find((x) => x.id === id)!
  const price = `${other.from ? 'from ' : ''}${usd(other.amount)}`
  const body = (
    <>
      <span className="pick-box pick-box-add" aria-hidden="true"><FiPlus /></span>
      <span className="min-w-0">
        <span className="block font-semibold text-fg">{row.name}</span>
        <span className="mt-1 block text-small text-muted">{row.detail}</span>
        <span className="pick-with">{row.needsText}, {price}</span>
      </span>
      <span className="pick-price">{usd(row.amount)}<span className="font-normal text-subtle"> a month</span></span>
    </>
  )
  if (PROJECTS.some((p) => p.id === id)) {
    return <Link href={planLink(tidyPlan({ ...EMPTY_PLAN, base: id, monthly: [row.id] }))} className="pick no-underline">{body}</Link>
  }
  return <button type="button" onClick={() => onAdd(id)} className="pick w-full text-left">{body}</button>
}

function StartLink({ plan, className = '', children }: { plan: Plan; className?: string; children: ReactNode }) {
  return (
    <Link href={planLink(plan)} onClick={() => trackEvent('plan_start', { plan: encodePlan(plan), value: planTotals(plan).once })} className={`btn btn-gold ${className}`}>
      {children}
      <FiArrowRight aria-hidden="true" />
    </Link>
  )
}

function Receipt({ plan, onSwitch }: { plan: Plan; onSwitch: (p: Plan) => void }) {
  const { once, from, monthly } = planTotals(plan)
  const better = betterPlan(plan)
  return (
    <div className="plan-receipt">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <p className="m-0">
          <span className="block text-small text-muted">{from ? 'One time, from' : 'One time'}</span>
          <span className="plan-total"><Amount value={once} /></span>
        </p>
        <p className="m-0 text-right">
          <span className="block text-small text-muted">Each month</span>
          <span className="font-display text-h2 tabular-nums text-fg"><Amount value={monthly} /></span>
        </p>
      </div>
      <ul className="plan-lines" tabIndex={0} aria-label="What you picked">
        {planLines(plan).map((l) => (
          <li key={l.id}>
            <span>{l.name}</span>
            <span className="tabular-nums">{priceOf(l)}{l.monthly && ' a month'}</span>
          </li>
        ))}
      </ul>
      {better && (
        <p className="plan-better">
          <span>
            {better.name} covers all of this for {usd(planTotals(better.plan).once)}
            {better.saves ? `, which is ${usd(better.saves)} less.` : ', the same price.'}
          </span>
          <button type="button" onClick={() => onSwitch(better.plan)}>Switch to {better.name}</button>
        </p>
      )}
      <StartLink plan={plan} className="mt-4 min-h-[3.25rem] w-full text-base">Start with this plan</StartLink>
      <p className="mt-3 text-center text-small text-subtle">Nothing to pay now. Your picks go with you to a short form.</p>
    </div>
  )
}

/**
 * Pick a website, add to it, and watch a sample site and the price build up. The plan lives in the
 * address bar, so the back button and "Change my plan" on the Get Started form bring it back.
 */
export default function PlanBuilder({ children }: { children: ReactNode }) {
  const [plan, setPlan] = useState<Plan>(EMPTY_PLAN)
  const [touched, setTouched] = useState(false)
  const [barOn, setBarOn] = useState(false)
  const options = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const saved = parsePlan(new URLSearchParams(window.location.search).get('plan'))
    if (saved && TIERS.some((t) => t.id === saved.base)) setPlan(saved)
  }, [])

  const change = (next: Partial<Plan>) => {
    const tidy = tidyPlan({ ...plan, ...next })
    setPlan(tidy)
    setTouched(true)
    window.history.replaceState(null, '', `${window.location.pathname}?plan=${encodePlan(tidy)}`)
  }
  const toggle = (field: 'extras' | 'monthly', id: string) =>
    change({ [field]: plan[field].includes(id) ? plan[field].filter((x) => x !== id) : [...plan[field], id] })

  // Phones: the total follows along while the options are in the middle of the screen, until the full receipt
  useEffect(() => {
    if (!options.current) return
    const io = new IntersectionObserver(([e]) => setBarOn(e.isIntersecting), { rootMargin: '-55% 0px -44% 0px' })
    io.observe(options.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => { bar.current?.toggleAttribute('inert', !barOn) }, [barOn])

  const tier = TIERS.find((t) => t.id === plan.base) ?? TIERS[0]

  return (
    <div id="build" className="plan container-page page-top">
      <header className="plan-head">{children}</header>

      <div className="plan-stage">
        <PlanPreview plan={plan} />
        <div className="max-lg:hidden"><Receipt plan={plan} onSwitch={change} /></div>
      </div>

      <div className="plan-options">
        <div ref={options}>
        <Step id="websites" title="Start with a website">
          {TIERS.map((t) => (
            <label key={t.id} className="tier" data-on={plan.base === t.id}>
              <input type="radio" name="website" checked={plan.base === t.id} onChange={() => change({ base: t.id })} className="pick-input" />
              <span className="tier-top">
                <span className="tier-name">{t.name}</span>
                <span className="tier-name tabular-nums">{usd(t.amount)}</span>
              </span>
              <span className="mt-1 flex flex-wrap justify-between gap-x-6 text-small text-muted">
                <span>{t.bestFor}</span>
                <span>{t.time}</span>
              </span>
              <span className="mt-4 block text-small text-muted">
                {t.intro && <span className="mb-1.5 block font-semibold text-fg">{t.intro}</span>}
                <span className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
                  {t.includes.map((x) => (
                    <span key={x} className="flex gap-2"><FiCheck aria-hidden="true" className="mt-[0.25em] shrink-0 text-accent-light" />{x}</span>
                  ))}
                </span>
              </span>
            </label>
          ))}
        </Step>

        <Step id="extras" title="Add only the extras you want" lead="If your extras would cost as much as the next website up, I’ll tell you right here.">
          <div className="pick" data-on={plan.pages > 0}>
            <span className="plan-stepper">
              <button type="button" aria-label="One page fewer" disabled={!plan.pages} onClick={() => change({ pages: plan.pages - 1 })}><FiMinus aria-hidden="true" /></button>
              <button type="button" aria-label="One page more" disabled={plan.pages >= MAX_EXTRA_PAGES} onClick={() => change({ pages: plan.pages + 1 })}><FiPlus aria-hidden="true" /></button>
            </span>
            <span className="min-w-0">
              <span className="block font-semibold text-fg">{PAGE.name}</span>
              <span className="mt-1 block text-small text-muted" role="status">
                {tier.name} has {tier.pages === 1 ? '1 page' : `up to ${tier.pages} pages`}{plan.pages ? `. You added ${plan.pages}` : ''}
              </span>
            </span>
            <span className="pick-price">{usd(PAGE.amount)}<span className="font-normal text-subtle"> each</span></span>
          </div>
          {SWITCH_EXTRAS.map((e) => {
            const included = tier.has.includes(e.id)
            return (
              <Pick
                key={e.id} type="checkbox" name={e.id} title={e.name}
                checked={included || plan.extras.includes(e.id)} disabled={included}
                onChange={() => toggle('extras', e.id)}
                price={included ? <span className="font-normal text-muted">Included</span> : priceOf(e)}
              />
            )
          })}
        </Step>

        <Step id="hosting" title="Host it anywhere you like" lead="Hosting is what keeps your site online. Use any company that can run it, or leave it to me. Putting your finished site live is part of the website price either way.">
          {HOSTING.map((h) => (
            <Pick
              key={h.id} type="radio" name="hosting" checked={plan.hosting === h.id} onChange={() => change({ hosting: h.id })}
              title={h.choice} detail={h.id === 'me' ? HOSTING_DETAIL : undefined}
              price={<><span className="block">{h.setup}</span><span className="block text-small font-normal text-muted">{h.monthly}</span></>}
            />
          ))}
          <p className="mt-5 max-w-xl text-small text-muted">
            Not sure? Leave it blank and we’ll decide together. If your host needs more than an hour of setup, I’ll give you a price first, at $75 an hour.
          </p>
        </Step>

        <Step id="monthly" title="Build your own monthly plan" lead="Nothing here is required. You can add, drop or cancel before any month’s bill. Unused time doesn’t carry over.">
          {MONTHLY_PICKS.map((m) => {
            if (!monthlyFits(plan, m.id)) {
              return <PickWith key={m.id} row={m} onAdd={(id) => {
                change({ extras: [...plan.extras, id], monthly: [...plan.monthly, m.id] })
                // The button turns into a checkbox: keep the keyboard on it
                requestAnimationFrame(() => document.querySelector<HTMLInputElement>(`input[name="${m.id}"]`)?.focus({ preventScroll: true }))
              }} />
            }
            return (
              <Pick
                key={m.id} type="checkbox" name={m.id} checked={plan.monthly.includes(m.id)} onChange={() => toggle('monthly', m.id)}
                title={m.name} detail={m.detail}
                price={<>{usd(m.amount)}<span className="font-normal text-subtle"> a month</span></>}
              />
            )
          })}
          <p className="mt-5 max-w-xl text-small text-muted">
            If a change needs more time than your pick covers, I’ll give you a price first. Monthly SEO is work on your website’s pages. Google
            profile updates are for your business listing on Google Search and Maps. The analytics report explains all your visitors, not only the
            ones from Google.
          </p>
        </Step>

        </div>
        <div className="mt-12 lg:hidden"><Receipt plan={plan} onSwitch={change} /></div>
      </div>

      <p className="sr-only" aria-live="polite">{touched ? `Your total: ${planPrice(plan)}` : ''}</p>

      <div ref={bar} className="mobile-cta plan-bar lg:hidden" data-show={barOn ? '' : undefined} aria-hidden={!barOn}>
        <p className="m-0 min-w-0 flex-1 pl-4 leading-tight">
          <span className="block font-display text-xl font-bold tabular-nums text-fg">
            {planTotals(plan).from && <span className="text-small font-normal text-muted">From </span>}<Amount value={planTotals(plan).once} />
          </span>
          <span className="block text-[0.8rem] text-muted">{planTotals(plan).monthly ? `+ ${usd(planTotals(plan).monthly)} a month` : 'One time'}</span>
        </p>
        <StartLink plan={plan} className="min-h-[3rem]">Start with this</StartLink>
      </div>
    </div>
  )
}
