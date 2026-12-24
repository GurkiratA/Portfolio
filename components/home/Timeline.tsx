'use client'

import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { timeline, type Kind } from '@/lib/profile'

const kinds: ('Everything' | Kind)[] = ['Everything', 'Work', 'Hackathons', 'Community', 'Sport']

/** The year rolls like a counter as entries pass the reading line. */
function Year({ value }: { value: number }) {
  return (
    <span className="digits" aria-hidden="true">
      {String(value).split('').map((d, i) => (
        <span key={i} style={{ transform: `translateY(${-Number(d)}em)` }}>
          {Array.from({ length: 10 }, (_, n) => <span key={n}>{n}</span>)}
        </span>
      ))}
    </span>
  )
}

export function Timeline() {
  const [kind, setKind] = useState<(typeof kinds)[number]>('Everything')
  const [year, setYear] = useState(timeline[0]!.year)
  const list = useRef<HTMLOListElement>(null)
  const still = useReducedMotion()
  const shown = timeline.filter((e) => kind === 'Everything' || e.kind === kind)

  useEffect(() => {
    const read = () => {
      const line = window.innerHeight * 0.45
      let found: string | undefined
      list.current?.querySelectorAll<HTMLElement>('[data-year]').forEach((el, i) => {
        if (i === 0 || el.getBoundingClientRect().top < line) found = el.dataset.year
      })
      if (found) setYear(Number(found))
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [kind])

  return (
    <section id="experience" aria-labelledby="experience-title" className="relative border-t border-line bg-midnight">
      <div className="frame grid gap-x-10 py-24 lg:grid-cols-12 lg:py-32">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <h2 id="experience-title" className="wide text-title">Experience</h2>
            <p className="wide mt-10 hidden text-[clamp(6rem,11vw,10.5rem)] leading-none text-navy-2 lg:block"><Year value={year} /></p>
            <div role="group" aria-label="Show" className="mt-8 flex flex-wrap gap-2 lg:mt-10">
              {kinds.map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={kind === k}
                  onClick={() => setKind(k)}
                  className="min-h-11 rounded-[3px] border border-line px-4 text-[0.9375rem] text-steel transition-colors hover:border-steel hover:text-white aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-midnight"
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
        </div>
        <ol ref={list} className="mt-12 lg:col-span-7 lg:mt-0">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((e) => (
              <motion.li
                key={e.title + e.org}
                data-year={e.year}
                layout={still ? false : 'position'}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: still ? 0 : 0.28 }}
                className="border-t border-line py-8 first:border-t-0 lg:first:pt-2"
              >
                <p className="text-[0.9375rem]">{e.when}</p>
                <h3 className="semi mt-1 text-2xl">{e.title}</h3>
                <p className="mt-1 text-white">{e.org}</p>
                {e.points.map((p) => <p key={p} className="mt-3 max-w-[42rem]">{p}</p>)}
                {e.skills && <p className="mt-3 text-[0.9375rem]">Skills: {e.skills.join(', ')}</p>}
                {e.href && <p className="mt-4"><Link href={e.href} className="link">See the project</Link></p>}
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      </div>
    </section>
  )
}
