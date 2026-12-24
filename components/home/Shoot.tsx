'use client'

import { useEffect, useState } from 'react'
import { stage } from '@/lib/stage'

/** Strikes the ball in the scene behind. Only shown while there is one. */
export function Shoot() {
  const [goals, setGoals] = useState(0)
  useEffect(() => {
    stage.scored = () => setGoals((n) => n + 1)
    return () => {
      stage.scored = () => {}
    }
  }, [])
  return (
    <p className="needs-stage max-lg:order-first max-lg:mb-8 lg:mt-8 flex-wrap items-center gap-x-5 gap-y-2">
      <button
        type="button"
        className="btn"
        onClick={() => {
          stage.kick = 1
          stage.wake()
        }}
      >
        Take a Shot
      </button>
      <span aria-live="polite" className="text-white">{goals > 0 && (goals === 1 ? 'Goal!' : `${goals} goals`)}</span>
    </p>
  )
}
