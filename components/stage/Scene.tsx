'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Component, useRef, type ReactNode } from 'react'
import { stage } from '@/lib/stage'
import Stadium from './Stadium'

/** When frames take too long, lower the resolution, then send some of the crowd home. Neither comes back. */
function Pace({ from }: { from: number }) {
  const setDpr = useThree((s) => s.setDpr)
  const seen = useRef({ frames: 0, time: 0, dpr: from })
  useFrame((_, dt) => {
    const s = seen.current
    if (dt > 0.4 || stage.waiting) return // waking from rest, or still behind the intro
    s.frames++
    s.time += dt
    if (s.frames < 50) return
    const fps = s.frames / s.time
    if (fps < 42 && s.dpr > 0.8) {
      s.dpr = Math.max(0.8, s.dpr * 0.78)
      setDpr(s.dpr)
    } else if (fps < 42) stage.crowd = Math.max(0.4, stage.crowd * 0.75)
    s.frames = s.time = 0
  })
  return null
}

/** If the scene fails, the page carries on with the still image. */
export class Guard extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function Scene(props: { lite: boolean; calm: boolean; path: string; onReady: () => void; onRest: (rest: boolean) => void; onLost: () => void }) {
  const dpr = Math.min(window.devicePixelRatio || 1, props.lite ? 1.5 : 1.75)
  return (
    <Canvas
      frameloop="demand"
      dpr={dpr}
      camera={{ fov: 50, position: [0, 2, 30], near: 0.3, far: 320 }}
      gl={{ antialias: true, alpha: true, toneMapping: 0, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', () => props.onLost(), { once: true })
      }}
      style={{ pointerEvents: 'none' }}
    >
      <color attach="background" args={['#03081a']} />
      {/* First, so a change of resolution never undoes the camera the stadium has just set. */}
      <Pace from={dpr} />
      <Stadium lite={props.lite} calm={props.calm} path={props.path} onReady={props.onReady} onRest={props.onRest} />
    </Canvas>
  )
}
