'use client'

import { useEffect, useRef } from 'react'
import { isDay } from '@/lib/match'
import { Football } from './Football'

/** Half the ball's width, in CSS pixels. Its centre is the point that clicks. */
const R = 12
/** Where the browser's own pointer is better: a text cursor for typing, a hand for the rope. */
const OWN = 'input, textarea, .cord-ball'
const PRESS = 'a, button, [role="switch"], summary, label'
/** Seconds a point of the trail lasts. */
const LAST = 0.34

/**
 * The mouse pointer is a football, with the streak TV draws behind a shot. It rolls as it moves, a ring
 * closes round it over anything that can be pressed, and a click kicks up sparks. It is placed the moment
 * the mouse reports, so it never trails the hand. Mouse only, and the plain arrow with reduced motion.
 */
export function Cursor() {
  const box = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLCanvasElement>(null)
  const ball = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = sheet.current
    const at = ball.current
    const c = canvas?.getContext('2d')
    const top = box.current
    // Without popovers the ball would be stuck behind an open dialog, so the arrow stays.
    if (!canvas || !at || !c || !top?.showPopover) return
    const html = document.documentElement
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mouse = { x: 0, y: 0 }
    // `size` and `ring` follow their targets on a spring, so a click makes the ball bounce.
    const b = { turn: 0, spin: 0, size: 0, grow: 0, ring: 0 }
    let want = 0
    let press = 0
    let stale = false
    let over: Element | null = null
    let trail: { x: number; y: number; t: number }[] = []
    let rings: { x: number; y: number; t: number }[] = []
    let bits: { x: number; y: number; vx: number; vy: number; t: number; ink: number }[] = []
    let frame = 0
    let then = 0

    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      // Its own size, because the window's includes the scrollbar.
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const run = (ms: number) => {
      const now = ms / 1000
      const dt = Math.min(0.033, Math.max(0.001, now - then))
      then = now
      if (stale) look(document.elementFromPoint(mouse.x, mouse.y))
      stale = false
      // An open dialog sits above the page. Showing the ball again puts it above the dialog.
      const dialog = document.querySelector('dialog[open]')
      if (dialog !== over) {
        over = dialog
        top.hidePopover()
        top.showPopover()
      }
      b.grow += ((want - b.size) * 420 - b.grow * 24) * dt
      b.size = Math.max(0, b.size + b.grow * dt)
      b.ring += (press - b.ring) * (1 - Math.exp(-18 * dt))
      b.spin *= Math.exp(-5 * dt)
      b.turn += b.spin * dt
      place()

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
        const left = 1 - Math.max(0, now - q.t) / LAST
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
        // A late frame can carry a time from before the click.
        const k = Math.max(0, now - p.t) / 0.55
        c.strokeStyle = `rgb(${chalk} / ${((1 - k) * 0.8).toFixed(3)})`
        c.lineWidth = 2.5 * (1 - k) + 0.5
        c.beginPath()
        c.arc(p.x, p.y, 6 + 34 * (1 - (1 - k) ** 3), 0, Math.PI * 2)
        c.stroke()
      }
      for (const p of bits) {
        const k = Math.max(0, now - p.t) / 0.6
        p.vy += 900 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        c.fillStyle = `rgb(${p.ink === 2 ? '226 55 74' : p.ink ? blue : chalk} / ${(1 - k).toFixed(3)})`
        c.beginPath()
        c.arc(p.x, p.y, 2.4 * (1 - k * 0.6), 0, Math.PI * 2)
        c.fill()
      }

      if (b.ring > 0.02) {
        c.strokeStyle = `rgb(${blue} / ${(b.ring * 0.95).toFixed(3)})`
        c.lineWidth = 2
        c.beginPath()
        c.arc(mouse.x, mouse.y, R + 6 + 12 * (1 - b.ring), 0, Math.PI * 2)
        c.stroke()
      }

      const rest = Math.abs(want - b.size) < 0.01 && Math.abs(b.grow) < 0.05 && Math.abs(press - b.ring) < 0.01 && Math.abs(b.spin) < 0.1 && !trail.length && !rings.length && !bits.length
      frame = rest ? 0 : requestAnimationFrame(run)
    }
    const wake = () => {
      if (frame) return
      then = performance.now() / 1000
      frame = requestAnimationFrame(run)
    }
    const off = () => calm.matches || !fine.matches
    const place = () => {
      at.style.transform = `translate(${mouse.x - R}px, ${mouse.y - R}px) rotate(${b.turn.toFixed(3)}rad) scale(${b.size.toFixed(3)})`
    }
    const look = (e: Element | null) => {
      want = e?.closest(OWN) ? 0 : 1
      press = want && e?.closest(PRESS) ? 1 : 0
    }
    const show = (on: boolean) => {
      if (on) html.dataset.ball = ''
      else delete html.dataset.ball
      if (!on) want = press = 0
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || off()) return show(false)
      const [dx, dy] = [e.clientX - mouse.x, e.clientY - mouse.y]
      if (!('ball' in html.dataset)) {
        show(true)
        trail = []
      } else {
        b.turn += (dx + dy * 0.35) / R
        if (Math.hypot(dx, dy) > 1.5 && want) trail.push({ x: e.clientX, y: e.clientY, t: performance.now() / 1000 })
      }
      mouse.x = e.clientX
      mouse.y = e.clientY
      look(e.target instanceof Element ? e.target : null)
      place()
      wake()
    }
    const kick = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || off()) return leave()
      const now = performance.now() / 1000
      rings.push({ x: e.clientX, y: e.clientY, t: now })
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + Math.random() * 0.4
        const v = 90 + Math.random() * 170
        bits.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, t: now, ink: i % 3 })
      }
      b.grow -= 11
      b.spin = 26
      wake()
    }
    // The page can move, or change, under a mouse that is still.
    const shift = () => {
      if (!('ball' in html.dataset)) return
      stale = true
      wake()
    }
    const leave = () => {
      show(false)
      wake()
    }
    top.showPopover()
    fit()
    // The scrollbar comes and goes with dialogs, which no resize event reports.
    const sized = new ResizeObserver(() => {
      fit()
      wake()
    })
    sized.observe(canvas)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', kick, { passive: true })
    window.addEventListener('click', shift)
    window.addEventListener('scroll', shift, { passive: true, capture: true })
    html.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      show(false)
      sized.disconnect()
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', kick)
      window.removeEventListener('click', shift)
      window.removeEventListener('scroll', shift, { capture: true })
      html.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <div ref={box} popover="manual" className="cursor" aria-hidden="true">
      <canvas ref={sheet} />
      <div ref={ball}><Football /></div>
    </div>
  )
}
