'use client'

import { Children, useEffect, useRef, type ReactNode } from 'react'

const clamp = (x: number) => Math.min(1, Math.max(0, x))

/**
 * Tactics boards in a stack. Each one stops under the header, and the next slides up over it.
 * One that is taller than the window scrolls to its end first. Without a script they are plain boards, one below the other.
 */
export function Boards({ children }: { children: ReactNode }) {
  const stack = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = stack.current!
    const slots = [...el.children] as HTMLElement[]
    let stops: number[] = []
    let heights: number[] = []
    let frame = 0

    const look = () => {
      frame = 0
      const tops = slots.map((s) => s.getBoundingClientRect().top)
      // How far each board has slid over the ones before it.
      const over = tops.map((top, i) => clamp(1 - (top - stops[i]) / heights[i]))
      slots.forEach((s, i) => {
        const on = over.slice(i + 1).reduce((sum, x) => sum + x, 0)
        s.style.setProperty('--under', on.toFixed(3))
        // A shorter board on top: the longer one ends where it does, and doesn't stick out below.
        const ends = tops[i] + heights[i]
        const spare = Math.max(0, ...tops.slice(i + 1).map((top, k) => (top < ends ? ends - top - heights[i + 1 + k] : 0)))
        s.style.setProperty('--cut', spare ? `${Math.round(spare + 24)}px` : '-4rem')
        if (tops[i] < innerHeight * 0.6) s.dataset.seen = ''
      })
    }
    const wake = () => { frame ||= requestAnimationFrame(look) }
    const measure = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
      heights = slots.map((s) => s.offsetHeight)
      stops = []
      heights.forEach((h, i) => {
        const room = innerHeight - h - rem
        // Each a little lower than the last, so the edges show. One that doesn't fit stops when its end is in view.
        stops[i] = room < 4.5 * rem ? room : Math.max(4.5 * rem, Math.min(room, (5 + i * 0.75) * rem, (stops[i - 1] ?? Infinity) + 0.75 * rem))
      })
      slots.forEach((s, i) => s.style.setProperty('--stop', `${stops[i]}px`))
      // Room for boards that are longer than the last one, so the end of the stack doesn't push them up from behind it.
      const ends = heights.map((h, i) => h + stops[i])
      el.style.setProperty('--hang', `${Math.max(...ends) - ends[ends.length - 1]}px`)
      wake()
    }
    // A link on a board that is covered: bring the board back when the keyboard reaches it.
    const uncover = (e: FocusEvent) => {
      const i = slots.findIndex((s) => s.contains(e.target as Node))
      if (i < 0 || Number(slots[i].style.getPropertyValue('--under')) < 0.05) return
      const gap = parseFloat(getComputedStyle(el).rowGap)
      const above = heights.slice(0, i).reduce((sum, h) => sum + h + gap, 0)
      scrollTo({ top: scrollY + el.getBoundingClientRect().top + above - stops[i], behavior: 'instant' })
    }

    el.dataset.live = ''
    measure()
    const size = new ResizeObserver(measure)
    slots.forEach((s) => size.observe(s))
    addEventListener('scroll', wake, { passive: true })
    addEventListener('resize', measure)
    el.addEventListener('focusin', uncover)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      removeEventListener('scroll', wake)
      removeEventListener('resize', measure)
      el.removeEventListener('focusin', uncover)
    }
  }, [])

  return (
    <div ref={stack} className="boards">
      {Children.map(children, (board) => <div className="boards-slot">{board}</div>)}
    </div>
  )
}
