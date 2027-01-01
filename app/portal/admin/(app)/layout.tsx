import { cookies } from 'next/headers'
import PortalNav from '@/components/portal/PortalNav'
import { requireAdmin } from '@/lib/portal/session'
import { isDue, today } from '@/lib/portal/outreach'
import { listLeads } from '@/lib/portal/db'
import { adminLogoutAction } from '@/app/portal/admin/actions'

export const dynamic = 'force-dynamic'

export default async function AdminPortalLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin()
  // Badge: new form requests not yet being followed up, plus follow-ups due today
  const now = today()
  const newRequests = (await listLeads()).filter((l) => (l.status === 'new' && l.source !== 'outreach' && !l.nextFollowUp) || isDue(l, now)).length
  return (
    <div className="container-page page-top pb-section">
      <PortalNav
        home="/portal/admin"
        label="Portal admin"
        layout={(await cookies()).get('nav')?.value === 'side' ? 'side' : 'top'}
        name="Felipe"
        signOut={adminLogoutAction}
        account={{ href: '/portal/admin/settings', label: 'Settings', icon: 'settings' }}
        items={[
          { href: '/portal/admin', label: 'Dashboard', icon: 'home', exact: true },
          { href: '/portal/admin/requests', label: 'Leads', icon: 'inbox', count: newRequests },
          { href: '/portal/admin/clients', label: 'Clients', icon: 'clients', also: ['/portal/admin/projects', '/portal/admin/contracts'] },
          { href: '/portal/admin/income', label: 'Income', icon: 'money', also: ['/portal/admin/invoices'] },
          { href: '/portal/admin/reviews', label: 'Reviews', icon: 'star' },
        ]}
      />
      {children}
    </div>
  )
}
