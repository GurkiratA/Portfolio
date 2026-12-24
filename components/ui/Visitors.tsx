'use client'

import { useEffect, useState } from 'react'
import { asset } from '@/lib/site'
import { Board } from '../home/Board'

const COUNTED = 'visit-counted'

/** How many different people have been here. Shows nothing until there is a real number. */
export function Visitors() {
  const [count, setCount] = useState<number | null>(null)
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_VISITS) return
    // This browser remembers that it was counted. The server also checks, for when the note is gone.
    let seen = false
    try {
      seen = !!localStorage.getItem(COUNTED)
    } catch {}
    fetch(asset('/api/visits/'), { method: seen || navigator.webdriver ? 'GET' : 'POST' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { count: number | null; counted: boolean } | null) => {
        if (d?.count) setCount(d.count)
        if (d?.counted) localStorage.setItem(COUNTED, '1')
      })
      .catch(() => {})
  }, [])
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
