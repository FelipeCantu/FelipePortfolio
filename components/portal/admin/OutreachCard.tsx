import Link from 'next/link'
import { FiCheck, FiExternalLink, FiMail, FiPhone } from 'react-icons/fi'
import { Badge } from '@/components/portal/ui'
import OutreachMessage from '@/components/portal/admin/OutreachMessage'
import { followUpLabel, lastTouch, outreachStep, platformOf, suggestedMessage } from '@/lib/portal/outreach'
import { leadRepliedAction, outreachMessageAction, undoWarmAction, warmLeadAction } from '@/app/portal/admin/actions'
import type { Lead } from '@/lib/portal/types'

const WARM: Record<string, string> = {
  LinkedIn: 'Send a connection request with a short note, then comment on something they posted.',
  Bandcamp: 'Follow them and listen to a track, so you can mention it in your message.',
}

/** One lead's next outreach step: what to do, where, and the button that ticks it off. */
export default function OutreachCard({ lead, showName = false }: { lead: Lead; showName?: boolean }) {
  const step = outreachStep(lead)
  if (!step) return null
  const platform = platformOf(lead)
  const { name, company, email, phone, problem } = lead.data
  const due = followUpLabel(lead)
  const last = lastTouch(lead)
  const todo = {
    warm: WARM[platform ?? ''] ?? 'Follow them and leave a real comment on a recent post.',
    message: `Send this on ${platform}. Mention something specific and ask one easy question.`,
    reply: 'Answer them first. Then say you build websites and offer one useful idea.',
    nudge: 'Send a short follow-up. If they never answer, archive them and move on.',
    contact: 'Reach out by email, phone or in person.',
  }[step]
  // Keep using whatever reached them last; otherwise the way they can be reached
  const channel = step === 'message' ? 'DM' : last?.channel && last.channel !== 'Other' ? last.channel : platform ? 'DM' : email ? 'Email' : phone ? 'Call' : 'Other'

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {showName && (
          <Link href={`/portal/admin/requests/${lead.id}`} className="mr-1 font-semibold text-fg no-underline [overflow-wrap:anywhere] hover:text-accent-light">
            {name}{company && company !== name ? <span className="font-normal text-muted"> · {company}</span> : null}
          </Link>
        )}
        {platform && <Badge tone="accent">{platform}</Badge>}
        {due && <Badge tone={due.tone}>{due.text}</Badge>}
      </div>
      <p className="text-small text-fg">{todo}</p>
      {showName && (last || problem) && (
        <p className="line-clamp-3 text-[0.8rem] text-subtle [overflow-wrap:anywhere]">{last ? `Last: ${last.text}` : problem}</p>
      )}
      <div className="flex flex-wrap gap-2">
        {platform && (
          <a href={lead.profileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm"><FiExternalLink aria-hidden="true" /> Open {platform}</a>
        )}
        {step !== 'warm' && email && <a href={`mailto:${email}`} className="btn btn-secondary btn-sm"><FiMail aria-hidden="true" /> Email</a>}
        {step !== 'warm' && phone && <a href={`tel:${phone}`} className="btn btn-secondary btn-sm"><FiPhone aria-hidden="true" /> Call</a>}
        {step === 'warm' && (
          <form action={warmLeadAction.bind(null, lead.id)}>
            <button className="btn btn-primary btn-sm"><FiCheck aria-hidden="true" /> I followed and commented</button>
          </form>
        )}
        {step === 'message' && (
          <form action={undoWarmAction.bind(null, lead.id)}>
            <button className="btn btn-ghost btn-sm">I haven&apos;t followed them yet</button>
          </form>
        )}
        {step === 'nudge' && (
          <form action={leadRepliedAction.bind(null, lead.id)}>
            <button className="btn btn-secondary btn-sm">They replied</button>
          </form>
        )}
      </div>
      {step !== 'warm' && (
        <OutreachMessage key={step} action={outreachMessageAction.bind(null, lead.id)} text={lead.draftMessage ?? suggestedMessage(lead)} channel={channel} who={name} />
      )}
      {step === 'warm' && !showName && (
        <details>
          <summary className="cursor-pointer text-small text-accent-light">Write the first message now</summary>
          <div className="mt-3">
            <OutreachMessage draftOnly action={outreachMessageAction.bind(null, lead.id)} text={lead.draftMessage ?? suggestedMessage({ ...lead, warmedAt: 'soon' })} channel="DM" who={name} />
          </div>
        </details>
      )}
    </div>
  )
}
