'use client'

import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { asset } from '@/lib/site'

const load = () => import('./Scene')
const Scene = dynamic(load, { ssr: false })
const Guard = dynamic(() => load().then((m) => m.Guard), { ssr: false })

type Mode = 'waiting' | 'scene' | 'still'

/**
 * The fixed layer behind every page. The page is complete without it: the 3D
 * loads after the content, fades up when it is ready, and is replaced by a
 * still picture where WebGL is missing or not hardware-accelerated, or data saving is on.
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
    // A browser without a working graphics card would draw this many people too slowly to scroll past.
    // The browser checks have none either, so they ask for the scene by name.
    // With site data blocked, even asking for the storage throws.
    let forced = false
    try {
      forced = sessionStorage.getItem('stage') === 'on'
    } catch {}
    const probe = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: !forced })
    // Chrome does not always admit to it, but the name of its software renderer gives it away.
    const named = probe?.getExtension('WEBGL_debug_renderer_info')
    const software = !forced && /swiftshader|llvmpipe|basic render/i.test(String(named && probe?.getParameter(named.UNMASKED_RENDERER_WEBGL)))
    if (!probe || software || saving) {
      setMode('still')
      return
    }
    probe.getExtension('WEBGL_lose_context')?.loseContext()
    const sync = () => setLook({ calm: calm.matches, lite: window.matchMedia('(max-width: 820px), (pointer: coarse)').matches })
    sync()
    calm.addEventListener('change', sync)
    const start = () => setMode('scene')
    load().catch(() => {}) // the scene asks again, and handles it
    // Behind the intro there is nothing to hold up, so every moment counts.
    if (document.documentElement.dataset.intro) {
      start()
      return () => calm.removeEventListener('change', sync)
    }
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
    <>
      {/* What the walk begins with, for a visitor who is here before the stadium is. */}
      {mode === 'scene' && path === '/' && (
        <div aria-hidden="true" className="stage-gate">
          {['', '-day'].map((light) => (
            <picture key={light}>
              <source media="(max-aspect-ratio: 95/100)" srcSet={asset(`/images/stage/tunnel-tall${light}.webp`)} width={390} height={844} />
              <img className="stage-still" data-day={light ? '' : undefined} src={asset(`/images/stage/tunnel${light}.webp`)} width={1440} height={810} alt="" loading="lazy" decoding="async" />
            </picture>
          ))}
        </div>
      )}
      <div aria-hidden="true" className="stage" data-ready={ready} data-resting={resting} data-mode={mode}>
        {mode === 'scene' && (
          <Guard onFail={fail}>
            <Scene lite={look.lite} calm={look.calm} path={path} onReady={onReady} onRest={setResting} onLost={fail} />
          </Guard>
        )}
        {mode === 'still' && path === '/' && (
          <>
            <img className="stage-still" src={asset('/images/stage/stadium.webp')} width={1920} height={1080} alt="" loading="lazy" decoding="sync" />
            <img className="stage-still" data-day="" src={asset('/images/stage/stadium-day.webp')} width={1920} height={1080} alt="" loading="lazy" decoding="sync" />
          </>
        )}
      </div>
    </>
  )
}
