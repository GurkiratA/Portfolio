import { useSyncExternalStore } from 'react'
import { stage } from './stage'

/** Kick-off time: a day match (light), which every visitor starts with, or a night match (dark). Kept on the html element and remembered. */
const watching = new Set<() => void>()
export const isDay = () => typeof document !== 'undefined' && document.documentElement.dataset.match === 'day'

/** The colour of the browser's own bar on a phone. */
export const tint = () => document.querySelector('meta[name=theme-color]')?.setAttribute('content', isDay() ? '#1a2cb8' : '#050b1d')

/** The pictures of the other match, fetched ahead so that they are there when it starts. */
const fetched = new Map<string, HTMLImageElement>()
export function warm() {
  const stand = document.querySelector<HTMLElement>('.ground-stand')?.style
  const urls = [
    ...[...document.querySelectorAll<HTMLImageElement>('.stage-still')].map((img) => img.src),
    ...['--stand', '--stand-day'].map((name) => stand?.getPropertyValue(name).match(/url\(["']?([^"')]+)/)?.[1]),
  ]
  for (const url of urls) {
    if (!url || fetched.has(url)) continue
    const img = new Image()
    img.src = url
    fetched.set(url, img)
  }
}

/** What the visitor is reading: the first piece of the page past the upper third of the screen. */
function reading() {
  // What is pinned to the screen says nothing about where the page is.
  const pinned = (el: Element | null): boolean => !!el && (/sticky|fixed/.test(getComputedStyle(el).position) || pinned(el.parentElement))
  if (window.scrollY < 1) return null
  for (const el of document.querySelectorAll('main :is(h2, h3, p, li, figure, label, a, button), footer a')) {
    const box = el.getBoundingClientRect()
    // The certificates that are folded away have a place too, but nobody is reading them.
    if (box.height && box.top > window.innerHeight * 0.35 && box.top < window.innerHeight && el.checkVisibility?.() !== false && !pinned(el)) return { el, top: box.top }
  }
  return null
}

function change() {
  const day = !isDay()
  const at = reading()
  if (day) document.documentElement.dataset.match = 'day'
  else delete document.documentElement.dataset.match
  // Headings are a little taller by day. The page is moved by as much, so the words being read stay where they are.
  const by = at ? at.el.getBoundingClientRect().top - at.top : 0
  if (Math.abs(by) > 0.5) window.scrollBy({ top: by, behavior: 'instant' })
  tint()
  try {
    localStorage.setItem('kick-off', day ? 'day' : 'night')
  } catch {}
  stage.wake()
  watching.forEach((tell) => tell())
}

/** The middle of something on the screen. */
export function middle(el: Element) {
  const box = el.getBoundingClientRect()
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

let busy = false
let again = false

/** Change the match. The new light spreads over the page from `from`, a place on the screen: the ball. */
export function flip(from = { x: window.innerWidth / 2, y: 0 }) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return change()
  // Pulled again before the light has spread: that one follows when this one is done.
  if (busy) return void (again = !again)
  const html = document.documentElement
  busy = true
  const done = () => {
    delete html.dataset.turning
    busy = false
    if (!again) return
    again = false
    flip(from)
  }
  if (!document.startViewTransition) {
    // The lights go down, and come up on the other match.
    html.dataset.turning = 'down'
    setTimeout(() => {
      change()
      html.dataset.turning = 'up'
      setTimeout(done, 420)
    }, 260)
    return
  }
  // From the nearest edge, if the ball itself has been scrolled out of sight.
  const [x, y] = [Math.max(0, Math.min(window.innerWidth, from.x)), Math.max(0, Math.min(window.innerHeight, from.y))]
  const far = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  html.style.setProperty('--from-x', `${x.toFixed(0)}px`)
  html.style.setProperty('--from-y', `${y.toFixed(0)}px`)
  html.style.setProperty('--far', `${far.toFixed(0)}px`)
  html.dataset.turning = 'sweep'
  const sweep = document.startViewTransition(change)
  // Skipped, as in a tab that is out of sight: the match has changed all the same.
  sweep.ready.catch(() => {})
  sweep.finished.then(done, done)
}

export function useMatch() {
  const day = useSyncExternalStore((tell) => (watching.add(tell), () => void watching.delete(tell)), isDay, () => true)
  return day
}
