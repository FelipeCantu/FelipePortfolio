import { EXTRAS, HOSTING, MONTHLY, PROJECTS, TIERS } from '@/components/servicesData'

/**
 * A plan picked on /services. It travels as a short code (in the link to Get Started, and with the
 * saved request), and every price is worked out from the code, so a total can't be typed in.
 * Code: base~extras~monthly~hosting, e.g. `business~chat.page-2~changes~me`.
 */
export interface Plan {
  /** A website (TIERS) or one of the other projects (PROJECTS). */
  base: string
  extras: string[]
  /** Pages on top of what the website includes. */
  pages: number
  monthly: string[]
  /** One of HOSTING, or empty while undecided. */
  hosting: string
}

export const MAX_EXTRA_PAGES = 20
export const EMPTY_PLAN: Plan = { base: 'starter', extras: [], pages: 0, monthly: [], hosting: '' }

const tierOf = (id: string) => TIERS.find((t) => t.id === id)
const projectOf = (id: string) => PROJECTS.find((p) => p.id === id)
const PAGE = EXTRAS.find((e) => e.id === 'page')!
/** Extras you switch on and off. Pages are counted instead. */
export const SWITCH_EXTRAS = EXTRAS.filter((e) => e.id !== 'page')
/** Hosting has its own question, so it isn't in the monthly list twice. */
export const MONTHLY_PICKS = MONTHLY.filter((m) => m.id !== 'hosting')

export const usd = (n: number) => `$${n.toLocaleString('en-US')}`
export const priceOf = (r: { amount: number; from?: boolean }) => `${r.from ? 'From ' : ''}${usd(r.amount)}`

/** True when the finished website has this, either included or added. */
export const planHas = (p: Plan, id: string) => p.base === id || p.extras.includes(id) || Boolean(tierOf(p.base)?.has.includes(id))
export const monthlyFits = (p: Plan, id: string) => {
  const needs = MONTHLY.find((m) => m.id === id)?.needs
  return !needs || needs.some((n) => planHas(p, n))
}

/** Drops anything that is already included, doesn't fit or doesn't exist. Keeps the price list's order. */
export function tidyPlan(p: Plan): Plan {
  const tier = tierOf(p.base)
  const next: Plan = {
    base: p.base,
    extras: tier ? SWITCH_EXTRAS.filter((e) => p.extras.includes(e.id) && !tier.has.includes(e.id)).map((e) => e.id) : [],
    pages: tier ? Math.min(MAX_EXTRA_PAGES, Math.max(0, Math.floor(p.pages) || 0)) : 0,
    monthly: [],
    hosting: HOSTING.some((h) => h.id === p.hosting) ? p.hosting : '',
  }
  next.monthly = MONTHLY_PICKS.filter((m) => p.monthly.includes(m.id) && monthlyFits(next, m.id)).map((m) => m.id)
  return next
}

export function encodePlan(p: Plan) {
  const extras = [...p.extras, ...(p.pages ? [`page-${p.pages}`] : [])]
  return [p.base, extras.join('.'), p.monthly.join('.'), p.hosting].join('~').replace(/~+$/, '')
}

/** Null for anything that isn't a plan, so it is safe on links and form data. */
export function parsePlan(code: unknown): Plan | null {
  if (typeof code !== 'string' || !code || code.length > 300) return null
  const [base, extras = '', monthly = '', hosting = ''] = code.split('~')
  if (!tierOf(base) && !projectOf(base)) return null
  const picks = extras.split('.')
  const pages = Number(picks.find((x) => /^page-\d{1,2}$/.test(x))?.slice(5) ?? 0)
  return tidyPlan({ base, extras: picks, pages, monthly: monthly.split('.'), hosting })
}

export interface PlanLine { id: string; name: string; amount: number; from?: boolean; monthly?: boolean }

/** Every line on the receipt, the website first. */
export function planLines(p: Plan): PlanLine[] {
  const tier = tierOf(p.base)
  const project = projectOf(p.base)
  const hosting = HOSTING.find((h) => h.id === p.hosting)
  const lines: PlanLine[] = []
  if (tier) lines.push({ id: tier.id, name: `${tier.name} website`, amount: tier.amount })
  if (project) lines.push({ id: project.id, name: project.name, amount: project.amount, from: project.from })
  if (p.pages) lines.push({ id: 'page', name: p.pages === 1 ? '1 extra page' : `${p.pages} extra pages`, amount: p.pages * PAGE.amount })
  for (const e of SWITCH_EXTRAS) if (p.extras.includes(e.id)) lines.push({ id: e.id, name: e.name, amount: e.amount, from: e.from })
  if (hosting?.amount) lines.push({ id: 'hosting-setup', name: 'Hosting set up in your account', amount: hosting.amount })
  if (hosting?.monthlyAmount) lines.push({ id: 'hosting', name: 'Hosting with me', amount: hosting.monthlyAmount, monthly: true })
  for (const m of MONTHLY_PICKS) if (p.monthly.includes(m.id)) lines.push({ id: m.id, name: m.name, amount: m.amount, monthly: true })
  return lines
}

export function planTotals(p: Plan) {
  const lines = planLines(p)
  const sum = (xs: PlanLine[]) => xs.reduce((n, l) => n + l.amount, 0)
  return {
    once: sum(lines.filter((l) => !l.monthly)),
    from: lines.some((l) => l.from),
    monthly: sum(lines.filter((l) => l.monthly)),
  }
}

/** "From $1,800 + $65 a month" */
export function planPrice(p: Plan) {
  const t = planTotals(p)
  return `${t.from ? 'From ' : ''}${usd(t.once)}${t.monthly ? ` + ${usd(t.monthly)} a month` : ''}`
}

export const planName = (p: Plan) => planLines(p)[0].name

/** The same plan as plain text, kept with a request so later price changes don't rewrite it. */
export function planText(p: Plan) {
  const lines = planLines(p).map((l) => `${l.name}: ${l.from ? 'from ' : ''}${usd(l.amount)}${l.monthly ? ' a month' : ''}`)
  if (p.hosting === 'own') lines.push('Hosting: they set up their own')
  if (!p.hosting && tierOf(p.base)) lines.push('Hosting: not decided yet')
  return [...lines, `Total: ${planPrice(p)}`].join('\n')
}

/**
 * The next website up, when it covers everything picked for the same price or less.
 * The page promises to say so.
 */
export function betterPlan(p: Plan): { plan: Plan; name: string; saves: number } | null {
  const tier = tierOf(p.base)
  if (!tier) return null
  const now = planTotals(p).once
  const wanted = [...tier.has, ...p.extras]
  const pagesWanted = tier.pages + p.pages
  let best: { plan: Plan; name: string; saves: number } | null = null
  for (const t of TIERS) {
    if (t.amount <= tier.amount) continue
    const plan = tidyPlan({ ...p, base: t.id, extras: wanted, pages: pagesWanted - t.pages })
    const saves = now - planTotals(plan).once
    if (saves >= 0 && (!best || saves >= best.saves)) best = { plan, name: t.name, saves }
  }
  return best
}

/** Get Started's own "features" that a plan already answers. */
const PLAN_FEATURES: Record<string, string> = {
  edit: 'CMS Integration', emails: 'Email Notifications', chat: 'AI Features', customers: 'Admin Dashboard', store: 'Payment Integration', tuneup: 'SEO Optimization',
}
export function planFeatures(p: Plan | null): string[] {
  if (!p) return []
  const always = tierOf(p.base) ? ['Mobile Responsive', 'SEO Optimization', 'Analytics'] : []
  return [...always, ...Object.entries(PLAN_FEATURES).filter(([id]) => planHas(p, id)).map(([, f]) => f)]
}

export const planPages = (p: Plan) => (tierOf(p.base)?.pages ?? 0) + p.pages
/** The Get Started project type this plan opens. */
export const planType = (p: Plan) => projectOf(p.base)?.type ?? 'website'
export const planLink = (p: Plan) => `/get-started?type=${planType(p)}&plan=${encodePlan(p)}`
/** Back to /services with the same picks, or to the project list for the other projects. */
export const planEditLink = (p: Plan) => (tierOf(p.base) ? `/services?plan=${encodePlan(p)}#build` : '/services#projects')
