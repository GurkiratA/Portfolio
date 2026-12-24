'use client'

import { useEffect, useRef } from 'react'
import { card } from '@/lib/profile'
import { projects } from '@/lib/projects'
import { asset, site } from '@/lib/site'

/** Light motes drifting behind the card. Fixed values, so server and browser agree. */
const motes = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 37.7) % 100,
  top: (i * 61.3) % 100,
  size: 2 + ((i * 7) % 5),
  delay: -((i * 1.9) % 14),
  time: 11 + ((i * 5) % 9),
}))

const nearestFace = (deg: number) => Math.round(deg / 180) * 180

/** A holographic trading card. Move to tilt, drag to turn, click to flip. */
export function AbilityCard({ open, onClose }: { open: boolean; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null)
  const el = useRef<HTMLButtonElement>(null)
  const say = useRef<HTMLParagraphElement>(null)
  const s = useRef({ turn: 0, toTurn: 0, tiltX: 0, tiltY: 0, toX: 0, toY: 0, grab: null as null | { x: number; turn: number; far: boolean }, skipClick: false })

  useEffect(() => {
    if (!open) return
    const dialog = box.current!
    if (!dialog.open) dialog.showModal()
    el.current?.focus({ preventScroll: true })
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const v = s.current
    Object.assign(v, { turn: calm ? 0 : -270, toTurn: 0, tiltX: 0, tiltY: 0, toX: 0, toY: 0, grab: null })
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
        c.style.setProperty('--turn', `${v.turn + (calm ? 0 : v.tiltY * 13)}deg`)
        c.style.setProperty('--tilt', `${calm ? 0 : -v.tiltX * 11}deg`)
        // Where the light falls, from the angle the card is really at.
        c.style.setProperty('--lx', `${50 + v.tiltY * 42 + Math.sin((v.turn * Math.PI) / 180) * 60}%`)
        c.style.setProperty('--ly', `${50 + v.tiltX * 42}%`)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [open])

  const flip = () => {
    const v = s.current
    v.toTurn = nearestFace(v.toTurn) + 180
    const front = (v.toTurn / 180) % 2 === 0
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
          <div aria-hidden="true" className="motes">
            {motes.map((m, i) => (
              <i key={i} style={{ left: `${m.left}%`, top: `${m.top}%`, width: m.size, height: m.size, animationDelay: `${m.delay}s`, animationDuration: `${m.time}s` }} />
            ))}
          </div>
          <button type="button" className="btn absolute top-4 right-4 z-10 min-h-11 px-4 py-1.5" onClick={() => box.current?.close()}>
            Close
          </button>
          <div className="pointer-events-none flex h-full flex-col items-center justify-center gap-6 px-4 pt-14 pb-5">
            <button
              ref={el}
              type="button"
              className="tcg pointer-events-auto"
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
                <span className="tcg-face">
                  <span className="tcg-art">
                    <img src={asset('/images/card/night.webp')} alt="" className="tcg-night" draggable={false} />
                    <i className="tcg-foil" />
                    <img src={asset(site.portrait)} alt="" className="tcg-me" draggable={false} />
                  </span>
                  <img src={asset('/images/card/front.webp')} alt="" className="tcg-frame" draggable={false} />
                  <span className="tcg-name">{site.name}</span>
                  <span className="tcg-line">Projects using each skill, out of {projects.length}</span>
                  <span className="tcg-rows">
                    {card.rows.map((r) => (
                      <span key={r.name}>
                        <span>{r.name}</span>
                        <i>{projects.map((p, n) => <b key={p.slug} data-on={n < r.used.length || undefined} />)}</i>
                        <em>{r.used.length}</em>
                      </span>
                    ))}
                  </span>
                  <Foot />
                  <i className="tcg-foil" />
                  <i className="tcg-glare" />
                </span>
                <span className="tcg-face tcg-back">
                  <img src={asset('/images/card/back.webp')} alt="" className="tcg-frame" draggable={false} />
                  <span className="tcg-name">Signature Moves</span>
                  <span className="tcg-moves">
                    {card.moves.map((m) => (
                      <span key={m.name}>
                        <span><b>{m.name}</b>{m.text}</span>
                        {m.mark && <em>{m.mark}</em>}
                      </span>
                    ))}
                  </span>
                  <Foot />
                  <i className="tcg-foil" />
                  <i className="tcg-glare" />
                </span>
              </span>
            </button>
            <p className="text-center text-[0.9375rem]">
              <span className="pointer-coarse:hidden">Move to tilt. </span>Drag to turn. <span className="pointer-coarse:hidden">Click</span>
              <span className="hidden pointer-coarse:inline">Tap</span> to flip.
            </p>
            <p ref={say} aria-live="polite" className="sr-only" />
            <p id="card-text" className="sr-only">
              {`${site.name}. Projects using each skill, out of ${projects.length}: ${card.rows.map((r) => `${r.name} ${r.used.length}`).join(', ')}. ${card.moves.map((m) => `${m.name}: ${m.text}${m.mark ? ` Placed ${m.mark}.` : ''}`).join(' ')} ${card.foot.map((f) => `${f.label} ${f.value}`).join(', ')}.`}
            </p>
          </div>
        </>
      )}
    </dialog>
  )
}

function Foot() {
  return (
    <span className="tcg-foot">
      {card.foot.map((f) => <span key={f.label}><small>{f.label}</small> {f.value}</span>)}
    </span>
  )
}
