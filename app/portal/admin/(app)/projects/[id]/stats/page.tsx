import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FiArrowLeft } from 'react-icons/fi'
import { getClient, getProject } from '@/lib/portal/db'
import { explainError, liveVisitors, statsDetailFor, toRange } from '@/lib/portal/analytics'
import { PageHeader, Panel } from '@/components/portal/ui'
import StatsReport from '@/components/portal/StatsReport'

export const metadata = { title: 'Website stats' }

/** The same stats page the client sees, plus plain-language errors for Felipe. */
export default async function AdminStatsPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ range?: string }> }) {
  const { id } = await params
  const range = toRange((await searchParams).range)
  const project = await getProject(id)
  if (!project) notFound()
  const client = await getClient(project.clientId)

  const back = <Link href={`/portal/admin/projects/${id}#analytics`} className="btn btn-ghost btn-sm"><FiArrowLeft aria-hidden="true" /> Back to project</Link>
  const header = <PageHeader eyebrow={`${client?.name ?? 'Client'} · ${project.name}`} title="Website stats" action={back} />
  if (!project.analytics) {
    return <div className="grid gap-6">{header}<Panel><p className="text-small text-muted">No Google Analytics property connected yet. Connect one on the project page under Website stats.</p></Panel></div>
  }
  try {
    const [stats, live] = await Promise.all([statsDetailFor(project, range), liveVisitors(project)])
    return (
      <div className="grid gap-6">
        {header}
        {!project.carePlan?.active && (
          <p className="rounded-control border border-warning/30 bg-warning/10 px-3 py-2 text-small text-muted">The care plan is off, so the client can’t see these stats right now.</p>
        )}
        <StatsReport s={stats} live={live} basePath={`/portal/admin/projects/${id}/stats`} audience="admin" />
      </div>
    )
  } catch (err) {
    return <div className="grid gap-6">{header}<Panel><p className="text-small text-warning">{explainError(err)}</p></Panel></div>
  }
}
