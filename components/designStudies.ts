import type { ShowcaseProject } from '@/components/ProjectIndex'

/*
 * Three early Figma designs, rebuilt in 2026 as live, hand-coded sites.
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
      'A dress shop set at golden hour: a wheat field drawn in code, editorial type, a filterable collection and a scroll-driven lookbook. The brand is made up.',
    techStack: ['HTML', 'CSS', 'SVG', 'JavaScript'],
    liveUrl: 'https://modesavvy-design.vercel.app',
    tone: '#c8913c',
    caseStudy: false,
    image: {
      url: '/images/design-studies/modesavvy.webp',
      alt: 'ModeSavvy home page: the ModeSavvy wordmark in large serif type over a golden wheat field with a rider on a road',
      width: 1280,
      height: 800,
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
      'A real estate site with a split hero where the house draws itself, live listing filters, a neighborhood map and a monthly payment calculator. The brand is made up.',
    techStack: ['HTML', 'CSS', 'SVG', 'JavaScript'],
    liveUrl: 'https://home-realtor-design.vercel.app',
    tone: '#8b86ee',
    caseStudy: false,
    image: {
      url: '/images/design-studies/home-realtor.webp',
      alt: 'Home Realtor home page: the headline Unlock your dream home beside a lavender panel with an illustrated house',
      width: 1280,
      height: 800,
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
      'A reforestation nonprofit whose forest grows as the page loads, with a before-and-after slider and a tree picker. The foundation is made up.',
    techStack: ['HTML', 'CSS', 'Canvas', 'JavaScript'],
    liveUrl: 'https://greencanopy-design.vercel.app',
    tone: '#4bb170',
    caseStudy: false,
    image: {
      url: '/images/design-studies/greencanopy.webp',
      alt: 'GreenCanopy home page: the headline Hello, there. Let’s grow it back, over a forest of illustrated trees',
      width: 1280,
      height: 800,
    },
  },
]
