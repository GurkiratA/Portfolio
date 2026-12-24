'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { projects } from '@/lib/projects'
import { lineup, stage } from '@/lib/stage'
import { Study } from '../case/Study'
import { Outbound } from '../ui/Outbound'
import { backing, fit, Picture } from '../ui/Picture'
import { Tilt } from '../ui/Tilt'
import { Lineup } from './Lineup'

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const TRICKS = ['juggle', 'turn', 'celebrate'] as const

/**
 * The line-up and the player picked from it. Until someone is picked, only the
 * first player's summary shows, so the page stays short. Picking opens everything.
 */
export function Work() {
  const [slug, setSlug] = useState(projects[0]!.slug)
  const [open, setOpen] = useState(false)
  const top = useRef<HTMLElement>(null)
  const name = useRef<HTMLHeadingElement>(null)
  const more = useRef<HTMLDivElement>(null)
  const trick = useRef(0)
  const at = projects.findIndex((x) => x.slug === slug)
  const p = projects[at]!
  const next = projects[(at + 1) % projects.length]!

  const pick = (to: string) => {
    // The new page height has to be there before the scroll is worked out.
    flushSync(() => {
      setSlug(to)
      setOpen(true)
    })
    stage.hover = null
    window.history.replaceState(null, '', `#${to}`)
    name.current?.focus({ preventScroll: true })
    window.scrollTo({ top: top.current!.offsetTop, behavior: calm() ? 'instant' : 'smooth' })
  }

  // A link to one project, such as /#vela, opens it.
  useEffect(() => {
    const read = () => {
      const to = window.location.hash.slice(1)
      if (to in lineup) pick(to)
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])

  useEffect(() => stage.measure(), [slug, open])

  const perform = () => {
    stage.trick = TRICKS[trick.current++ % TRICKS.length]!
    stage.wake()
  }

  return (
    <>
      <Lineup players={projects.map(({ slug, name, shirt }) => ({ slug, name, ...shirt }))} onPick={pick} />
      <article ref={top} id="player" aria-labelledby="player-name" className="relative">
        <div data-cue={slug} data-cue-at="0.4" className="relative flex min-h-svh flex-col justify-end lg:justify-center">
          <div aria-hidden="true" className="profile-shade" />
          <button type="button" tabIndex={-1} aria-hidden="true" onClick={perform} className="needs-stage player-pad" />
          <div key={slug} className="enter frame pointer-events-none relative flex flex-col gap-8 pt-[46svh] pb-8 *:pointer-events-auto lg:grid lg:grid-cols-12 lg:items-center lg:pt-24 lg:pb-32">
            <figure className="lg:order-2 lg:col-span-5 lg:col-start-8">
              <Tilt>
                <button type="button" onClick={() => reveal()} aria-label={`Everything about ${p.name}`} className={`block aspect-[16/10] w-full overflow-hidden rounded-md border border-line text-left shadow-[0_2.5rem_5rem_rgb(1_3_10/0.7)] transition-colors hover:border-steel ${p.cover ? backing(p.cover) : 'bg-black'}`}>
                  {p.cover
                    ? <Picture shot={p.cover} sizes="(min-width: 1024px) 46vw, 92vw" className={`h-full w-full ${fit(p.cover)}`} />
                    : <pre aria-hidden="true" className="h-full p-5 font-mono text-[clamp(0.625rem,0.9vw,0.875rem)] leading-relaxed text-steel">{p.study.terminal?.text}</pre>}
                </button>
              </Tilt>
              <figcaption className="caption relative mt-3 text-[0.9375rem]">{p.cover?.caption ?? `${p.study.terminal?.title}.`}</figcaption>
            </figure>
            <div className="panel lg:order-1 lg:col-span-5">
              <div className="flex items-end gap-5 lg:gap-7">
                <span aria-hidden="true" className="number">{p.shirt.no}</span>
                <div className="min-w-0 pb-1">
                  <p className="text-lg text-white">{p.shirt.does}</p>
                  <h3 ref={name} id="player-name" tabIndex={-1} className={`kit outline-none ${p.name.length > 12 ? 'text-title' : 'text-display'}`} translate="no">{p.name}</h3>
                </div>
              </div>
              <p className="mt-5 max-w-[32rem] text-lead text-white lg:max-w-[26rem] xl:max-w-[32rem]">{p.summary}</p>
              {p.award && <p className="mt-5 max-w-[32rem] border-l-2 border-electric pl-4">{p.award}</p>}
              <p className="mt-5 max-w-[32rem]"><span className="font-semibold text-white">My part:</span> {p.role}</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                <button type="button" aria-expanded={open} aria-controls="player-details" onClick={() => reveal()} className="btn btn-main">Full Details</button>
                {p.links.map((l) => <Outbound key={l.href} href={l.href}>{l.label}</Outbound>)}
              </div>
            </div>
          </div>
          <div role="group" aria-label="Choose a player" className="squad frame relative">
            {projects.map((x) => (
              <button key={x.slug} type="button" aria-pressed={x.slug === slug} onClick={() => pick(x.slug)} className="squad-pick">
                <span className="shirt" aria-hidden="true">{x.shirt.no}</span>
                <span className="max-lg:sr-only">{x.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div id="player-details" ref={more}>
          {open && (
            <div key={slug} className="enter relative">
              <span data-cue={`${slug}-out`} data-cue-at="0" className="absolute top-[30svh] h-px w-px" />
              <Study project={p} inside />
              <nav aria-label="More players" className="turf-end">
                <div className="frame flex flex-wrap items-end justify-between gap-x-10 gap-y-6 py-12">
                  <button type="button" onClick={() => pick(next.slug)} className="group text-left">
                    <span className="block">Next player, number {next.shirt.no}</span>
                    <span className="kit mt-1 block text-title text-white transition-colors group-hover:text-electric" translate="no">{next.name}</span>
                  </button>
                  <p className="flex flex-wrap gap-x-6 gap-y-3">
                    <a href="#work" className="link">Back to the line-up</a>
                    <Link href={`/work/${slug}/`} className="link">Open {p.name} on its own page</Link>
                  </p>
                </div>
              </nav>
              <span data-cue={`${slug}-out`} data-cue-at="0" className="absolute bottom-[45svh] h-px w-px" />
            </div>
          )}
        </div>
      </article>
    </>
  )

  function reveal() {
    flushSync(() => setOpen(true))
    more.current?.scrollIntoView({ behavior: calm() ? 'instant' : 'smooth' })
  }
}
