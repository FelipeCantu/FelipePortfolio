'use client'
import { useActionState } from 'react'
import { adminLoginAction } from '@/app/portal/admin/actions'

export default function AdminLoginForm() {
  const [state, action, pending] = useActionState(adminLoginAction, undefined)
  return (
    <form action={action} className="grid gap-4">
      <div>
        <label htmlFor="password" className="field-label">Admin password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field" aria-invalid={state?.error ? 'true' : undefined} />
        {state?.error && <p className="field-error" role="alert">{state.error}</p>}
      </div>
      <label className="flex items-start gap-3 text-small text-muted">
        <input type="checkbox" name="remember" className="mt-1 h-4 w-4 flex-shrink-0 accent-[rgb(var(--c-accent))]" />
        <span>Keep me signed in on this computer for 30 days. Only use this on your own computer.</span>
      </label>
      <button className="btn btn-primary w-full" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
    </form>
  )
}
