'use client'

import { useEffect, useRef } from 'react'
import { archive } from '@/lib/projects'
import { BELOW, BESIDE, type Name, placeNames } from '@/lib/names'
import { lineup, stage } from '@/lib/stage'
import { Outbound } from '../ui/Outbound'

type Player = { slug: string; name: string; no: number; does: string }

/** Where a place on the pitch falls on the flat drawing, in percent. Used until the 3D is ready, and without it. */
const flat = (slug: string) => {
  const { x, z } = lineup[slug]!
  return { '--fx': `${50 + (x / 105) * 100}%`, '--fy': `${50 + (z / 68) * 100}%` } as React.CSSProperties
}

/** The pitch from above, with a project in every position. */
export function Lineup({ players, onPick }: { players: Player[]; onPick: (slug: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const words = useRef<HTMLParagraphElement>(null)
  const pins = useRef<Record<string, HTMLElement | null>>({})
  const shown = useRef<Record<string, { x: number; y: number }>>({})

  // Keep each name beside its player in the 3D match while the section is on screen.
  useEffect(() => {
    let frame = 0
    let then = performance.now()
    const tick = () => {
      const now = performance.now()
      const ease = 1 - Math.exp(-9 * Math.min(0.1, (now - then) / 1000))
      then = now
      const el = box.current
      frame = requestAnimationFrame(tick)
      if (!el) return
      const r = el.getBoundingClientRect()
      if (r.bottom < 0 || r.top > window.innerHeight) return
      const live = document.querySelector<HTMLElement>('.stage')?.dataset.ready === 'true'
      if (!live) return
      el.dataset.live = 'true'
      const names: Name[] = []
      for (const { slug } of players) {
        const [p, pin] = [stage.at[slug], pins.current[slug]]
        const tag = pin?.lastElementChild as HTMLElement | undefined
        if (p && tag) names.push({ slug, x: p.x, y: p.y - r.top, wide: tag.offsetWidth, high: tag.offsetHeight, deep: p.deep, left: pin!.dataset.flip === 'true' })
      }
      const w = words.current!.getBoundingClientRect()
      for (const place of placeNames(names, r.width, { x: w.right - r.left, y: w.bottom - r.top })) {
        const n = names.find((e) => e.slug === place.slug)!
        const pin = pins.current[n.slug]!
        const tag = pin.lastElementChild as HTMLElement
        if (place.left) pin.dataset.flip = 'true'
        else delete pin.dataset.flip
        // The link itself always holds the player. The name slides to its place beside them.
        const rest = { x: place.left ? -BESIDE - n.wide : BESIDE, y: BELOW - n.high }
        const goal = { x: place.x - n.x, y: place.y - n.y }
        const at = (shown.current[n.slug] ??= { ...goal })
        at.x += (goal.x - at.x) * ease
        at.y += (goal.y - at.y) * ease
        pin.style.translate = `${(place.left ? n.x - n.wide - 5.6 : n.x).toFixed(1)}px ${n.y.toFixed(1)}px`
        tag.style.translate = `${(at.x - rest.x).toFixed(1)}px ${(at.y - rest.y).toFixed(1)}px`
      }
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [players])

  const point = (slug: string | null) => () => {
    stage.hover = slug
    stage.wake()
  }

  return (
    <section id="work" aria-labelledby="work-title" className="relative h-[210svh] max-lg:h-[165svh]">
      <span data-cue="above" data-cue-at="0" className="absolute top-[75svh] h-px w-px max-lg:top-[65svh]" />
      <span data-cue="above" data-cue-at="0" className="absolute top-[150svh] h-px w-px max-lg:top-[105svh]" />
      <div ref={box} className="lineup sticky top-0 flex h-svh flex-col overflow-clip">
        <div className="frame pt-20 lg:pt-24">
          <h2 id="work-title" className="kit text-title"><span className="hoard">The line-up</span></h2>
          <p ref={words} className="note mt-2 w-fit text-lead text-white">Seven projects. Pick a player to see everything about it.</p>
        </div>
        <Pitch />
        <nav aria-label="Projects" className="max-lg:relative max-lg:mt-auto">
          <ul className="max-lg:frame max-lg:grid max-lg:grid-cols-2 max-lg:gap-x-5 max-lg:pb-5">
            {players.map((p) => (
              <li key={p.slug} className="max-lg:border-t max-lg:border-line">
                <a
                  href={`/work/${p.slug}/`}
                  onClick={(e) => {
                    // Opens on this page. A new tab, or no script, gets the project's own page.
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return
                    e.preventDefault()
                    onPick(p.slug)
                  }}
                  onPointerEnter={point(p.slug)}
                  onPointerLeave={point(null)}
                  onFocus={point(p.slug)}
                  onBlur={point(null)}
                  ref={(el) => {
                    pins.current[p.slug] = el
                  }}
                  style={flat(p.slug)}
                  className="player group"
                >
                  <span className="shirt" aria-hidden="true">{p.no}</span>
                  <span className="min-w-0">
                    <span className="semi block text-white lg:whitespace-nowrap transition-colors group-hover:text-electric lg:text-xl" translate="no">{p.name}</span>
                    <span className="block text-sm leading-snug lg:text-[0.9375rem]">{p.does}</span>
                  </span>
                </a>
              </li>
            ))}
            <li className="bench max-lg:border-t max-lg:border-line">
              <p className="font-semibold text-white">On the bench</p>
              {archive.map((b) => <p key={b.name}><Outbound href={b.href}>{b.name}</Outbound><span className="max-xl:sr-only"> {b.summary}</span></p>)}
            </li>
          </ul>
        </nav>
      </div>
    </section>
  )
}

/** Flat pitch for when there is no 3D. */
function Pitch() {
  return (
    <svg aria-hidden="true" className="flat-pitch" viewBox="-1 -1 107 70" fill="none" stroke="currentColor" strokeWidth="0.25">
      <path d="M0 0H105V68H0ZM52.5 0V68M0 13.84H16.5V54.16H0M105 13.84H88.5V54.16H105M0 24.84H5.5V43.16H0M105 24.84H99.5V43.16H105M16.5 26.7A9.15 9.15 0 0 1 16.5 41.3M88.5 26.7A9.15 9.15 0 0 0 88.5 41.3" />
      <circle cx="52.5" cy="34" r="9.15" />
    </svg>
  )
}
