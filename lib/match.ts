import { useSyncExternalStore } from 'react'
import { stage } from './stage'

/** Kick-off time: a night match (dark) or a day match (light). Kept on the html element and remembered. */
const watching = new Set<() => void>()
export const isDay = () => typeof document !== 'undefined' && document.documentElement.dataset.match === 'day'

let turning: ReturnType<typeof setTimeout>

export function flip() {
  const day = !isDay()
  document.documentElement.dataset.turning = ''
  clearTimeout(turning)
  turning = setTimeout(() => delete document.documentElement.dataset.turning, 1300)
  if (day) document.documentElement.dataset.match = 'day'
  else delete document.documentElement.dataset.match
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', day ? '#f1f6fc' : '#050b1d')
  try {
    localStorage.setItem('match', day ? 'day' : 'night')
  } catch {}
  stage.wake()
  watching.forEach((tell) => tell())
}

export function useMatch() {
  const day = useSyncExternalStore((tell) => (watching.add(tell), () => void watching.delete(tell)), isDay, () => false)
  return [day, flip] as const
}
