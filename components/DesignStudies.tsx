import Image from 'next/image'
import { FiArrowUpRight } from 'react-icons/fi'

/*
 * Design studies: three early Figma designs (2023 to 2025), rebuilt as live,
 * hand-coded sites in 2026. Each is a standalone static page on its own
 * Vercel project; source lives in /design-studies on the design-studies branch.
 * The brands are made up, and each site says so in its footer.
 */

type Study = {
  name: string
  kind: string
  line: string
  url: string
  image: string
  alt: string
  tone: string
  tags: string[]
}

const STUDIES: Study[] = [
  {
    name: 'ModeSavvy',
    kind: 'Fashion store',
    line: 'A dress shop at golden hour: a wheat field drawn in code, editorial type, a filterable collection and a scroll-driven lookbook.',
    url: 'https://modesavvy-design.vercel.app',
    image: '/images/design-studies/modesavvy.webp',
    alt: 'ModeSavvy home page: the ModeSavvy wordmark in large serif type over a golden wheat field with a rider on a road',
    tone: '#c8913c',
    tags: ['HTML', 'CSS', 'SVG', 'JavaScript'],
  },
  {
    name: 'Home Realtor',
    kind: 'Real estate',
    line: 'A split hero where the house draws itself, live listing filters, a neighborhood map and a monthly payment calculator.',
    url: 'https://home-realtor-design.vercel.app',
    image: '/images/design-studies/home-realtor.webp',
    alt: 'Home Realtor home page: the headline Unlock your dream home beside a lavender panel with an illustrated house',
    tone: '#8b86ee',
    tags: ['HTML', 'CSS', 'SVG', 'JavaScript'],
  },
  {
    name: 'GreenCanopy',
    kind: 'Nonprofit',
    line: 'A reforestation foundation whose forest grows on load, with a before-and-after slider and a tree picker.',
    url: 'https://greencanopy-design.vercel.app',
    image: '/images/design-studies/greencanopy.webp',
    alt: 'GreenCanopy home page: the headline Hello, there. Let’s grow it back, over a forest of illustrated trees',
    tone: '#4bb170',
    tags: ['HTML', 'CSS', 'Canvas', 'JavaScript'],
  },
]

export default function DesignStudies() {
  return (
    <section aria-labelledby="design-studies-title" className="w-full pb-section">
      <div className="container-page">
        <div className="flex flex-col gap-6 border-t border-line/15 pt-14 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[40rem]">
            <p className="m-0 font-mono text-eyebrow uppercase text-subtle">Design studies</p>
            <h2 id="design-studies-title" className="m-0 mt-4 font-display text-h1 text-fg">
              From Figma to live sites
            </h2>
          </div>
          <p className="m-0 max-w-[30rem] text-muted">
            Three of my early Figma designs, rebuilt as live, hand-coded sites with motion and real interactions.
            The brands are made up, so you can click around freely.
          </p>
        </div>

        <ul className="m-0 mt-12 grid list-none gap-8 p-0 md:grid-cols-2 lg:grid-cols-3">
          {STUDIES.map((s) => (
            <li key={s.name}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block rounded-card no-underline focus-visible:outline-offset-4"
                style={{ '--tone': s.tone } as React.CSSProperties}
              >
                <div className="relative overflow-hidden rounded-card border border-line/15 bg-surface shadow-card transition-[transform,box-shadow] duration-500 ease-out group-hover:-translate-y-1.5 group-hover:shadow-[0_30px_60px_-24px_var(--tone)]">
                  <div className="flex items-center gap-1.5 border-b border-line/15 px-4 py-2.5" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-line/30" />
                    <span className="h-2 w-2 rounded-full bg-line/30" />
                    <span className="h-2 w-2 rounded-full bg-line/30" />
                    <span className="ml-3 truncate font-mono text-[0.7rem] text-subtle">{s.url.replace('https://', '')}</span>
                  </div>
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={s.image}
                      alt={s.alt}
                      fill
                      sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 92vw"
                      className="object-cover object-top transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                </div>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="m-0 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-subtle">{s.kind}</p>
                    <h3 className="m-0 mt-1.5 font-display text-h3 text-fg">{s.name}</h3>
                  </div>
                  <span className="mt-1 inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-line/25 text-fg transition-colors duration-300 group-hover:border-transparent group-hover:bg-[var(--tone)] group-hover:text-bg">
                    <FiArrowUpRight aria-hidden="true" />
                  </span>
                </div>
                <p className="m-0 mt-3 text-small text-muted">{s.line}</p>
                <p className="m-0 mt-3 font-mono text-[0.7rem] text-subtle">{s.tags.join(' · ')}</p>
                <span className="sr-only"> (live site, opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
