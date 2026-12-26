import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'
import { Cursor } from '@/components/ui/Cursor'
import { Cord } from '@/components/ui/Cord'
import { Footer } from '@/components/ui/Footer'
import { Header } from '@/components/ui/Header'
import { Intro } from '@/components/ui/Intro'
import { UpButton } from '@/components/ui/UpButton'
import { VisitorsPill } from '@/components/ui/Visitors'
import { asset, site } from '@/lib/site'
import './globals.css'

const archivo = localFont({
  src: './archivo.woff2',
  variable: '--font-archivo',
  weight: '100 900',
  display: 'swap',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
})

// Square Peg, cut down to the letters in his name.
const signature = localFont({
  src: './signature.woff2',
  variable: '--font-signature',
  weight: '400',
  display: 'block',
  adjustFontFallback: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(site.url || 'http://localhost:3000'),
  // Names each page's one main address, so a search engine doesn't list the vercel.app copy as well.
  ...(site.url && { alternates: { canonical: './' } }),
  title: { default: `${site.name} | Portfolio`, template: `%s | ${site.name}` },
  description: site.description,
  authors: [{ name: site.name, url: site.github }],
  creator: site.name,
  openGraph: {
    type: 'website',
    ...(site.url && { url: './' }),
    siteName: site.name,
    locale: 'en_CA',
    title: `${site.name} | Portfolio`,
    description: site.description,
    images: [{ url: asset('/images/link-preview-signature.jpg'), width: 1200, height: 630, alt: site.name }],
  },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = { themeColor: '#1d7040', colorScheme: 'light dark' }

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  ...(site.url && { url: site.url, image: site.url + asset('/images/link-preview-signature.jpg') }),
  email: `mailto:${site.email}`,
  sameAs: [site.github, site.linkedin],
  affiliation: { '@type': 'CollegeOrUniversity', name: 'University of Guelph' },
  knowsAbout: ['Software engineering', 'Artificial intelligence', 'Computer vision', 'Human-computer interaction'],
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-CA" data-match="day" data-scroll-behavior="smooth" className={`${archivo.variable} ${signature.variable}`} suppressHydrationWarning>
      <head>
        {/* Every visit starts by day. Before anything is drawn, so a visitor who chose the night never sees a flash of white. */}
        <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('kick-off')==='night')delete document.documentElement.dataset.match}catch{}" }} />
        {/* The intro plays on the home page once a visit. If its own script is late, a press is remembered; if it never arrives, the page still opens. */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(location.pathname===${JSON.stringify(asset('/'))}&&!location.hash&&!sessionStorage.getItem('intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){let d=document.documentElement.dataset;d.intro='on';for(let a of['pointerdown','keydown','wheel','touchmove'])addEventListener(a,e=>{if(d.intro==='on'){d.introSkip='1';if(e.key===' ')e.preventDefault()}},{once:true,passive:a!=='keydown'});setTimeout(()=>{delete d.intro},14000)}}catch{}` }} />
      </head>
      <body>
        <a href="#main" className="btn btn-main fixed top-3 left-3 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
        <Intro />
        <Header />
        <Cord />
        {children}
        <Footer />
        <VisitorsPill />
        <UpButton />
        <Cursor />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </body>
    </html>
  )
}
