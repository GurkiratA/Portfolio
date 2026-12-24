'use client'

import { useEffect, useRef } from 'react'
import { asset, site } from '@/lib/site'

type Dab = { x: number; y: number; r: number; life: number }
/** Seconds for a dab of colour to fade once the pointer has moved on. */
const FADE = 1.1

/**
 * The photo is black and white. The pointer paints its real colour back in, and
 * the paint fades behind it. The file itself is in colour: a filter takes it out.
 */
export function Portrait() {
  const photo = useRef<HTMLImageElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const img = photo.current!
    const top = canvas.current!
    const button = top.parentElement!
    const ctx = top.getContext('2d')
    // The paint is soft, so it can be a quarter of the size.
    const paint = document.createElement('canvas').getContext('2d')
    if (!ctx || !paint) return
    const [W, H] = [top.width, top.height]
    paint.canvas.width = W / 4
    paint.canvas.height = H / 4
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')

    let dabs: Dab[] = []
    let brush: { x: number; y: number } | null = null
    let size = 0
    let all = 0
    let wanted = 0
    let frame = 0
    let then = 0

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - then) / 1000 || 0.016)
      then = now
      // Under the pointer the colour spreads, and stays as long as the pointer does.
      size += ((brush ? 1 : 0) - size) * (1 - Math.exp(-7 * dt))
      if (brush) dabs.push({ ...brush, r: W * 0.36 * size, life: 1 })
      for (const d of dabs) d.life -= dt / FADE
      dabs = dabs.filter((d) => d.life > 0)
      all += Math.sign(wanted - all) * Math.min(Math.abs(wanted - all), dt / 0.35)

      paint.setTransform(1, 0, 0, 1, 0, 0)
      paint.globalAlpha = 1
      paint.clearRect(0, 0, W, H)
      paint.setTransform(0.25, 0, 0, 0.25, 0, 0)
      // Lighten keeps the strongest dab at each point, so overlapping ones don't harden the edge.
      paint.globalCompositeOperation = 'lighten'
      for (const d of dabs) {
        const r = d.r * (0.55 + 0.45 * d.life)
        const soft = paint.createRadialGradient(d.x, d.y, 0, d.x, d.y, Math.max(1, r))
        const a = Math.min(1, d.life * 1.6)
        soft.addColorStop(0, `rgb(255 255 255 / ${a})`)
        soft.addColorStop(0.6, `rgb(255 255 255 / ${a * 0.92})`)
        soft.addColorStop(1, 'rgb(255 255 255 / 0)')
        paint.fillStyle = soft
        paint.fillRect(d.x - r, d.y - r, r * 2, r * 2)
      }
      paint.globalCompositeOperation = 'source-over'
      if (all > 0) {
        paint.fillStyle = `rgb(255 255 255 / ${all})`
        paint.fillRect(0, 0, W, H)
      }
      ctx.globalCompositeOperation = 'copy'
      ctx.drawImage(paint.canvas, 0, 0, W, H)
      ctx.globalCompositeOperation = 'source-in'
      ctx.drawImage(img, 0, 0, W, H)
      frame = brush || dabs.length || all !== wanted ? requestAnimationFrame(draw) : 0
    }
    const wake = () => {
      if (frame || !img.complete || !img.naturalWidth) return
      then = performance.now()
      frame = requestAnimationFrame(draw)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (calm.matches) wanted = 1
      else {
        // The photo keeps its shape and stands on the bottom edge of the button.
        const box = top.getBoundingClientRect()
        const scale = Math.min(box.width / W, box.height / H)
        const to = { x: (e.clientX - box.x - (box.width - W * scale) / 2) / scale, y: (e.clientY - box.bottom + H * scale) / scale }
        // Fill in between, so a quick flick leaves a stroke and not dots.
        if (brush) {
          const far = Math.hypot(to.x - brush.x, to.y - brush.y)
          const steps = Math.min(12, Math.floor(far / (W * 0.07)))
          for (let i = 1; i < steps; i++) dabs.push({ x: brush.x + ((to.x - brush.x) * i) / steps, y: brush.y + ((to.y - brush.y) * i) / steps, r: W * 0.36 * size, life: 1 })
        }
        brush = to
      }
      wake()
    }
    const leave = () => {
      brush = null
      wanted = button.matches(':focus-visible') ? 1 : 0
      wake()
    }
    // From a keyboard, the whole photo turns.
    const focus = () => {
      if (button.matches(':focus-visible')) wanted = 1
      wake()
    }
    const blur = () => {
      wanted = 0
      wake()
    }
    button.addEventListener('pointermove', move)
    button.addEventListener('pointerleave', leave)
    button.addEventListener('focus', focus)
    button.addEventListener('blur', blur)
    return () => {
      cancelAnimationFrame(frame)
      button.removeEventListener('pointermove', move)
      button.removeEventListener('pointerleave', leave)
      button.removeEventListener('focus', focus)
      button.removeEventListener('blur', blur)
    }
  }, [])

  return (
    <>
      <img ref={photo} src={asset(site.portrait)} width={792} height={1400} alt={site.name} fetchPriority="high" draggable={false} />
      <canvas ref={canvas} width={792} height={1400} aria-hidden="true" />
    </>
  )
}
