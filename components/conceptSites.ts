import type { ShowcaseProject } from '@/components/ProjectIndex'

/*
 * Self-started sites, each on its own Vercel project. They have no case study,
 * so their rows link straight to the live site. None is client work, and the
 * copy has to keep saying so: DROIDA is a real band that did not commission
 * its site, and the other two are shown under made-up business names.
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
    _id: 'concept-saltglass',
    title: 'Saltglass Pool & Spa',
    slug: 'saltglass',
    role: 'Design and front-end build',
    status: 'designStudy',
    date: '2026',
    excerpt:
      'A pool service site that opens on the floor of a clean pool: light moves over the tiles, and your pointer or finger drops ripples in the water. Four services, a free quote form and a call or text button always in reach. The business name is made up.',
    techStack: ['Next.js', 'React', 'TypeScript', 'WebGL', 'GSAP'],
    liveUrl: 'https://saltglass-pool-spa.vercel.app',
    tone: '#1667c2',
    caseStudy: false,
    image: {
      url: '/images/concept-sites/saltglass.webp',
      alt: 'Saltglass Pool & Spa home page: the headline Clear water, every visit over deep blue pool water with bright ripples of light, and buttons to call or text',
      width: 1600,
      height: 1000,
    },
  },
  {
    _id: 'concept-halfmoon',
    title: 'Halfmoon Vapor',
    slug: 'halfmoon',
    role: 'Design and front-end build',
    status: 'designStudy',
    date: '2026',
    excerpt:
      'An online vape shop for adults 21 and over, wrapped in amber smoke that you push aside to see the range. An age check at the door, a full product catalog and a bag. The store name is made up and ordering is switched off.',
    techStack: ['Next.js', 'React', 'TypeScript', 'Sanity', 'WebGL'],
    liveUrl: 'https://halfmoon-vapor.vercel.app',
    tone: '#f2a654',
    caseStudy: false,
    image: {
      url: '/images/concept-sites/halfmoon.webp',
      alt: 'Halfmoon Vapor home page: the name in large condensed white letters over amber smoke, beside a row of colorful disposable vapes',
      width: 1600,
      height: 1000,
    },
  },
]
