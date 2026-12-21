import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import Script from 'next/script'
import './globals.css'
import Navbar from '@/components/Navbar'
import SidebarShell from '@/components/SidebarShell'
import Footer from '@/components/Footer'
import MotionProvider from '@/components/MotionProvider'
import Backdrop from '@/components/Backdrop'
import PageTransitions from '@/components/PageTransitions'
import MobileCtaBar from '@/components/MobileCtaBar'

// Fonts ship with the site (app/fonts) instead of downloading from Google Fonts at build
// time. Each is a variable font, so one file covers every weight we use.
const bricolage = localFont({
  src: './fonts/bricolage-grotesque-latin-wght-normal.woff2',
  weight: '200 800',
  variable: '--font-bricolage',
  display: 'swap',
})

const dmSans = localFont({
  src: './fonts/dm-sans-latin-wght-normal.woff2',
  weight: '100 1000',
  variable: '--font-dm-sans',
  display: 'swap',
})

const jetbrainsMono = localFont({
  src: './fonts/jetbrains-mono-latin-wght-normal.woff2',
  weight: '100 800',
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

export const viewport: Viewport = {
  themeColor: '#0a0c16',
  colorScheme: 'dark',
}

export const metadata: Metadata = {
  title: {
    default: 'Web Designer in Oklahoma City, OK | Felipe Cantu Jr',
    template: '%s | Felipe Cantu Jr',
  },
  description:
    'Web designer and developer in Oklahoma City. I build fast, custom websites for bands, artists and small businesses, from design to launch. Free project chat.',
  metadataBase: new URL('https://felipecantujr.com'),
  openGraph: {
    type: 'website',
    url: 'https://felipecantujr.com',
    siteName: 'Felipe Cantu Jr',
    locale: 'en_US',
    title: 'Felipe Cantu Jr — Web Designer in Oklahoma City, OK',
    description:
      'Web designer and developer in Oklahoma City, OK building fast, custom websites for bands, artists and small businesses.',
    images: [{ url: '/images/avatarpic.png', alt: 'Felipe Cantu Jr, web designer and developer in Oklahoma City, OK' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Felipe Cantu Jr — Web Designer in Oklahoma City, OK',
    description: 'Web designer and developer in Oklahoma City. I build fast, custom websites for bands, artists and small businesses, from design to launch. Free project chat.',
    images: ['/images/avatarpic.png'],
  },
  authors: [{ name: 'Felipe Cantu Jr', url: 'https://felipecantujr.com' }],
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://cdn.sanity.io" />
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        {/* JSON-LD: Person + WebSite */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'Person',
                  name: 'Felipe Cantu Jr',
                  url: 'https://felipecantujr.com',
                  image: 'https://felipecantujr.com/images/avatarpic.png',
                  jobTitle: 'Web Designer and Developer',
                  description:
                    'Web designer and developer based in Oklahoma City, OK. Building fast, custom websites and web apps for bands, artists and small businesses with React, Next.js and Node.js.',
                  email: 'felipe@felipecantujr.com',
                  address: {
                    '@type': 'PostalAddress',
                    addressLocality: 'Oklahoma City',
                    addressRegion: 'OK',
                    addressCountry: 'US',
                  },
                  sameAs: [
                    'https://github.com/FelipeCantu',
                    'https://www.linkedin.com/in/felipe-cantu-jr-308bab457/',
                    'https://www.instagram.com/son_of_robot_/',
                    'https://www.facebook.com/profile.php?id=100064306140476',
                  ],
                },
                {
                  '@type': 'WebSite',
                  name: 'Felipe Cantu Jr',
                  url: 'https://felipecantujr.com',
                },
                {
                  '@type': 'ProfessionalService',
                  '@id': 'https://felipecantujr.com/#service',
                  name: 'Felipe Cantu Jr — Web Design and Development',
                  url: 'https://felipecantujr.com',
                  image: 'https://felipecantujr.com/images/avatarpic.png',
                  description:
                    'Freelance web design and full stack development: fast, modern websites and web apps built with React, Next.js and Node.js.',
                  founder: { '@type': 'Person', name: 'Felipe Cantu Jr', url: 'https://felipecantujr.com' },
                  areaServed: [
                    { '@type': 'City', name: 'Oklahoma City' },
                    { '@type': 'Country', name: 'US' },
                  ],
                  address: {
                    '@type': 'PostalAddress',
                    addressLocality: 'Oklahoma City',
                    addressRegion: 'OK',
                    addressCountry: 'US',
                  },
                  sameAs: [
                    'https://github.com/FelipeCantu',
                    'https://www.linkedin.com/in/felipe-cantu-jr-308bab457/',
                    'https://www.instagram.com/son_of_robot_/',
                    'https://www.facebook.com/profile.php?id=100064306140476',
                  ],
                },
              ],
            }),
          }}
        />
      </head>
      <body className="font-body">
        {/* Google Analytics: loaded after hydration so it never blocks first paint */}
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-DRHEYW3LR9" strategy="afterInteractive" />
        <Script id="ga-init" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-DRHEYW3LR9');`}
        </Script>
        <a
          href="#main"
          className="fixed left-4 top-4 z-[2000] -translate-y-24 rounded-pill bg-accent px-5 py-2.5 font-semibold text-accent-ink no-underline transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        <Backdrop />
        <MotionProvider>
          <SidebarShell>
            <div className="flex min-h-dvh flex-col">
              <Navbar />
              <main id="main" className="relative w-full flex-1">
                {children}
              </main>
              <Footer />
              <MobileCtaBar />
              <PageTransitions />
            </div>
          </SidebarShell>
        </MotionProvider>
      </body>
    </html>
  )
}
