import type { ShowcaseProject } from '@/components/ProjectIndex'

/*
 * Self-started sites, each on its own Vercel project. They have no case study,
 * so their rows link straight to the live site. None is client work, and the
 * copy has to keep saying so: DROIDA is a real band that did not commission
 * its site, Salinas Taqueria is a real restaurant that did not either, and
 * Saltglass is shown under a made-up business name.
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
    _id: 'concept-salinas',
    title: 'Salinas Taqueria',
    slug: 'salinas',
    role: 'Unofficial concept, design and 3D',
    status: 'concept',
    date: '2026',
    excerpt:
      'An unofficial site for a taqueria inside a gas station in Arlington, Texas. The roadside price sign lists tacos, and scrolling runs the clock from 5 am to closing. Fill a walking taco like a tank, or read the whole menu in English or Spanish. Not commissioned by the restaurant.',
    techStack: ['Three.js', 'GSAP', 'JavaScript', 'HTML', 'CSS'],
    liveUrl: 'https://salinas-concept-felipe.vercel.app',
    tone: '#e0662e',
    caseStudy: false,
    image: {
      url: '/images/concept-sites/salinas.webp',
      alt: 'Salinas Taqueria concept home page: the headline Tacos from 5 am beside a lit roadside price sign that lists breakfast tacos, chilaquiles and menudo, with a big taco on top and a gas station at dawn behind it',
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
      'A pool service site that follows one drop of water. It falls, splashes open a film of a backyard pool that ripples under your pointer, then rolls down the page and fills a pool at the end. A free quote form and a call or text button stay close by. The business name is made up.',
    techStack: ['Next.js', 'React', 'TypeScript', 'WebGL', 'GSAP'],
    liveUrl: 'https://saltglass-pool-spa.vercel.app',
    tone: '#1667c2',
    caseStudy: false,
    image: {
      url: '/images/concept-sites/saltglass-film.webp',
      alt: 'Saltglass Pool & Spa home page: the headline Clear water, every visit over a backyard pool seen from above, with palm leaves, a swimmer and buttons to call or text',
      width: 1600,
      height: 1000,
    },
  },
]
