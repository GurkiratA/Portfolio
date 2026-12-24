'use client'

import { useEffect, useRef } from 'react'
import { archive } from '@/lib/projects'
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
  const pins = useRef<Record<string, HTMLElement | null>>({})

  // Keep each name beside its player in the 3D match while the section is on screen.
  useEffect(() => {
    let frame = 0
    const tick = () => {
      const el = box.current
      frame = requestAnimationFrame(tick)
      if (!el) return
      const r = el.getBoundingClientRect()
      if (r.bottom < 0 || r.top > window.innerHeight) return
      const live = document.querySelector<HTMLElement>('.stage')?.dataset.ready === 'true'
      if (!live) return
      el.dataset.live = 'true'
      for (const { slug } of players) {
        const p = stage.at[slug]
        if (!p) continue
        const pin = pins.current[slug]
        if (!pin) continue
        // Near the right-hand goal there is no room after the player, so the name goes in front.
        const width = pin.offsetWidth
        const flip = p.x + width - 40 > r.width - (pin.dataset.flip ? 60 : 8)
        if (flip) pin.dataset.flip = 'true'
        else delete pin.dataset.flip
        pin.style.translate = `${(flip ? p.x - width + 80 : p.x).toFixed(1)}px ${(p.y - r.top).toFixed(1)}px`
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
          <p className="note mt-2 text-lead text-white">Seven projects. Pick a player to see everything about it.</p>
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
