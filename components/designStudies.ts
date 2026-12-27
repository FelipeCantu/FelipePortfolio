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
      'A dress boutique grown from my Figma frame: silk parts to reveal a golden-hour film, then a crimson ribbon follows you down the page to a dress rail you can filter. The brand is made up.',
    techStack: ['HTML', 'CSS', 'GSAP', 'WebGL'],
    liveUrl: 'https://modesavvy-design.vercel.app',
    tone: '#c8913c',
    caseStudy: false,
    image: {
      url: '/images/design-studies/modesavvy.webp',
      alt: 'ModeSavvy home page: a woman in a white dress walking through a golden wheat field, beside the line Step into a world of style and elegance, with a crimson silk ribbon across the bottom',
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
      'A real estate site built from my Figma frame. A brass key unlocks two doors onto a film, scrolling backs you out through the lit window of the featured home, and the key travels down the page to one last lock. Live listing filters, a map and a payment calculator. The brand is made up.',
    techStack: ['HTML', 'CSS', 'GSAP', 'Three.js'],
    liveUrl: 'https://home-realtor-design.vercel.app',
    tone: '#8b86ee',
    caseStudy: false,
    image: {
      url: '/images/design-studies/home-realtor-key.webp',
      alt: 'Home Realtor home page: a large brass key with a house-shaped handle over a film of a warm dining room, beside the headline Unlock Your Dream Home with Home Realtor Realty',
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
      'A reforestation nonprofit grown from my Figma file. Monstera leaves part onto a film of misty hills, close as you scroll and open on a living forest, then a vine grows down the page and curls into the logo. The foundation is made up.',
    techStack: ['HTML', 'CSS', 'GSAP', 'WebGL'],
    liveUrl: 'https://greencanopy-design.vercel.app',
    tone: '#4bb170',
    caseStudy: false,
    image: {
      url: '/images/design-studies/greencanopy-canopy.webp',
      alt: 'GreenCanopy home page: the headline Hello, there. over a film of green hills at sunrise with mist in the valleys, framed by large monstera leaves',
      width: 1600,
      height: 1000,
    },
  },
]
