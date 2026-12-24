'use client'

import { useEffect, useState } from 'react'
import { stage } from '@/lib/stage'

/** For anyone who finds the moving stadium too much. */
export function Pause() {
  const [paused, setPaused] = useState(false)
  useEffect(() => setPaused(stage.paused), [])
  return (
    <button
      type="button"
      className="needs-stage hover:text-white motion-reduce:hidden"
      onClick={() => {
        stage.paused = !stage.paused
        setPaused(stage.paused)
        stage.wake()
      }}
    >
      {paused ? 'Resume motion' : 'Pause motion'}
    </button>
  )
}
