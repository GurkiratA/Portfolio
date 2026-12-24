'use client'

import { useEffect, useState } from 'react'
import { playing, sound } from '@/lib/sound'

/** Crowd sound. It starts off, and only starts when pressed. */
export function Sound({ words = false, className = '' }: { words?: boolean; className?: string }) {
  const [on, setOn] = useState(false)
  useEffect(() => setOn(playing()), [])
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label="Crowd sound"
      title={on ? 'Turn crowd sound off' : 'Turn crowd sound on'}
      onClick={() => {
        sound(!on)
        setOn(!on)
      }}
      className={className}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" />
        {on ? <path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.8a7.4 7.4 0 0 1 0 10.4" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
      </svg>
      {words && <span>{on ? 'Sound on' : 'Sound off'}</span>}
    </button>
  )
}
