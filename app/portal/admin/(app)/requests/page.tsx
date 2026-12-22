import Link from 'next/link'
import { FiArrowRight, FiCheckSquare, FiInbox, FiUserPlus } from 'react-icons/fi'
import clsx from 'clsx'
import { listLeads } from '@/lib/portal/db'
import { PROJECT_TYPE_LABELS } from '@/lib/portal/intake'
import { timeAgo } from '@/lib/portal/format'
import { Badge, Empty, PageHeader } from '@/components/portal/ui'
import { LEAD_STAGES, followUpLabel, isDue, today } from '@/lib/portal/outreach'
import type { Lead } from '@/lib/portal/types'

export const metadata = { title: 'Requests' }

const TABS = [
  { key: 'followup', label: 'Follow up today', match: (l: Lead, now: string) => isDue(l, now) },
  { key: 'new', label: 'New requests', match: (l: Lead) => l.status === 'new' && l.source !== 'outreach' },
  { key: 'outreach', label: 'My outreach', match: (l: Lead) => l.status === 'new' && l.source === 'outreach' },
  { key: 'converted', label: 'Became clients', match: (l: Lead) => l.status === 'converted' },
  { key: 'archived', label: 'Archived', match: (l: Lead) => l.status === 'archived' },
] as const

export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const leads = await listLeads()
  const now = today()
  const due = leads.filter((l) => isDue(l, now)).length
  const { show = due ? 'followup' : 'new' } = await searchParams
  const tab = TABS.find((t) => t.key === show) ?? TABS[1]
  const visible = leads.filter((l) => tab.match(l, now))
  // Follow-ups and outreach: soonest follow-up first (no date last)
  if (tab.key === 'followup' || tab.key === 'outreach') {
    visible.sort((a, b) => (a.nextFollowUp ?? '9999').localeCompare(b.nextFollowUp ?? '9999'))
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Portal admin"
        title="Leads"
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/portal/admin/requests/today" className="btn btn-primary btn-sm"><FiCheckSquare aria-hidden="true" /> Today&apos;s outreach</Link>
            <Link href="/portal/admin/requests/add" className="btn btn-secondary btn-sm"><FiUserPlus aria-hidden="true" /> Add someone I reached out to</Link>
          </div>
        }
      >
        Everyone who might become a client: requests from your Get Started and Anakupto forms, plus people you reach out to yourself. Set a follow-up date and they show up under &ldquo;Follow up today&rdquo; (and on your dashboard) when it&apos;s time. When they say yes, turn them into a client, which also sends their portal invite.
      </PageHeader>
      <nav className="flex flex-wrap gap-1" aria-label="Filter leads">
        {TABS.map((t) => {
          const count = leads.filter((l) => t.match(l, now)).length
          return (
            <Link
              key={t.key}
              href={`/portal/admin/requests?show=${t.key}`}
              aria-current={show === t.key ? 'page' : undefined}
              className={clsx('rounded-pill px-4 py-2 text-small font-medium no-underline', show === t.key ? 'bg-accent/15 text-fg' : 'text-muted hover:bg-white/[0.05] hover:text-fg')}
            >
              {t.label} <span className="ml-1 font-mono text-[0.75rem] text-subtle">{count}</span>
            </Link>
          )
        })}
      </nav>
      {visible.length ? (
        <ul className="grid gap-2">
          {visible.map((l) => (
            <li key={l.id}>
              <Link href={`/portal/admin/requests/${l.id}`} className="card-interactive group flex flex-wrap items-center gap-4 p-4 no-underline sm:p-5">
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-accent/10 font-display font-bold text-accent-light" aria-hidden="true">
                  {l.data.name.charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-fg">
                    {l.data.name}
                    {l.data.company ? <span className="font-normal text-muted"> · {l.data.company}</span> : null}
                  </span>
                  <span className="block truncate text-[0.8rem] text-subtle">
                    {l.touches?.length ? `Last: ${l.touches[l.touches.length - 1].text}` : l.data.problem || l.data.description || l.foundVia && `Found via ${l.foundVia}` || l.data.email}
                  </span>
                </span>
                {(() => { const f = followUpLabel(l, now); return f && l.status === 'new' ? <Badge tone={f.tone}>{f.text}</Badge> : null })()}
                {l.stage && l.status === 'new' && <Badge tone={LEAD_STAGES[l.stage].tone}>{LEAD_STAGES[l.stage].label}</Badge>}
                {l.source === 'outreach' && tab.key !== 'outreach' && <Badge>My outreach</Badge>}
                {l.partial && <Badge tone="warning">Unfinished</Badge>}
                {l.source === 'anakupto' && <Badge>Anakupto</Badge>}
                {PROJECT_TYPE_LABELS[l.data.projectType] && (
                  <Badge tone="accent">{l.source === 'anakupto' && l.data.projectType === 'audit' ? 'Band Site Check' : PROJECT_TYPE_LABELS[l.data.projectType]}</Badge>
                )}
                {l.data.budget && <Badge>{l.data.budget}</Badge>}
                <span className="w-20 text-right text-[0.8rem] text-subtle">{timeAgo(l.createdAt)}</span>
                <FiArrowRight className="text-subtle group-hover:text-accent-light" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Empty icon={<FiInbox />} title={tab.key === 'followup' ? 'No follow-ups due today' : tab.key === 'outreach' ? 'No outreach leads yet' : `Nothing in “${tab.label}”`}>
          {tab.key === 'new' ? 'When someone fills out your Get Started form or Anakupto’s Start form, it lands here and you get an email.' : null}
          {tab.key === 'outreach' ? 'Add a business or person you’ve contacted (or plan to) with “Add someone I reached out to”, and set when to follow up.' : null}
          {tab.key === 'followup' ? 'You’re caught up. Leads with a follow-up date of today or earlier appear here.' : null}
        </Empty>
      )}
    </div>
  )
}
