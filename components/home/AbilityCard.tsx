'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState } from 'react'
import { card, overall, score } from '@/lib/profile'
import { asset, site } from '@/lib/site'
import { stage } from '@/lib/stage'
import type { Pose } from '../card/Card3D'

/** The 3D card is only fetched when someone opens it. */
const Card3D = dynamic(() => import('../card/Card3D'), { ssr: false })

const nearestFace = (deg: number) => Math.round(deg / 180) * 180

/** A trading card with a waving flag behind it. Move to tilt, drag to turn, click to flip. */
export function AbilityCard({ open, onClose }: { open: boolean; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null)
  const el = useRef<HTMLButtonElement>(null)
  const say = useRef<HTMLParagraphElement>(null)
  const pose = useRef<Pose>({ turn: 0, tiltX: 0, tiltY: 0, burst: -1 })
  const [mode, setMode] = useState<'full' | 'calm' | 'flat'>('flat')
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => {
    setReady(true)
    // Spin in once there is something to see.
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      s.current.turn = -270
      pose.current.burst = 0
    }
  }, [])
  const onFail = useCallback(() => {
    setMode('flat')
    setReady(false)
  }, [])
  const s = useRef({ turn: 0, toTurn: 0, tiltX: 0, tiltY: 0, toX: 0, toY: 0, grab: null as null | { x: number; turn: number; far: boolean }, skipClick: false })

  useEffect(() => {
    if (!open) return
    const dialog = box.current!
    if (!dialog.open) dialog.showModal()
    el.current?.focus({ preventScroll: true })
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const probe = document.createElement('canvas').getContext('webgl2')
    probe?.getExtension('WEBGL_lose_context')?.loseContext()
    setMode(probe ? (calm ? 'calm' : 'full') : 'flat')
    setReady(false)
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
      className="card-stage m-0 h-dvh w-screen overflow-hidden overscroll-contain bg-black"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) box.current?.close()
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
          {mode !== 'flat' && <Card3D pose={pose} frame={el} calm={mode === 'calm'} onReady={onReady} onFail={onFail} />}
          <button type="button" className="btn absolute top-4 right-4 z-10 min-h-11 px-4 py-1.5" onClick={() => box.current?.close()}>
            Close
          </button>
          <div className="pointer-events-none flex h-full flex-col items-center justify-center gap-6 px-4 pt-14 pb-5">
            <button
              ref={el}
              type="button"
              className="tcg pointer-events-auto"
              data-live={ready && mode !== 'flat'}
              aria-label="Flip the card"
              aria-describedby="card-text"
              onPointerDown={(e) => {
                s.current.grab = { x: e.clientX, turn: s.current.toTurn, far: false }
              }}
              onClick={() => {
                if (!s.current.skipClick) flip()
              }}
            >
              <span className="tcg-in" aria-hidden="true">
                <img src={asset('/images/card/front.webp')} alt="" draggable={false} />
                <img src={asset('/images/card/back.webp')} alt="" draggable={false} />
              </span>
            </button>
            <p className="text-center text-[0.9375rem]">
              <span className="pointer-coarse:hidden">Move to tilt. </span>Drag to turn. <span className="pointer-coarse:hidden">Click</span>
              <span className="hidden pointer-coarse:inline">Tap</span> to flip.
            </p>
            <p ref={say} aria-live="polite" className="sr-only" />
            <p id="card-text" className="sr-only">
              {`${site.name}, rated ${overall} out of 99. ${card.stats.map((r) => `${r.name} ${score(r.used.length)}`).join(', ')}. ${card.rule.join(' ')} Signature moves. ${card.moves.map((m) => `${m.name}: ${m.text}${m.mark ? ` Placed ${m.mark}.` : ''}`).join(' ')} ${card.foot}.`}
            </p>
          </div>
        </>
      )}
    </dialog>
  )
}
