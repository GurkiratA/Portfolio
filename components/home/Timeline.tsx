'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { timeline, type Kind } from '@/lib/profile'
import { Board } from './Board'
import { Boards, bring } from './Boards'

const kinds: Kind[] = ['Work', 'Hackathons', 'Community', 'Sport']
const pages = kinds.map((kind) => ({ kind, id: `experience-${kind.toLowerCase()}`, entries: timeline.filter((e) => e.kind === kind) }))

export function Timeline() {
  const [now, setNow] = useState(0)
  /** The year of the entry under the mouse. */
  const [year, setYear] = useState<number>()
  const stack = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Held here, because one more scroll can come in after the section has left the page.
    const leaves = [...stack.current!.querySelectorAll('.leaf')]
    const read = () => {
      const line = window.innerHeight * 0.45
      const tops = leaves.map((el) => el.getBoundingClientRect().top)
      setNow(Math.max(0, tops.findLastIndex((top) => top < line)))
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [])

  return (
    <section id="experience" aria-labelledby="experience-title" className="relative">
      <div className="frame grid gap-x-10 py-20 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <h2 id="experience-title" className="kit text-title">Experience</h2>
            <div className="mt-6 hidden w-64 lg:block"><Board value={year ?? pages[now]!.entries[0]!.year} /></div>
            <nav aria-label="Experience" className="mt-6 flex flex-wrap gap-1 max-lg:mb-8 sm:gap-2">
              {pages.map(({ kind, id }, i) => (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={i === now || undefined}
                  onClick={(e) => { e.preventDefault(); bring(document.getElementById(id)!) }}
                  className="inline-flex min-h-11 items-center rounded-full border border-line bg-sheet px-2.5 text-sm sm:px-4 sm:text-[0.9375rem] text-ink transition-colors hover:border-ink aria-[current]:border-ink aria-[current]:bg-ink aria-[current]:text-page"
                >
                  {kind}
                </a>
              ))}
            </nav>
          </div>
        </div>
        <div ref={stack} className="leaves lg:col-span-7">
          <Boards>
            {pages.map(({ kind, id, entries }) => (
              <section key={id} id={id} aria-labelledby={`${id}-title`} className="leaf paper">
                {/* The tab of a page stays in view when the page is covered, and a press on it brings the page back. By keyboard the links above do the same. */}
                <h3 id={`${id}-title`} className="leaf-tab" data-tab onClick={(e) => bring(e.currentTarget)}>{kind}</h3>
                <ol>
                  {entries.map((e) => (
                    <li key={e.title + e.org} onPointerEnter={() => setYear(e.year)} onPointerLeave={() => setYear(undefined)}>
                      <p className="text-[0.9375rem]">{e.when}</p>
                      <div>
                        <h4 className="semi text-xl">{e.title}</h4>
                        <p className="mt-0.5 text-ink">{e.org}</p>
                        {e.points.map((p) => <p key={p} className="mt-2">{p}</p>)}
                        {e.skills && <p className="mt-2 text-[0.9375rem]">Skills: {e.skills.join(', ')}</p>}
                        {e.href && <p className="mt-2"><Link href={e.href} className="link">See the project</Link></p>}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </Boards>
        </div>
      </div>
    </section>
  )
}
