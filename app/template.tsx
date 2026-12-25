import type { ReactNode } from 'react'

/** Remounts on every navigation, so a new page fades in. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="enter">{children}</div>
}
