'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { trackEvent } from '@/lib/analytics'
import {
  FaLaptopCode, FaGlobe, FaMobileAlt, FaShoppingCart, FaPaintBrush, FaTools, FaArrowLeft, FaArrowRight, FaCheck, FaCheckCircle, FaChevronDown,
  FaRocket, FaRobot, FaPlug, FaSyncAlt, FaWrench, FaCloud, FaHeartbeat, FaSearch, FaTachometerAlt,
} from 'react-icons/fa'
import { FiAlertCircle, FiCalendar } from 'react-icons/fi'
import {
  BUDGET_OPTIONS, DAY_OPTIONS, EMPTY_INTAKE, NO_PAGES_TYPES, PAGE_OPTIONS, PROJECT_TYPES, PROJECT_TYPE_GROUPS, TIME_OPTIONS, assetsInOrder, featuresInOrder, PROJECT_TYPE_LABELS,
  TIMELINE_OPTIONS, cleanIntake, type IntakeData, ASSET_INFO, FEATURE_INFO, PAGE_INFO,
  CONTACT_METHODS, PROBLEM_STARTERS, isValidEmail, isValidPhone, needsPhone,
} from '@/lib/portal/intake'
import { DEFAULT_BOOKING_URL } from '@/lib/portal/booking'
import Link from 'next/link'
import { encodePlan, parsePlan, planEditLink, planFeatures, planLines, planName, planPages, planTotals, planType, priceOf, usd } from '@/lib/plan'

// ─── Static data ──────────────────────────────────────────────────────────────

const TYPE_ICONS: Record<string, React.ComponentType> = {
  website: FaGlobe, system: FaTachometerAlt, 'web-app': FaLaptopCode, saas: FaRocket, mobile: FaMobileAlt, ecommerce: FaShoppingCart, ai: FaRobot,
  api: FaPlug, design: FaPaintBrush, audit: FaSearch, rebuild: FaSyncAlt, fix: FaWrench, devops: FaCloud, care: FaHeartbeat, other: FaTools,
}

// Options and answer shape are shared with the client portal (lib/portal/intake.ts)
// The question comes first, then how to reach them (saved right away), then the details
type StepId = 'goal' | 'contact' | 'type' | 'scope' | 'needs' | 'assets' | 'schedule' | 'site'
const PROJECT_STEPS: { id: StepId; label: string }[] = [
  { id: 'goal', label: 'Your Goal' }, { id: 'contact', label: 'Contact' }, { id: 'type', label: 'Project Type' },
  { id: 'scope', label: 'Scope' }, { id: 'needs', label: 'What You Need' }, { id: 'assets', label: 'What You Have' }, { id: 'schedule', label: 'Schedule' },
]
// The free audit is three steps: what's wrong, how to reach you, which site
const AUDIT_STEPS: { id: StepId; label: string }[] = [
  { id: 'goal', label: 'Your Goal' }, { id: 'contact', label: 'Contact' }, { id: 'site', label: 'Your Site' },
]
// A plan from /services already says what kind of project it is
const PLAN_STEPS = PROJECT_STEPS.filter((s) => s.id !== 'type')
const stepsFor = (type: string, plan?: string) => (type === 'audit' ? AUDIT_STEPS : plan ? PLAN_STEPS : PROJECT_STEPS)
/** Starters that suggest their current site is the problem: offer the free audit when one is picked */
const AUDIT_STARTERS = ['My website looks outdated', "My site isn't bringing in customers", 'Something on my site is broken or slow']
/** Finishing this step starts an unfinished request; every later step updates it */
const CONTACT_STEP = 2
/** Every step after the project type is optional, so the request can be sent from there */
const TYPE_STEP = 3
/** A second tap this soon after a step change is a double tap, not an answer to the new step */
const DOUBLE_TAP_MS = 450
/** Progress is kept in this browser so a refresh or a closed tab doesn't lose it */
const STORAGE_KEY = 'fcj-get-started-v1'
const STORAGE_DAYS = 14

// ─── Framer Motion variants ───────────────────────────────────────────────────

const slideVariants = {
  enter:  (dir: number) => ({ x: dir > 0 ? 40 : -40, opacity: 0 }),
  center: { x: 0, opacity: 1, transition: { type: 'spring' as const, stiffness: 300, damping: 30 } },
  exit:   (dir: number) => ({ x: dir > 0 ? -40 : 40, opacity: 0, transition: { duration: 0.16 } }),
}

// ─── Types ────────────────────────────────────────────────────────────────────

type WizardData = IntakeData

type SetField = (f: keyof WizardData, v: string) => void
type ToggleItem = (f: keyof WizardData, v: string) => void

interface StepProps {
  data: WizardData
  set: SetField
  /** True after the visitor tried to continue with required fields missing. */
  showErrors: boolean
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Puts a plan in the answers (or takes it out), along with the project type and features it stands for. */
function withPlan(data: WizardData, code: string): WizardData {
  const before = planFeatures(parsePlan(data.plan))
  const plan = parsePlan(code)
  const features = [...new Set([...data.features.filter((f) => !before.includes(f)), ...planFeatures(plan)])]
  return { ...data, plan: code, features, projectType: plan ? planType(plan) : data.projectType }
}

function contactProblems(data: WizardData) {
  return {
    name: data.name.trim() === '',
    email: !isValidEmail(data.email),
    phone: (data.phone.trim() !== '' && !isValidPhone(data.phone)) || (needsPhone(data.contactMethod) && data.phone.trim() === ''),
  }
}

function isStepValid(id: StepId | undefined, data: WizardData): boolean {
  if (id === 'goal') return (data.problem ?? '').trim().length >= 3
  if (id === 'contact') return !Object.values(contactProblems(data)).some(Boolean)
  if (id === 'type') return data.projectType !== ''
  if (id === 'site') return data.currentWebsite.trim() !== ''
  return true
}

/** Anything at all filled in on an optional step, including its notes */
function hasAnswer(id: StepId, d: WizardData): boolean {
  const notes: Partial<Record<StepId, string[]>> = {
    scope: [d.description, d.goals, d.deadline, d.deadlineReason], needs: [d.techNotes], assets: [d.inspiration], schedule: [d.additionalNotes],
  }
  return answerFor(id, d) !== '' || (notes[id] ?? []).some((v) => v.trim() !== '')
}

// ─── Progress ─────────────────────────────────────────────────────────────────

/** What they've answered in a step, in a few words. Empty when there's nothing yet. */
function answerFor(id: StepId, d: WizardData): string {
  const count = (xs: string[]) => (xs.length ? `${xs.length} picked` : '')
  const join = (xs: (string | undefined)[]) => xs.filter(Boolean).join(' · ')
  switch (id) {
    case 'goal': return (d.problem ?? '').trim()
    case 'contact': return join([d.name.trim(), d.email.trim()])
    case 'type': return PROJECT_TYPE_LABELS[d.projectType] ?? ''
    case 'site': return d.currentWebsite.trim()
    case 'scope': return join([d.plan ? '' : d.budget, d.timeline]) || d.description.trim() || d.goals.trim()
    case 'needs': return count([...(NO_PAGES_TYPES.includes(d.projectType) ? [] : d.pages), ...d.features])
    case 'assets': return count(d.assets)
    case 'schedule': return join([d.preferredDays.join(', '), d.preferredTime])
  }
}

/** Phones and tablets: where they are, in one line, over a bar with one segment per step */
function ProgressBar({ step, labels }: { step: number; labels: string[] }) {
  return (
    <div className="mb-7 lg:hidden">
      <p className="m-0 flex items-baseline justify-between gap-3 text-small">
        <span className="font-semibold text-fg">{labels[step - 1]}</span>
        <span className="flex-shrink-0 tabular-nums text-subtle">Step {step} of {labels.length}</span>
      </p>
      <div className="mt-2.5 flex gap-1.5" aria-hidden="true">
        {labels.map((label, i) => (
          <span key={label} className="h-1 flex-1 overflow-hidden rounded-full bg-line/20">
            <span className={`block h-full origin-left rounded-full bg-accent transition-transform duration-500 ease-out-expo ${i < step ? 'scale-x-100' : 'scale-x-0'}`} />
          </span>
        ))}
      </div>
    </div>
  )
}

/** Every step with the answer under it. Steps they've already been to are buttons. */
function StepList({ steps, step, reached, data, onGo }: {
  steps: { id: StepId; label: string }[]; step: number; reached: number; data: WizardData; onGo: (n: number) => void
}) {
  return (
    <ol className="m-0 flex list-none flex-col p-0">
      {steps.map(({ id, label }, i) => {
        const num = i + 1
        const active = num === step
        const open = num <= reached && !active
        const done = num < reached && !active
        const answer = num <= reached ? answerFor(id, data) : ''
        const body = (
          <>
            <span
              className={[
                'relative z-[1] flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors duration-300',
                active ? 'bg-accent text-accent-ink' : done ? 'bg-raised text-accent-light' : 'border border-line/30 bg-surface text-subtle',
              ].join(' ')}
              aria-hidden="true"
            >
              {done ? <FaCheck size={10} /> : num}
            </span>
            <span className="min-w-0 pt-[3px]">
              <span className={`block text-[0.9rem] font-semibold leading-snug ${active ? 'text-fg' : open ? 'text-muted group-hover:text-fg' : 'text-subtle'}`}>{label}</span>
              {answer && <span className="mt-0.5 block truncate text-[0.8rem] leading-snug text-subtle">{answer}</span>}
            </span>
          </>
        )
        return (
          <li key={id} className="relative" aria-current={active ? 'step' : undefined}>
            {num < steps.length && <span className="absolute bottom-0 left-[13px] top-8 w-0.5 bg-line/15" aria-hidden="true" />}
            {open ? (
              <button type="button" onClick={() => onGo(num)} className="group flex min-h-[3.25rem] w-full cursor-pointer items-start gap-3 rounded-control pb-3 pt-1 text-left">
                {body}
              </button>
            ) : (
              <span className="flex min-h-[3.25rem] items-start gap-3 pb-3 pt-1">{body}</span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

// ─── Plan picked on /services ─────────────────────────────────────────────────

function PlanCard({ code, onRemove }: { code: string; onRemove: () => void }) {
  const plan = parsePlan(code)
  if (!plan) return null
  const total = planTotals(plan)
  const added = planLines(plan).length - 1
  const link = 'inline-flex min-h-[2.75rem] items-center font-semibold text-accent-light underline decoration-accent/40 underline-offset-4 hover:text-white'
  return (
    <details className="group mb-7 rounded-control border border-accent-light/30 bg-accent/[0.08]">
      <summary className="flex min-h-[3.5rem] cursor-pointer list-none items-center gap-4 px-4 py-2.5 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block text-[0.8rem] text-muted">Your plan</span>
          <span className="block font-semibold text-fg">{planName(plan)}{added > 0 && ` and ${added} more`}</span>
        </span>
        <span className="text-right font-semibold tabular-nums text-fg">
          {total.from ? 'From ' : ''}{usd(total.once)}
          {total.monthly > 0 && <span className="block text-[0.8rem] font-normal text-muted">+ {usd(total.monthly)} a month</span>}
        </span>
        <FaChevronDown size={12} className="flex-shrink-0 text-muted transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="px-4 pb-2 text-small">
        <ul className="m-0 grid list-none gap-1.5 border-t border-line/15 p-0 pt-3 text-muted">
          {planLines(plan).map((l) => (
            <li key={l.id} className="flex justify-between gap-4">
              <span>{l.name}</span>
              <span className="flex-shrink-0 tabular-nums text-fg">{priceOf(l)}{l.monthly && ' a month'}</span>
            </li>
          ))}
        </ul>
        <p className="m-0 mt-2 flex flex-wrap gap-x-5">
          <Link href={planEditLink(plan)} className={link}>Change my plan</Link>
          <button type="button" onClick={onRemove} className={link}>Go without a plan</button>
        </p>
      </div>
    </details>
  )
}

// ─── Step shell ───────────────────────────────────────────────────────────────

function StepHeading({ title, sub }: { title: string; sub: string }) {
  return (
    <div>
      <h2 className="text-h3 text-fg" tabIndex={-1} data-step-heading>{title}</h2>
      <p className="mt-1.5 text-small text-muted">{sub}</p>
    </div>
  )
}

function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="field-error" role="alert">
      <FiAlertCircle size={15} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
      {children}
    </p>
  )
}

// ─── Step 1: the question ─────────────────────────────────────────────────────

function StepGoal({ data, set, showErrors, onAudit }: StepProps & { onAudit: () => void }) {
  const problem = data.problem ?? ''
  const offerAudit = data.projectType !== 'audit' && AUDIT_STARTERS.some((t) => problem.includes(t))
  const err = showErrors && problem.trim().length < 3
  // Tapping a starter adds it to the box, tapping it again takes it out; they can keep typing after it
  const toggle = (text: string) => {
    if (problem.includes(text)) {
      const joined = [`. ${text}`, `${text}. `, text].find((t) => problem.includes(t)) ?? text
      set('problem', problem.replace(joined, '').trim())
      return
    }
    set('problem', problem.trim() ? `${problem.trim()}. ${text}` : text)
  }
  return (
    <div className="flex flex-col gap-6">
      <StepHeading title="What are you trying to solve?" sub="In your own words. A sentence or two is plenty, and there are no wrong answers." />
      <div>
        <p className="field-label">Sound familiar? Tap any that fit</p>
        <div className="flex flex-wrap gap-2">
          {PROBLEM_STARTERS.map((t) => {
            const active = problem.includes(t)
            return (
              <button
                key={t}
                type="button"
                aria-pressed={active}
                onClick={() => toggle(t)}
                className={[
                  'min-h-[2.75rem] cursor-pointer select-none rounded-[1.375rem] border-[1.5px] px-4 py-1.5 text-left text-[0.85rem] font-medium transition-[border-color,background-color,color] duration-200',
                  active ? 'border-accent-light/70 bg-accent/20 text-accent-light' : 'border-line/25 bg-white/[0.03] text-muted hover:border-accent-light/40 hover:text-fg',
                ].join(' ')}
              >
                {t}
              </button>
            )
          })}
        </div>
      </div>
      <FieldGroup label="Tell me about it" id="wizard-problem" required>
        <FieldTextarea
          id="wizard-problem"
          rows={4}
          placeholder="e.g. People find my bakery on Instagram but can't order online, so I lose orders every weekend."
          value={problem}
          onChange={e => set('problem', e.target.value)}
          required
          invalid={err}
        />
        {err && <FieldError id="wizard-problem-error">Tell me a little about what you need help with.</FieldError>}
      </FieldGroup>
      {offerAudit && (
        <div className="rounded-control border border-accent-light/30 bg-accent/[0.08] px-4 py-3 text-small text-muted" role="status">
          <p className="m-0">
            <strong className="font-semibold text-fg">Want a free video review of your current site first?</strong>{' '}
            I&apos;ll record a short video showing what&apos;s costing you customers and the 3 fixes that matter most. No cost, and only three quick steps.
          </p>
          <button type="button" onClick={onAudit} className="mt-2 font-semibold text-accent-light underline decoration-accent/40 underline-offset-4 hover:text-white">
            Yes, get my free audit
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Step 2: how to reach you ─────────────────────────────────────────────────

function StepContact({ data, set, showErrors }: StepProps) {
  const p = contactProblems(data)
  const nameErr = showErrors && p.name
  const emailErr = showErrors && p.email
  const phoneErr = showErrors && p.phone
  const wantsPhone = needsPhone(data.contactMethod)
  return (
    <div className="flex flex-col gap-6">
      <StepHeading title="How can I reach you?" sub="So I can get back to you, even if you don't finish the rest. I never sell your details." />
      <p className="-mt-3 text-small text-subtle">
        Your answers are saved with me when you press Next.{' '}
        <a href="/privacy" target="_blank" rel="noopener" className="text-accent-light underline decoration-accent/40 underline-offset-4 hover:text-white">
          Privacy Policy
        </a>
      </p>
      <FieldGroup label="Your name" id="wizard-name" required>
        <FieldInput id="wizard-name" type="text" placeholder="e.g. Jane Smith" value={data.name} onChange={e => set('name', e.target.value)} autoComplete="name" required invalid={nameErr} />
        {nameErr && <FieldError id="wizard-name-error">Please enter your name.</FieldError>}
      </FieldGroup>
      <FieldGroup label="Email you check most" id="wizard-email" required>
        <FieldInput id="wizard-email" type="email" inputMode="email" placeholder="e.g. jane@company.com" value={data.email} onChange={e => set('email', e.target.value)} autoComplete="email" required invalid={emailErr} />
        {emailErr && <FieldError id="wizard-email-error">{data.email.trim() ? 'That email looks incomplete. Please double-check it.' : 'Please enter your email address.'}</FieldError>}
      </FieldGroup>
      <FieldGroup label="Best way to reach you">
        <PillRow options={CONTACT_METHODS} selected={data.contactMethod || 'Email'} onSelect={v => set('contactMethod', v)} radioGroup grid="grid-cols-3" aria-label="Best way to reach you" />
      </FieldGroup>
      <FieldGroup label="Phone" id="wizard-phone" required={wantsPhone} optional={!wantsPhone}>
        <FieldInput id="wizard-phone" type="tel" inputMode="tel" placeholder="(214) 555-0123" value={data.phone} onChange={e => set('phone', e.target.value)} autoComplete="tel" required={wantsPhone} invalid={phoneErr} />
        {phoneErr && <FieldError id="wizard-phone-error">{data.phone.trim() ? 'Please include the area code, e.g. (214) 555-0123.' : `Add a number so I can ${data.contactMethod === 'Text' ? 'text' : 'call'} you.`}</FieldError>}
      </FieldGroup>
      <div className="grid gap-6 sm:grid-cols-2">
        <FieldGroup label="Company / Organization" id="wizard-company" optional>
          <FieldInput id="wizard-company" type="text" placeholder="e.g. Acme Inc." value={data.company} onChange={e => set('company', e.target.value)} autoComplete="organization" />
        </FieldGroup>
        <FieldGroup label="Current website" id="wizard-site" optional>
          <FieldInput id="wizard-site" type="url" inputMode="url" placeholder="https://" value={data.currentWebsite} onChange={e => set('currentWebsite', e.target.value)} autoComplete="url" />
        </FieldGroup>
      </div>
    </div>
  )
}

// ─── Step 2 ───────────────────────────────────────────────────────────────────

function Step2({ data, set, showErrors, onAudit }: StepProps & { onAudit: () => void }) {
  const missing = showErrors && data.projectType === ''
  return (
    <div className="flex flex-col gap-6">
      <StepHeading title="What Are You Building?" sub="Select the option that best describes your project." />
      <div>
        <div className="grid gap-5" role="radiogroup" aria-label="Project type" aria-required="true" tabIndex={-1} data-invalid={missing ? 'true' : undefined} onKeyDown={onRadioKeyDown} aria-describedby={missing ? 'wizard-type-error' : undefined}>
          {PROJECT_TYPE_GROUPS.map((g) => (
            <div key={g.id}>
              <p className="mb-2 text-small font-semibold text-muted">{g.label}</p>
              <div className="grid gap-2 sm:grid-cols-2">
          {/* The audit has its own shorter flow, offered by the link under the grid */}
          {PROJECT_TYPES.filter((t) => t.group === g.id && t.id !== 'audit').map(({ id, label, sub }) => {
            const Icon = TYPE_ICONS[id] ?? FaTools
            const selected = data.projectType === id
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => set('projectType', id)}
                className={[
                  'flex min-h-[4rem] cursor-pointer select-none items-center gap-3 rounded-control border-[1.5px] px-3 py-2.5 text-left',
                  'transition-[border-color,background-color] duration-200',
                  selected
                    ? 'border-accent-light bg-accent/[0.12]'
                    : missing
                    ? 'border-danger/50 bg-white/[0.03] hover:border-accent-light/60'
                    : 'border-line/20 bg-white/[0.03] hover:border-accent-light/50 hover:bg-white/[0.06]',
                ].join(' ')}
              >
                <span
                  className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-control text-[1.1rem] transition-colors duration-200 ${selected ? 'bg-accent/25 text-accent-light' : 'bg-white/[0.07] text-muted'}`}
                  aria-hidden="true"
                >
                  <Icon />
                </span>
                <span className="min-w-0">
                  <span className="block text-[0.9rem] font-semibold leading-tight text-fg">{label}</span>
                  <span className="mt-0.5 block text-[0.8rem] leading-snug text-subtle">{sub}</span>
                </span>
              </button>
            )
          })}
              </div>
            </div>
          ))}
        </div>
        {missing && <FieldError id="wizard-type-error">Please choose a project type.</FieldError>}
      </div>
      <p className="m-0 text-small text-subtle">
        Not ready for a project?{' '}
        <button type="button" onClick={onAudit} className="font-semibold text-accent-light underline decoration-accent/40 underline-offset-4 hover:text-white">
          Get a free video audit of your current site
        </button>
      </p>
    </div>
  )
}

// ─── Step 3 ───────────────────────────────────────────────────────────────────

function Step3({ data, set }: Omit<StepProps, 'showErrors'>) {
  // Both are optional, so tapping the chosen answer again clears it
  const pick = (field: 'budget' | 'timeline', v: string) => set(field, data[field] === v ? '' : v)
  return (
    <div className="flex flex-col gap-6">
      <StepHeading title="Project Scope" sub="Help me understand what you need built." />
      <FieldGroup label="Anything to add about the project?" id="wizard-desc" optional>
        <FieldTextarea id="wizard-desc" rows={3} placeholder="Who it's for, what it should do, anything you've already tried…" value={data.description} onChange={e => set('description', e.target.value)} />
      </FieldGroup>
      <FieldGroup label="What would make this project a success?" id="wizard-goals" optional>
        <FieldTextarea id="wizard-goals" rows={2} placeholder="e.g. More bookings, look more professional, sell online, save time on admin…" value={data.goals} onChange={e => set('goals', e.target.value)} />
      </FieldGroup>
      {/* A plan already has its price */}
      {!data.plan && (
        <FieldGroup label="Budget Range" optional>
          <PillRow options={BUDGET_OPTIONS} selected={data.budget} onSelect={v => pick('budget', v)} radioGroup grid="grid-cols-2 sm:grid-cols-3" aria-label="Budget range" />
        </FieldGroup>
      )}
      <FieldGroup label="Timeline" optional>
        <PillRow options={TIMELINE_OPTIONS} selected={data.timeline} onSelect={v => pick('timeline', v)} radioGroup grid="grid-cols-2 sm:grid-cols-3" aria-label="Timeline" />
      </FieldGroup>
      <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <FieldGroup label="Hard deadline?" id="wizard-deadline" optional>
          <FieldInput id="wizard-deadline" type="date" value={data.deadline} onChange={e => set('deadline', e.target.value)} />
        </FieldGroup>
        <FieldGroup label="What's the deadline for?" id="wizard-deadline-why" optional>
          <FieldInput id="wizard-deadline-why" type="text" placeholder="e.g. Grand opening, product launch" value={data.deadlineReason} onChange={e => set('deadlineReason', e.target.value)} />
        </FieldGroup>
      </div>
    </div>
  )
}

// ─── Step 3 (free audit) ──────────────────────────────────────────────────────

function StepAudit({ data, set, showErrors, onSwitch }: StepProps & { onSwitch: () => void }) {
  const siteErr = showErrors && data.currentWebsite.trim() === ''
  return (
    <div className="flex flex-col gap-6">
      <StepHeading
        title="Which site should I look at?"
        sub="I'll go through it and record a short video: what's working, what's costing you customers, and the 3 fixes that matter most. You'll watch it in your own client portal. No cost, no obligation."
      />
      <FieldGroup label="Website address" id="wizard-audit-site" required>
        <FieldInput id="wizard-audit-site" type="url" inputMode="url" placeholder="https://yourbusiness.com" value={data.currentWebsite} onChange={e => set('currentWebsite', e.target.value)} autoComplete="url" required invalid={siteErr} />
        {siteErr && <FieldError id="wizard-audit-site-error">Please enter the website you want me to review.</FieldError>}
      </FieldGroup>
      <p className="m-0 text-small text-subtle">
        Ready for a new site or app instead?{' '}
        <button type="button" onClick={onSwitch} className="font-semibold text-accent-light underline decoration-accent/40 underline-offset-4 hover:text-white">
          Switch to a project request
        </button>
      </p>
    </div>
  )
}

// ─── Step 4 ───────────────────────────────────────────────────────────────────

function Step4({ data, set, toggleArrayItem }: Pick<StepProps, 'data' | 'set'> & { toggleArrayItem: ToggleItem }) {
  const plan = parsePlan(data.plan)
  const pages = plan ? planPages(plan) : 0
  return (
    <div className="flex flex-col gap-6">
      <StepHeading title="What You Need" sub={plan ? "What's in your plan is already ticked. If you tick anything more, I'll give you its price before we start." : "Pick everything that sounds useful. Not sure? Leave it — we'll figure it out together on the call."} />
      {!NO_PAGES_TYPES.includes(data.projectType) && (
        <FieldGroup label={data.projectType === 'mobile' ? 'Screens / Sections' : pages === 1 ? 'Sections on your page' : pages ? `Pages (your plan has up to ${pages})` : 'Pages / Sections'}>
          <PillRow options={PAGE_OPTIONS} hints={PAGE_INFO} selected={data.pages} onToggle={v => toggleArrayItem('pages', v)} multiSelect aria-label="Pages needed" />
        </FieldGroup>
      )}
      <FieldGroup label="Features">
        <OptionCards
          initial={6}
          options={featuresInOrder(data.projectType).map(v => ({ value: v, label: FEATURE_INFO[v]?.label ?? v, hint: FEATURE_INFO[v]?.hint }))}
          selected={data.features}
          onToggle={v => toggleArrayItem('features', v)}
          aria-label="Features"
        />
      </FieldGroup>
      <FieldGroup label="Anything else I should know?" id="wizard-tech" optional>
        <FieldTextarea id="wizard-tech" rows={3} placeholder="e.g. “We already use Square for payments” or “It has to work with our booking app.” Leave blank if you're not sure." value={data.techNotes} onChange={e => set('techNotes', e.target.value)} />
      </FieldGroup>
    </div>
  )
}

// ─── Step 5: what they already have ───────────────────────────────────────────

function StepAssets({ data, set, toggleArrayItem }: Pick<StepProps, 'data' | 'set'> & { toggleArrayItem: ToggleItem }) {
  return (
    <div className="flex flex-col gap-6">
      <StepHeading title="What You Already Have" sub="No worries if the answer is “nothing yet” — this just tells me where to start." />
      <FieldGroup label="I already have…">
        <OptionCards
          initial={6}
          options={assetsInOrder(data.projectType).map(v => ({ value: v, label: v, hint: ASSET_INFO[v] }))}
          selected={data.assets}
          onToggle={v => toggleArrayItem('assets', v)}
          aria-label="What you already have"
        />
      </FieldGroup>
      <FieldGroup label="Websites you like" id="wizard-inspo" optional>
        <FieldTextarea id="wizard-inspo" rows={3} placeholder={'Links to sites (competitors or not) you like, and what you like about them\ne.g. https://example.com — clean, easy to book'} value={data.inspiration} onChange={e => set('inspiration', e.target.value)} />
      </FieldGroup>
    </div>
  )
}

// ─── Step 5 ───────────────────────────────────────────────────────────────────

function Step5({ data, set, toggleArrayItem }: Pick<StepProps, 'data' | 'set'> & { toggleArrayItem: ToggleItem }) {
  return (
    <div className="flex flex-col gap-6">
      <StepHeading title="Last step: when should we talk?" sub="Tell me when you're generally available and I'll reach out to confirm. Or skip this and I'll suggest a time." />
      <FieldGroup label="Preferred Days">
        <PillRow
          options={DAY_OPTIONS}
          selected={data.preferredDays}
          onToggle={v => toggleArrayItem('preferredDays', v)}
          multiSelect
          grid="grid-cols-5"
          aria-label="Preferred days"
        />
      </FieldGroup>
      <FieldGroup label="Preferred Time">
        <PillRow
          options={TIME_OPTIONS}
          selected={data.preferredTime}
          onSelect={v => set('preferredTime', data.preferredTime === v ? '' : v)}
          radioGroup
          grid="sm:grid-cols-3"
          aria-label="Preferred time of day"
        />
      </FieldGroup>
      <p className="-mt-2 text-small text-muted">
        Prefer to pick a time yourself?{' '}
        <a href={DEFAULT_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent-light underline decoration-accent/40 underline-offset-4 hover:text-white">
          <FiCalendar aria-hidden="true" /> Book a call now
        </a>
      </p>
      <FieldGroup label="Anything else?" id="wizard-notes" optional>
        <FieldTextarea id="wizard-notes" rows={3} placeholder="Specific questions, context, or anything I should know before our call…" value={data.additionalNotes} onChange={e => set('additionalNotes', e.target.value)} />
      </FieldGroup>
    </div>
  )
}

// ─── Shared field primitives ──────────────────────────────────────────────────

function FieldGroup({
  label, id, required, optional, children,
}: { label: string; id?: string; required?: boolean; optional?: boolean; children: React.ReactNode }) {
  // Without a control id (pill groups) the label is a plain caption, not a <label for>
  const Label = id ? 'label' : 'p'
  return (
    <div>
      <Label {...(id ? { htmlFor: id } : {})} className="field-label">
        {label}
        {required && <span className="ml-0.5 text-danger" aria-hidden="true">*</span>}
        {required && <span className="sr-only"> (required)</span>}
        {optional && <span className="ml-1.5 text-[0.78rem] font-normal text-subtle">(optional)</span>}
      </Label>
      {children}
    </div>
  )
}

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }
function FieldInput({ invalid, ...props }: InputProps) {
  return (
    <input
      {...props}
      className="field"
      aria-invalid={invalid ? true : undefined}
      aria-describedby={invalid && props.id ? `${props.id}-error` : undefined}
    />
  )
}

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }
function FieldTextarea({ invalid, ...props }: TextareaProps) {
  return (
    <textarea
      {...props}
      className="field"
      aria-invalid={invalid ? true : undefined}
      aria-describedby={invalid && props.id ? `${props.id}-error` : undefined}
    />
  )
}

interface PillRowProps {
  options: string[]
  /** Optional plain-English note per option, shown under the row for the last one touched */
  hints?: Record<string, string>
  selected: string | string[]
  onSelect?: (v: string) => void
  onToggle?: (v: string) => void
  multiSelect?: boolean
  radioGroup?: boolean
  /** Column classes for short, even answers; without it the options wrap like tags */
  grid?: string
  'aria-label'?: string
  /** Radio groups only: flags a missing required answer and links the error message */
  invalid?: boolean
  errorId?: string
}

// Radio groups: arrow keys move the selection, as screen-reader users expect
function onRadioKeyDown(e: React.KeyboardEvent<HTMLElement>) {
  const forward = e.key === 'ArrowRight' || e.key === 'ArrowDown'
  if (!forward && e.key !== 'ArrowLeft' && e.key !== 'ArrowUp') return
  const radios = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]'))
  const i = radios.indexOf(document.activeElement as HTMLElement)
  if (i < 0) return
  e.preventDefault()
  const next = radios[(i + (forward ? 1 : -1) + radios.length) % radios.length]
  next.focus()
  next.click()
}

function PillRow({ options, hints, selected, onSelect, onToggle, multiSelect, radioGroup, grid, 'aria-label': ariaLabel, invalid, errorId }: PillRowProps) {
  const [focus, setFocus] = useState<string | null>(null)
  const note = hints && focus ? hints[focus] : null
  return (
    <>
    <div
      className={grid ? `grid gap-2 ${grid}` : 'flex flex-wrap gap-2'}
      role={radioGroup ? 'radiogroup' : 'group'}
      aria-label={ariaLabel}
      aria-required={radioGroup && errorId ? true : undefined}
      aria-describedby={invalid ? errorId : undefined}
      data-invalid={invalid ? 'true' : undefined}
      tabIndex={radioGroup ? -1 : undefined}
      onKeyDown={radioGroup ? onRadioKeyDown : undefined}
    >
      {options.map(opt => {
        const active = Array.isArray(selected) ? selected.includes(opt) : selected === opt
        return (
          <button
            key={opt}
            type="button"
            role={radioGroup ? 'radio' : 'checkbox'}
            aria-checked={active}
            title={hints?.[opt]}
            onMouseEnter={() => hints && setFocus(opt)}
            onFocus={() => hints && setFocus(opt)}
            onClick={() => {
              if (hints) setFocus(opt)
              if (multiSelect && onToggle) onToggle(opt)
              else if (onSelect) onSelect(opt)
            }}
            className={[
              'min-h-[2.75rem] cursor-pointer select-none border-[1.5px] py-1.5 text-[0.85rem] font-medium',
              grid ? 'rounded-control px-1.5' : 'rounded-pill px-4',
              'transition-[border-color,background-color,color] duration-200',
              active
                ? 'border-accent-light/70 bg-accent/20 text-accent-light'
                : 'border-line/25 bg-white/[0.03] text-muted hover:border-accent-light/40 hover:text-fg',
            ].join(' ')}
          >
            {opt}
          </button>
        )
      })}
    </div>
    {hints && (
      <p className="mt-2 min-h-[1.25rem] text-[0.8rem] text-subtle" aria-live="polite">
        {note ? <><span className="font-semibold text-muted">{focus}:</span> {note}</> : 'Pick an option to see what it means.'}
      </p>
    )}
    </>
  )
}

// Checkbox cards with a short plain-English explanation under each option
function OptionCards({
  options, selected, onToggle, initial, 'aria-label': ariaLabel,
}: { /** How many to show before "Show more"; picked ones always show */ initial: number; options: { value: string; label: string; hint?: string }[]; selected: string[]; onToggle: (v: string) => void; 'aria-label'?: string }) {
  const [open, setOpen] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  const shown = open ? options : options.filter((x, i) => i < initial || selected.includes(x.value))
  const hidden = options.length - shown.length
  const showAll = () => {
    const first = options.find((x) => !shown.includes(x))?.value
    setOpen(true)
    // Keyboard and screen-reader users continue at the first option that just appeared
    requestAnimationFrame(() => list.current?.querySelector<HTMLElement>(`[data-value="${CSS.escape(first ?? '')}"]`)?.focus({ preventScroll: true }))
  }
  return (
    <>
    <div ref={list} className="grid grid-cols-1 gap-2 min-[520px]:grid-cols-2" role="group" aria-label={ariaLabel}>
      {shown.map(({ value, label, hint }) => {
        const active = selected.includes(value)
        return (
          <button
            key={value}
            data-value={value}
            type="button"
            role="checkbox"
            aria-checked={active}
            onClick={() => onToggle(value)}
            className={[
              'flex cursor-pointer select-none items-start gap-3 rounded-control border-[1.5px] px-3.5 py-3 text-left',
              'transition-[border-color,background-color] duration-200',
              active ? 'border-accent-light/70 bg-accent/[0.12]' : 'border-line/20 bg-white/[0.03] hover:border-accent-light/40 hover:bg-white/[0.05]',
            ].join(' ')}
          >
            <span
              className={`mt-0.5 flex h-[18px] w-[18px] flex-shrink-0 items-center justify-center rounded-[5px] border-[1.5px] ${active ? 'border-accent-light bg-accent text-accent-ink' : 'border-line/40'}`}
              aria-hidden="true"
            >
              {active && <FaCheck size={9} />}
            </span>
            <span className="min-w-0">
              <span className={`block text-[0.88rem] font-semibold leading-snug ${active ? 'text-fg' : 'text-fg/90'}`}>{label}</span>
              {hint && <span className="mt-0.5 block text-[0.78rem] leading-snug text-subtle">{hint}</span>}
            </span>
          </button>
        )
      })}
    </div>
    {hidden > 0 && (
      <button type="button" onClick={showAll} className="btn btn-ghost mt-2 w-full border-line/20">
        Show {hidden} more
        <FaChevronDown size={12} aria-hidden="true" />
      </button>
    )}
    </>
  )
}


// ─── Success screen ───────────────────────────────────────────────────────────

function SuccessScreen({ firstName, audit, emailed }: { firstName: string; audit: boolean; emailed: boolean }) {
  return (
    <motion.div
      className="flex flex-col items-center gap-5 px-2 py-8 text-center sm:py-12"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      role="status"
    >
      <div className="relative flex h-[90px] w-[90px] flex-shrink-0 items-center justify-center rounded-full border border-success/40 bg-success/10 text-success">
        <span className="absolute inset-0 rounded-full border border-success/40 motion-safe:animate-pulse-ring" aria-hidden="true" />
        <FaCheckCircle size={52} aria-hidden="true" />
      </div>
      <h2 className="text-h2 text-fg">You're all set, {firstName}!</h2>
      <p className="m-0 max-w-[26rem] text-muted">
        {audit ? (
          <>
            Your audit request is in. I'll review your site and record a short video walkthrough, usually within{' '}
            <strong className="font-semibold text-fg">2 business days</strong>. You&apos;ll get an email with a link to watch it in your own client portal.
          </>
        ) : (
          <>
            Your intake form has been received. I'll review your project details and follow up within{' '}
            <strong className="font-semibold text-fg">24 hours</strong> to confirm a time that works for both of us.
          </>
        )}
      </p>
      {/* Only promised when the server says the copy actually went out */}
      {emailed && <p className="m-0 text-small text-subtle">Check your inbox — a confirmation copy has been sent to you.</p>}
    </motion.div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function ClientIntakeWizard() {
  const [step,         setStep]         = useState(1)
  const [dir,          setDir]          = useState(1)
  const [submitted,    setSubmitted]    = useState(false)
  const [emailed,      setEmailed]      = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error,        setError]        = useState('')
  const [showErrors,   setShowErrors]   = useState(false)
  const stepRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLFormElement>(null)
  const [data,         setData]         = useState<WizardData>(EMPTY_INTAKE)
  // Hidden field only bots fill in
  const [trap,         setTrap]         = useState('')
  // The unfinished request saved after the contact step; finishing the form completes it
  const lead = useRef<{ leadId?: string; editKey?: string }>({})
  // Saves run one after another, and the final send waits for them, so everything ends up as one request
  const pendingSave = useRef<Promise<void>>(Promise.resolve())
  // Goes up on "Start over", so a save still on its way can't bring the old request back
  const attempt = useRef(0)
  const [restored,     setRestored]     = useState(false)
  const loaded = useRef(false)
  // The furthest step they've been to, so the step list can jump back and forth
  const [reached,      setReached]      = useState(1)
  const movedAt = useRef(0)

  // Pick up where they left off (same browser), then apply /get-started?type=… from the Services section
  useEffect(() => {
    if (loaded.current) return
    let next: Partial<{ data: WizardData; step: number; leadId: string; editKey: string; savedAt: number }> = {}
    try {
      next = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    } catch { /* storage blocked or corrupt: start fresh */ }
    const fresh = next.savedAt && Date.now() - next.savedAt < STORAGE_DAYS * 86400000
    const params = new URLSearchParams(window.location.search)
    const plan = parsePlan(params.get('plan'))
    const type = plan ? planType(plan) : params.get('type')
    const validType = type && PROJECT_TYPES.some(t => t.id === type) ? type : ''
    if (fresh && next.data) {
      const saved = { ...EMPTY_INTAKE, ...next.data }
      // The link they just followed is their latest answer, so it wins over the saved one
      const merged = plan ? withPlan(saved, encodePlan(plan)) : validType && validType !== saved.projectType ? { ...withPlan(saved, ''), projectType: validType } : saved
      setData(merged)
      if (next.step && next.step > 1) {
        // Same step as before, by name: a plan or an audit has a different number of steps
        const was = stepsFor(saved.projectType, saved.plan)[next.step - 1]?.id
        const steps = stepsFor(merged.projectType, merged.plan)
        const same = steps.findIndex((s) => s.id === was) + 1
        const at = same || Math.min(next.step, CONTACT_STEP + 1)
        setStep(at)
        setReached(at)
      }
      lead.current = { leadId: next.leadId, editKey: next.editKey }
      setRestored(Boolean((next.data.problem ?? '').trim() || next.data.name))
    } else if (plan) {
      setData(prev => withPlan(prev, encodePlan(plan)))
    } else if (validType) {
      setData(prev => (prev.projectType ? prev : { ...prev, projectType: validType }))
    }
    // Used up: a refresh later must not undo what they change in the form
    if (params.has('type') || params.has('plan')) window.history.replaceState(null, '', window.location.pathname)
    loaded.current = true
  }, [])

  // Keep the latest answers in this browser (only after the saved copy has been read)
  useEffect(() => {
    if (!loaded.current || submitted) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ data, step, ...lead.current, savedAt: Date.now() }))
    } catch { /* private mode / storage full: the form still works */ }
  }, [data, step, submitted])

  const startOver = () => {
    try { localStorage.removeItem(STORAGE_KEY) } catch { /* ignore */ }
    lead.current = {}
    attempt.current++
    setData(EMPTY_INTAKE)
    setStep(1)
    setReached(1)
    setRestored(false)
    setShowErrors(false)
  }

  /**
   * Saves what they've told me so far as an unfinished request. Never blocks
   * the visitor: if it fails, the final submit still sends everything.
   */
  const savePartial = async (snapshot: WizardData, nextStep: number, startedIn: number) => {
    if (startedIn !== attempt.current) return
    try {
      const res = await fetch('/api/portal/leads', {
        method: 'POST',
        // Still arrives if they close the tab right after pressing Next
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...snapshot, stage: 'partial', ...lead.current, website_url: trap }),
      })
      const json = await res.json().catch(() => ({}))
      if (res.ok && json.leadId && startedIn === attempt.current) {
        lead.current = { leadId: json.leadId, editKey: json.editKey ?? lead.current.editKey }
        // Store the keys right away (keeping any newer answers), so finishing after a reload completes this same request
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ data: snapshot, step: nextStep, ...saved, ...lead.current, savedAt: Date.now() }))
      }
    } catch { /* offline or blocked: nothing lost, the final send covers it */ }
  }

  // Move focus to the new step's heading so keyboard / screen-reader users land in context
  // On phones the Next button is far down the page, so bring the new step's top back into view
  const firstStep = useRef(true)
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false
      return
    }
    const top = rootRef.current?.getBoundingClientRect().top ?? 0
    if (top < 0) window.scrollBy({ top: top - 96, behavior: 'smooth' })
    if (step === 1) return
    stepRef.current?.querySelector<HTMLElement>('[data-step-heading]')?.focus({ preventScroll: true })
  }, [step])

  // The thank-you is much shorter than the form, so without this phones land on the footer
  useEffect(() => {
    if (submitted) window.scrollTo({ top: 0 })
  }, [submitted])

  const set = (field: keyof WizardData, value: string) =>
    setData(prev => ({ ...prev, [field]: value }))

  const toggleArrayItem = (field: keyof WizardData, item: string) => {
    setData(prev => {
      const arr = prev[field] as string[]
      return { ...prev, [field]: arr.includes(item) ? arr.filter(i => i !== item) : [...arr, item] }
    })
  }

  /** Reveals inline errors and focuses the first problem; true when the step can't continue. */
  const steps = stepsFor(data.projectType, data.plan)
  const current = steps[step - 1]?.id

  const blockIfInvalid = () => {
    if (isStepValid(current, data)) return false
    setShowErrors(true)
    requestAnimationFrame(() => {
      stepRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]')?.focus()
    })
    return true
  }

  /** Queues a save of the answers so far. Nothing is sent until they've pressed Next on the contact step once. */
  const queueSave = (nextStep: number) => {
    const reachedContact = current === 'contact' ? nextStep > step : step > CONTACT_STEP
    if (!reachedContact && !lead.current.leadId) return
    if (!isStepValid('goal', data) || !isStepValid('contact', data)) return
    const startedIn = attempt.current
    pendingSave.current = pendingSave.current.then(() => savePartial(data, nextStep, startedIn))
  }

  const goNext = () => {
    if (blockIfInvalid()) return
    queueSave(step + 1)
    if (current === 'contact') {
      trackEvent('get_started_contact', { project_type: data.projectType || 'none' })
    }
    setShowErrors(false)
    move(step + 1)
  }

  const move = (to: number) => {
    movedAt.current = Date.now()
    setDir(to > step ? 1 : -1)
    setStep(to)
    setReached(r => Math.max(r, to))
    setRestored(false)
  }

  /** From the step list: back to any answered step, or forward again once this one is complete */
  const goTo = (to: number) => {
    if (to === step || to > reached || (to > step && blockIfInvalid())) return
    queueSave(to)
    setShowErrors(false)
    move(to)
  }

  // Leave the audit and pick a project type instead (step 3 is the type step in the project flow)
  const switchToProject = () => {
    set('projectType', '')
    setShowErrors(false)
    setReached(Math.min(step, TYPE_STEP))
    if (step > TYPE_STEP) move(TYPE_STEP)
  }

  // Without the plan they pick a project type themselves, so that step comes back
  const removePlan = () => {
    setData(prev => ({ ...withPlan(prev, ''), projectType: '' }))
    setShowErrors(false)
    setReached(Math.min(step, TYPE_STEP))
    if (step > TYPE_STEP) move(TYPE_STEP)
  }

  // The free audit: keeps everything typed so far. From the type step, jump to "Which site?"
  const switchToAudit = () => {
    setData(prev => ({ ...withPlan(prev, ''), projectType: 'audit' }))
    setShowErrors(false)
    trackEvent('get_started_audit_offer', { from_step: step })
    // The audit has fewer steps, so forget how far they got in the longer form
    setReached(Math.min(step, TYPE_STEP))
    if (step > 2) {
      setDir(1)
      setStep(TYPE_STEP)
    }
  }

  const goBack = () => {
    queueSave(step - 1)
    setShowErrors(false)
    move(step - 1)
  }

  const handleSubmit = async () => {
    // The audit's last step has a required field, so check before sending
    if (blockIfInvalid()) return
    setIsSubmitting(true)
    setError('')
    await pendingSave.current
    // Same cleanup the server does, so the visitor's copy never shows answers left over from another project type
    const clean = cleanIntake(data).data ?? data
    try {
      // Saves the request to the client portal (Felipe gets his notice) and, from the
      // server, emails the visitor their confirmation copy from portal@felipecantujr.com.
      const r = await fetch('/api/portal/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...clean, stage: 'final', ...lead.current, website_url: trap }),
      })
      const result = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(result.error ?? 'Could not save')
      setEmailed(result.confirmationSent === true)
      try { localStorage.removeItem(STORAGE_KEY) } catch { /* ignore */ }
      setSubmitted(true)
      trackEvent('get_started_submit', { project_type: data.projectType })
    } catch (err) {
      console.error('Intake submit error:', err)
      setError('Something went wrong. Please try again or email me directly.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // The main button and the keyboard's Go key both land here
  const onFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting || Date.now() - movedAt.current < DOUBLE_TAP_MS) return
    if (step < totalSteps) goNext()
    else handleSubmit()
  }

  const firstName = data.name.trim().split(' ')[0] || 'there'
  const isAudit = data.projectType === 'audit'
  const labels = steps.map((x) => x.label)
  const totalSteps = labels.length

  const optional = !isAudit && step > (data.plan ? CONTACT_STEP : TYPE_STEP)
  const skipping = optional && current && !hasAnswer(current, data)

  if (submitted) {
    return (
      <div className="card mx-auto max-w-2xl p-6 sm:p-10">
        <SuccessScreen firstName={firstName} audit={isAudit} emailed={emailed} />
      </div>
    )
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] xl:gap-14">
    <nav aria-label="Form steps" className="sticky top-[calc(var(--navbar-h)+2rem)] hidden lg:block">
      <StepList steps={steps} step={step} reached={reached} data={data} onGo={goTo} />
    </nav>
    {/* Phones: straight on the page, so the fields get the full width. Larger screens: a card */}
    <form ref={rootRef} onSubmit={onFormSubmit} noValidate aria-label="Project request" className="wizard sm:card flex w-full min-w-0 flex-col sm:px-8 sm:pt-8 lg:px-10 lg:pt-10">
      <ProgressBar step={step} labels={labels} />
      {step === 1 && (
        <p className="mb-6 text-small text-muted">
          {isAudit
            ? 'About 1 minute. Free, no obligation, and your video audit arrives within 2 business days.'
            : 'About 5 minutes. Free, no obligation, and I reply within 24 hours. Only the first two questions are required to hear back from me.'}
        </p>
      )}
      {restored && (
        <p className="mb-6 flex flex-wrap items-center gap-x-2 rounded-control border border-line/20 bg-white/[0.03] px-4 py-3 text-small text-muted" role="status">
          Welcome back, I kept your answers.
          <button type="button" onClick={startOver} className="font-semibold text-accent-light underline decoration-accent/40 underline-offset-4 hover:text-white">
            Start over
          </button>
        </p>
      )}
      {data.plan && !isAudit && <PlanCard code={data.plan} onRemove={removePlan} />}
      {isAudit && current !== 'site' && (
        <p className="mb-6 rounded-control border border-accent-light/30 bg-accent/[0.08] px-4 py-3 text-small text-muted">
          You&apos;re requesting a <strong className="font-semibold text-fg">free website audit</strong>: three quick steps.{' '}
          <button type="button" onClick={switchToProject} className="font-semibold text-accent-light underline decoration-accent/40 underline-offset-4 hover:text-white">
            Start a project instead
          </button>
        </p>
      )}
      {/* Honeypot: invisible to people, tempting to spam bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website URL
          <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
        </label>
      </div>

      {/* Step area */}
      <div ref={stepRef} className="min-h-[18rem] pb-2">
        <AnimatePresence custom={dir} mode="wait">
          <motion.div
            key={step}
            custom={dir}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            style={{ width: '100%' }}
          >
            {current === 'goal' && <StepGoal data={data} set={set} showErrors={showErrors} onAudit={switchToAudit} />}
            {current === 'contact' && <StepContact data={data} set={set} showErrors={showErrors} />}
            {current === 'type' && <Step2 data={data} set={set} showErrors={showErrors} onAudit={switchToAudit} />}
            {current === 'site' && <StepAudit data={data} set={set} showErrors={showErrors} onSwitch={switchToProject} />}
            {current === 'scope' && <Step3 data={data} set={set} />}
            {current === 'needs' && <Step4 data={data} set={set} toggleArrayItem={toggleArrayItem} />}
            {current === 'assets' && <StepAssets data={data} set={set} toggleArrayItem={toggleArrayItem} />}
            {current === 'schedule' && <Step5 data={data} set={set} toggleArrayItem={toggleArrayItem} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Phones have no step list beside the form, so the last step offers the same list to check */}
      {step === totalSteps && !isAudit && (
        <details className="group mt-6 rounded-control border border-line/20 bg-white/[0.03] lg:hidden">
          <summary className="flex min-h-[3rem] cursor-pointer list-none items-center justify-between gap-3 px-4 text-[0.9rem] font-semibold text-fg [&::-webkit-details-marker]:hidden">
            Check your answers
            <FaChevronDown size={12} className="transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="px-4 pb-2 pt-1">
            <StepList steps={steps} step={step} reached={reached} data={data} onGo={goTo} />
          </div>
        </details>
      )}

      {optional && step < totalSteps && (
        <p className="m-0 mt-6 text-small text-subtle">
          The rest is optional.{' '}
          <button type="button" onClick={handleSubmit} disabled={isSubmitting} className="font-semibold text-accent-light underline decoration-accent/40 underline-offset-4 hover:text-white">
            Send what I have now
          </button>
        </p>
      )}

      {/* Submit error banner */}
      {error && (
        <div
          className="my-3 flex items-start gap-2.5 rounded-control border border-danger/40 bg-danger/10 px-4 py-3 text-small text-danger"
          role="alert"
        >
          <FiAlertCircle size={18} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      {/* Always in reach: sticks to the bottom of the screen until the end of the form */}
      <div className="wizard-bar">
        {step > 1 && (
          <button type="button" onClick={goBack} disabled={isSubmitting} className="btn btn-secondary min-h-[3rem] max-sm:w-12 max-sm:px-0">
            <FaArrowLeft aria-hidden="true" />
            <span className="max-sm:sr-only">Back</span>
          </button>
        )}
        <button type="submit" disabled={isSubmitting} className="btn btn-primary min-h-[3rem] max-sm:flex-1 sm:ml-auto sm:min-w-[9rem]">
          {isSubmitting ? (
            <>
              <span
                className="h-3.5 w-3.5 flex-shrink-0 rounded-full border-2 border-accent-ink/30 border-t-accent-ink motion-safe:animate-spin"
                aria-hidden="true"
              />
              Sending…
            </>
          ) : step < totalSteps ? (
            <>
              {skipping ? 'Skip this step' : 'Next'}
              <FaArrowRight aria-hidden="true" />
            </>
          ) : (
            <>
              {isAudit ? 'Request my free audit' : 'Send my project details'}
              <FaCheck aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
    </div>
  )
}
