'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState, type RefObject } from 'react'
import * as THREE from 'three'
import { asset, site } from '@/lib/site'
import { Guard } from '../stage/Scene'
import { TALL, build } from './model'

export type Pose = { turn: number; tiltX: number; tiltY: number; burst: number }
type Props = { pose: RefObject<Pose>; frame: RefObject<HTMLElement | null>; calm: boolean; onReady: () => void }

function Model({ pose, frame, calm, onReady }: Props) {
  const { gl, scene, camera, size } = useThree()
  const [kit, setKit] = useState<ReturnType<typeof build> | null>(null)
  const place = useRef({ dist: 12, y: 0 })

  useEffect(() => {
    let gone = false
    let made: ReturnType<typeof build> | null = null
    Promise.all([new THREE.TextureLoader().loadAsync(asset(site.portrait)), document.fonts.ready])
      .then(([photo]) => {
        if (gone) return photo.dispose()
        made = build(gl, photo)
        setKit(made)
      })
      .catch(() => {}) // The flat card stays.
    return () => {
      gone = true
      made?.dispose()
    }
  }, [gl])

  // Line the model up with the button that carries the card's name, focus and clicks.
  useEffect(() => {
    const el = frame.current
    if (!el) return
    const h = el.offsetHeight
    const half = Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov / 2))
    const dist = ((size.height / h) * TALL) / (2 * half)
    const middle = el.offsetTop + h / 2
    place.current = { dist, y: ((size.height / 2 - middle) / h) * TALL + 0.1 }
    camera.position.set(0, 0, dist)
    camera.updateProjectionMatrix()
  }, [camera, frame, size.width, size.height, kit])

  useEffect(() => {
    if (!kit) return
    let gone = false
    const done = () => !gone && onReady()
    gl.compileAsync(scene, camera).then(done, done)
    return () => {
      gone = true
    }
  }, [kit, gl, scene, camera, onReady])

  useFrame((state, dt) => {
    if (!kit) return
    const p = pose.current
    if (!calm) kit.time.value += Math.min(dt, 0.05)
    else kit.time.value = 1.2
    const t = kit.time.value
    const y = place.current.y
    const turn = THREE.MathUtils.degToRad(p.turn)
    kit.body.position.set(0, y + (calm ? 0 : Math.sin(t * 1.1) * 0.035), 0)
    kit.body.rotation.set(calm ? 0 : p.tiltX * 0.2, turn + (calm ? 0 : p.tiltY * 0.32 + Math.sin(t * 0.7) * 0.05), calm ? 0 : Math.sin(t * 0.53) * 0.01)
    kit.person.position.x = 0.2 + (calm ? 0 : p.tiltY * 0.03)
    kit.gem.rotation.z = t * 0.5
    // The flag and the air move less than the card, which sets them behind it.
    kit.back.position.y = y
    kit.back.rotation.set(calm ? 0 : p.tiltX * 0.05, calm ? 0 : p.tiltY * 0.09, 0)
    kit.air.position.y = y
    kit.air.visible = !calm
    kit.burst.value = p.burst < 0 ? 9 : p.burst
    p.burst = p.burst < 0 ? p.burst : p.burst + Math.min(dt, 0.05)
    const points = kit.sparks.material as THREE.ShaderMaterial
    points.uniforms.uSize!.value = state.size.height * state.viewport.dpr * 2
  })

  if (!kit) return null
  return (
    <>
      <primitive object={kit.back} />
      <primitive object={kit.body} />
      <primitive object={kit.air} />
    </>
  )
}

/** The card in real 3D. It sits behind the page's own button, which stays in charge of input. */
export default function Card3D(props: Props & { onFail: () => void }) {
  const narrow = window.innerWidth < 820
  return (
    <Guard onFail={props.onFail}>
      <Canvas
        className="card-3d"
        dpr={Math.min(window.devicePixelRatio || 1, narrow ? 1.75 : 2)}
        camera={{ fov: 26, near: 0.5, far: 60 }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', () => props.onFail(), { once: true })}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <directionalLight position={[-3, 4, 6]} intensity={1.6} color="#fff2d8" />
        <directionalLight position={[4, 1, 5]} intensity={0.9} color="#9dbcff" />
        <Model {...props} />
      </Canvas>
    </Guard>
  )
}
