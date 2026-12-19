import type { ShowcaseProject } from '@/components/ProjectIndex'

/*
 * Three early Figma designs, rebuilt in 2026 as live, hand-coded sites
 * with real photography and scroll motion.
 * Each is a static page on its own Vercel project (source: design-studies
 * branch, /design-studies). They have no case study, so their rows link
 * straight to the live site. The brands are made up; each site says so.
 */
export const DESIGN_STUDIES: ShowcaseProject[] = [
  {
    _id: 'study-modesavvy',
    title: 'ModeSavvy',
    slug: 'modesavvy',
    role: 'Figma design, built live',
    status: 'designStudy',
    date: '2026',
    excerpt:
      'A dress boutique built from my Figma frame: golden-hour photography, a crimson silk hem that sways as you scroll, and a dress rail you can filter. The brand is made up.',
    techStack: ['HTML', 'CSS', 'GSAP', 'Lenis'],
    liveUrl: 'https://modesavvy-design.vercel.app',
    tone: '#c8913c',
    caseStudy: false,
    image: {
      url: '/images/design-studies/modesavvy.webp',
      alt: 'ModeSavvy home page: a woman in a summer dress riding a bicycle through a golden field, under the headline Discover the perfect dress for every occasion and a crimson wave',
      width: 1600,
      height: 1000,
    },
  },
  {
    _id: 'study-home-realtor',
    title: 'Home Realtor',
    slug: 'home-realtor',
    role: 'Figma design, built live',
    status: 'designStudy',
    date: '2026',
    excerpt:
      'A real estate site built from my Figma frame: a house straddles the white and lavender split, then scrolling carries you across the line to the featured home. Live listing filters, a map and a payment calculator. The brand is made up.',
    techStack: ['HTML', 'CSS', 'GSAP', 'Lenis'],
    liveUrl: 'https://home-realtor-design.vercel.app',
    tone: '#8b86ee',
    caseStudy: false,
    image: {
      url: '/images/design-studies/home-realtor.webp',
      alt: 'Home Realtor home page: the headline Unlock Your Dream Home with Home Realtor Realty beside a photo of a two-storey house crossing into a lavender panel',
      width: 1600,
      height: 1000,
    },
  },
  {
    _id: 'study-greencanopy',
    title: 'GreenCanopy',
    slug: 'greencanopy',
    role: 'Figma design, built live',
    status: 'designStudy',
    date: '2026',
    excerpt:
      'A reforestation nonprofit built from my Figma file: green hills photography, a monstera leaf that unfurls across the page as you scroll, and a planting-site finder. The foundation is made up.',
    techStack: ['HTML', 'CSS', 'GSAP', 'Lenis'],
    liveUrl: 'https://greencanopy-design.vercel.app',
    tone: '#4bb170',
    caseStudy: false,
    image: {
      url: '/images/design-studies/greencanopy.webp',
      alt: 'GreenCanopy home page: the headline Hello, there. on a green panel beside a photo of tree-dotted green hills, with a Plant a tree button and a count of trees planted',
      width: 1600,
      height: 1000,
    },
  },
]
