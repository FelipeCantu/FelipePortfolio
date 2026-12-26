import type { ShowcaseProject } from '@/components/ProjectIndex'

/*
 * Self-started 3D band sites, each on its own Vercel project. They have no
 * case study, so their rows link straight to the live site. Neither is client
 * work, and the copy has to keep saying so: DROIDA is a real band that did not
 * commission its site, and HADALUX is made up.
 */
export const CONCEPT_SITES: ShowcaseProject[] = [
  {
    _id: 'concept-droida',
    title: 'DROIDA',
    slug: 'droida',
    role: 'Unofficial concept, design and 3D',
    status: 'concept',
    date: '2026',
    excerpt:
      'An unofficial site for the Oklahoma City synth pop act: a chrome wordmark stands in a flooded 3D city, and scrolling travels through the world of their album. The shop and tickets are a working demo with no real orders. Not commissioned by the band.',
    techStack: ['Three.js', 'JavaScript', 'HTML', 'CSS'],
    liveUrl: 'https://droida-concept.vercel.app',
    tone: '#d94fb4',
    caseStudy: false,
    image: {
      url: '/images/concept-sites/droida.webp',
      alt: 'DROIDA site home page: the band name in pink and blue chrome letters, with an eye inside the O, reflected in water between pale lilac towers',
      width: 1600,
      height: 1000,
    },
  },
  {
    _id: 'concept-hadalux',
    title: 'HADALUX',
    slug: 'hadalux',
    role: 'Concept, design, 3D and sound',
    status: 'concept',
    date: '2026',
    excerpt:
      'A synth band from the bottom of the sea. Scrolling is the dive: the water darkens as the depth meter climbs, and all eight songs are synthesized live in the browser. The band is made up.',
    techStack: ['Three.js', 'Web Audio', 'JavaScript', 'CSS'],
    liveUrl: 'https://hadalux.vercel.app',
    tone: '#2fa58a',
    caseStudy: false,
    image: {
      url: '/images/concept-sites/hadalux.webp',
      alt: 'HADALUX home page: the band name in green and orange glass tubes floating just under a sunlit sea surface, with a depth meter reading 3 m',
      width: 1600,
      height: 1000,
    },
  },
]
