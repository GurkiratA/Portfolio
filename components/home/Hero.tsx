'use client'

import { useEffect, useRef, useState } from 'react'
import { asset, site } from '@/lib/site'
import { stage } from '@/lib/stage'
import { Outbound } from '../ui/Outbound'
import { AbilityCard } from './AbilityCard'

export function Hero() {
  const [open, setOpen] = useState(false)
  const [card, setCard] = useState(false)
  const [paused, setPaused] = useState(false)
  const drag = useRef<{ x: number; y: number; far: boolean } | null>(null)

  // The stage outlives this page, so pick up where it was left.
  useEffect(() => {
    setPaused(stage.paused)
    return () => {
      stage.open = false
    }
  }, [])

  const toggle = () => {
    stage.open = !stage.open
    setOpen(stage.open)
    stage.wake()
  }

  return (
    <section data-cue="hero" aria-labelledby="hero-name" className="relative flex min-h-svh flex-col justify-end">
      <div
        className="pad absolute inset-x-0 top-16 h-[36svh] lg:left-1/2 lg:h-auto lg:bottom-0"
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return
          drag.current = { x: e.clientX, y: e.clientY, far: false }
          stage.dragging = true
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) return
          const dx = e.clientX - d.x
          const dy = e.clientY - d.y
          if (!d.far && Math.hypot(dx, dy) < 5) return
          d.far = true
          stage.turnY = Math.max(-1.5, Math.min(1.5, stage.turnY + dx * 0.007))
          stage.turnX = Math.max(-0.8, Math.min(0.8, stage.turnX + dy * 0.005))
          d.x = e.clientX
          d.y = e.clientY
          stage.wake()
        }}
        onPointerUp={() => {
          if (drag.current && !drag.current.far) toggle()
          drag.current = null
          stage.dragging = false
        }}
        onPointerCancel={() => {
          drag.current = null
          stage.dragging = false
        }}
      />
      <button type="button" aria-haspopup="dialog" onClick={() => setCard(true)} className="me group">
        <img src={asset(site.portrait)} width={792} height={1400} alt={site.name} fetchPriority="high" draggable={false} />
        <span className="btn min-h-11 px-4 py-1.5 text-[0.9375rem] group-hover:border-steel group-hover:bg-navy">My ability card</span>
      </button>
      <AbilityCard open={card} onClose={() => setCard(false)} />
      <div className="frame pointer-events-none relative grid gap-x-10 pt-[42svh] pb-8 lg:grid-cols-12 lg:pt-28 lg:pb-14">
        <div className="lg:col-span-7">
          <h1 id="hero-name">
            <span className="semi block text-head text-white" translate="no">{site.name}</span>
            <span className="wide mt-3 block text-display text-white">
              {site.headline.map((line) => (
                <span key={line} className="block">{line} </span>
              ))}
            </span>
          </h1>
          <p className="mt-6 max-w-[34rem] text-lead lg:max-w-[25rem] xl:max-w-[34rem]">
            I build software that sees, listens and knows when to ask a person first. I study computer science and AI at the University of Guelph.
          </p>
          <div className="pointer-events-auto mt-8 flex w-fit max-w-full flex-wrap items-center gap-x-3 gap-y-3">
            <a href="#work" className="btn btn-main">View My Work</a>
            <a href="#about" className="btn">About Me</a>
            <a href={asset(site.resume)} download className="btn">Download Resume</a>
            <span className="flex gap-6 pl-1 sm:pl-3">
              <Outbound href={site.github}>GitHub</Outbound>
              <Outbound href={site.linkedin}>LinkedIn</Outbound>
            </span>
          </div>
        <p className="pointer-events-auto mt-6 w-fit text-[0.9375rem]">
            Drag the instrument to turn it.{' '}
            <button type="button" onClick={toggle} className="link py-2">
              {open ? 'Put it back together' : 'Take it apart'}
            </button>
            <button
              type="button"
              onClick={() => {
                stage.paused = !stage.paused
                setPaused(stage.paused)
              }}
              className="link ml-5 py-2 motion-reduce:hidden"
            >
              {paused ? 'Resume motion' : 'Pause motion'}
            </button>
          </p>
        </div>
      </div>
    </section>
  )
}
