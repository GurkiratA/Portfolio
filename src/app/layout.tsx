import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { profile } from '@/content/portfolioData'
import './globals.css'

const inter = localFont({
  src: './fonts/inter.woff2',
  weight: '100 900',
  variable: '--font-inter',
  display: 'swap',
})

const mono = localFont({
  src: './fonts/jetbrains-mono.woff2',
  weight: '100 800',
  variable: '--font-mono',
  display: 'swap',
})

const description = `${profile.headline}. ${profile.intro}`

export const metadata: Metadata = {
  title: `${profile.name} — ${profile.role}`,
  description,
  authors: [{ name: profile.name, url: profile.socials.github.href }],
  keywords: ['Gurkirat Singh Ater', 'portfolio', 'computer science', 'artificial intelligence', 'statistics', 'University of Guelph', 'Claude Agent SDK', 'MCP'],
  openGraph: {
    title: `${profile.name} — ${profile.role}`,
    description,
    type: 'website',
  },
  icons: { icon: '/icon.svg' },
}

export const viewport: Viewport = {
  themeColor: '#0d0f12',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  )
}
