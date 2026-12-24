'use client'

import { useState } from 'react'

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

function Football() {
  // One panel in the middle, five round the edge, and the seams between them.
  const turn = [0, 72, 144, 216, 288]
  return (
    <svg viewBox="-50 -50 100 100">
      <defs>
        <radialGradient id="ball-light" cx="36%" cy="28%" r="80%"><stop offset="0" stopColor="#fff" /><stop offset="0.55" stopColor="#d5def0" /><stop offset="1" stopColor="#6f82ab" /></radialGradient>
        <clipPath id="ball-edge"><circle r="48" /></clipPath>
      </defs>
      <circle r="48" fill="url(#ball-light)" />
      <g clipPath="url(#ball-edge)" fill="#0a1633" stroke="#0a1633" strokeWidth="2" strokeLinejoin="round">
        <path d="M0 -17L16.2 -5.3L10 13.8H-10L-16.2 -5.3Z" />
        {turn.map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0 -17V-33M0 -33L14 -39L20 -52H-20L-14 -39Z" /><path d="M14 -39L27 -30" fill="none" /></g>)}
      </g>
    </svg>
  )
}
