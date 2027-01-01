import Link from 'next/link'
import { FiPlus } from 'react-icons/fi'
import {
  invoiceTotal, isDemoInvoice, listClients, listFiles, listGlobalActivity, listInvoices, listLeads, listProjects, projectProgress, unreadCount, previews, proposals, tickets,
} from '@/lib/portal/db'
import { PROJECT_STATUS, fmtDate, isOverdue, money, timeAgo } from '@/lib/portal/format'
import { LEAD_STAGES, followUpLabel, isDue, today } from '@/lib/portal/outreach'
import { Badge, PageHeader, Panel, ProgressBar } from '@/components/portal/ui'
import AdminSiteStatsOverview from '@/components/portal/admin/AdminSiteStatsOverview'
import { Suspense } from 'react'
import TodoList, { type Todo } from '@/components/portal/TodoList'

export const metadata = { title: 'Admin' }

export default async function AdminHome() {
  const clients = await listClients()
  const perClient = await Promise.all(
    clients.map(async (c) => {
      const [projects, invoices] = await Promise.all([listProjects(c.id), listInvoices(c.id)])
      const projectDetails = await Promise.all(
        projects.map(async (p) => {
          const [unread, files, quotes, shown, support] = await Promise.all([unreadCount(p.id, 'admin'), listFiles(p.id), proposals.list(p.id), previews.list(p.id), tickets.list(p.id)])
          return { p, unread, files, quotes, shown, support }
        })
      )
      return { c, projects: projectDetails, invoices }
    })
  )
  const activity = (await listGlobalActivity(25)).filter((a) => a.actor === 'client').slice(0, 5)

  // Demo invoices are made up: keep them out of the money totals (they still show under the demo client)
  const allInvoices = perClient.flatMap((x) => x.invoices).filter((i) => !isDemoInvoice(i))
  const outstanding = allInvoices.filter((i) => i.status === 'open')
  const year = new Date().getFullYear().toString()
  const paidThisYear = allInvoices.filter((i) => i.status === 'paid' && i.paidAt?.startsWith(year))
  const active = perClient.flatMap((x) => x.projects).filter(({ p }) => p.status !== 'completed' && p.status !== 'on_hold')

  const attention: Todo[] = []
  const now = today()
  for (const l of (await listLeads()).filter((l) => l.status === 'new')) {
    const due = followUpLabel(l, now)
    if (isDue(l, now) && due) {
      // Follow-up day: one reminder, whether they came in by form or by your outreach
      attention.push({
        key: `l${l.id}`,
        text: `Follow up with ${l.data.name}${l.data.company && l.data.company !== l.data.name ? ` (${l.data.company})` : ''}`,
        sub: [due.text, l.stage && LEAD_STAGES[l.stage].label, l.touches?.length ? `last: ${l.touches[l.touches.length - 1].text}` : l.data.problem].filter(Boolean).join(' · ').slice(0, 140),
        href: `/portal/admin/requests/${l.id}#follow-up`,
        tone: due.tone === 'danger' ? 'danger' : 'warning',
      })
    } else if (l.source !== 'outreach' && !l.nextFollowUp) {
      attention.push({
        key: `l${l.id}`,
        text: `${l.partial ? 'Unfinished request' : 'New project request'} from ${l.data.name}${l.source === 'anakupto' ? ' (Anakupto)' : ''}`,
        sub: [l.data.company, l.data.budget].filter(Boolean).join(' · ') || l.data.email,
        href: `/portal/admin/requests/${l.id}`,
        tone: l.partial ? 'warning' : 'accent',
      })
    }
  }
  for (const { c, projects } of perClient) {
    for (const { p, unread, files, quotes, shown, support } of projects) {
      for (const t of support.filter((t) => t.status === 'open' || t.status === 'in_progress')) {
        attention.push({ key: `t${t.id}`, text: `Support request #${t.number}: ${t.title}`, sub: `${c.name} · ${p.name}${t.priority === 'urgent' ? ' · urgent' : ''}`, href: `/portal/admin/projects/${p.id}#support`, tone: t.priority === 'urgent' ? 'danger' : 'warning' })
      }
      for (const q of quotes.filter((q) => q.status === 'declined')) {
        attention.push({ key: `q${q.id}`, text: `Proposal declined: ${q.title}`, sub: `${c.name} · ${p.name}`, href: `/portal/admin/projects/${p.id}/proposals/${q.id}`, tone: 'warning' })
      }
      for (const v of shown.filter((v) => v.status === 'changes_requested')) {
        attention.push({ key: `v${v.id}`, text: `Changes requested on preview “${v.title}”`, sub: `${c.name} · ${p.name}`, href: `/portal/admin/projects/${p.id}#previews`, tone: 'warning' })
      }
      if (shown[0]?.status === 'approved' && p.status !== 'completed') {
        attention.push({ key: `go${shown[0].id}`, text: `Approved to go live: ${shown[0].title}`, sub: `${c.name} · ${p.name}`, href: `/portal/admin/projects/${p.id}#previews`, tone: 'accent' })
      }
      if (p.carePlan?.autopayError) {
        attention.push({ key: `ap${p.id}`, text: 'Care plan auto-pay failed', sub: `${c.name} · ${p.name} · ${p.carePlan.autopayError}`, href: `/portal/admin/projects/${p.id}#care`, tone: 'danger' })
      }
      if (unread) attention.push({ key: `m${p.id}`, text: `${unread} unread message${unread > 1 ? 's' : ''}`, sub: `${c.name} · ${p.name}`, href: `/portal/admin/projects/${p.id}#messages`, tone: 'accent' })
      for (const f of files.filter((f) => f.approval?.status === 'changes_requested')) {
        attention.push({ key: `f${f.id}`, text: `Changes requested on “${f.name}”`, sub: `${c.name} · ${p.name}`, href: `/portal/admin/projects/${p.id}#files`, tone: 'warning' })
      }
      for (const a of (p.access ?? []).filter((a) => a.status === 'invited')) {
        attention.push({ key: `a${a.id}`, text: `Accept access invite: ${a.name}`, sub: `${c.name} · ${p.name} · check your email`, href: `/portal/admin/projects/${p.id}#access`, tone: 'accent' })
      }
      for (const m of p.milestones.filter((m) => m.status !== 'done' && isOverdue(m.dueDate))) {
        attention.push({ key: `ms${m.id}`, text: `Milestone past due: ${m.title}`, sub: `${c.name} · ${p.name}`, href: `/portal/admin/projects/${p.id}`, tone: 'danger' })
      }
    }
  }
  for (const inv of outstanding.filter((i) => isOverdue(i.dueDate))) {
    const c = clients.find((x) => x.id === inv.clientId)
    attention.push({ key: `i${inv.id}`, text: `Overdue: ${inv.number} · ${money(invoiceTotal(inv))}`, sub: `${c?.name ?? ''} · due ${fmtDate(inv.dueDate)}`, href: `/portal/admin/invoices/${inv.id}`, tone: 'danger' })
  }

  return (
    <div className="grid gap-8">
      <PageHeader title="Dashboard" action={<Link href="/portal/admin/clients#new-client" className="btn btn-secondary btn-sm"><FiPlus aria-hidden="true" /> New client</Link>}>
        {attention.length ? `${attention.length} thing${attention.length > 1 ? 's need' : ' needs'} you.` : 'You’re all caught up.'}
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-6">
          <Panel title="Needs you" action={<Link href="/portal/admin/requests/today" className="text-small text-muted no-underline hover:text-fg">Today&apos;s outreach</Link>}>
            {attention.length ? (
              <TodoList items={attention} />
            ) : (
              <p className="text-small text-muted">All clear. No unread messages, change requests or overdue items.</p>
            )}
          </Panel>

          <Panel title="Active projects">
            {active.length ? (
              <ul className="-my-2 divide-y divide-line/10">
                {active.map(({ p }) => {
                  const c = clients.find((x) => x.id === p.clientId)
                  return (
                    <li key={p.id}>
                      <Link href={`/portal/admin/projects/${p.id}`} className="group grid items-center gap-x-6 gap-y-2 py-3.5 no-underline sm:grid-cols-[minmax(0,1fr)_9rem_6.5rem]">
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-fg group-hover:text-accent-light">{p.name}</span>
                          <span className="block truncate text-[0.8rem] text-subtle">
                            {c?.name}
                            {p.dueDate ? ` · due ${fmtDate(p.dueDate, { month: 'short', day: 'numeric' })}` : ''}
                          </span>
                        </span>
                        <ProgressBar value={projectProgress(p)} />
                        <Badge tone={PROJECT_STATUS[p.status].tone}>{PROJECT_STATUS[p.status].label}</Badge>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="text-small text-muted">No active projects.</p>
            )}
          </Panel>

          {/* Care-plan sites: visitors, leads, sales; loads after the rest of the dashboard */}
          <Suspense fallback={null}>
            <AdminSiteStatsOverview
              items={perClient.flatMap(({ c, projects }) => projects.filter(({ p }) => p.carePlan).map(({ p }) => ({ project: p, client: c })))}
            />
          </Suspense>
        </div>

        <div className="grid content-start gap-6">
          <Panel title="Money" action={<Link href="/portal/admin/income" className="text-small text-muted no-underline hover:text-fg">Income report</Link>}>
            <dl className="grid gap-3 text-small">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">Owed to you</dt>
                <dd className="text-lg font-semibold tabular-nums text-fg">{money(outstanding.reduce((s, i) => s + invoiceTotal(i), 0))}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">Received in {year}</dt>
                <dd className="text-lg font-semibold tabular-nums text-fg">{money(paidThisYear.reduce((s, i) => s + invoiceTotal(i), 0))}</dd>
              </div>
            </dl>
          </Panel>

          <Panel title="Recent client activity">
            {activity.length ? (
              <ol className="grid gap-3">
                {activity.map((a) => (
                  <li key={a.id}>
                    {a.href ? (
                      <Link href={a.href} className="text-small text-fg no-underline hover:text-accent-light">{a.text}</Link>
                    ) : (
                      <p className="text-small text-fg">{a.text}</p>
                    )}
                    <p className="text-[0.75rem] text-subtle">{timeAgo(a.at)}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-small text-muted">What your clients do in the portal shows up here.</p>
            )}
          </Panel>
        </div>
      </div>
    </div>
  )
}
