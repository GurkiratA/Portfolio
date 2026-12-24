'use client'

import { useEffect, useRef } from 'react'
import { isDay } from '@/lib/match'
import { Football } from './Football'

/** Half the ball's width, and where it sits beside the arrow, in CSS pixels. */
const R = 10
const BESIDE = { x: 17, y: 21 }
/** Seconds a point of the trail lasts. */
const LAST = 0.34

/**
 * A football dribbled at the mouse pointer, with the streak TV draws behind a shot. A click kicks it.
 * The arrow itself stays, so aiming is no harder. Mouse only, and not with reduced motion.
 */
export function Cursor() {
  const sheet = useRef<HTMLCanvasElement>(null)
  const ball = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = sheet.current
    const at = ball.current
    const c = canvas?.getContext('2d')
    if (!canvas || !at || !c) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mouse = { x: 0, y: 0 }
    const b = { x: 0, y: 0, vx: 0, vy: 0, turn: 0, size: 0 }
    let want = 0
    let trail: { x: number; y: number; t: number }[] = []
    let rings: { x: number; y: number; t: number }[] = []
    let bits: { x: number; y: number; vx: number; vy: number; t: number; ink: number }[] = []
    let loose = 0
    let frame = 0
    let then = 0

    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(window.innerWidth * dpr)
      canvas.height = Math.round(window.innerHeight * dpr)
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const run = (ms: number) => {
      const now = ms / 1000
      const dt = Math.min(0.033, Math.max(0.001, now - then))
      then = now
      // The ball is on a soft lead. Just after a kick the lead is slack, and it flies.
      const pull = now < loose ? 60 : 330
      const drag = now < loose ? 5 : 25
      b.vx += ((mouse.x + BESIDE.x - b.x) * pull - b.vx * drag) * dt
      b.vy += ((mouse.y + BESIDE.y - b.y) * pull - b.vy * drag) * dt
      b.x += b.vx * dt
      b.y += b.vy * dt
      b.turn += ((b.vx + b.vy * 0.35) * dt) / R
      b.size += (want - b.size) * (1 - Math.exp(-16 * dt))
      at.style.transform = `translate(${(b.x - R).toFixed(1)}px, ${(b.y - R).toFixed(1)}px) rotate(${b.turn.toFixed(3)}rad) scale(${b.size.toFixed(3)})`

      const speed = Math.hypot(b.vx, b.vy)
      if (speed > 40 && b.size > 0.3) trail.push({ x: b.x, y: b.y, t: now })
      trail = trail.filter((p) => now - p.t < LAST)
      rings = rings.filter((p) => now - p.t < 0.55)
      bits = bits.filter((p) => now - p.t < 0.6)

      c.clearRect(0, 0, window.innerWidth, window.innerHeight)
      const day = isDay()
      const blue = day ? '21 87 224' : '94 164 255'
      const chalk = day ? '7 20 54' : '240 246 255'
      c.lineCap = 'butt'
      for (let i = 1; i < trail.length; i++) {
        const [p, q] = [trail[i - 1]!, trail[i]!]
        const left = 1 - (now - q.t) / LAST
        for (const [ink, wide, fade] of [[blue, 15, 0.16], [blue, 7, 0.4], [chalk, 2, 0.7]] as const) {
          c.strokeStyle = `rgb(${ink} / ${(left * left * fade).toFixed(3)})`
          c.lineWidth = Math.max(0.5, wide * left)
          c.beginPath()
          c.moveTo(p.x, p.y)
          c.lineTo(q.x, q.y)
          c.stroke()
        }
      }
      for (const p of rings) {
        const k = (now - p.t) / 0.55
        c.strokeStyle = `rgb(${chalk} / ${((1 - k) * 0.8).toFixed(3)})`
        c.lineWidth = 2.5 * (1 - k) + 0.5
        c.beginPath()
        c.arc(p.x, p.y, 6 + 34 * (1 - (1 - k) ** 3), 0, Math.PI * 2)
        c.stroke()
      }
      for (const p of bits) {
        const k = (now - p.t) / 0.6
        p.vy += 900 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        c.fillStyle = `rgb(${p.ink === 2 ? '226 55 74' : p.ink ? blue : chalk} / ${(1 - k).toFixed(3)})`
        c.beginPath()
        c.arc(p.x, p.y, 2.4 * (1 - k * 0.6), 0, Math.PI * 2)
        c.fill()
      }

      const near = Math.hypot(mouse.x + BESIDE.x - b.x, mouse.y + BESIDE.y - b.y) < 0.4 && speed < 4
      const rest = near && Math.abs(want - b.size) < 0.01 && !trail.length && !rings.length && !bits.length
      frame = rest ? 0 : requestAnimationFrame(run)
    }
    const wake = () => {
      if (frame) return
      then = performance.now() / 1000
      frame = requestAnimationFrame(run)
    }
    const off = () => calm.matches || !fine.matches
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || off()) return
      mouse.x = e.clientX
      mouse.y = e.clientY
      if (b.size < 0.02) Object.assign(b, { x: mouse.x + BESIDE.x, y: mouse.y + BESIDE.y, vx: 0, vy: 0 })
      const over = e.target instanceof Element ? e.target : null
      // Out of the way of typing and of the ball on the rope. Bigger over anything that can be pressed.
      want = over?.closest('input, textarea, .cord-ball') ? 0 : over?.closest('a, button, [role="switch"], summary') ? 1.5 : 1
      wake()
    }
    const press = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || off()) return
      const now = performance.now() / 1000
      rings.push({ x: e.clientX, y: e.clientY, t: now })
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + Math.random() * 0.4
        const v = 90 + Math.random() * 170
        bits.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, t: now, ink: i % 3 })
      }
      b.vx += 520
      b.vy -= 760
      loose = now + 0.22
      wake()
    }
    const leave = () => {
      want = 0
      wake()
    }
    fit()
    window.addEventListener('resize', fit)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', press, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', fit)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', press)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <div className="cursor" aria-hidden="true">
      <canvas ref={sheet} />
      <div ref={ball}><Football /></div>
    </div>
  )
}
