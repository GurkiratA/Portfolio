'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { projects } from '@/lib/projects'
import { cues, lineup, podium, spot as penalty, stage, type Shot3D } from '@/lib/stage'
import { site } from '@/lib/site'
import { SLUGS, ball, boards, floodlights, goals, pitch, stands, structure, tunnel } from './ground'
import { confetti, cups, dust, flags, shirts } from './props'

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
  const shade = add(football.shadowGeo, football.shadowMat, 1)
  shade.position.set(penalty.x, 0.004, penalty.z)
  const sphere = add(football.geometry, football.material)
  sphere.position.set(penalty.x, 0.11, penalty.z)
  const kits = shirts(shared, projects.map((p) => ({ slug: p.slug, name: p.name, no: p.shirt.no })))
  scene.add(...kits)
  const prizes = cups(shared)
  prizes.group.position.set(podium.x, 0, podium.z)
  scene.add(prizes.group)
  const banners = flags(shared)
  add(banners.cloth, banners.material)
  scene.add(banners.poles)
  const motes = dust(shared, lite ? 90 : 220)
  const specks = new THREE.Points(motes.geometry, motes.material)
  specks.frustumCulled = false
  specks.renderOrder = 6
  scene.add(specks)
  const paper = confetti(shared, lite ? 110 : 240)
  add(paper.geometry, paper.material, 6)
  const walls = add(walkway.geometry, walkway.material, 5)
  return { shared, field, scene, sphere, shade, walls, kits, prizes, seats, net, motes, paper }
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
  const live = useRef({ walk: calm ? 1 : 0, on: calm ? 1 : 0, off: 0, turnX: 0, turnY: 0, lookX: 0, lookY: 0, time: 0, spots: SLUGS.map(() => 0), resting: false, shot: 0, roll: 0, cheer: 0, cups: 0 })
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
        if (!m.isMesh && !(o as THREE.Points).isPoints) return
        m.geometry.dispose()
        const map = m.material.uniforms.uMap?.value as THREE.Texture | undefined
        map?.dispose()
        m.material.dispose()
      })
    },
    [kit],
  )

  useFrame((_, rawDt) => {
    if (stage.covered) return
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

    // 4b. A shot at goal: struck from the spot, into the net, and back again.
    if (stage.kick && !s.shot) s.shot = 0.0001
    stage.kick = 0
    const hit = kit.net.netMat.uniforms.uHit!.value as THREE.Vector4
    const FLIGHT = 0.62
    if (s.shot) {
      const was = s.shot
      s.shot += dt
      const p = kit.sphere.position
      const k = Math.min(1, s.shot / FLIGHT)
      const goal = tmp.a.set(54.45, 1.75, 2.1)
      if (s.shot < FLIGHT) {
        // It bends on the way.
        p.set(mix(penalty.x, goal.x, k), mix(0.11, goal.y, k) + Math.sin(k * Math.PI) * 0.35, mix(penalty.z, goal.z, k * k * 0.7 + k * 0.3))
      } else {
        if (was < FLIGHT) {
          hit.set(goal.x + 0.15, goal.y, goal.z, 1)
          s.cheer = 1
          stage.scored()
        }
        const f = s.shot - FLIGHT
        const drop = Math.max(0.11, goal.y - 4.9 * f * f)
        const landed = Math.sqrt((goal.y - 0.11) / 4.9)
        const bounce = f > landed ? Math.abs(Math.sin((f - landed) * 6)) * 0.34 * Math.exp(-(f - landed) * 2.6) : 0
        p.set(goal.x + Math.sin(Math.min(1, f * 5) * Math.PI) * 0.5 - Math.min(f, 1.2) * 0.6, drop + bounce, goal.z - Math.min(f, 1.2) * 0.25)
      }
      s.roll += dt * (s.shot < FLIGHT ? 26 : 5 * Math.exp(-(s.shot - FLIGHT) * 2))
      if (s.shot > 3.6) {
        s.shot = 0
        p.set(penalty.x, 0.11, penalty.z)
      }
    }
    hit.w = Math.max(0, hit.w * (1 - dt * 2.6)) * (0.9 + 0.1 * Math.cos(s.time * 22))
    s.cheer = Math.max(0, s.cheer - dt * 0.24)
    kit.seats.material.uniforms.uCheer!.value = Math.min(1, s.cheer * 1.6)
    kit.sphere.rotation.set(0, s.shot ? 0 : s.time * 0.12, -s.roll)
    kit.shade.position.set(kit.sphere.position.x, 0.004, kit.sphere.position.z)
    kit.shade.scale.setScalar(1 + kit.sphere.position.y * 0.5)

    // A project's own shot narrows the light to where it stands.
    const solo = follow(u.uPool.value.z, mix(from.focus ? 1 : 0, to.focus ? 1 : 0, t), 6)
    const aimed = (t < 0.5 ? from.focus : to.focus) ?? from.focus ?? to.focus ?? ''
    const place = aimed === 'cups' ? podium : lineup[aimed]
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
      // The shirt stands on its place and turns to the camera, swaying.
      const kitOf = kit.kits[i]!
      const shown = Math.min(1.25, s.spots[i]!)
      kitOf.visible = shown > 0.02 && c.light > 0.01
      if (kitOf.visible) {
        const from3 = kitOf.position.set(spot.x, 0, spot.y)
        const [ex, ez] = [lens.position.x - from3.x, lens.position.z - from3.z]
        const lift = Math.atan2(lens.position.y, Math.hypot(ex, ez))
        const size3 = mix(2.75, 4.6, c.marks) * (0.25 + 0.75 * Math.min(1, shown * 1.1)) * (stage.hover === slug ? 1.25 : 1)
        const pop = calm ? 1 : 1 + Math.sin(Math.min(1, shown) * Math.PI) * 0.12
        kitOf.scale.setScalar(size3 * pop)
        kitOf.position.y = size3 * 0.86 + (calm ? 0 : Math.sin(s.time * 1.3 + i) * 0.09)
        const spinIn = calm ? 0 : (1 - Math.min(1, shown)) * 3
        kitOf.rotation.set(-lift * 0.72 * c.marks, Math.atan2(ex, ez) + (calm ? 0 : Math.sin(s.time * 0.8 + i * 1.7) * 0.24) + spinIn - (calm ? 0 : s.lookX * 0.18), 0, 'YXZ')
        ;(kitOf.material as THREE.ShaderMaterial).uniforms.uGlow!.value = stage.hover === slug ? 1 : 0.35
      }
      if (c.marks < 0.01) return
      tmp.a.set(spot.x, 0, spot.y).project(lens)
      stage.at[slug] = { x: ((tmp.a.x + 1) / 2) * size.width, y: ((1 - tmp.a.y) / 2) * size.height }
    })

    // The trophies turn slowly while they are in shot.
    s.cups = follow(s.cups, focus === 'cups' ? 1 : 0, 5)
    kit.prizes.group.visible = s.cups > 0.01
    if (kit.prizes.group.visible) {
      kit.prizes.group.scale.setScalar(0.6 + 0.4 * s.cups)
      kit.prizes.spin.forEach((o, i) => (o.rotation.y = s.time * 0.35 * (i ? -1 : 1) + i + s.lookX * 0.3))
    }
    const paper = kit.paper.material.uniforms
    const party = s.cheer > 0
    if (party) (paper.uAt!.value as THREE.Vector3).set(50, 0, 0)
    else (paper.uAt!.value as THREE.Vector3).set(podium.x, 0, podium.z)
    paper.uAmount!.value = calm ? 0 : party ? Math.min(1, s.cheer * 2) : s.cups * 0.45
    kit.motes.material.uniforms.uPx!.value = size.height * gl.getPixelRatio()

    // 6. Rest when the page covers the ground; otherwise keep the air moving.
    const resting = c.light < 0.012 && light === 0
    if (resting !== s.resting) {
      s.resting = resting
      onRest(resting)
    }
    const settling = s.shot > 0 || hit.w > 0.01 || s.walk < 1 || s.on < 1 || Math.abs(s.off - (stage.off ? 1 : 0)) > 0.002 || gap > 0.01
    if (!resting && ((!calm && !stage.paused) || settling || stage.dragging || Math.abs(s.turnY) + Math.abs(s.turnX) > 0.001)) invalidate()
    if (resting && c.light > 0.0005 && !calm) invalidate()
  })

  return <primitive object={kit.scene} />
}
