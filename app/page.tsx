import type { Metadata } from 'next'
import HomeHero from '@/components/HomeHero'
import Services from '@/components/Services'
import HowItWorks from '@/components/HowItWorks'
import WebsiteSystem from '@/components/WebsiteSystem'
import Testimonials from '@/components/Testimonials'
import FinalCta from '@/components/FinalCta'
import HomeWork from '@/components/HomeWork'
import { homeSites } from '@/components/homeSites'
import type { ShowcaseProject } from '@/components/ProjectIndex'
import { sanity, SHOWCASE_PROJECTS_QUERY } from '@/lib/sanity'

export const metadata: Metadata = {
  title: { absolute: 'Web Designer in Oklahoma City, OK | Felipe Cantu Jr' },
  description:
    'Web designer and developer in Oklahoma City. I build fast, custom websites for bands, artists and small businesses, from design to launch. Free project chat.',
  alternates: { canonical: 'https://felipecantujr.com/' },
  openGraph: {
    type: 'website',
    siteName: 'Felipe Cantu Jr',
    title: 'Felipe Cantu Jr — Web Designer in Oklahoma City, OK',
    description: 'Web designer and developer in Oklahoma City, OK building fast, custom websites for bands, artists and small businesses.',
    url: 'https://felipecantujr.com/',
    images: [{ url: '/images/felipe.jpg', alt: 'Felipe Cantu Jr, web designer and developer in Oklahoma City, OK' }],
  },
}

export const revalidate = 3600

export default async function HomePage() {
  // The homepage still works if Sanity is down: the other sites ship with the code
  const showcase: ShowcaseProject[] = await sanity.fetch(SHOWCASE_PROJECTS_QUERY).catch(() => [])
  return (
    <>
      <HomeHero />
      <HomeWork sites={homeSites(showcase)} />
      <Services />
      <WebsiteSystem />
      <HowItWorks />
      {/* Renders nothing until real testimonials exist (Sanity or published portal reviews). */}
      {/* TODO(Felipe): add real client testimonials in Sanity, or publish portal reviews, so this section appears. */}
      <Testimonials />
      <FinalCta />
    </>
  )
}
