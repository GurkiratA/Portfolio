import { asset, nav, site } from '@/lib/site'
import Link from 'next/link'
import { Outbound } from './Outbound'

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-line/70 bg-midnight">
      <div className="frame flex flex-col gap-8 py-10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-md">
          <p className="semi text-white" translate="no">{site.name}</p>
          <p className="mt-2 text-[0.9375rem]">
            The instrument on this site is drawn in code. All product screenshots are of the real apps, and every patient in them is fictional.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3 text-[0.9375rem]">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-white">{n.label}</Link>
          ))}
          <a href={asset(site.resume)} download className="hover:text-white">Resume</a>
          <Outbound href={site.github} className="hover:text-white">GitHub</Outbound>
          <Outbound href={site.linkedin} className="hover:text-white">LinkedIn</Outbound>
        </nav>
      </div>
    </footer>
  )
}
