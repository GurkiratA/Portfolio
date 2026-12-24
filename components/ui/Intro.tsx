'use client'

import { useEffect, useRef, useState } from 'react'
import { stage } from '@/lib/stage'
import { Board } from '../home/Board'
import { Football } from './Football'

/** Shown before the stadium, once a visit. `app/layout.tsx` decides, before anything is drawn, whether it is due. */
const LEAST = 2.6
/** Seconds after which the page opens, loaded or not. */
const MOST = 7

const lines = ['Marking the pitch', 'Naming the teams', 'Opening the gates', 'Kick-off']
/** One team in its own half, in metres from its corner flag. The other half is the same, mirrored. */
const eleven = [[4, 34], [16, 22], [13, 30], [13, 38], [16, 46], [28, 24.5], [25, 34], [28, 43.5], [40, 22], [38, 34], [40, 46]] as const

function Half() {
  return (
    <svg viewBox="-3.5 -3 56 74" aria-hidden="true">
      <g className="intro-lines">
        <path pathLength="1" d="M52.5 0H0V68H52.5" />
        <path pathLength="1" d="M52.5 0V24.85A9.15 9.15 0 0 0 52.5 43.15V68" />
        <path pathLength="1" d="M52.5 24.85V43.15" />
        <path pathLength="1" d="M0 13.84H16.5V54.16H0M16.5 26.7A9.15 9.15 0 0 1 16.5 41.3" />
        <path pathLength="1" d="M0 24.84H5.5V43.16H0M0 30.34H-2.4V37.66H0" />
      </g>
      {eleven.map(([x, y], i) => <circle key={i} className="intro-man" cx={x} cy={y} r="1.25" style={{ '--n': 0.34 + i * 0.028 } as React.CSSProperties} />)}
    </svg>
  )
}

/** The pitch is marked while the page loads. Then the ball comes at you, and the two halves slide apart. */
export function Intro() {
  const root = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<'load' | 'go' | 'skip' | 'done'>('load')
  const [percent, setPercent] = useState(0)

  useEffect(() => {
    const html = document.documentElement
    if (!html.dataset.intro) return setPhase('done')
    stage.waiting = true
    let frame = 0
    let start = 0
    let then = 0
    let through = 0
    let left = false
    const timers: ReturnType<typeof setTimeout>[] = []

    /** Let the page in. */
    const show = () => {
      stage.out = null
      if (html.dataset.intro !== 'walk') return void delete html.dataset.intro
      html.dataset.intro = 'in'
      timers.push(setTimeout(() => delete html.dataset.intro, 900))
    }
    const open = (by?: Event | 'early') => {
      // The space bar would also scroll the page underneath.
      if (by instanceof KeyboardEvent && by.key === ' ' && html.dataset.intro) by.preventDefault()
      if (left) return html.dataset.intro === 'walk' ? show() : undefined
      left = true
      cancelAnimationFrame(frame)
      try {
        sessionStorage.setItem('intro', 'seen')
      } catch {}
      setPhase(by ? 'skip' : 'go')
      // With the stadium there, the page keeps clear until the visitor has walked out through the tunnel.
      const walk = !by && document.querySelector<HTMLElement>('.stage[data-mode="scene"]')?.dataset.ready === 'true'
      timers.push(
        setTimeout(() => {
          html.dataset.intro = walk ? 'walk' : 'open'
          if (walk) stage.out = show
          stage.waiting = false
          stage.wake()
        }, by ? 0 : 380),
        setTimeout(() => setPhase('done'), by ? 560 : 1350),
        setTimeout(show, by ? 560 : walk ? 5200 : 1350),
      )
    }
    const tick = (now: number) => {
      start ||= then = now
      const dt = Math.min(0.1, (now - then) / 1000)
      then = now
      // What has really arrived: the lettering, the photo and the stadium.
      const ground = document.querySelector<HTMLElement>('.stage')?.dataset
      const photo = document.querySelector<HTMLImageElement>('.me img')
      const late = now - start > MOST * 1000
      const built = ground?.ready === 'true' || ground?.mode === 'still' ? 1 : stage.built * 0.97
      const ready = late ? 1 : 0.15 + (document.fonts.status === 'loaded' ? 0.1 : 0) + (!photo || photo.complete ? 0.1 : 0) + built * 0.65
      // It climbs to what is ready, and creeps on while it waits, so that it never looks stuck.
      through = through < ready ? Math.min(ready, through + dt / (late ? 0.4 : LEAST)) : Math.max(through, Math.min(0.97, through + dt * 0.03))
      root.current?.style.setProperty('--p', through.toFixed(4))
      setPercent(Math.round(through * 100))
      if (through > 0.999) timers.push(setTimeout(open, 420))
      else frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    // Pressed before this script was here to notice.
    if (html.dataset.introSkip) open('early')
    // Anything a visitor does means they would rather be on the page.
    const acts = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const
    acts.forEach((a) => window.addEventListener(a, open, { passive: a !== 'keydown' }))
    return () => {
      cancelAnimationFrame(frame)
      timers.forEach(clearTimeout)
      acts.forEach((a) => window.removeEventListener(a, open))
      stage.waiting = false
      stage.out = null
    }
  }, [])

  if (phase === 'done') return null
  return (
    <div ref={root} className="intro" data-phase={phase}>
      <div className="intro-half" aria-hidden="true"><Half /><p className="kit">Gurkirat</p></div>
      <div className="intro-half" aria-hidden="true"><Half /><p className="kit">Singh Ater</p></div>
      <div className="intro-ball" aria-hidden="true"><Football /></div>
      <div className="intro-foot" aria-hidden="true">
        <Board value={percent} digits={3} />
        <p className="semi">{lines[Math.min(3, Math.floor(percent / 34) + (percent === 100 ? 1 : 0))]}</p>
      </div>
      <button type="button" className="intro-skip">Skip intro</button>
    </div>
  )
}
