'use client'
import { Component, startTransition } from 'react'
import Link from 'next/link'
import { unstable_rethrow, usePathname, useRouter } from 'next/navigation'

type Failure = Error & { digest?: string }

/**
 * Shows a friendly message when a portal page or action fails, instead of the
 * browser's blank error screen.
 *
 * A component rather than an error.tsx on purpose: with error.tsx (Next 15.5)
 * about 1 in 5 page loads on a busy machine logged a hydration error (React
 * #418) and re-drew the whole page.
 */
class Boundary extends Component<{ children: React.ReactNode; pathname: string; onRetry: () => void }, { error: Failure | null }> {
  state = { error: null as Failure | null }

  static getDerivedStateFromError(error: Failure) {
    unstable_rethrow(error) // redirects and "not found" are for Next to handle
    return { error }
  }

  componentDidUpdate(prev: { pathname: string }) {
    // A new page starts with a clean slate
    if (prev.pathname !== this.props.pathname && this.state.error) this.setState({ error: null })
  }

  retry = () =>
    startTransition(() => {
      this.props.onRetry()
      this.setState({ error: null })
    })

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    return (
      <div className="container-page page-top section-y flex min-h-[60dvh] flex-col items-center justify-center text-center" role="alert">
        <p className="eyebrow">Client portal</p>
        <h1 className="mt-3 text-h2 text-fg">Something went wrong</h1>
        <p className="mx-auto mt-3 max-w-md text-muted">
          This page didn&apos;t load properly. Try again, and if it keeps happening email{' '}
          <a href="mailto:felipe@felipecantujr.com" className="text-accent-light">felipe@felipecantujr.com</a>.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={this.retry} className="btn btn-primary">Try again</button>
          <Link href="/portal" className="btn btn-secondary">Go to the portal</Link>
        </div>
        {error.digest && <p className="mt-6 font-mono text-[0.75rem] text-subtle">Reference: {error.digest}</p>}
      </div>
    )
  }
}

export default function PortalErrorBoundary({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  return <Boundary pathname={usePathname()} onRetry={() => router.refresh()}>{children}</Boundary>
}
