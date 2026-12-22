'use client'
import { useActionState, useState } from 'react'
import CopyButton from '@/components/portal/CopyButton'
import type { FormState } from '@/app/portal/actions'
import { TOUCH_CHANNELS } from '@/lib/portal/outreach'

/** An editable message to copy into the app. Nothing is sent from the portal. */
export default function OutreachMessage({
  action, text: initial, channel, who, draftOnly = false,
}: {
  action: (s: FormState, f: FormData) => Promise<FormState>
  text: string
  channel: string
  who: string
  draftOnly?: boolean
}) {
  const [state, formAction, pending] = useActionState(action, undefined)
  const [text, setText] = useState(initial)
  const blanks = /\[[^\]]+\]/.test(text)

  return (
    <form action={formAction} className="grid gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-small text-muted">Your message</span>
        <CopyButton value={text} label={`message for ${who}`} />
      </div>
      <textarea name="text" value={text} onChange={(e) => setText(e.target.value)} rows={4} maxLength={2000} aria-label={`Message for ${who}`} className="field !min-h-[6.5rem]" />
      {blanks && <p className="text-[0.8rem] text-warning">Replace the parts in [brackets] before you send it.</p>}
      <div className="flex flex-wrap items-center gap-2">
        {!draftOnly && (
          <>
            <select name="channel" defaultValue={channel} aria-label="How you sent it" className="field !w-auto !py-1.5 text-small">
              {TOUCH_CHANNELS.map((c) => <option key={c}>{c}</option>)}
            </select>
            <button name="intent" value="sent" className="btn btn-primary btn-sm" disabled={pending || blanks}>I sent it</button>
          </>
        )}
        <button name="intent" value="draft" className="btn btn-ghost btn-sm" disabled={pending}>Save draft</button>
        {state?.ok && !pending && <span className="text-small text-success" role="status">Saved</span>}
        {state?.error && <span className="text-small text-danger" role="alert">{state.error}</span>}
      </div>
    </form>
  )
}
