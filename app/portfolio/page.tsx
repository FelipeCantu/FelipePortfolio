import type { Metadata } from 'next'
import { sanity, SHOWCASE_PROJECTS_QUERY } from '@/lib/sanity'
import ProjectIndex, { type ShowcaseProject } from '@/components/ProjectIndex'
import { CONCEPT_SITES } from '@/components/conceptSites'
import { DESIGN_STUDIES } from '@/components/designStudies'
import FinalCta from '@/components/FinalCta'

export const metadata: Metadata = {
  title: 'Web development portfolio',
  description:
    'Live websites and web apps by Felipe Cantu Jr, a web designer and developer in Oklahoma City, OK: 3D sites, a store, a nonprofit platform and design studies rebuilt from Figma.',
  alternates: { canonical: 'https://felipecantujr.com/portfolio' },
  openGraph: {
    title: 'Selected Work | Felipe Cantu Jr',
    description: 'Live websites and web apps, from 3D band sites to an online store, plus Figma designs built as live sites.',
    url: 'https://felipecantujr.com/portfolio',
    images: [{ url: '/images/felipe.jpg' }],
  },
}

export const revalidate = 3600

/** Slugs that lead and close the list, each in this order. Everything else keeps its usual place between them. */
const LEAD_SLUGS = ['modesavvy', 'saltglass', 'home-realtor']
const LAST_SLUGS = ['anakupto', 'new-meridian']

function arrange(projects: ShowcaseProject[]) {
  const pick = (slugs: string[]) => slugs.flatMap((slug) => projects.filter((p) => p.slug === slug))
  const rest = projects.filter((p) => !LEAD_SLUGS.includes(p.slug) && !LAST_SLUGS.includes(p.slug))
  return [...pick(LEAD_SLUGS), ...rest, ...pick(LAST_SLUGS)]
}

export default async function PortfolioPage() {
  const showcase: ShowcaseProject[] = await sanity.fetch(SHOWCASE_PROJECTS_QUERY)
  const projects = arrange([...showcase, ...CONCEPT_SITES, ...DESIGN_STUDIES])
  return (
    <>
      <ProjectIndex projects={projects} />
      <FinalCta />
    </>
  )
}
