'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { PartId } from '@/lib/projects'
import { cues, stage, type Pose } from '@/lib/stage'
import { PIVOT, band, blade, face, knurl, lensElement, namePlate, scalePlate, screws, studio, turned } from './parts'

const BLADES = 9
const BARS = 56
type Layer = PartId | 'body'

/** Resting place, exploded place, and the turn each layer takes on the way out. */
const LAYERS: Record<Layer, { rest: number; out: number; order: number; spin: number; radius: number }> = {
  ring: { rest: 0.5, out: 3.3, order: 0, spin: 0.5, radius: 1.62 },
  lens: { rest: 0.4, out: 1.62, order: 0.25, spin: -0.35, radius: 1.28 },
  iris: { rest: 0.02, out: 0, order: 0.5, spin: 0.25, radius: 1.3 },
  core: { rest: -0.42, out: -1.62, order: 0.75, spin: -0.2, radius: 1.02 },
  body: { rest: -0.3, out: -3.4, order: 1, spin: 0.3, radius: 1.5 },
}
const IDS = Object.keys(LAYERS) as Layer[]

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (t: number) => t * t * (3 - 2 * t)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

function build(gl: THREE.WebGLRenderer, lite: boolean) {
  const seg = lite ? 96 : 176
  const env = studio(gl)
  const metal = (color: string, roughness: number, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
    new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 1, envMap: env.texture, transparent: true, ...extra })
  const engraved = (map: THREE.Texture) =>
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, color: '#c9d6f0', polygonOffset: true, polygonOffsetFactor: -2 })

  // Each layer owns its materials so it can be lit on its own.
  const mats = Object.fromEntries(
    IDS.map((id) => [
      id,
      {
        satin: metal('#aebcd8', 0.3, { anisotropy: 0.75 }),
        dark: metal('#31436f', 0.36, { anisotropy: 0.5 }),
        bright: metal('#e6edfb', 0.13),
      },
    ]),
  ) as Record<Layer, Record<'satin' | 'dark' | 'bright', THREE.MeshPhysicalMaterial>>

  const glass = new THREE.MeshPhysicalMaterial({
    color: '#16336f', metalness: 0, roughness: 0.02, transparent: true, opacity: 0.2, depthWrite: false,
    envMap: env.texture, clearcoat: 1, clearcoatRoughness: 0, ior: 1.8, specularIntensity: 1, specularColor: new THREE.Color('#a9c4ff'),
  })
  const steelBlade = metal('#6b7da6', 0.32, { side: THREE.DoubleSide })
  const glow = new THREE.MeshBasicMaterial({ color: '#5b93ff', transparent: true })
  const size = lite ? 1024 : 2048
  const scale = engraved(scalePlate(size))
  const name = engraved(namePlate(size, 'GURKIRAT SINGH ATER'))

  return {
    env, mats, glass, steelBlade, glow, scale, name,
    geo: {
      ringBody: turned([[1.62, -0.13], [1.62, 0.07], [1.56, 0.13], [1.31, 0.13], [1.31, -0.13]], seg),
      ringLip: band(1.305, 1.335, 0.1, 0.165, seg, 0.008),
      ringGrip: knurl(1.615, -0.03, 0.14, lite ? 90 : 150),
      ringFace: face(1.33, 1.56, seg),
      lensMount: turned([[1.285, -0.16], [1.285, 0.1], [1.05, 0.1], [0.99, 0.02], [0.99, -0.16]], seg),
      lensLip: band(0.985, 1.02, -0.02, 0.05, seg, 0.007),
      lensFace: face(1.05, 1.28, seg),
      element: lensElement(1, 0.17, lite ? 64 : 112),
      irisFrame: turned([[1.32, -0.08], [1.32, 0.06], [1.05, 0.06], [1.05, 0.03], [1.2, 0.03], [1.2, -0.08]], seg),
      irisBack: band(1.02, 1.3, -0.12, -0.085, seg, 0.008),
      irisPins: screws(1.19, 0.066, BLADES, 0.026),
      blade: blade(),
      coreShell: turned([[1.02, -0.2], [1.02, 0.1], [0.9, 0.1], [0.84, 0.02], [0.84, -0.2]], seg),
      coreBack: band(0.02, 0.85, -0.17, -0.13, seg, 0.01),
      coreHub: turned([[0.32, -0.13], [0.32, 0.02], [0.24, 0.07], [0.02, 0.07], [0.02, -0.13]], 72, 0.012),
      coreLight: new THREE.RingGeometry(0.335, 0.352, 96),
      bar: new THREE.BoxGeometry(1, 0.021, 0.03),
      bodyShell: turned([[1.5, -0.72], [1.5, 0.28], [1.44, 0.34], [1.3, 0.34], [1.3, -0.62], [1.12, -0.72]], seg),
      bodyGrip: knurl(1.495, -0.16, 0.42, lite ? 80 : 130),
      bodyBand: band(1.49, 1.53, 0.14, 0.2, seg, 0.01),
      bodyScrews: screws(1.37, 0.338, 6),
    },
  }
}

type Anchor = { at: number; pose: { wide: Pose; tall: Pose } }

/** Read the page's cue markers once per layout change; scrolling itself only reads scrollY. */
function readAnchors(): Anchor[] {
  return [...document.querySelectorAll<HTMLElement>('[data-cue]')]
    .flatMap((el) => {
      const pose = cues[el.dataset.cue!]
      if (!pose) return []
      const r = el.getBoundingClientRect()
      const middle = r.top + window.scrollY + r.height * Number(el.dataset.cueAt ?? 0.5)
      return [{ at: Math.max(0, middle - window.innerHeight / 2), pose }]
    })
    .sort((a, b) => a.at - b.at)
}

export default function Instrument({ lite, calm, path, onReady, onRest }: { lite: boolean; calm: boolean; path: string; onReady: () => void; onRest: (rest: boolean) => void }) {
  const { gl, scene, camera, size, invalidate, viewport } = useThree()
  const kit = useMemo(() => build(gl, lite), [gl, lite])
  const root = useRef<THREE.Group>(null)
  const layers = useRef<Partial<Record<Layer, THREE.Group>>>({})
  const blades = useRef<THREE.Group[]>([])
  const bars = useRef<THREE.InstancedMesh>(null)
  const anchors = useRef<Anchor[]>([])
  const now = useRef<Pose | null>(null)
  const live = useRef({ intro: calm ? 1 : 0, open: 0, turnX: 0, turnY: 0, lightX: 0, lightY: 0, time: 0, lit: {} as Partial<Record<Layer, number>>, seen: {} as Partial<Record<Layer, number>>, resting: false })
  const pointer = useRef({ x: 0, y: 0 })
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), s: new THREE.Vector3() }), [])

  useEffect(() => {
    const measure = () => {
      anchors.current = readAnchors()
      invalidate()
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    const late = setTimeout(measure, 400)
    return () => {
      ro.disconnect()
      clearTimeout(late)
    }
  }, [path, size.width, size.height, invalidate])

  useEffect(() => {
    stage.wake = invalidate
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pointer.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 }
    }
    const wake = () => invalidate()
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('scroll', wake, { passive: true })
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', wake)
      stage.wake = () => {}
    }
  }, [invalidate])

  useEffect(() => {
    let live = true
    const done = () => {
      if (!live) return
      onReady()
      invalidate()
    }
    gl.compileAsync(scene, camera).then(done, done)
    return () => {
      live = false
    }
  }, [gl, scene, camera, onReady, invalidate])

  useEffect(
    () => () => {
      kit.env.dispose()
      Object.values(kit.geo).forEach((g) => g.dispose())
      Object.values(kit.mats).forEach((m) => Object.values(m).forEach((x) => x.dispose()))
      for (const m of [kit.scale, kit.name]) {
        m.map?.dispose()
        m.dispose()
      }
      kit.glass.dispose()
      kit.steelBlade.dispose()
      kit.glow.dispose()
    },
    [kit],
  )

  useFrame((_, rawDt) => {
    const g = root.current
    if (!g) return
    const dt = Math.min(rawDt, 0.05)
    const s = live.current
    if (!stage.paused) s.time += dt
    const follow = (from: number, to: number, speed: number) => (calm ? to : mix(from, to, 1 - Math.exp(-speed * dt)))

    // 1. Which pose does the page want at this scroll position?
    const tall = size.width / size.height < 0.95
    const list = anchors.current
    const y = window.scrollY
    let next = list.findIndex((a) => a.at > y)
    if (next === -1) next = list.length
    const a = list[Math.max(0, next - 1)]
    const b = list[Math.min(list.length - 1, next)]
    if (!a || !b) return
    let t = a === b ? 0 : clamp((y - a.at) / Math.max(1, b.at - a.at))
    t = calm ? Math.round(t) : smooth(clamp((t - 0.12) / 0.76))
    const from = tall ? a.pose.tall : a.pose.wide
    const to = tall ? b.pose.tall : b.pose.wide
    const want = { ...from }
    for (const k of ['x', 'y', 'size', 'rx', 'ry', 'apart', 'iris', 'light'] as const) want[k] = mix(from[k], to[k], t)
    // Focus travels along the axis from one part to the next.
    const place = (p: Pose, apart: number) => (p.focus ? mix(LAYERS[p.focus].rest, LAYERS[p.focus].out, apart) : 0)
    const focusZ = mix(place(from, want.apart), place(to, want.apart), t)
    const solo = mix(from.focus ? 1 : 0, to.focus ? 1 : 0, t)
    const focus = t < 0.5 ? from.focus : to.focus

    const p = (now.current ??= { ...want })
    for (const k of ['x', 'y', 'size', 'rx', 'ry', 'apart', 'iris', 'light'] as const) p[k] = follow(p[k], want[k], 9)

    // 2. Hands: dragging, and taking it apart on the landing screen.
    const top = y < size.height * 0.5
    if (!top) stage.open = false
    s.intro = follow(s.intro, 1, 1.6)
    s.open = follow(s.open, stage.open ? 1 : 0, 4)
    if (!stage.dragging) {
      stage.turnX = follow(stage.turnX, 0, 1.4)
      stage.turnY = follow(stage.turnY, 0, 1.4)
    }
    s.turnX = follow(s.turnX, stage.turnX, 12)
    s.turnY = follow(s.turnY, stage.turnY, 12)
    s.lightX = follow(s.lightX, pointer.current.x, 4)
    s.lightY = follow(s.lightY, pointer.current.y, 4)

    const apart = clamp(p.apart + s.open * 0.62 + (1 - s.intro) * 0.5)
    const open = clamp(p.iris * s.intro + s.open * 0.5)
    const breathe = calm ? 0 : Math.sin(s.time * 0.45) * 0.035

    // 3. Place the instrument.
    const W = viewport.width
    const H = viewport.height
    const across = tall ? Math.min(W, H * 0.5) : Math.min(H, W * 0.72)
    const scale = ((p.size * across) / 3.24) * (1 - s.open * (tall ? 0.42 : 0.52))
    g.scale.setScalar(scale)
    g.rotation.set(p.rx + s.turnX + (calm ? 0 : s.lightY * 0.05), p.ry - s.open * 0.42 + s.turnY + breathe + (calm ? 0 : s.lightX * 0.07), 0)
    tmp.v.set(0, 0, focusZ * scale).applyEuler(g.rotation)
    g.position.set(((p.x + s.open * (tall ? -0.16 : 0.02)) * W) / 2 - tmp.v.x, (p.y * H) / 2 - tmp.v.y, -tmp.v.z)

    // 4. Move and light each layer.
    for (const id of IDS) {
      const layer = layers.current[id]
      if (!layer) continue
      const L = LAYERS[id]
      const e = smooth(clamp((apart - L.order * 0.3) / 0.7))
      // Neighbours clear out of the way while one part is being looked at.
      const away = L.out - focusZ
      const clear = solo * p.apart * (Math.abs(away) < 0.6 ? 0 : Math.sign(away) * 2.6)
      layer.position.z = mix(L.rest, L.out, e) + clear
      layer.rotation.z = L.spin * e + (id === 'ring' && !calm ? s.time * 0.03 : 0)
      const pointed = stage.hover ? (stage.hover === id ? 1.55 : 0.4) : 1
      const target = mix(1, focus === id ? 1.15 : 0.3, solo) * pointed
      // Parts in front would cross the text, so they fade out. Parts behind stay as depth.
      const show = mix(1, focus === id ? 1 : away > 0 ? 0 : 0.5, solo) * p.light
      const seen = (s.seen[id] = follow(s.seen[id] ?? show, show, 8))
      const lit = (s.lit[id] = follow(s.lit[id] ?? target, target, 7))
      const power = lit * p.light * mix(0.15, 1, s.intro)
      layer.visible = seen > 0.015
      for (const m of Object.values(kit.mats[id])) {
        m.envMapIntensity = power
        m.opacity = seen
        m.envMapRotation.set(s.lightY * 0.35, s.lightX * 0.6, 0)
      }
      if (id === 'ring') kit.scale.opacity = clamp(power) * seen
      if (id === 'lens') {
        kit.name.opacity = clamp(power) * seen
        kit.glass.envMapIntensity = power * 1.5
        kit.glass.opacity = 0.2 * seen
        kit.glass.envMapRotation.set(s.lightY * 0.35, s.lightX * 0.6, 0)
      }
      if (id === 'iris') {
        kit.steelBlade.envMapIntensity = power * 1.1
        kit.steelBlade.opacity = seen
        kit.steelBlade.envMapRotation.set(s.lightY * 0.35, s.lightX * 0.6, 0)
      }
      if (id === 'core') {
        kit.glow.color.set('#5b93ff').multiplyScalar(clamp(power, 0, 1.3))
        kit.glow.opacity = seen
      }

      if (id !== 'body' && stage.at) {
        const at = (dy: number) => {
          layer.getWorldPosition(tmp.v)
          tmp.v.y += dy
          tmp.v.project(camera)
          return { x: ((tmp.v.x + 1) / 2) * size.width, y: ((1 - tmp.v.y) / 2) * size.height }
        }
        const mid = at(0)
        stage.at[id] = { ...mid, top: at(L.radius * scale).y, bottom: at(-L.radius * scale).y }
      }
    }

    // 5. The two parts that move by themselves: the aperture and the voice.
    const swing = (1 - open) * 0.76
    blades.current.forEach((b) => (b.rotation.z = swing))
    if (bars.current) {
      for (let i = 0; i < BARS; i++) {
        const ang = (i / BARS) * Math.PI * 2
        const voice = calm ? 0.45 : 0.32 + 0.3 * Math.abs(Math.sin(i * 1.7 + s.time * 2.1) * Math.sin(i * 0.43 - s.time * 1.3)) + 0.12 * Math.sin(s.time * 0.8 + i * 0.2)
        const len = 0.06 + voice * 0.52
        const mid = 0.4 + len / 2
        tmp.m.compose(
          tmp.v.set(Math.cos(ang) * mid, Math.sin(ang) * mid, -0.08),
          tmp.q.setFromEuler(tmp.e.set(0, 0, ang)),
          tmp.s.set(len, 1, 1),
        )
        bars.current.setMatrixAt(i, tmp.m)
      }
      bars.current.instanceMatrix.needsUpdate = true
    }

    // 6. Rest when nothing is visible, and in reduced motion whenever nothing changed.
    const resting = p.light < 0.012 && want.light < 0.012
    if (resting !== s.resting) {
      s.resting = resting
      onRest(resting)
    }
    if (!resting && !calm) invalidate()
  })

  const L = kit.mats
  const G = kit.geo
  const layer = (id: Layer) => (el: THREE.Group | null) => {
    if (el) layers.current[id] = el
  }

  return (
    <group ref={root} dispose={null}>
      <group ref={layer('ring')}>
        <mesh geometry={G.ringBody} material={L.ring.dark} />
        <mesh geometry={G.ringLip} material={L.ring.bright} />
        <mesh geometry={G.ringGrip} material={L.ring.satin} />
        <mesh geometry={G.ringFace} material={kit.scale} position-z={0.132} />
      </group>
      <group ref={layer('lens')}>
        <mesh geometry={G.lensMount} material={L.lens.satin} />
        <mesh geometry={G.lensLip} material={L.lens.bright} />
        <mesh geometry={G.lensFace} material={kit.name} position-z={0.102} />
        <mesh geometry={G.element} material={kit.glass} position-z={-0.05} renderOrder={3} />
      </group>
      <group ref={layer('iris')}>
        <mesh geometry={G.irisFrame} material={L.iris.satin} />
        <mesh geometry={G.irisBack} material={L.iris.dark} />
        <mesh geometry={G.irisPins} material={L.iris.bright} />
        {Array.from({ length: BLADES }, (_, i) => (
          <group key={i} rotation-z={(i / BLADES) * Math.PI * 2}>
            <group
              position={[PIVOT, 0, -0.075 + i * 0.0105]}
              ref={(el) => {
                if (el) blades.current[i] = el
              }}
            >
              <mesh geometry={G.blade} material={kit.steelBlade} />
            </group>
          </group>
        ))}
      </group>
      <group ref={layer('core')}>
        <mesh geometry={G.coreShell} material={L.core.satin} />
        <mesh geometry={G.coreBack} material={L.core.dark} />
        <mesh geometry={G.coreHub} material={L.core.bright} />
        <mesh geometry={G.coreLight} material={kit.glow} position-z={-0.1} />
        <instancedMesh ref={bars} args={[G.bar, kit.glow, BARS]} frustumCulled={false} />
      </group>
      <group ref={layer('body')}>
        <mesh geometry={G.bodyShell} material={L.body.dark} />
        <mesh geometry={G.bodyGrip} material={L.body.dark} />
        <mesh geometry={G.bodyBand} material={L.body.bright} />
        <mesh geometry={G.bodyScrews} material={L.body.bright} />
      </group>
    </group>
  )
}
