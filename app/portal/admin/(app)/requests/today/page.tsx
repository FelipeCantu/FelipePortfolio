import Link from 'next/link'
import { FiArrowLeft, FiCheckCircle } from 'react-icons/fi'
import { listLeads } from '@/lib/portal/db'
import { NEW_PER_DAY, outreachPlan } from '@/lib/portal/outreach'
import { Empty, PageHeader, Panel } from '@/components/portal/ui'
import OutreachCard from '@/components/portal/admin/OutreachCard'

export const metadata = { title: 'Today’s outreach' }

export default async function TodayPage() {
  const plan = outreachPlan(await listLeads())
  const sections = [
    { title: 'They replied', hint: 'Answer these first.', leads: plan.reply },
    { title: 'Send a first message', hint: 'You followed these people a couple of days ago.', leads: plan.message },
    { title: 'Follow up', hint: 'No warm-up needed: write to them directly.', leads: plan.followUp },
    { title: 'Follow and comment', hint: `New people, up to ${NEW_PER_DAY} a day so the apps don’t limit your account.`, leads: plan.warm },
  ].filter((s) => s.leads.length)

  return (
    <div className="grid gap-6">
      <Link href="/portal/admin/requests" className="btn btn-ghost btn-sm w-fit !pl-2">
        <FiArrowLeft aria-hidden="true" /> All leads
      </Link>
      <PageHeader eyebrow="Leads" title="Today’s outreach">
        Work down the list. You follow and message people yourself in the app, then tick it off here and the next step shows up on the right day.
      </PageHeader>
      {sections.map((s) => (
        <Panel key={s.title} title={<>{s.title} <span className="ml-1 font-mono text-small font-normal text-subtle">{s.leads.length}</span></>}>
          <p className="-mt-2 mb-4 text-small text-muted">{s.hint}</p>
          <ul className="divide-y divide-line/10">
            {s.leads.map((l) => (
              <li key={l.id} className="py-5 first:pt-0 last:pb-0"><OutreachCard lead={l} showName /></li>
            ))}
          </ul>
        </Panel>
      ))}
      {!sections.length && <Empty icon={<FiCheckCircle />} title="You’re done for today">Leads come back here when their next step is due.</Empty>}
      {plan.later > 0 && (
        <p className="text-small text-muted">
          {plan.startedToday > 0 && `You started with ${plan.startedToday} new ${plan.startedToday === 1 ? 'person' : 'people'} today. `}
          {plan.later} more {plan.later === 1 ? 'is' : 'are'} waiting for another day.
        </p>
      )}
    </div>
  )
}
