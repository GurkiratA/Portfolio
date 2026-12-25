'use client'

import { Children, useEffect, useRef, type ReactNode } from 'react'

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const root = () => parseFloat(getComputedStyle(document.documentElement).fontSize)

/** Scrolls to the board that `on` is part of. Its place in the page is counted, because a board that has stopped isn't there. */
export function bring(on: Element, behavior: ScrollBehavior = 'auto', start = true) {
  const slot = on.closest<HTMLElement>('.boards-slot')!
  const stack = slot.parentElement!
  const gap = parseFloat(getComputedStyle(stack).rowGap)
  let above = 0
  for (let s = slot.previousElementSibling; s; s = s.previousElementSibling) above += (s as HTMLElement).offsetHeight + gap
  const stop = parseFloat(slot.style.getPropertyValue(start ? '--at' : '--stop'))
  scrollTo({ top: scrollY + stack.getBoundingClientRect().top + above - stop, behavior })
}

/**
 * Tactics boards in a stack. Each one stops under the header, and the next slides up over it.
 * One that is taller than the window scrolls to its end first. Boards with a tab (`data-tab`) keep it in view the whole time.
 * Without a script they are plain boards, one below the other.
 */
export function Boards({ children }: { children: ReactNode }) {
  const stack = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = stack.current!
    const slots = [...el.children] as HTMLElement[]
    const tabs = slots.map((s) => s.querySelector<HTMLElement>('[data-tab]'))
    /** Where each one's top, or its tab, comes to rest. */
    let rests: number[] = []
    /** Where each one stops. That is higher up for one that is taller than the window. */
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
        // The rest of a tall page goes out of sight behind its tab, and not over the tabs above.
        const tab = tabs[i]
        if (!tab) return
        const past = Math.round(tab.getBoundingClientRect().top - tops[i])
        s.toggleAttribute('data-held', past > 0)
        s.style.setProperty('--past', past > 0 ? `${past}px` : '-4rem')
      })
    }
    const wake = () => { frame ||= requestAnimationFrame(look) }
    const measure = () => {
      const rem = root()
      heights = slots.map((s) => s.offsetHeight)
      // In a low window, such as a phone on its side, the tabs would leave no room to read.
      const step = tabs[0] && innerHeight > 34 * rem ? tabs[0].offsetHeight : 0
      stops = []
      rests = []
      heights.forEach((h, i) => {
        const room = innerHeight - h - rem
        if (tabs[i]) {
          rests[i] = 5 * rem + i * step
          stops[i] = Math.min(room, rests[i])
          return
        }
        // Each a little lower than the last, so its edge shows. One that doesn't fit stops when its end is in view.
        stops[i] = room < 4.5 * rem ? room : Math.max(4.5 * rem, Math.min(room, (5 + i * 0.75) * rem, (stops[i - 1] ?? Infinity) + 0.75 * rem))
        rests[i] = Math.max(4.5 * rem, stops[i])
      })
      slots.forEach((s, i) => { s.style.setProperty('--stop', `${stops[i]}px`); s.style.setProperty('--at', `${rests[i]}px`) })
      // Room for boards that are longer than the last one, so the end of the stack doesn't push them up from behind it.
      const ends = heights.map((h, i) => h + stops[i])
      const end = Math.max(...ends)
      el.style.setProperty('--hang', `${end - ends[ends.length - 1]}px`)
      // A sticky box lets go when its margin reaches the end of its parent. These margins make them all let go at once,
      // tabs too, so the stack leaves as one. The next box takes the same margin back, so nothing moves.
      slots.forEach((s, i) => {
        s.style.marginTop = i ? `${ends[i - 1] - end}px` : ''
        s.style.marginBottom = i < slots.length - 1 ? `${end - ends[i]}px` : ''
        if (tabs[i]) s.style.setProperty('--below', `${ends[i] - rests[i] - tabs[i].offsetHeight}px`)
      })
      wake()
    }
    // A link on a board that is covered: bring the board back when the keyboard reaches it.
    const uncover = (e: FocusEvent) => {
      const link = e.target as HTMLElement
      const i = slots.findIndex((s) => s.contains(link))
      if (i < 0 || Number(slots[i].style.getPropertyValue('--under')) < 0.05) return
      const down = link.getBoundingClientRect().bottom - slots[i].getBoundingClientRect().top
      bring(slots[i], 'instant', rests[i] + down < innerHeight - 24)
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
