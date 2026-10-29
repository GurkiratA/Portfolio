'use client'

import { useEffect, useRef } from 'react'

type Node = { x: number; y: number; vx: number; vy: number; r: number; hue: 0 | 1 | 2; pulse: number }
type Glyph = { x: number; y: number; vy: number; char: string; alpha: number; size: number }

const COLORS = ['0,243,255', '157,92,255', '0,255,102'] as const
const GLYPHS = ['∑', 'λ', '∂', 'σ', 'μ', '∇', 'θ', '{ }', '0', '1', 'f(x)', 'π', '≈', '→', 'β', 'ŷ', '01', '</>']
const LINK_DIST = 140
const MOUSE_DIST = 190

/**
 * Full-screen canvas behind the page: drifting neuron nodes that wire up with
 * synapse lines when near each other, glow toward the cursor, and float
 * faint math/code glyphs. Draws a single still frame under reduced motion
 * and pauses while the tab is hidden.
 */
export default function NeuralBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mouse = { x: -9999, y: -9999, active: false }
    let width = 0
    let height = 0
    let nodes: Node[] = []
    let glyphs: Glyph[] = []
    let frame = 0
    let raf = 0
    let running = true

    const makeGlyph = (anywhere: boolean): Glyph => ({
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : height + 20,
      vy: -(0.12 + Math.random() * 0.25),
      char: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
      alpha: 0.05 + Math.random() * 0.1,
      size: 11 + Math.random() * 8,
    })

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Density scales with screen area, capped so phones stay cheap.
      const count = Math.min(140, Math.max(36, Math.floor((width * height) / 11000)))
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: 1 + Math.random() * 1.8,
        hue: (Math.random() < 0.62 ? 0 : Math.random() < 0.7 ? 1 : 2) as Node['hue'],
        pulse: Math.random() * Math.PI * 2,
      }))
      const glyphCount = width < 640 ? 8 : 18
      glyphs = Array.from({ length: glyphCount }, () => makeGlyph(true))
    }

    const draw = () => {
      frame++
      ctx.clearRect(0, 0, width, height)

      // Floating math / code glyphs.
      ctx.textAlign = 'center'
      for (const g of glyphs) {
        if (!reduceMotion) g.y += g.vy
        if (g.y < -30) Object.assign(g, makeGlyph(false))
        ctx.font = `${g.size}px ui-monospace, monospace`
        ctx.fillStyle = `rgba(0,243,255,${g.alpha})`
        ctx.fillText(g.char, g.x, g.y)
      }

      // Move nodes; the cursor gently pulls nearby nodes toward it.
      for (const n of nodes) {
        if (!reduceMotion) {
          if (mouse.active) {
            const dx = mouse.x - n.x
            const dy = mouse.y - n.y
            const d2 = dx * dx + dy * dy
            if (d2 < MOUSE_DIST * MOUSE_DIST && d2 > 400) {
              const f = 0.00006 * (1 - Math.sqrt(d2) / MOUSE_DIST)
              n.vx += dx * f
              n.vy += dy * f
            }
          }
          n.vx *= 0.995
          n.vy *= 0.995
          // Keep a minimum drift so the field never freezes.
          const speed = Math.hypot(n.vx, n.vy)
          if (speed < 0.08) {
            n.vx += (Math.random() - 0.5) * 0.02
            n.vy += (Math.random() - 0.5) * 0.02
          } else if (speed > 0.9) {
            n.vx *= 0.9
            n.vy *= 0.9
          }
          n.x += n.vx
          n.y += n.vy
          if (n.x < -20) n.x = width + 20
          else if (n.x > width + 20) n.x = -20
          if (n.y < -20) n.y = height + 20
          else if (n.y > height + 20) n.y = -20
        }
      }

      // Synapses between neighbouring nodes.
      ctx.lineWidth = 0.8
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const d2 = dx * dx + dy * dy
          if (d2 < LINK_DIST * LINK_DIST) {
            const alpha = (1 - Math.sqrt(d2) / LINK_DIST) * 0.22
            ctx.strokeStyle = `rgba(${COLORS[a.hue]},${alpha})`
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }

      // Brighter links from the cursor, like a neuron firing.
      if (mouse.active) {
        ctx.lineWidth = 1
        for (const n of nodes) {
          const d = Math.hypot(mouse.x - n.x, mouse.y - n.y)
          if (d < MOUSE_DIST) {
            const alpha = (1 - d / MOUSE_DIST) * 0.55
            const grad = ctx.createLinearGradient(mouse.x, mouse.y, n.x, n.y)
            grad.addColorStop(0, `rgba(0,243,255,${alpha})`)
            grad.addColorStop(1, `rgba(157,92,255,${alpha * 0.6})`)
            ctx.strokeStyle = grad
            ctx.beginPath()
            ctx.moveTo(mouse.x, mouse.y)
            ctx.lineTo(n.x, n.y)
            ctx.stroke()
          }
        }
      }

      // Nodes with a soft pulsing glow.
      for (const n of nodes) {
        const pulse = reduceMotion ? 0.7 : 0.55 + 0.45 * Math.sin(frame * 0.03 + n.pulse)
        const near = mouse.active && Math.hypot(mouse.x - n.x, mouse.y - n.y) < MOUSE_DIST
        const r = n.r * (near ? 1.6 : 1)
        ctx.fillStyle = `rgba(${COLORS[n.hue]},${0.12 * pulse})`
        ctx.beginPath()
        ctx.arc(n.x, n.y, r * 4, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = `rgba(${COLORS[n.hue]},${0.55 + 0.4 * pulse})`
        ctx.beginPath()
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const loop = () => {
      if (!running) return
      draw()
      raf = requestAnimationFrame(loop)
    }

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      mouse.active = true
    }
    const onLeave = () => {
      mouse.active = false
    }
    const onVisibility = () => {
      if (reduceMotion) return
      if (document.hidden) {
        running = false
        cancelAnimationFrame(raf)
      } else if (!running) {
        running = true
        raf = requestAnimationFrame(loop)
      }
    }
    let resizeTimer: ReturnType<typeof setTimeout>
    const onResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        resize()
        if (reduceMotion) draw()
      }, 150)
    }

    resize()
    if (reduceMotion) draw()
    else raf = requestAnimationFrame(loop)

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    window.addEventListener('blur', onLeave)
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      running = false
      cancelAnimationFrame(raf)
      clearTimeout(resizeTimer)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_20%_0%,rgba(112,0,255,0.16),transparent_60%),radial-gradient(ellipse_60%_50%_at_90%_30%,rgba(0,243,255,0.09),transparent_60%),radial-gradient(ellipse_70%_50%_at_50%_110%,rgba(0,255,102,0.06),transparent_60%)]" />
      <div className="grid-overlay absolute inset-0" />
      <canvas ref={canvasRef} className="absolute inset-0" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(8,9,11,0.7)_100%)]" />
    </div>
  )
}
