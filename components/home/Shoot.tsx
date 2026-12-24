'use client'

import { useEffect, useState } from 'react'
import { stage } from '@/lib/stage'

const shoot = () => {
  stage.kick = 1
  stage.wake()
}

/** A penalty against a keeper who guesses. Only shown while there is a goal behind the page. */
export function Shoot() {
  const [taken, setTaken] = useState<boolean[]>([])
  useEffect(() => {
    stage.shot = (goal) => setTaken((t) => [...t, goal])
    return () => {
      stage.shot = () => {}
      stage.aim = null
    }
  }, [])
  const goals = taken.filter(Boolean).length
  return (
    <div className="needs-stage max-lg:order-first max-lg:mb-8 lg:mt-12 flex-wrap items-center gap-x-5 gap-y-2">
      <button
        type="button"
        className="btn"
        onClick={() => {
          stage.aim = null
          shoot()
        }}
      >
        Take a Shot
      </button>
      <p aria-live="polite" className="caption text-white empty:hidden">
        {taken.length > 0 && `${taken.at(-1) ? 'Goal!' : 'Saved.'} ${goals} from ${taken.length}.`}
      </p>
      {taken.length === 0 && <p className="caption">Or pick your spot in the goal.</p>}
    </div>
  )
}

/** Lies over the goal. The button above does the same from a keyboard, with a random corner. */
export function GoalPad() {
  const point = (e: React.PointerEvent | React.MouseEvent) => {
    stage.aim = { x: (e.clientX / window.innerWidth) * 2 - 1, y: 1 - (e.clientY / window.innerHeight) * 2 }
    stage.wake()
  }
  return (
    <div
      aria-hidden="true"
      className="needs-stage goal-pad"
      onPointerMove={(e) => e.pointerType === 'mouse' && point(e)}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') stage.aim = null
      }}
      onClick={(e) => {
        point(e)
        shoot()
      }}
    />
  )
}
