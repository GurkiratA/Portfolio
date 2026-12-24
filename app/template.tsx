import type { ReactNode } from 'react'

/** Remounts on every navigation, so each page fades in over the moving stage. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="enter">{children}</div>
}
