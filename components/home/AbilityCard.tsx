'use client'

import dynamic from 'next/dynamic'
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { card, overall, score } from '@/lib/profile'
import { asset, site } from '@/lib/site'
import { stage } from '@/lib/stage'
import type { Pose } from '../card/Card3D'
import { REVEAL, near } from '../card/timing'

/** The 3D card is only fetched when someone opens it. */
const Card3D = dynamic(() => import('../card/Card3D'), { ssr: false })

const nearestFace = (deg: number) => Math.round(deg / 180) * 180

/**
 * A trading card with a waving flag behind it, reached through a short walkout. A click or
 * any key cuts the walkout short. There is none with reduced motion or without WebGL.
 */
export function AbilityCard({ open, onClose }: { open: boolean; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null)
  const el = useRef<HTMLButtonElement>(null)
  const say = useRef<HTMLParagraphElement>(null)
  const pose = useRef<Pose>({ turn: 0, tiltX: 0, tiltY: 0, burst: -1, intro: -1, waiting: false })
  const [mode, setMode] = useState<'full' | 'calm' | 'flat'>('flat')
  /** `wait`: loading. `walkout`: the cutscene. `card`: in the visitor's hands. */
  const [phase, setPhase] = useState<'wait' | 'walkout' | 'card'>('wait')
  const [ready, setReady] = useState(false)
  const hurry = useRef(false)
  const s = useRef({ turn: 0, toTurn: 0, tiltX: 0, tiltY: 0, toX: 0, toY: 0, grab: null as null | { x: number; turn: number; far: boolean }, skipClick: false })

  const reveal = useCallback(() => {
    s.current.turn = -450
    pose.current.burst = 0
    setPhase('card')
  }, [])
  const onReady = useCallback(() => {
    pose.current.waiting = false
    setReady(true)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPhase('card')
    else if (hurry.current) reveal()
    else {
      pose.current.intro = 0
      setPhase('walkout')
    }
  }, [reveal])
  const onFail = useCallback(() => {
    setMode('flat')
    setReady(false)
    setPhase('card')
  }, [])
  const playing = mode === 'full' && phase !== 'card'
  const skip = () => {
    // Straight to the flash. If nothing has loaded yet, the picture of the card fills in.
    if (phase === 'walkout') pose.current.intro = Math.max(pose.current.intro, REVEAL - 0.2)
    else {
      hurry.current = true
      pose.current.waiting = false
      setPhase('card')
    }
    el.current?.focus({ preventScroll: true })
  }

  // Before the first paint, or the finished card would show for a moment ahead of its own walkout.
  useLayoutEffect(() => {
    if (!open) return
    const dialog = box.current!
    if (!dialog.open) dialog.showModal()
    el.current?.focus({ preventScroll: true })
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const probe = document.createElement('canvas').getContext('webgl2')
    probe?.getExtension('WEBGL_lose_context')?.loseContext()
    setMode(probe ? (calm ? 'calm' : 'full') : 'flat')
    setPhase(probe && !calm ? 'wait' : 'card')
    setReady(false)
    hurry.current = false
    Object.assign(pose.current, { burst: -1, intro: -1, waiting: !!probe && !calm })
    // The stadium behind the card can't be seen, so it stops drawing.
    stage.covered = true
    const v = s.current
    Object.assign(v, { turn: 0, toTurn: 0, tiltX: 0, tiltY: 0, toX: 0, toY: 0, grab: null })
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const ease = (speed: number) => (calm ? 1 : 1 - Math.exp(-speed * dt))
      v.turn += (v.toTurn - v.turn) * ease(v.grab ? 22 : 5)
      v.tiltX += (v.toX - v.tiltX) * ease(9)
      v.tiltY += (v.toY - v.tiltY) * ease(9)
      const c = el.current
      if (c) {
        c.style.setProperty('--turn', `${v.turn}deg`)
        c.style.setProperty('--near', near(v.turn).toFixed(4))
        c.style.setProperty('--tilt', `${calm ? 0 : -v.tiltX * 11}deg`)
      }
      Object.assign(pose.current, { turn: v.turn, tiltX: v.tiltX, tiltY: v.tiltY })
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      stage.covered = false
      stage.wake()
    }
  }, [open])

  const flip = () => {
    const v = s.current
    v.toTurn = nearestFace(v.toTurn) + 180
    const front = (v.toTurn / 180) % 2 === 0
    pose.current.burst = 0
    if (say.current) say.current.textContent = front ? 'Showing the front.' : 'Showing the back.'
  }

  return (
    <dialog
      ref={box}
      aria-label={`${site.name}’s ability card`}
      data-phase={playing ? phase : 'card'}
      data-flat={mode === 'flat' && phase === 'card'}
      className="card-stage m-0 h-dvh w-screen overflow-hidden overscroll-contain bg-black"
      onClose={onClose}
      onClick={(e) => {
        if (e.target !== e.currentTarget) return
        if (playing) skip()
        else box.current?.close()
      }}
      onKeyDown={(e) => {
        // Escape closes and Tab moves, as ever. Buttons answer for themselves.
        if (!playing || ['Escape', 'Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key) || (e.target !== el.current && ['Enter', ' '].includes(e.key))) return
        e.preventDefault()
        skip()
      }}
      onPointerMove={(e) => {
        const v = s.current
        if (v.grab) {
          const dx = e.clientX - v.grab.x
          if (Math.abs(dx) > 6) v.grab.far = true
          if (v.grab.far) v.toTurn = v.grab.turn + dx * 0.55
        }
        const r = el.current?.getBoundingClientRect()
        if (!r || (e.pointerType !== 'mouse' && !v.grab)) return
        v.toY = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 260))
        v.toX = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 320))
      }}
      onPointerUp={() => {
        const v = s.current
        if (v.grab?.far) {
          v.toTurn = nearestFace(v.toTurn)
          v.skipClick = true
          setTimeout(() => (v.skipClick = false), 0)
        }
        v.grab = null
      }}
      onPointerCancel={() => {
        s.current.toTurn = nearestFace(s.current.toTurn)
        s.current.grab = null
      }}
    >
      {open && (
        <>
          {mode !== 'flat' && <Card3D pose={pose} frame={el} calm={mode === 'calm'} onReady={onReady} onReveal={reveal} onFail={onFail} />}
          <div className="card-bar inset-x-0 top-0 flex items-start justify-between gap-4 p-4 sm:p-7">
            <p className="card-in pt-1.5" data-on={!playing}>
              <span className="card-caps block text-balance">{site.name}</span>
              <span className="mt-1.5 block text-[1.0625rem] italic text-[#e9d9ae]">Ability card</span>
            </p>
            <button type="button" className="card-pill shrink-0" onClick={() => box.current?.close()}>
              <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true">
                <path d="m1 1 10 10M11 1 1 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              Close
            </button>
          </div>
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <button
              ref={el}
              type="button"
              className="tcg pointer-events-auto"
              data-live={ready && phase === 'card' && mode !== 'flat'}
              data-hidden={playing}
              aria-label={playing ? 'Skip to the card' : 'Flip the card'}
              aria-describedby="card-text"
              onPointerDown={(e) => {
                if (playing) return
                s.current.grab = { x: e.clientX, turn: s.current.toTurn, far: false }
              }}
              onClick={() => {
                if (playing) skip()
                else if (!s.current.skipClick) flip()
              }}
            >
              <span className="tcg-in" aria-hidden="true">
                <img src={asset('/images/card/front.webp')} alt="" draggable={false} />
                <img src={asset('/images/card/back.webp')} alt="" draggable={false} />
              </span>
            </button>
            <p ref={say} aria-live="polite" className="sr-only" />
            <p id="card-text" className="sr-only">
              {`${site.name}, rated ${overall} out of 99. ${card.stats.map((r) => `${r.name} ${score(r.used.length)}`).join(', ')}. ${card.rule.join(' ')} Signature moves. ${card.moves.map((m) => `${m.name}: ${m.text}${m.mark ? ` Placed ${m.mark}.` : ''}`).join(' ')} ${card.foot}.`}
            </p>
          </div>
          <div className="card-bar inset-x-0 bottom-0 grid place-items-center px-4 pt-10 pb-5 sm:pb-7">
            {playing ? (
              <button type="button" className="card-pill pointer-events-auto" onClick={skip}>
                Skip
              </button>
            ) : (
              <p className="card-in card-caps text-center text-balance" data-on="true">
                <span className="pointer-coarse:hidden">{mode !== 'calm' && 'Hover to tilt · '}Drag to rotate · Click to flip</span>
                <span className="hidden pointer-coarse:inline">Drag to rotate · Tap to flip</span>
              </p>
            )}
          </div>
        </>
      )}
    </dialog>
  )
}
