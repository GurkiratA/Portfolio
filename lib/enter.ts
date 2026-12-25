/** Going into a locker: the page zooms into it, and the project's page is on the other side. */

let there: (() => void) | undefined

/** The page template calls this once the next page is up. */
export const arrived = () => {
  there?.()
  there = undefined
}

/** `go` starts the navigation. Without view transitions, or with reduced motion, that is all that happens. */
export function goInto(box: Element, go: () => void) {
  const html = document.documentElement
  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return go()
  const r = box.getBoundingClientRect()
  html.style.setProperty('--into-x', `${r.left + r.width / 2}px`)
  html.style.setProperty('--into-y', `${r.top + r.height / 2}px`)
  html.style.setProperty('--into', String(Math.min(9, 1.1 * Math.max(window.innerWidth / r.width, window.innerHeight / r.height))))
  html.dataset.going = ''
  const move = document.startViewTransition(() => new Promise<void>((done) => {
    // Rendering is on hold in here, so a frame would never come. The page itself is usually loaded already, and a slow one isn't waited for long.
    there = () => setTimeout(done, 30)
    setTimeout(done, 1200)
    go()
  }))
  move.ready.catch(() => {})
  move.finished.catch(() => {}).finally(() => { delete html.dataset.going })
}
