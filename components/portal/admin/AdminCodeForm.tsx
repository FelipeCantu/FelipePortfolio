'use client'
import { useActionState } from 'react'
import { adminCodeAction } from '@/app/portal/admin/actions'

/** Second step of the admin sign-in: authenticator or backup code. */
export default function AdminCodeForm() {
  const [state, action, pending] = useActionState(adminCodeAction, undefined)
  return (
    <form action={action} className="grid gap-4">
      <div>
        <label htmlFor="code" className="field-label">Code from your authenticator app</label>
        <input
          id="code" name="code" required autoFocus autoComplete="one-time-code" maxLength={16}
          className="field" aria-invalid={state?.error ? 'true' : undefined} aria-describedby="code-hint"
        />
        {state?.error && <p className="field-error" role="alert">{state.error}</p>}
        <p id="code-hint" className="field-hint">No phone? Use one of your backup codes.</p>
      </div>
      <button className="btn btn-primary w-full" disabled={pending}>{pending ? 'Checking…' : 'Continue'}</button>
    </form>
  )
}
