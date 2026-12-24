'use client'

import { useEffect, useState } from 'react'
import { useVisits } from '@/lib/visits'
import { Board } from '../home/Board'

const people = (count: number) => (count === 1 ? 'visitor' : 'visitors')

/** The count in the footer. */
export function Visitors() {
  const count = useVisits()
  if (!count) return null
  return (
    <div className="flex items-center gap-4">
      <div className="w-32 shrink-0"><Board value={count} /></div>
      <p className="text-[0.9375rem]">
        <span className="semi block text-white"><span className="sr-only">{count.toLocaleString('en-CA')} </span>{count === 1 ? 'Visitor' : 'Visitors'} so far</span>
        Each person counts once
      </p>
    </div>
  )
}

/** The same count, small, in the corner of every page. It steps aside for the footer, which has the big one, and on a phone for the text, once you start to read. */
export function VisitorsPill() {
  const count = useVisits()
  const [away, setAway] = useState(false)
  const [reading, setReading] = useState(false)
  useEffect(() => {
    const foot = document.querySelector('footer')
    if (!foot) return
    const watch = new IntersectionObserver(([e]) => setAway(!!e?.isIntersecting))
    watch.observe(foot)
    const scroll = () => setReading(window.scrollY > window.innerHeight * 0.3)
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    return () => {
      watch.disconnect()
      window.removeEventListener('scroll', scroll)
    }
  }, [])
  if (!count) return null
  return (
    <aside aria-label="Visitors" className="visits" data-away={away || undefined} data-reading={reading || undefined}>
      <i aria-hidden="true" />
      <p><b>{count.toLocaleString('en-CA')}</b> {people(count)}</p>
    </aside>
  )
}
