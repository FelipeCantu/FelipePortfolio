'use client'
import { useActionState, useEffect } from 'react'
import { beginTwoStepAction, confirmTwoStepAction, turnOffTwoStepAction } from '@/app/portal/admin/actions'

const Code = ({ id, label }: { id: string; label: string }) => (
  <label htmlFor={id} className="text-small text-muted">
    {label}
    <input id={id} name="code" required autoComplete="one-time-code" maxLength={16} className="field mt-1 !w-48" />
  </label>
)
const Problem = ({ text }: { text?: string }) => (text ? <p className="text-small text-danger" role="alert">{text}</p> : null)

export default function TwoStepPanel({ on, codesLeft }: { on: boolean; codesLeft: number }) {
  const [setup, begin, starting] = useActionState(beginTwoStepAction, undefined)
  const [done, confirm, confirming] = useActionState(confirmTwoStepAction, undefined)
  const [off, turnOff, turningOff] = useActionState(turnOffTwoStepAction, undefined)

  // Start from a clean page after turning it off, so an old QR code or backup codes can't reappear
  useEffect(() => {
    if (off?.off) window.location.reload()
  }, [off])

  // Shown once, right after it's turned on (the page already counts as "on" by then)
  if (done?.codes) {
    return (
      <div className="grid gap-3" role="status">
        <p className="text-small text-fg">Two-step sign-in is on. Save these backup codes somewhere safe, away from your phone. Each works once, and they won&apos;t be shown again.</p>
        <ul className="grid w-fit grid-cols-2 gap-x-8 gap-y-1 font-mono text-fg">
          {done.codes.map((c) => <li key={c}>{c}</li>)}
        </ul>
      </div>
    )
  }

  if (on) {
    return (
      <div className="grid gap-4">
        <p className="text-small text-muted">Signing in needs your password and a code from your authenticator app. Backup codes left: {codesLeft}.</p>
        <form action={turnOff} className="grid gap-3">
          <Code id="two-step-off" label="To turn it off, enter a current code" />
          <Problem text={off?.error} />
          <button className="btn btn-ghost btn-sm w-fit text-danger" disabled={turningOff}>{turningOff ? 'Turning off…' : 'Turn off'}</button>
        </form>
      </div>
    )
  }

  return (
    <div className="grid gap-4">
      <p className="text-small text-muted">
        Adds a code from your phone after your password, so a stolen password isn&apos;t enough to open your clients&apos; files and invoices. You need an authenticator app, such as Google Authenticator or 1Password.
      </p>
      {setup?.qr && setup.secret ? (
        <form action={confirm} className="grid gap-4">
          <p className="text-small text-fg">1. Scan this with your authenticator app, or type the key in by hand.</p>
          <div className="w-44 overflow-hidden rounded-control bg-white" role="img" aria-label="QR code for your authenticator app" dangerouslySetInnerHTML={{ __html: setup.qr }} />
          <p className="break-all font-mono text-small text-muted">{setup.secret.match(/.{4}/g)?.join(' ')}</p>
          <Code id="two-step-on" label="2. Enter the 6-digit code it shows" />
          <Problem text={done?.error} />
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary btn-sm" disabled={confirming}>{confirming ? 'Checking…' : 'Turn on'}</button>
            <button formAction={begin} formNoValidate className="btn btn-ghost btn-sm" disabled={starting}>New QR code</button>
          </div>
        </form>
      ) : (
        <form action={begin}>
          <Problem text={setup?.error} />
          <button className="btn btn-primary btn-sm" disabled={starting}>{starting ? 'Starting…' : 'Set up two-step sign-in'}</button>
        </form>
      )}
    </div>
  )
}
