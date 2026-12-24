import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'
import { Stage } from '@/components/stage/Stage'
import { Cord } from '@/components/ui/Cord'
import { Footer } from '@/components/ui/Footer'
import { Header } from '@/components/ui/Header'
import { asset, site } from '@/lib/site'
import './globals.css'

const archivo = localFont({
  src: './archivo.woff2',
  variable: '--font-archivo',
  weight: '100 900',
  display: 'swap',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
})

export const metadata: Metadata = {
  metadataBase: new URL(site.url || 'http://localhost:3000'),
  title: { default: `${site.name} | Software and AI`, template: `%s | ${site.name}` },
  description: site.description,
  authors: [{ name: site.name, url: site.github }],
  creator: site.name,
  openGraph: {
    type: 'website',
    siteName: site.name,
    title: `${site.name} | Software and AI`,
    description: site.headline.join(' '),
    images: [{ url: asset('/images/og.jpg'), width: 1200, height: 630, alt: `${site.name}. ${site.headline.join(' ')}` }],
  },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = { themeColor: '#050b1d', colorScheme: 'dark' }

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  email: `mailto:${site.email}`,
  sameAs: [site.github, site.linkedin],
  affiliation: { '@type': 'CollegeOrUniversity', name: 'University of Guelph' },
  knowsAbout: ['Software engineering', 'Artificial intelligence', 'Computer vision', 'Human-computer interaction'],
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-CA" className={archivo.variable} suppressHydrationWarning>
      <body>
        {/* Before anything is drawn, so a day match never opens in the dark. */}
        <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('match')==='day')document.documentElement.dataset.match='day'}catch{}" }} />
        <a href="#main" className="btn btn-main fixed top-3 left-3 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
        <Stage />
        <Header />
        <Cord />
        {children}
        <Footer />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </body>
    </html>
  )
}
