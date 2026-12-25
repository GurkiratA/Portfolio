'use client'

import { useEffect, type ReactNode } from 'react'
import { arrived } from '@/lib/enter'

/** Remounts on every navigation, so a new page fades in. */
export default function Template({ children }: { children: ReactNode }) {
  useEffect(arrived, [])
  return <div className="enter">{children}</div>
}
