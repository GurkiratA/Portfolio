'use client'

import { useState } from 'react'
import { Football } from './Football'

/** Boots the ball up the page, and the page follows it. */
export function ToTop() {
  const [kicked, setKicked] = useState(false)
  return (
    <button
      type="button"
      className="to-top group"
      data-kicked={kicked || undefined}
      onClick={() => {
        setKicked(true)
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        setTimeout(() => window.scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' }), calm ? 0 : 180)
        document.getElementById('main')?.focus({ preventScroll: true })
        setTimeout(() => setKicked(false), 1400)
      }}
    >
      <span className="to-top-ball" aria-hidden="true"><Football /></span>
      <span className="semi text-white">Back to top</span>
    </button>
  )
}
