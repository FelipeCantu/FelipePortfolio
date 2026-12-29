import type { HeroSite } from '@/components/HomeHero'
import type { ShowcaseProject } from '@/components/ProjectIndex'
import { CONCEPT_SITES } from '@/components/conceptSites'
import { DESIGN_STUDIES } from '@/components/designStudies'

/** The four sites on the homepage screen, in order. `kind` has to stay honest about what is client work. */
const PICKS = [
  { slug: 'saltglass', title: 'Saltglass', kind: 'Pool service, demo brand' },
  { slug: 'give-back-jojo', title: 'Give Back Jojo', kind: 'Nonprofit, client work' },
  { slug: 'modesavvy', title: 'ModeSavvy', kind: 'Clothing shop, demo brand' },
  { slug: 'home-realtor', title: 'Home Realtor', kind: 'Real estate, demo brand' },
]

/** Skips any site that is missing its picture or link, so the screen is never blank. */
export function heroSites(showcase: ShowcaseProject[]): HeroSite[] {
  const all = [...showcase, ...CONCEPT_SITES, ...DESIGN_STUDIES]
  return PICKS.flatMap(({ slug, title, kind }) => {
    const p = all.find((x) => x.slug === slug || x.title === title)
    if (!p?.image?.url || !p.liveUrl) return []
    return [{ slug, title, kind, liveUrl: p.liveUrl, tone: p.tone ?? '#0ea5e9', image: { ...p.image, url: p.image.url } }]
  })
}
