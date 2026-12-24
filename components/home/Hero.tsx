'use client'

import { useEffect, useRef, useState } from 'react'
import { asset, site } from '@/lib/site'
import { stage } from '@/lib/stage'
import { Outbound } from '../ui/Outbound'
import { AbilityCard } from './AbilityCard'

export function Hero({ projects }: { projects: number }) {
  const [off, setOff] = useState(false)
  const [card, setCard] = useState(false)
  const [paused, setPaused] = useState(false)
  const drag = useRef<{ x: number; y: number; far: boolean } | null>(null)

  // The stage outlives this page, so pick up where it was left.
  useEffect(() => {
    setPaused(stage.paused)
    return () => {
      stage.off = false
    }
  }, [])

  const toggle = () => {
    stage.off = !stage.off
    setOff(stage.off)
    stage.wake()
  }
  const drop = () => {
    drag.current = null
    stage.dragging = false
    stage.wake()
  }

  return (
    <section data-cue="hero" aria-labelledby="hero-name" className="relative flex min-h-svh flex-col justify-end">
      <div aria-hidden="true" className="hero-shade" />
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
          stage.turnY = Math.max(-0.9, Math.min(0.9, stage.turnY + dx * 0.0022))
          stage.turnX = Math.max(-0.12, Math.min(0.5, stage.turnX + dy * 0.0018))
          d.x = e.clientX
          d.y = e.clientY
          stage.wake()
        }}
        onPointerUp={drop}
        onPointerCancel={drop}
      />
      <button type="button" aria-haspopup="dialog" onClick={() => setCard(true)} className="me group">
        <img src={asset(site.portrait)} width={792} height={1400} alt={site.name} fetchPriority="high" draggable={false} />
        <span className="btn min-h-11 px-4 py-1.5 text-[0.9375rem] group-hover:border-steel group-hover:bg-navy">My ability card</span>
      </button>
      <AbilityCard open={card} onClose={() => setCard(false)} />
      <div className="frame pointer-events-none relative pt-[43svh] lg:pt-20">
        <div className="lg:max-w-[52%]">
          <h1 id="hero-name" className="kit text-name uppercase" translate="no">
            {/* Read as words, shown as letters that rise one after another. */}
            <span className="sr-only">{site.name}</span>
            {['Gurkirat', 'Singh Ater'].map((line, n) => (
              <span key={line} aria-hidden="true" className="letters">
                {[...line].map((ch, i) => <span key={i} style={{ '--i': i + n * 5 } as React.CSSProperties}>{ch === ' ' ? '\u00a0' : ch}</span>)}
              </span>
            ))}
          </h1>
          <p className="semi mt-4 text-head text-white lg:mt-5">
            {site.headline.map((line) => (
              <span key={line} className="block">{line} </span>
            ))}
          </p>
          <p className="mt-4 max-w-[33rem] text-lead lg:max-w-[25rem] xl:max-w-[33rem]">
            I build software that sees, listens and knows when to ask a person first. I study computer science and AI at the University of Guelph.
          </p>
          <div className="pointer-events-auto mt-7 lg:[@media(max-height:50rem)]:mt-5 flex w-fit max-w-full flex-wrap items-center gap-x-3 gap-y-3">
            <a href="#work" className="btn btn-main">View My Work</a>
            <a href="#about" className="btn">About Me</a>
            <a href={asset(site.resume)} download className="btn">Download Resume</a>
            <span className="flex gap-6 pl-1 sm:pl-3">
              <Outbound href={site.github}>GitHub</Outbound>
              <Outbound href={site.linkedin}>LinkedIn</Outbound>
            </span>
          </div>
        </div>
      </div>
      <div className="frame relative mt-10 pb-5 lg:mt-12 lg:pb-7 lg:[@media(max-height:50rem)]:mt-5 lg:[@media(max-height:50rem)]:pb-4">
        <div className="scoreboard">
          <a href="#recognition"><b>1st</b><span>Experience Ventures Hackathon, 2026</span></a>
          <a href="#recognition"><b>2nd</b><span>Hacktoberfest Hack Day, 2026</span></a>
          <a href="#work"><b>{projects}</b><span>Projects in the line-up</span></a>
          <p className="stage-control">
            <button type="button" onClick={toggle} className="link">{off ? 'Floodlights on' : 'Floodlights off'}</button>
            <button
              type="button"
              onClick={() => {
                stage.paused = !stage.paused
                setPaused(stage.paused)
                stage.wake()
              }}
              className="link motion-reduce:hidden"
            >
              {paused ? 'Resume motion' : 'Pause motion'}
            </button>
            <button
              type="button"
              onClick={() => {
                stage.wave = 1
                stage.wake()
              }}
              className="needs-stage link items-center"
            >
              Start a wave
            </button>
            <span className="max-2xl:hidden">Drag to look around.</span>
          </p>
        </div>
      </div>
    </section>
  )
}
