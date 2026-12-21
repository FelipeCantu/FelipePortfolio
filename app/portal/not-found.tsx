import Link from 'next/link'

export const metadata = { title: 'Not found' }

export default function PortalNotFound() {
  return (
    <div className="container-page page-top section-y flex min-h-[60dvh] flex-col items-center justify-center text-center">
      <p className="eyebrow">Client portal</p>
      <h1 className="mt-3 text-h2 text-fg">We can&apos;t find that page</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">It may have been removed or replaced, or it belongs to a different account. Everything current is on your overview.</p>
      <Link href="/portal" className="btn btn-primary mt-6">Go to the portal</Link>
    </div>
  )
}
