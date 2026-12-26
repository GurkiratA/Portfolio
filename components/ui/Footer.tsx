import { asset, nav, site } from '@/lib/site'
import Link from 'next/link'
import { LocalTime } from './LocalTime'
import { Outbound } from './Outbound'
import { ToTop } from './ToTop'
import { Visitors } from './Visitors'

export function Footer() {
  return (
    <footer className="dusk relative z-10">
      <div className="frame flex flex-col gap-8 py-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="semi text-ink" translate="no">{site.name}</p>
          <ToTop />
        </div>
        <Visitors />
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3 text-[0.9375rem]">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-ink">{n.label}</Link>
          ))}
          <a href={asset(site.resume)} download className="hover:text-ink">Resume</a>
          <Outbound href={site.github} className="hover:text-ink">GitHub</Outbound>
          <Outbound href={site.linkedin} className="hover:text-ink">LinkedIn</Outbound>
        </nav>
      </div>
      <div className="frame">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-line/70 py-5 text-[0.9375rem] max-md:pb-20 md:max-[92rem]:pr-10">
          <p>© 2026 {site.name}</p>
          <Link href="/privacy/" className="link">Privacy &amp; credits</Link>
          <LocalTime className="local-plain" />
        </div>
      </div>
    </footer>
  )
}
