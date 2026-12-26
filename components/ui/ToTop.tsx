'use client'

import { useState } from 'react'
import { Football } from './Football'

/** Also moves the keyboard's place to the top. */
export function goUp() {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' })
  document.getElementById('main')?.focus({ preventScroll: true })
}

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
        setTimeout(goUp, 180)
        setTimeout(() => setKicked(false), 1400)
      }}
    >
      <span className="to-top-ball" aria-hidden="true"><Football /></span>
      <span className="semi text-ink">Back to top</span>
    </button>
  )
}
