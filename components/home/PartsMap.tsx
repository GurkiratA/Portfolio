'use client'

import { useEffect, useRef } from 'react'
import type { PartId, Project } from '@/lib/projects'
import { stage } from '@/lib/stage'

/** The exploded view. Each part is labelled with the project it stands for. */
export function PartsMap({ projects }: { projects: Pick<Project, 'slug' | 'name' | 'part'>[] }) {
  const box = useRef<HTMLDivElement>(null)
  const tags = useRef<Partial<Record<PartId, HTMLAnchorElement | null>>>({})

  // Keep each label's line pinned to its part while the section is on screen.
  useEffect(() => {
    let frame = 0
    const tick = () => {
      const el = box.current
      frame = requestAnimationFrame(tick)
      if (!el) return
      const r = el.getBoundingClientRect()
      if (r.bottom < 0 || r.top > window.innerHeight) return
      // Read every position first, then write, so the browser lays out once.
      const moves = Object.entries(tags.current).flatMap(([id, tag]) => {
        const p = stage.at[id as PartId]
        if (!tag || !p) return []
        const gap = tag.dataset.side === 'top' ? p.top - r.top - tag.offsetTop - tag.offsetHeight : tag.offsetTop + r.top - p.bottom
        return [{ tag, x: Math.round(p.x), line: Math.max(12, Math.round(gap) + 6) }]
      })
      for (const m of moves) {
        m.tag.style.setProperty('--x', `${m.x}px`)
        m.tag.style.setProperty('--line', `${m.line}px`)
      }
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [])

  const point = (id: PartId | null) => () => {
    stage.hover = id
    stage.wake()
  }

  return (
    <section id="work" aria-labelledby="work-title" className="relative h-[190svh] max-lg:h-[150svh]">
      <span data-cue="apart" data-cue-at="0" className="absolute top-[70svh] h-px w-px max-lg:top-[60svh]" />
      <span data-cue="apart" data-cue-at="0" className="absolute top-[130svh] h-px w-px max-lg:top-[92svh]" />
      <div ref={box} className="sticky top-0 h-svh overflow-clip">
        <div className="frame pt-24 lg:pt-28">
          <h2 id="work-title" className="wide max-w-[19ch] text-title max-lg:max-w-[14ch] max-lg:text-4xl">Take it apart and each piece is a project.</h2>
        </div>
        <nav aria-label="Featured projects">
          <ul className="max-lg:frame max-lg:absolute max-lg:bottom-8 max-lg:grid max-lg:grid-cols-2 max-lg:gap-x-6">
            {projects.map((p) => {
              const part = p.part!
              return (
                <li key={p.slug} className="max-lg:border-t max-lg:border-line">
                  <a
                    ref={(el) => {
                      tags.current[part.id] = el
                    }}
                    href={`#${p.slug}`}
                    data-side={part.id === 'ring' || part.id === 'iris' ? 'bottom' : 'top'}
                    onPointerEnter={point(part.id)}
                    onPointerLeave={point(null)}
                    onFocus={point(part.id)}
                    onBlur={point(null)}
                    className="tag group block"
                  >
                    <span className="semi block text-xl text-white transition-colors group-hover:text-electric" translate="no">{p.name}</span>
                    <span className="block text-[0.9375rem] leading-snug">The {part.name} {part.verb}.</span>
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </section>
  )
}
