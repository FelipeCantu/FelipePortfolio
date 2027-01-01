import Link from 'next/link'
import { redirect } from 'next/navigation'
import { FiLogOut, FiUser } from 'react-icons/fi'
import PortalTabs from '@/components/portal/PortalTabs'
import { requireClient } from '@/lib/portal/session'
import { listInvoices, listProjects } from '@/lib/portal/db'
import { logoutAction } from '@/app/portal/actions'

export const dynamic = 'force-dynamic'

export default async function ClientPortalLayout({ children }: { children: React.ReactNode }) {
  const client = await requireClient()
  if (!client.passwordHash) redirect('/portal/set-password')
  const [projects, invoices] = await Promise.all([listProjects(client.id), listInvoices(client.id)])
  const dueCount = invoices.filter((i) => i.status === 'open').length

  return (
    <div className="container-page page-top pb-section">
      <div className="mb-8 flex items-center justify-between gap-2">
        <PortalTabs
          tabs={[
            { href: '/portal', label: 'Overview', exact: true },
            // One project gets its own tab; several are listed on the overview
            ...(projects.length === 1 ? [{ href: `/portal/projects/${projects[0].id}`, label: 'Project' }] : []),
            { href: '/portal/invoices', label: 'Invoices', count: dueCount },
          ]}
        />
        <div className="flex flex-shrink-0 items-center gap-1 sm:gap-3">
          <Link href="/portal/account" className="btn btn-ghost btn-sm min-w-0 max-sm:!px-2.5" title="Account settings">
            <FiUser className="flex-shrink-0" aria-hidden="true" />
            <span className="max-w-[12rem] truncate max-sm:sr-only">{client.name}</span>
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="btn btn-ghost btn-sm max-sm:!px-2.5">
              <FiLogOut aria-hidden="true" /> <span className="max-sm:sr-only">Sign out</span>
            </button>
          </form>
        </div>
      </div>
      {children}
    </div>
  )
}
