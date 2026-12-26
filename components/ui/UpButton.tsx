'use client'

import { useEffect, useRef, useState } from 'react'
import { goUp } from './ToTop'

/** Back to the top from anywhere. It comes in once you've scrolled a little, and its ring fills on the way down the page. */
export function UpButton() {
  const [on, setOn] = useState(false)
  const ring = useRef<SVGCircleElement>(null)
  useEffect(() => {
    const read = () => {
      const { scrollHeight, clientHeight } = document.documentElement
      const far = scrollHeight - clientHeight
      setOn(window.scrollY > clientHeight * 0.4)
      ring.current?.style.setProperty('stroke-dashoffset', String(1 - Math.min(1, far > 0 ? window.scrollY / far : 0)))
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    window.addEventListener('resize', read)
    return () => {
      window.removeEventListener('scroll', read)
      window.removeEventListener('resize', read)
    }
  }, [])
  return (
    <button type="button" aria-label="Back to top" className="up" data-on={on || undefined} onClick={goUp}>
      <svg viewBox="0 0 52 52" aria-hidden="true">
        <circle cx="26" cy="26" r="24" className="up-track" />
        <circle ref={ring} cx="26" cy="26" r="24" className="up-ring" pathLength="1" strokeDasharray="1" strokeDashoffset="1" transform="rotate(-90 26 26)" />
        <circle cx="26" cy="26" r="20" className="up-disc" />
        <path d="M26 33.5V19M19.5 25.2L26 18.7L32.5 25.2" className="up-arrow" />
      </svg>
    </button>
  )
}
