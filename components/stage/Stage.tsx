'use client'

import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { asset } from '@/lib/site'

const Scene = dynamic(() => import('./Scene'), { ssr: false })
const Guard = dynamic(() => import('./Scene').then((m) => m.Guard), { ssr: false })

type Mode = 'waiting' | 'scene' | 'still'

/**
 * The fixed layer behind every page. The page is complete without it: the 3D
 * loads after the content, fades up when it is ready, and is replaced by a
 * still picture where WebGL is missing or data saving is on.
 */
export function Stage() {
  const path = usePathname()
  const [mode, setMode] = useState<Mode>('waiting')
  const [ready, setReady] = useState(false)
  const [resting, setResting] = useState(false)
  const [look, setLook] = useState({ lite: false, calm: false })

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    const probe = document.createElement('canvas').getContext('webgl2')
    if (!probe || saving) {
      setMode('still')
      return
    }
    probe.getExtension('WEBGL_lose_context')?.loseContext()
    const sync = () => setLook({ calm: calm.matches, lite: window.matchMedia('(max-width: 820px), (pointer: coarse)').matches })
    sync()
    calm.addEventListener('change', sync)
    const start = () => setMode('scene')
    const idle = 'requestIdleCallback' in window ? window.requestIdleCallback(start, { timeout: 1200 }) : (setTimeout(start, 200) as unknown as number)
    return () => {
      calm.removeEventListener('change', sync)
      if ('cancelIdleCallback' in window) window.cancelIdleCallback(idle)
      else clearTimeout(idle)
    }
  }, [])

  const onReady = useCallback(() => setReady(true), [])
  const fail = useCallback(() => setMode('still'), [])

  return (
    <div aria-hidden="true" className="stage" data-ready={ready} data-resting={resting} data-mode={mode}>
      {mode === 'scene' && (
        <Guard onFail={fail}>
          <Scene lite={look.lite} calm={look.calm} path={path} onReady={onReady} onRest={setResting} onLost={fail} />
        </Guard>
      )}
      {mode === 'still' && path === '/' && <img className="stage-still" src={asset('/images/stage/instrument.webp')} width={1097} height={1090} alt="" />}
    </div>
  )
}
