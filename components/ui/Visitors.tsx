'use client'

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

/** The same count in the bar at the top. On a phone it takes the match clock's place. */
export function VisitorsBar() {
  const count = useVisits()
  if (!count) return null
  return (
    <span className="visits" title={`${count.toLocaleString('en-CA')} ${people(count)} so far`}>
      <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="4.6" r="3.1" /><path d="M1.8 15c.3-3.7 2.8-5.6 6.2-5.6s5.9 1.9 6.2 5.6z" /></svg>
      <span className="tabular-nums">{count.toLocaleString('en-CA')}</span>
      <span className="visits-word">{people(count)}</span>
    </span>
  )
}
