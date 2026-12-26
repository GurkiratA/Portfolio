'use client'

import { useEffect, useRef, useState } from 'react'

/** Five by seven dots a letter, one row to a number, the leftmost dot highest. */
const LETTERS: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31],
  H: [17, 17, 17, 31, 17, 17, 17], I: [14, 4, 4, 4, 4, 4, 14], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31], N: [17, 25, 21, 19, 17, 17, 17],
  O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], Y: [17, 17, 10, 4, 4, 4, 4],
}

const words = ['CS STUDENT', 'WEB DEVELOPER', 'SOCCER PLAYER', 'HACKATHON WINNER']
const WIDE = 16 * 6 + 1

/** Every lit dot of a word, in one path. */
const dots = (word: string) =>
  [...word].flatMap((letter, n) => (LETTERS[letter] ?? []).flatMap((row, y) => [0, 1, 2, 3, 4].filter((x) => row & (16 >> x)).map((x) => `M${n * 6 + x + 1.06} ${y + 1.5}a.44 .44 0 1 0 .88 0a.44 .44 0 1 0 -.88 0`))).join('')

/** What the board shows, one after the other, round and round. It waits while the mouse or the keyboard is on it, and a press shows the next. */
export function Sign() {
  const [at, setAt] = useState(0)
  const board = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Set again after every change, so a word that was asked for stays as long as the others.
    const timer = setInterval(() => {
      const el = board.current!
      // Nobody has seen it while the intro is still in front, or from further down the page.
      if (document.documentElement.dataset.intro || document.hidden || el.getBoundingClientRect().bottom < 0 || el.matches(':hover, :focus-visible')) return
      setAt((i) => i + 1)
    }, 2400)
    return () => clearInterval(timer)
  }, [at])
  return (
    <button ref={board} type="button" className="sign" aria-label="Show the next one" onClick={() => setAt((i) => i + 1)}>
      <svg viewBox={`0 0 ${WIDE} 9`} aria-hidden="true">
        <defs><pattern id="sign-off" width="1" height="1" patternUnits="userSpaceOnUse"><circle cx="0.5" cy="0.5" r="0.36" className="off" /></pattern></defs>
        <rect width={WIDE} height="9" fill="url(#sign-off)" />
        <path key={at} className="on" d={dots(words[at % words.length]!)} />
      </svg>
    </button>
  )
}
