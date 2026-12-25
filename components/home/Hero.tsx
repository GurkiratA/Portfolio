'use client'

import { useEffect, useRef, useState } from 'react'
import { asset, site } from '@/lib/site'
import { isDay } from '@/lib/match'
import { stage } from '@/lib/stage'
import { Outbound } from '../ui/Outbound'
import { AbilityCard } from './AbilityCard'
import { Portrait } from './Portrait'

export function Hero({ projects }: { projects: number }) {
  const [card, setCard] = useState(false)
  const drag = useRef<{ x: number; y: number; far: boolean } | null>(null)

  // The stage outlives this page, so leave the lights on.
  useEffect(() => () => void (stage.off = false), [])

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
        onPointerUp={(e) => {
          // A press that didn't drag: the lamps go out or come back, or the crowd starts a wave.
          const box = e.currentTarget.getBoundingClientRect()
          if (drag.current && !drag.current.far) {
            if (!isDay() && e.clientY < box.top + box.height * 0.36) stage.off = !stage.off
            else stage.wave = 1
          }
          drop()
        }}
        onPointerCancel={drop}
      />
      <button type="button" aria-haspopup="dialog" onClick={() => setCard(true)} className="me group">
        <Portrait />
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
          <p className="hero-row mt-4 max-w-[33rem] text-lead lg:[--most:25rem] xl:[--most:33rem]">
            I build software that sees, listens and knows when to ask a person first. I study Computer Science and AI at the University of Guelph.
          </p>
          <div className="hero-row pointer-events-auto mt-7 lg:[@media(max-height:50rem)]:mt-5 flex w-fit max-w-full flex-wrap items-center gap-3">
            <a href="#work" className="btn btn-main">View My Work</a>
            <a href="#about" className="btn">About Me</a>
            <a href={asset(site.resume)} download className="btn">Resume<span className="sr-only"> (PDF)</span></a>
            <span className="flex gap-5 [@media(min-width:80rem)_and_(min-height:50.01rem)]:pl-2">
              <Outbound href={site.github}>GitHub</Outbound>
              <Outbound href={site.linkedin}>LinkedIn</Outbound>
            </span>
          </div>
        </div>
      </div>
      <div className="ticker frame relative mt-10 pb-5 lg:mt-12 lg:pb-7 lg:[@media(max-height:50rem)]:mt-5 lg:[@media(max-height:50rem)]:pb-4">
        <div className="scoreboard">
          <a href="#recognition"><b>1st</b><span>Experience Ventures Hackathon, 2026</span></a>
          <a href="#recognition"><b>2nd</b><span>Hacktoberfest Hack Day, 2026</span></a>
          <a href="#work"><b>{projects}</b><span>Projects in the line-up</span></a>
        </div>
      </div>
    </section>
  )
}
