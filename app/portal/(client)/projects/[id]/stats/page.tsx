import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { FiArrowLeft } from 'react-icons/fi'
import { requireClientProject } from '@/lib/portal/session'
import { liveVisitors, statsDetailFor, toRange } from '@/lib/portal/analytics'
import { PageHeader, Panel } from '@/components/portal/ui'
import StatsReport from '@/components/portal/StatsReport'

export const metadata = { title: 'Website stats' }

/** Full website stats for a care-plan client (Google Analytics). */
export default async function ClientStatsPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ range?: string }> }) {
  const { id } = await params
  const range = toRange((await searchParams).range)
  const { project } = await requireClientProject(id)
  if (!project) notFound()
  // Part of the care plan: without an active plan and a connected property, go back to the project
  if (!project.carePlan?.active || !project.analytics) redirect(`/portal/projects/${id}`)

  const back = (
    <Link href={`/portal/projects/${id}`} className="btn btn-ghost btn-sm"><FiArrowLeft aria-hidden="true" /> Back to project</Link>
  )
  try {
    const [stats, live] = await Promise.all([statsDetailFor(project, range), liveVisitors(project)])
    return (
      <div className="grid gap-6">
        <PageHeader eyebrow={project.name} title="Your website stats" action={back} />
        <StatsReport s={stats} live={live} basePath={`/portal/projects/${id}/stats`} audience="client" />
      </div>
    )
  } catch (err) {
    console.error('[portal] stats page failed', id, err)
    return (
      <div className="grid gap-6">
        <PageHeader eyebrow={project.name} title="Your website stats" action={back} />
        <Panel>
          <p className="text-small text-muted">Your stats couldn’t be loaded right now. Please check back a little later, and if it keeps happening, send Felipe a message.</p>
        </Panel>
      </div>
    )
  }
}
