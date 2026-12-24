'use client'

import { useEffect, useState, type ReactNode } from 'react'

let arrived = false

/** Remounts on every navigation. The first page simply appears; later ones follow a quick wipe, like a cut between match shots. */
export default function Template({ children }: { children: ReactNode }) {
  const [cut, setCut] = useState(false)
  useEffect(() => {
    if (arrived) setCut(true)
    arrived = true
  }, [])
  return (
    <>
      {cut && <div aria-hidden="true" className="cut" onAnimationEnd={(e) => e.target === e.currentTarget && setCut(false)}><i /></div>}
      <div className="enter">{children}</div>
    </>
  )
}
