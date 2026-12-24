'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState, type RefObject } from 'react'
import * as THREE from 'three'
import { asset, site } from '@/lib/site'
import { Guard } from '../stage/Scene'
import { TALL, build } from './model'
import { END, REVEAL, near } from './timing'
import { LENS } from './walkout'

/** `intro` is seconds into the walkout, or -1 when it isn't running. `waiting`: there is one to come, so nothing may show yet. */
export type Pose = { turn: number; tiltX: number; tiltY: number; burst: number; intro: number; waiting: boolean }
type Props = { pose: RefObject<Pose>; frame: RefObject<HTMLElement | null>; calm: boolean; onReady: () => void; onReveal: () => void; onFail: () => void }

const FOV = 26
/** The hall is seen from low down, just above the stage. */
const LOW = -1.75

function Model({ pose, frame, calm, onReady, onReveal, onFail }: Props) {
  const { gl, scene, camera, size, setDpr } = useThree()
  const pace = useRef({ frames: 0, time: 0 })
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
      .catch(() => !gone && onFail()) // Back to the flat card.
    return () => {
      gone = true
      made?.dispose()
    }
  }, [gl, onFail])

  // Line the model up with the button that carries the card's name, focus and clicks.
  useEffect(() => {
    const el = frame.current
    if (!el) return
    const h = el.offsetHeight
    const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    const dist = ((size.height / h) * TALL) / (2 * half)
    const middle = el.offsetTop + h / 2
    place.current = { dist, y: ((size.height / 2 - middle) / h) * TALL + 0.1 }
  }, [frame, size.width, size.height, kit])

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
    // It is drawn out of sight while it waits, which gets the card's pictures loaded before the walkout needs them.
    state.gl.domElement.style.visibility = pose.current.waiting ? 'hidden' : ''
    if (!kit) return
    // A device that can't keep up gets a softer picture instead of a jerky one.
    const slow = pace.current
    slow.frames++
    slow.time += Math.min(dt, 0.25)
    if (slow.time > 1.2) {
      const dpr = state.gl.getPixelRatio()
      if (slow.time / slow.frames > 1 / 40 && dpr > 0.8) setDpr(Math.max(0.8, dpr * 0.78))
      pace.current = { frames: 0, time: 0 }
    }
    const p = pose.current
    if (!calm) kit.time.value += Math.min(dt, 0.05)
    else kit.time.value = 1.2
    const t = kit.time.value
    const { y, dist } = place.current

    // The walkout, when there is one. It runs on real time, so a slow device drops frames and not seconds.
    const before = p.intro
    if (before >= 0) p.intro = before + Math.min(dt, 0.25)
    if (before >= 0 && before < REVEAL && p.intro >= REVEAL) {
      p.intro = REVEAL
      onReveal()
    }
    const since = p.intro < 0 ? 9 : p.intro - REVEAL
    if (p.intro > END) p.intro = -1
    kit.show.set(since + REVEAL, state.size.width / state.size.height)
    const shown = since >= 0
    kit.body.visible = kit.back.visible = shown
    kit.air.visible = shown && !calm
    const view = state.camera as THREE.PerspectiveCamera
    const fov = shown ? FOV : LENS
    if (view.fov !== fov) {
      view.fov = fov
      view.updateProjectionMatrix()
    }
    // The camera stands low while its lens looks up, so the card stays square to the screen and in line with its button.
    const eye = shown ? y + LOW : 0
    const tall = 2 * dist * Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    const { width, height } = state.size
    if (shown) view.setViewOffset(width, height, 0, (eye / tall) * height, width, height)
    else if (view.view) view.clearViewOffset()
    // The landing shakes the camera a little.
    const jolt = shown ? Math.exp(-since * 5) * 0.07 : 0
    view.position.set(Math.sin(since * 47) * jolt, eye + Math.cos(since * 39) * jolt, dist)
    kit.show.group.position.z = dist
    kit.show.flash.position.set(view.position.x, view.position.y, dist - 1)
    kit.show.wave.position.set(0, y, -0.8)
    // The card comes at the viewer and drops into place. The flag opens out through it.
    kit.body.scale.setScalar(1 + 0.9 * Math.exp(-Math.max(since, 0) * 5.5))
    const open = 1 - (1 - Math.min(Math.max(since, 0) / 1.1, 1)) ** 3
    kit.flag.scale.set(0.05 + 0.95 * open, 1, 0.2 + 0.8 * open)
    const turn = THREE.MathUtils.degToRad(p.turn)
    // Coming closer must not move the card off its button, so its height follows the line of sight.
    const close = near(p.turn)
    kit.body.position.set(0, eye + (y - eye) / close + (calm ? 0 : Math.sin(t * 1.1) * 0.035), dist * (1 - 1 / close))
    kit.body.rotation.set(calm ? 0 : p.tiltX * 0.2, turn + (calm ? 0 : p.tiltY * 0.32 + Math.sin(t * 0.7) * 0.05), calm ? 0 : Math.sin(t * 0.53) * 0.01)
    // The flag stays on the far side of whichever face is showing, and passes through the card as it turns over.
    kit.flag.position.z = -0.5 * THREE.MathUtils.clamp(Math.cos(kit.body.rotation.y) * 2.5, -1, 1)
    kit.person.position.x = 0.13 + (calm ? 0 : p.tiltY * 0.03)
    // The hall and the air move less than the card, which sets them behind it.
    kit.back.position.y = y
    kit.burn((tall * width) / height / 2)
    kit.back.rotation.set(calm ? 0 : p.tiltX * 0.05, calm ? 0 : p.tiltY * 0.09, 0)
    kit.air.position.y = y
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
      <primitive object={kit.show.group} />
      <primitive object={kit.show.wave} />
      <primitive object={kit.show.flash} />
    </>
  )
}

/** The card in real 3D. It sits behind the page's own button, which stays in charge of input. */
export default function Card3D(props: Props) {
  const narrow = window.innerWidth < 820
  return (
    <Guard onFail={props.onFail}>
      <Canvas
        className="card-3d"
        dpr={Math.min(window.devicePixelRatio || 1, narrow ? 1.75 : 2)}
        camera={{ fov: FOV, near: 0.5, far: 80 }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05, powerPreference: 'high-performance' }}
        // Closing the card lets go of the context too, and that is no failure.
        onCreated={({ gl }) => {
          if (props.pose.current.waiting) gl.domElement.style.visibility = 'hidden'
          gl.domElement.addEventListener('webglcontextlost', () => gl.domElement.isConnected && props.onFail(), { once: true })
        }}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <directionalLight position={[-3, 4, 6]} intensity={1.6} color="#fff2d8" />
        <directionalLight position={[4, 1, 5]} intensity={0.9} color="#9dbcff" />
        <Model {...props} />
      </Canvas>
    </Guard>
  )
}
