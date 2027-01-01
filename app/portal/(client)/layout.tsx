import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import PortalNav from '@/components/portal/PortalNav'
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
      <PortalNav
        home="/portal"
        label="Portal"
        layout={(await cookies()).get('nav')?.value === 'side' ? 'side' : 'top'}
        name={client.name}
        signOut={logoutAction}
        account={{ href: '/portal/account', label: 'Account', icon: 'user' }}
        items={[
          // One project gets its own link; several are listed on the overview
          { href: '/portal', label: 'Overview', icon: 'home', exact: true, also: projects.length === 1 ? [] : ['/portal/projects'] },
          ...(projects.length === 1 ? [{ href: `/portal/projects/${projects[0].id}`, label: 'Project', icon: 'project' as const, also: ['/portal/contracts'] }] : []),
          { href: '/portal/invoices', label: 'Invoices', icon: 'invoice', count: dueCount },
        ]}
      />
      {children}
    </div>
  )
}
