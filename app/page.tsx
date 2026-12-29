import type { Metadata } from 'next'
import HomeHero from '@/components/HomeHero'
import Services from '@/components/Services'
import HowItWorks from '@/components/HowItWorks'
import WebsiteSystem from '@/components/WebsiteSystem'
import Testimonials from '@/components/Testimonials'
import FinalCta from '@/components/FinalCta'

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

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <HowItWorks />
      <WebsiteSystem />
      <Services />
      {/* Renders nothing until real testimonials exist (Sanity or published portal reviews). */}
      {/* TODO(Felipe): add real client testimonials in Sanity, or publish portal reviews, so this section appears. */}
      <Testimonials />
      <FinalCta />
    </>
  )
}
