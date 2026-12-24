'use client'

import { useEffect, useRef } from 'react'
import { flip, middle, useMatch, warm } from '@/lib/match'
import { Football } from './Football'

const POINTS = 11
/** How far down the ball has to come, in pixels, before the match changes. */
const PULL = 26
const STRETCH = 160
/** A mouse this close, in pixels, draws the ball toward it. The rope gives a little to let it. */
const NEAR = 280
const GIVE = 110
/** From the knot, where the rope ends, to the middle of the ball. */
const MIDDLE = 27
/** How hard it falls when the page opens, in pixels a second, each second. */
const FALL = 3200

/** A football in a net, hung on a rope. Pull it down, or press it, to move the match between night and day. */
export function Cord() {
  const day = useMatch()
  const root = useRef<HTMLDivElement>(null)
  const outer = useRef<SVGPathElement>(null)
  const twist = useRef<SVGPathElement>(null)
  const ball = useRef<HTMLButtonElement>(null)
  const yank = useRef(() => {})

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    const wide = window.matchMedia('(min-width: 64rem)')
    // A short rope on a phone, where it hangs from under the menu bar.
    let from = 0
    let rest = 0
    let length = 0
    let speed = 0
    let hold: { x: number; y: number; dx: number; dy: number; far: boolean; from: { y: number; long: number } } | null = null
    let lure: { x: number; y: number } | null = null
    let tug = -1
    let quiet = 0
    let frame = 0
    let then = 0
    // How far above its place the whole of it still is, as it drops in.
    let above = 0
    let line: { x: number; y: number; px: number; py: number }[] = []

    const hang = () => {
      from = wide.matches ? 0 : 64
      rest = length = wide.matches ? Math.min(210, Math.max(150, window.innerHeight * 0.24)) : 58
      line = Array.from({ length: POINTS }, (_, i) => {
        const y = from + (rest * i) / (POINTS - 1)
        return { x: 0, y, px: 0, py: y }
      })
    }
    const draw = () => {
      const [a, b] = [line[POINTS - 2]!, line[POINTS - 1]!]
      let d = `M160 ${line[0]!.y}`
      for (let i = 1; i < POINTS - 1; i++) {
        const [p, q] = [line[i]!, line[i + 1]!]
        d += `Q${(160 + p.x).toFixed(1)} ${p.y.toFixed(1)} ${(160 + (p.x + q.x) / 2).toFixed(1)} ${((p.y + q.y) / 2).toFixed(1)}`
      }
      d += `L${(160 + b.x).toFixed(1)} ${b.y.toFixed(1)}`
      outer.current?.setAttribute('d', d)
      twist.current?.setAttribute('d', d)
      const lean = Math.atan2(a.x - b.x, b.y - a.y)
      if (!ball.current) return
      ball.current.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px) rotate(${lean.toFixed(3)}rad)`
      // The label stays level while the ball leans.
      ball.current.style.setProperty('--level', `${(-lean).toFixed(3)}rad`)
    }
    const turn = () => flip(middle(ball.current!))
    const step = (dt: number) => {
      if (above > 0) {
        speed += FALL * dt
        above -= speed * dt
        if (above <= 0) {
          // The rope runs out, and its give takes the fall. A short one has less of it.
          above = 0
          speed *= wide.matches ? 0.7 : 0.3
        }
        root.current!.style.translate = above ? `0 ${(-above).toFixed(1)}px` : ''
      }
      const end = line[POINTS - 1]!
      if (tug >= 0) {
        // Pressed, not pulled: something tugs it down once.
        const was = tug
        tug += dt
        length = rest + 40 * Math.sin(Math.min(1, tug / 0.2) * Math.PI * 0.5)
        if (was < 0.2 && tug >= 0.2) {
          turn()
          tug = -1
        }
      } else if (!hold && !above) {
        speed += ((rest - length) * 420 - speed * 13) * dt
        length += speed * dt
      }
      for (const p of line.slice(1)) {
        const [vx, vy] = [(p.x - p.px) * 0.983, (p.y - p.py) * 0.983]
        p.px = p.x
        p.py = p.y
        p.x += vx
        p.y += vy + 2400 * dt * dt
      }
      if (hold) {
        const [x, y] = [hold.x, hold.y - from]
        const far = Math.hypot(x, y)
        const keep = Math.min(1, (rest + STRETCH) / Math.max(1, far))
        length = Math.max(rest * 0.6, far * keep)
        speed = 0
        end.x = x * keep
        end.y = from + y * keep
      } else if (lure && tug < 0) {
        // Eased from where it was before gravity, so it glides over and stays.
        end.x = end.px + (lure.x - end.px) * 0.055
        end.y = end.py + (lure.y - end.py) * 0.055
        // Always taut, or the ball would turn over when it comes up to meet the mouse.
        length = Math.hypot(end.x, end.y - from)
        speed = 0
      }
      const link = length / (POINTS - 1)
      for (let n = 0; n < 14; n++)
        for (let i = 1; i < POINTS; i++) {
          const [p, q] = [line[i - 1]!, line[i]!]
          const [dx, dy] = [q.x - p.x, q.y - p.y]
          const d = Math.hypot(dx, dy) || 0.001
          const off = (d - link) / d
          // The top is tied, and the ball is far heavier than the rope.
          const [up, down] = i === 1 ? [0, 1] : i === POINTS - 1 ? (hold || (lure && tug < 0) ? [1, 0] : [0.88, 0.12]) : [0.5, 0.5]
          p.x += dx * off * up
          p.y += dy * off * up
          q.x -= dx * off * down
          q.y -= dy * off * down
        }
    }
    const run = (now: number) => {
      let left = Math.min(0.05, (now - then) / 1000)
      then = now
      while (left > 0) {
        step(1 / 120)
        left -= 1 / 120
      }
      draw()
      const end = line[POINTS - 1]!
      const settled = lure ? Math.hypot(end.x - lure.x, end.y - lure.y) < 0.3 : Math.abs(end.x) < 0.25 && Math.abs(length - rest) < 0.2
      const still = !hold && !above && tug < 0 && settled && Math.hypot(end.x - end.px, end.y - end.py) < 0.03
      quiet = still ? quiet + 1 : 0
      frame = quiet > 12 ? 0 : requestAnimationFrame(run)
    }
    const wake = () => {
      quiet = 0
      if (frame) return
      then = performance.now()
      frame = requestAnimationFrame(run)
    }
    const push = (x: number) => {
      if (calm.matches) return
      line[POINTS - 1]!.px -= x
      wake()
    }

    yank.current = () => {
      // There is no rope to tug before it has dropped in.
      if (calm.matches || above || !('in' in root.current!.dataset)) turn()
      else if (tug < 0) {
        tug = 0
        wake()
      }
    }

    const button = ball.current!
    const place = (e: PointerEvent) => {
      const r = root.current!.getBoundingClientRect()
      return { x: e.clientX - r.x, y: e.clientY - r.y }
    }
    let dragged = false
    const down = (e: PointerEvent) => {
      dragged = false
      warm()
      if (calm.matches || above || (e.pointerType === 'mouse' && e.button !== 0)) return
      const at = place(e)
      const end = line[POINTS - 1]!
      hold = { x: end.x, y: end.y, dx: at.x - end.x, dy: at.y - end.y, far: false, from: { y: end.y, long: Math.max(rest, Math.hypot(end.x, end.y - from)) } }
      button.setPointerCapture(e.pointerId)
      wake()
    }
    const move = (e: PointerEvent) => {
      if (!hold) return
      const at = place(e)
      const to = { x: at.x - hold.dx, y: at.y - hold.dy }
      if (!hold.far && Math.hypot(to.x - hold.x, to.y - hold.y) < 5) return
      hold = { ...hold, ...to, far: true }
      dragged = true
      wake()
    }
    const up = () => {
      if (!hold) return
      // Measured from the hand and not the drawing, so a quick pull counts between two frames.
      const pulled = hold.far && (Math.hypot(hold.x, hold.y - from) > hold.from.long + PULL || hold.y - hold.from.y > PULL + 8)
      hold = null
      if (pulled) turn()
      wake()
    }
    // The click that follows a drag is part of the drag.
    const click = () => {
      if (!dragged) yank.current()
      dragged = false
    }
    // The ball comes to meet the mouse, unless the mouse is on its way to something else that can be pressed.
    const near = (e: PointerEvent) => {
      if (hold || above || calm.matches || !wide.matches || e.pointerType !== 'mouse') return
      const at = place(e)
      const away = Math.hypot(at.x, at.y - rest - MIDDLE)
      const was = lure
      lure = null
      const busy = () => document.elementsFromPoint(e.clientX, e.clientY).some((el) => !button.contains(el) && el.closest('a, button, input, dialog, header'))
      if (away < NEAR && !busy()) {
        warm()
        // Fully under the mouse when close, and only leaning when further off.
        const t = Math.min(1, (NEAR - away) / (NEAR * 0.5))
        const pull = t * t * (3 - 2 * t)
        const [x, y] = [at.x * pull, Math.max(rest * 0.62, rest + (at.y - MIDDLE - rest) * pull)]
        const keep = Math.min(1, (rest + GIVE) / Math.max(1, Math.hypot(x, y)))
        lure = { x: x * keep, y: y * keep }
      }
      if (lure || was) wake()
    }
    const leave = () => {
      if (lure) wake()
      lure = null
    }
    const enter = (e: PointerEvent) => !hold && !lure && e.pointerType === 'mouse' && push(e.movementX < 0 ? -1.2 : 1.2)
    let last = window.scrollY
    const scroll = () => {
      const by = window.scrollY - last
      last = window.scrollY
      if (!hold && wide.matches && Math.abs(by) > 30) push(Math.max(-1, Math.min(1, by / 160)))
    }
    const size = () => {
      hang()
      draw()
      wake()
    }

    hang()
    draw()
    // Once the page is on view, after the intro where there is one, the ball drops in from above, bounces on the rope and swings.
    const html = document.documentElement
    let wait: ReturnType<typeof setTimeout>
    const drop = () => {
      if (html.dataset.intro && html.dataset.intro !== 'in') return
      opened.disconnect()
      wait = setTimeout(() => {
        root.current!.dataset.in = ''
        line.forEach((p, i) => (p.x = p.px = -Math.sin((i / (POINTS - 1)) * 1.2) * 40))
        above = from + rest + 80
        speed = 0
        root.current!.style.translate = `0 ${-above}px`
        draw()
        wake()
      }, 350)
    }
    const opened = new MutationObserver(drop)
    if (calm.matches) root.current!.dataset.in = ''
    else {
      opened.observe(html, { attributeFilter: ['data-intro'] })
      drop()
    }
    // The other match's pictures, once the page has everything it needs itself.
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    const early = saving ? undefined : setTimeout(warm, 5000)
    button.addEventListener('pointerdown', down)
    button.addEventListener('pointermove', move)
    button.addEventListener('pointerup', up)
    button.addEventListener('pointercancel', up)
    button.addEventListener('pointerenter', enter)
    button.addEventListener('click', click)
    window.addEventListener('pointermove', near, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', size)
    return () => {
      cancelAnimationFrame(frame)
      opened.disconnect()
      clearTimeout(wait)
      clearTimeout(early)
      button.removeEventListener('pointerdown', down)
      button.removeEventListener('pointermove', move)
      button.removeEventListener('pointerup', up)
      button.removeEventListener('pointercancel', up)
      button.removeEventListener('pointerenter', enter)
      button.removeEventListener('click', click)
      window.removeEventListener('pointermove', near)
      document.documentElement.removeEventListener('pointerleave', leave)
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', size)
    }
  }, [])

  return (
    <div ref={root} role="region" aria-label="Day or night" className="cord">
      <svg className="cord-rope" viewBox="0 0 320 480" aria-hidden="true">
        <path ref={outer} stroke="#d9cfb8" strokeWidth="4" />
        <path ref={twist} stroke="#8d7f63" strokeWidth="4" strokeDasharray="1.4 4.2" strokeLinecap="butt" />
      </svg>
      <button ref={ball} type="button" role="switch" aria-checked={day} aria-label="Day match (light mode)" className="cord-ball">
        <svg viewBox="-22 -5.6 44 54.4" aria-hidden="true">
          <Football x="-18.5" y="8.5" width="37" height="37" />
          {/* The net: gathered under a knot, crossing over the ball. */}
          <g fill="none" stroke="#f4f0e4" strokeWidth="1.1" strokeLinejoin="round">
            <path d="M0 0L-15 15.5M0 0L-7 9.4M0 0L7 9.4M0 0L15 15.5" />
            <path d="M-15 15.5L-7 9.4L0 14L7 9.4L15 15.5M-18.6 24L-15 15.5L-8 21L0 14L8 21L15 15.5L18.6 24M-18.8 31L-18.6 24L-8 21L-9 32L0 27L9 32L8 21L18.6 24L18.8 31M-8 21L0 27L8 21M-12.6 41L-18.8 31L-9 32L-6 43L0 38L6 43L9 32L18.8 31L12.6 41M-9 32L0 38L9 32M-12.6 41L-6 43L0 46L6 43L12.6 41" />
          </g>
          <path d="M-2.6 -2.4h5.2l1 4.2h-7.2z" fill="#c9bb99" stroke="#8d7f63" strokeWidth="0.7" />
        </svg>
        <span className="cord-tip" aria-hidden="true">{day ? 'Pull for a night match' : 'Pull for a day match'}</span>
      </button>
    </div>
  )
}
