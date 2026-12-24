'use client'

import { useEffect, useState } from 'react'

/** The visitor's own time and date. The page is built long before it is read, so it is filled in once it is open, in a space kept for it. */
export function LocalTime({ className = '' }: { className?: string }) {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      clearTimeout(timer)
      setNow(new Date())
      // On the minute, as a clock would.
      timer = setTimeout(tick, 60_050 - (Date.now() % 60_000))
    }
    tick()
    // A laptop that was asleep has missed a few.
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])

  const at = now ?? new Date(2026, 11, 24, 12)
  const month = (style: 'long' | 'short') => at.toLocaleDateString('en-CA', { month: style }).replace('.', '')
  const time = `${at.getHours() % 12 || 12}:${String(at.getMinutes()).padStart(2, '0')}${at.getHours() < 12 ? 'am' : 'pm'}`
  return (
    <p className={`local-time ${className}`} style={now ? undefined : { visibility: 'hidden' }}>
      <span className="local-word">Local time </span>
      <b>{time}</b>
      <i aria-hidden="true" />
      <span className="local-long">{at.getDate()} {month('long')}, {at.getFullYear()}</span>
      <span className="local-short" aria-hidden="true">{at.getDate()} {month('short')}</span>
    </p>
  )
}
