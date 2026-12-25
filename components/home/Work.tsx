'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { projects } from '@/lib/projects'
import { asset } from '@/lib/site'
import { Outbound } from '../ui/Outbound'
import { backing, fit, Picture } from '../ui/Picture'
import { Kit } from './Kit'

/** The dressing room. Each project has a shirt on a peg, and picking one shows the project underneath. */
export function Work() {
  const [slug, setSlug] = useState(projects[0]!.slug)
  const shown = useRef<HTMLElement>(null)
  const name = useRef<HTMLHeadingElement>(null)
  const p = projects.find((x) => x.slug === slug)!

  const pick = (to: string) => {
    flushSync(() => setSlug(to))
    window.history.replaceState(null, '', `#${to}`)
    name.current?.focus({ preventScroll: true })
    // Only as far as it takes to see all of it, so the shirts stay in view where there is room.
    const box = shown.current!.getBoundingClientRect()
    const by = Math.min(box.top - 80, Math.max(0, box.bottom + 24 - window.innerHeight))
    if (by) window.scrollBy({ top: by, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  // A link to one project, such as /#vela, opens it.
  useEffect(() => {
    const read = () => {
      const to = window.location.hash.slice(1)
      if (projects.some((x) => x.slug === to)) pick(to)
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])

  return (
    <section id="work" aria-labelledby="work-title" className="room">
      <div className="frame pt-14 pb-16 lg:pt-16 lg:pb-20">
        <h2 id="work-title" className="kit text-title">Things I’ve made</h2>
        <p className="mt-2 text-lead">Pick a shirt to see the project.</p>
        <div className="rail mt-6 pt-3">
          <nav aria-label="Projects" className="pegs">
            {projects.map((x) => (
              <a
                key={x.slug}
                href={asset(`/work/${x.slug}/`)}
                className="peg"
                aria-current={x.slug === slug || undefined}
                onClick={(e) => {
                  // A new tab gets the project's own page.
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return
                  e.preventDefault()
                  pick(x.slug)
                }}
              >
                <Kit slug={x.slug} back={x.shirt.back} no={x.shirt.no} />
                <span className="sr-only">{x.name}: </span>
                <span className="peg-what">{x.shirt.what}</span>
              </a>
            ))}
          </nav>
        </div>

        <article ref={shown} id="project" aria-labelledby="project-name" className="paper pick-card mt-6 overflow-hidden">
          <div key={slug} className="enter grid items-center gap-x-10 gap-y-7 p-5 sm:p-8 lg:grid-cols-12 lg:p-10">
            <Link href={`/work/${slug}/`} tabIndex={-1} aria-hidden="true" className={`block aspect-[16/10] overflow-hidden rounded-xl border border-line lg:col-span-7 ${p.cover ? backing(p.cover) : 'bg-[#0a0c0b]'}`}>
              {p.cover
                ? <Picture shot={p.cover} decorative sizes="(min-width: 1344px) 700px, (min-width: 1024px) 54vw, 88vw" className={`h-full w-full ${fit(p.cover)}`} />
                : <span className="block h-full overflow-hidden p-5 font-mono text-[clamp(0.5625rem,1vw,0.8125rem)] leading-relaxed whitespace-pre text-[#cfe3d6]">{p.study.terminal?.text}</span>}
            </Link>
            <div className="lg:col-span-5">
              <h3 ref={name} id="project-name" tabIndex={-1} className="kit text-title outline-none" translate="no">{p.name}</h3>
              <p className="mt-3 text-lg text-ink">{p.summary}</p>
              <p className="mt-3">{p.role}</p>
              {p.award && <p className="mt-3 font-semibold text-ink">{p.award}</p>}
              <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link href={`/work/${slug}/`} className="btn btn-main">Read more<span className="sr-only"> about {p.name}</span></Link>
                {p.links.map((l) => <Outbound key={l.href} href={l.href}>{l.label}</Outbound>)}
              </p>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}
