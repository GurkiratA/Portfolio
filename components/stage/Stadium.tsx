'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { cues, lineup, stage, type Shot3D } from '@/lib/stage'
import { site } from '@/lib/site'
import { SLUGS, ball, boards, floodlights, goals, pitch, stands, structure, tunnel } from './ground'

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (t: number) => t * t * (3 - 2 * t)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

function build(lite: boolean) {
  const shared = { uLight: { value: 0 }, uTime: { value: 0 }, uOn: { value: 0 }, uPool: { value: new THREE.Vector3() } }
  const arc = lite ? 10 : 18
  const field = pitch(shared)
  const seats = stands(shared, arc)
  const shell = structure(shared, arc)
  const led = boards(shared, arc, site.name.toUpperCase())
  const lights = floodlights(shared)
  const net = goals(shared)
  const football = ball(shared)
  const walkway = tunnel(shared)
  const scene = new THREE.Group()
  const add = (g: THREE.BufferGeometry, m: THREE.Material, order = 0) => {
    const mesh = new THREE.Mesh(g, m)
    mesh.frustumCulled = false
    mesh.renderOrder = order
    scene.add(mesh)
    return mesh
  }
  add(field.geometry, field.material)
  add(seats.lower, seats.material)
  add(seats.upper, seats.material)
  shell.parts.forEach((g) => add(g, shell.material))
  add(led.ribbon, led.ribbonMat)
  led.sides.forEach((g) => add(g, led.sideMat))
  scene.add(net.posts)
  add(net.netGeo, net.netMat, 2)
  add(lights.lamps, lights.lampMat)
  if (!lite) add(lights.beams, lights.beamMat, 3)
  add(lights.flares, lights.flareMat, 4)
  const ground = add(football.shadowGeo, football.shadowMat, 1)
  ground.position.y = 0.004
  const sphere = add(football.geometry, football.material)
  sphere.position.y = 0.11
  const walls = add(walkway.geometry, walkway.material, 5)
  return { shared, field, scene, sphere, walls }
}

type Anchor = { at: number; shot: { wide: Shot3D; tall: Shot3D } }

/** Read the page's cue markers once per layout change; scrolling itself only reads scrollY. */
function readAnchors(): Anchor[] {
  return [...document.querySelectorAll<HTMLElement>('[data-cue]')]
    .flatMap((el) => {
      const shot = cues[el.dataset.cue!]
      if (!shot) return []
      const r = el.getBoundingClientRect()
      const middle = r.top + window.scrollY + r.height * Number(el.dataset.cueAt ?? 0.5)
      return [{ at: Math.max(0, middle - window.innerHeight / 2), shot }]
    })
    .sort((a, b) => a.at - b.at)
}

export default function Stadium({ lite, calm, path, onReady, onRest }: { lite: boolean; calm: boolean; path: string; onReady: () => void; onRest: (rest: boolean) => void }) {
  const { gl, scene, camera, size, invalidate } = useThree()
  const kit = useMemo(() => build(lite), [lite])
  const anchors = useRef<Anchor[]>([])
  const cam = useRef<{ from: THREE.Vector3; to: THREE.Vector3; fov: number; light: number; marks: number } | null>(null)
  const live = useRef({ walk: calm ? 1 : 0, on: calm ? 1 : 0, off: 0, turnX: 0, turnY: 0, lookX: 0, lookY: 0, time: 0, spots: SLUGS.map(() => 0), resting: false })
  const pointer = useRef({ x: 0, y: 0 })
  const tmp = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), eye: new THREE.Vector3(), aim: new THREE.Vector3() }), [])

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
    let mounted = true
    const done = () => {
      if (!mounted) return
      onReady()
      invalidate()
    }
    gl.compileAsync(scene, camera).then(done, done)
    return () => {
      mounted = false
    }
  }, [gl, scene, camera, onReady, invalidate])

  useEffect(
    () => () => {
      kit.scene.traverse((o) => {
        const m = o as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
        if (!m.isMesh) return
        m.geometry.dispose()
        const map = m.material.uniforms.uMap?.value as THREE.Texture | undefined
        map?.dispose()
        m.material.dispose()
      })
    },
    [kit],
  )

  useFrame((_, rawDt) => {
    const lens = camera as THREE.PerspectiveCamera
    const dt = Math.min(rawDt, 0.05)
    const s = live.current
    if (!stage.paused && !calm) s.time += dt
    const follow = (from: number, to: number, speed: number) => (calm ? to : mix(from, to, 1 - Math.exp(-speed * dt)))

    // 1. Which shot does the page want at this scroll position?
    const tall = size.width / size.height < 0.95
    const list = anchors.current
    const y = window.scrollY
    let next = list.findIndex((a) => a.at > y)
    if (next === -1) next = list.length
    const a = list[Math.max(0, next - 1)]
    const b = list[Math.min(list.length - 1, next)]
    if (!a || !b) return
    let t = a === b ? 0 : clamp((y - a.at) / Math.max(1, b.at - a.at))
    t = calm ? Math.round(t) : smooth(clamp((t - 0.1) / 0.8))
    const from = tall ? a.shot.tall : a.shot.wide
    const to = tall ? b.shot.tall : b.shot.wide
    tmp.a.fromArray(from.from).lerp(tmp.eye.fromArray(to.from), t)
    tmp.b.fromArray(from.to).lerp(tmp.aim.fromArray(to.to), t)
    // Rise a little between two low shots, the way a crane would, rather than skim the grass.
    const travel = Math.hypot(from.from[0] - to.from[0], from.from[2] - to.from[2])
    tmp.a.y += Math.sin(t * Math.PI) * Math.min(travel * 0.22, 9)
    const fov = mix(from.fov, to.fov, t)
    const light = mix(from.light, to.light, t)
    const marks = mix(from.marks, to.marks, t)

    const c = (cam.current ??= { from: tmp.a.clone(), to: tmp.b.clone(), fov, light, marks })
    const ease = calm ? 1 : 1 - Math.exp(-8 * dt)
    c.from.lerp(tmp.a, ease)
    c.to.lerp(tmp.b, ease)
    c.fov = follow(c.fov, fov, 8)
    c.light = follow(c.light, light, 8)
    c.marks = follow(c.marks, marks, 8)
    const gap = c.from.distanceTo(tmp.a) + c.to.distanceTo(tmp.b)

    // 2. Walking out: from the tunnel to the touchline, while the floodlights come on.
    const landing = list[0]?.shot === cues.hero && y < size.height * 0.4
    if (!landing) s.walk = s.on = Math.max(s.walk, 1)
    s.walk = Math.min(1, s.walk + dt / 2.6)
    s.on = Math.min(1, s.on + dt / 2.8)
    if (y > size.height * 0.5) stage.off = false
    s.off = follow(s.off, stage.off ? 1 : 0, 3)
    const walked = 1 - Math.pow(1 - s.walk, 3)

    if (!stage.dragging) {
      stage.turnX = follow(stage.turnX, 0, 1.1)
      stage.turnY = follow(stage.turnY, 0, 1.1)
    }
    s.turnX = follow(s.turnX, stage.turnX, 12)
    s.turnY = follow(s.turnY, stage.turnY, 12)
    s.lookX = follow(s.lookX, pointer.current.x, 2.5)
    s.lookY = follow(s.lookY, pointer.current.y, 2.5)

    // 3. Place the camera.
    const eye = tmp.eye.copy(c.from)
    const aim = tmp.aim.copy(c.to).sub(c.from)
    const reach = aim.length()
    const heading = Math.atan2(aim.x, aim.z) + s.turnY - (calm ? 0 : s.lookX * 0.018 - Math.sin(s.time * 0.16) * 0.008)
    const pitchUp = clamp(Math.asin(aim.y / reach) + s.turnX - (calm ? 0 : s.lookY * 0.01), -1.5, 1.2)
    aim.set(Math.sin(heading) * Math.cos(pitchUp), Math.sin(pitchUp), Math.cos(heading) * Math.cos(pitchUp))
    // The tunnel lies straight behind the landing shot.
    const back = 1 - walked
    if (back > 0) {
      eye.addScaledVector(tmp.a.set(aim.x, 0, aim.z).normalize(), -back * 17)
      eye.y += Math.sin(s.walk * 20) * 0.035 * back
    }
    kit.walls.visible = back > 0.001 && landing
    if (kit.walls.visible) {
      const h = Math.atan2(c.to.x - c.from.x, c.to.z - c.from.z)
      kit.walls.rotation.y = h + Math.PI
      kit.walls.position.set(c.from.x - Math.sin(h) * 15, 1.7, c.from.z - Math.cos(h) * 15)
    }
    lens.position.copy(eye)
    lens.fov = c.fov
    lens.near = c.from.y < 0.5 ? 0.05 : 0.3
    lens.lookAt(tmp.b.copy(eye).add(aim))
    lens.updateProjectionMatrix()
    lens.updateMatrixWorld()

    // 4. Light.
    const u = kit.shared
    u.uTime.value = s.time
    u.uOn.value = s.on
    const rising = clamp((s.on - 0.05) / 0.8)
    u.uLight.value = c.light * mix(0.06, 1, rising) * (1 - s.off * 0.93)

    // A project's own shot narrows the light to where it stands.
    const solo = follow(u.uPool.value.z, mix(from.focus ? 1 : 0, to.focus ? 1 : 0, t), 6)
    const place = lineup[(t < 0.5 ? from.focus : to.focus) ?? from.focus ?? to.focus ?? '']
    if (place) u.uPool.value.set(place.x, place.z, solo)
    else u.uPool.value.z = solo

    // 5. Mark the places on the pitch, and tell the page where they are on screen.
    const focus = t < 0.5 ? from.focus : to.focus
    const spots = kit.field.material.uniforms.uSpots!.value as THREE.Vector3[]
    SLUGS.forEach((slug, i) => {
      const spot = spots[i]!
      const pointed = stage.hover ? (stage.hover === slug ? 2.4 : 0.35) : 1
      s.spots[i] = follow(s.spots[i]!, Math.max(c.marks * pointed, focus === slug ? c.light * 1.1 : 0), 7)
      spot.z = s.spots[i]!
      if (c.marks < 0.01) return
      tmp.a.set(spot.x, 0, spot.y).project(lens)
      stage.at[slug] = { x: ((tmp.a.x + 1) / 2) * size.width, y: ((1 - tmp.a.y) / 2) * size.height }
    })

    // 6. Rest when the page covers the ground; otherwise keep the air moving.
    const resting = c.light < 0.012 && light === 0
    if (resting !== s.resting) {
      s.resting = resting
      onRest(resting)
    }
    const settling = s.walk < 1 || s.on < 1 || Math.abs(s.off - (stage.off ? 1 : 0)) > 0.002 || gap > 0.01
    if (!resting && ((!calm && !stage.paused) || settling || stage.dragging || Math.abs(s.turnY) + Math.abs(s.turnX) > 0.001)) invalidate()
    if (resting && c.light > 0.0005 && !calm) invalidate()
  })

  return <primitive object={kit.scene} />
}
