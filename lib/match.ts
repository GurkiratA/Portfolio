import { useSyncExternalStore } from 'react'
import { stage } from './stage'

/** Kick-off time: a day match (light), which every visitor starts with, or a night match (dark). Kept on the html element and remembered. */
const watching = new Set<() => void>()
export const isDay = () => typeof document !== 'undefined' && document.documentElement.dataset.match === 'day'

let turning: ReturnType<typeof setTimeout>

/** The colour of the browser's own bar on a phone. */
export const tint = () => document.querySelector('meta[name=theme-color]')?.setAttribute('content', isDay() ? '#0b3fd9' : '#050b1d')

export function flip() {
  const day = !isDay()
  document.documentElement.dataset.turning = ''
  clearTimeout(turning)
  turning = setTimeout(() => delete document.documentElement.dataset.turning, 1300)
  if (day) document.documentElement.dataset.match = 'day'
  else delete document.documentElement.dataset.match
  tint()
  try {
    localStorage.setItem('kick-off', day ? 'day' : 'night')
  } catch {}
  stage.wake()
  watching.forEach((tell) => tell())
}

export function useMatch() {
  const day = useSyncExternalStore((tell) => (watching.add(tell), () => void watching.delete(tell)), isDay, () => true)
  return [day, flip] as const
}
