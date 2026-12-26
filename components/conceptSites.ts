import type { ShowcaseProject } from '@/components/ProjectIndex'

/*
 * Self-started sites, each on its own Vercel project. They have no case study,
 * so their rows link straight to the live site. None is client work, and the
 * copy has to keep saying so: DROIDA is a real band that did not commission
 * its site, and the other businesses are made up.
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
      'A pool care company site built around one idea: every visit ends with a reading card, so owners always know what was done. Sea-glass shapes, four plans named for the water and a booking page. The business is made up.',
    techStack: ['HTML', 'CSS', 'JavaScript'],
    liveUrl: 'https://saltglass-pool-spa.vercel.app',
    tone: '#2c8c7c',
    caseStudy: false,
    image: {
      url: '/images/concept-sites/saltglass.webp',
      alt: 'Saltglass Pool & Spa home page: the headline Pool care with a logbook on a sand background, beside a pebble-shaped window onto rippling green water',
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
      'An online vape store for adults 21 and over, with an age check at the door. Its four strengths are named for the moon, and picking one changes the phase in the night sky. The store is made up and sells nothing.',
    techStack: ['HTML', 'CSS', 'JavaScript'],
    liveUrl: 'https://halfmoon-vapor.vercel.app',
    tone: '#6f7fc4',
    caseStudy: false,
    image: {
      url: '/images/concept-sites/halfmoon.webp',
      alt: 'Halfmoon Vapor home page: the headline Pick your phase beside a large half moon in a cloudy night sky, with buttons for New, Crescent, Half and Full',
      width: 1600,
      height: 1000,
    },
  },
]
