import { useEffect, useSyncExternalStore } from 'react'
import { asset } from './site'

const COUNTED = 'visit-counted'
const watching = new Set<() => void>()
let count: number | null = null
let asked = false

function ask() {
  if (asked || !process.env.NEXT_PUBLIC_VISITS) return
  asked = true
  // This browser remembers that it was counted. The server also checks, for when the note is gone.
  let seen = false
  try {
    seen = !!localStorage.getItem(COUNTED)
  } catch {}
  fetch(asset('/api/visits/'), { method: seen || navigator.webdriver ? 'GET' : 'POST' })
    .then((r) => (r.ok ? r.json() : null))
    .then((d: { count: number | null; counted: boolean } | null) => {
      if (d?.count) {
        count = d.count
        watching.forEach((tell) => tell())
      }
      if (d?.counted) localStorage.setItem(COUNTED, '1')
    })
    .catch(() => {})
}

/** How many different people have been here, or null until there is a real number. Asked for once, however many places show it. */
export function useVisits() {
  useEffect(ask, [])
  return useSyncExternalStore((tell) => (watching.add(tell), () => void watching.delete(tell)), () => count, () => null)
}
