import { FiLogOut } from 'react-icons/fi'
import PortalTabs from '@/components/portal/PortalTabs'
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
      <div className="mb-8 flex items-center justify-between gap-2">
        {/* min-w-0 lets the tabs scroll inside this row on phones instead of widening the page */}
        <div className="flex min-w-0 max-w-full items-center gap-3">
          <PortalTabs label="Portal admin" tabs={[
              { href: '/portal/admin', label: 'Dashboard', exact: true },
              { href: '/portal/admin/requests', label: 'Leads', count: newRequests },
              { href: '/portal/admin/clients', label: 'Clients' },
              { href: '/portal/admin/income', label: 'Income' },
              { href: '/portal/admin/reviews', label: 'Reviews' },
              { href: '/portal/admin/settings', label: 'Settings' },
            ]} />
        </div>
        <form action={adminLogoutAction}>
          <button type="submit" className="btn btn-ghost btn-sm max-sm:!px-2.5">
            <FiLogOut aria-hidden="true" /> <span className="max-sm:sr-only">Sign out</span>
          </button>
        </form>
      </div>
      {children}
    </div>
  )
}
