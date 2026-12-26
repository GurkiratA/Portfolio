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
  // Straight at the dark part, right of the turned shirt, until it is all there is.
  const r = box.getBoundingClientRect()
  const [x, y] = [r.left + r.width * 0.65, r.top + r.height * 0.52]
  html.style.setProperty('--into-x', `${x}px`)
  html.style.setProperty('--into-y', `${y}px`)
  html.style.setProperty('--into-by', `${window.innerWidth / 2 - x}px ${window.innerHeight / 2 - y}px`)
  html.style.setProperty('--into', String(Math.max(window.innerWidth / (r.width * 0.5), window.innerHeight / (r.height * 0.7))))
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
