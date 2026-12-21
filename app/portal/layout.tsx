import type { Metadata } from 'next'
import PortalErrorBoundary from '@/components/portal/PortalErrorBoundary'

export const metadata: Metadata = {
  title: { default: 'Client Portal', template: '%s | Client Portal' },
  robots: { index: false, follow: false },
}

export default function PortalRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="portal-shell">
      <PortalErrorBoundary>{children}</PortalErrorBoundary>
    </div>
  )
}
