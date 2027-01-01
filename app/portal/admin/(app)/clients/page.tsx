import Link from 'next/link'
import { FiArrowRight, FiUsers } from 'react-icons/fi'
import { invoiceTotal, listClients, listInvoices, listProjects } from '@/lib/portal/db'
import { money, timeAgo } from '@/lib/portal/format'
import { Empty, PageHeader, Panel } from '@/components/portal/ui'
import CredentialForm from '@/components/portal/admin/CredentialForm'
import { emailEnabled } from '@/lib/portal/notify'
import { createClientAction } from '@/app/portal/admin/actions'

export const metadata = { title: 'Clients' }

export default async function ClientsPage() {
  const clients = await listClients()
  const perClient = await Promise.all(
    clients.map(async (c) => {
      const [projects, invoices] = await Promise.all([listProjects(c.id), listInvoices(c.id)])
      return { c, projects, invoices }
    })
  )

  return (
    <div className="grid gap-6">
      <PageHeader title="Clients">{clients.length ? `${clients.length} client${clients.length === 1 ? '' : 's'}` : undefined}</PageHeader>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel>
          {clients.length ? (
            <ul className="-my-2 divide-y divide-line/10">
              {perClient.map(({ c, projects, invoices }) => {
                const due = invoices.filter((i) => i.status === 'open').reduce((s, i) => s + invoiceTotal(i), 0)
                return (
                  <li key={c.id}>
                    <Link href={`/portal/admin/clients/${c.id}`} className="group flex items-center gap-3 py-3 no-underline">
                      <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-accent/10 font-display font-bold text-accent-light" aria-hidden="true">
                        {c.name.charAt(0).toUpperCase()}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-fg">
                          {c.name}
                          {c.company ? <span className="text-muted"> · {c.company}</span> : null}
                        </span>
                        <span className="block truncate text-[0.8rem] text-subtle">
                          {projects.length} project{projects.length === 1 ? '' : 's'}
                          {due ? ` · ${money(due)} due` : ''}
                          {c.lastLoginAt ? ` · last seen ${timeAgo(c.lastLoginAt)}` : ' · hasn’t signed in yet'}
                        </span>
                      </span>
                      <FiArrowRight className="text-subtle group-hover:text-accent-light" aria-hidden="true" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <Empty icon={<FiUsers />} title="No clients yet">Add your first client to give them portal access.</Empty>
          )}
        </Panel>
        <Panel id="new-client" title="New client">
          <CredentialForm action={createClientAction} submitLabel="Create client & invite" emailEnabled={emailEnabled()}>
            <div className="grid gap-3">
              <input name="name" required placeholder="Full name" className="field" aria-label="Client name" />
              <input name="email" type="email" required placeholder="Email" className="field" aria-label="Client email" />
              <input name="company" placeholder="Company (optional)" className="field" aria-label="Company" />
              <input name="project" placeholder="First project name (optional)" className="field" aria-label="First project name" />
            </div>
          </CredentialForm>
        </Panel>
      </div>
    </div>
  )
}
