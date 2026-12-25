'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { projects } from '@/lib/projects'
import { isDay } from '@/lib/match'
import { cues, gate, lineup, podium, spot as penalty, stage, wing, type Shot3D } from '@/lib/stage'
import { site } from '@/lib/site'
import { crowd } from './crowd'
import { still, team } from './figure'
import { SLUGS, ball, boards, floodlights, goals, pitch, stands, structure, tunnel } from './ground'
import { BIG, GOAL, LEAP, LOOP, NET, RIVALS, TALL, TEAM, ballAt, dive, holder, pace, rival, spotKick, swing, where, wrap } from './match'
import { confetti, corners, dust, flags } from './props'
import { BOARD, roof, scoreboard } from './roof'
import { sky } from './sky'
import { frame, inSteps, moment, type Steps } from './steps'
import { trophies } from './trophies'

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (t: number) => t * t * (3 - 2 * t)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** `early` is told about each part as soon as it exists, so the graphics card can get it ready while the rest is built. */
function* build(lite: boolean, early: (part: THREE.Object3D) => void) {
  const shared = { uLight: { value: 0 }, uDay: { value: 0 }, uTime: { value: 0 }, uOn: { value: 0 }, uPool: { value: new THREE.Vector3() }, uGate: { value: 0 } }
  const arc = lite ? 10 : 18
  const field = pitch(shared)
  yield
  const seats = stands(shared, arc)
  yield
  const shell = structure(shared, arc)
  yield
  const led = boards(shared, arc, site.name.toUpperCase())
  const lights = floodlights(shared)
  yield
  const net = goals(shared)
  yield
  const football = ball(shared)
  const walkway = tunnel(shared, site.name.toUpperCase())
  const scene = new THREE.Group()
  const add = (g: THREE.BufferGeometry, m: THREE.Material, order = 0) => {
    const mesh = new THREE.Mesh(g, m)
    mesh.frustumCulled = false
    mesh.renderOrder = order
    scene.add(mesh)
    early(mesh)
    return mesh
  }
  const heaven = sky(shared)
  const dome = add(heaven.geometry, heaven.material, -1)
  add(field.geometry, field.material)
  add(seats.lower, seats.material)
  add(seats.upper, seats.material)
  shell.parts.forEach((g) => add(g, shell.material))
  add(led.ribbon, led.ribbonMat)
  led.sides.forEach((g) => add(g, led.sideMat))
  scene.add(net.posts)
  early(net.posts)
  add(net.netGeo, net.netMat, 2)
  add(lights.lamps, lights.lampMat)
  if (!lite) add(lights.beams, lights.beamMat, 3)
  const glare = add(lights.flares, lights.flareMat, 4)
  const shade = add(football.shadowGeo, football.shadowMat, 1)
  shade.position.set(penalty.x, 0.004, penalty.z)
  const sphere = add(football.geometry, football.material)
  sphere.position.set(penalty.x, 0.11, penalty.z)
  const players = yield* team(shared, TEAM.map((slug) => projects.find((p) => p.slug === slug)!).map((p) => ({ no: p.shirt.no, name: p.name })), RIVALS, lite)
  add(players.pads, players.shade, 1)
  add(players.near, players.material)
  add(players.far, players.material)
  const poses = Array.from({ length: TEAM.length + RIVALS }, still)
  const fans = yield* crowd(shared, lite)
  scene.add(fans.group)
  early(fans.group)
  yield
  const cover = roof(shared)
  add(cover.geometry, cover.material)
  scene.add(cover.wires)
  early(cover.wires)
  yield
  const board = scoreboard(shared)
  const screens = add(board.geometry, board.material)
  screens.position.set(0, BOARD.y, BOARD.z)
  const posts = corners(shared)
  add(posts.geometry, posts.material)
  const prizes = yield* trophies(shared)
  prizes.group.position.set(podium.x, 0, podium.z)
  scene.add(prizes.group)
  early(prizes.group)
  yield
  const banners = flags(shared)
  add(banners.cloth, banners.material)
  scene.add(banners.poles)
  early(banners.poles)
  const motes = dust(shared, lite ? 90 : 220)
  const specks = new THREE.Points(motes.geometry, motes.material)
  specks.frustumCulled = false
  specks.renderOrder = 6
  scene.add(specks)
  const paper = confetti(shared, lite ? 110 : 240)
  add(paper.geometry, paper.material, 6)
  const walls = new THREE.Group()
  walls.name = 'tunnel'
  walls.add(add(walkway.geometry, walkway.material), add(walkway.mouth, walkway.glow, 5))
  scene.add(walls)
  // Where the visitor is aiming: a ring and a dot, facing the striker.
  const sight = add(mergeGeometries([new THREE.RingGeometry(0.2, 0.245, 40), new THREE.CircleGeometry(0.05, 20)])!.rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf5f8ff, transparent: true, opacity: 0.95, depthTest: false, side: THREE.DoubleSide }), 7)
  sight.visible = false
  const cheers = TEAM.map(() => 0)
  return { shared, glare, flare: lights.flareMat, field, scene, sphere, shade, walls, players, poses, fans, cover, board, screens, prizes, net, motes, paper, sight, cheers, dome }
}

type Kit = ReturnType<typeof build> extends Generator<void, infer T> ? T : never

/** Wait for the graphics card to finish what it has been given, without holding up the page. */
async function finished(gl: WebGL2RenderingContext) {
  const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
  gl.flush()
  if (!done) return frame()
  for (let i = 0; i < 250; i++) {
    // Not a whole frame: a fast card is done in a moment, and there are many parts.
    await (i < 4 ? moment() : new Promise((r) => setTimeout(r)))
    if (gl.clientWaitSync(done, 0, 0) !== gl.TIMEOUT_EXPIRED) break
  }
  gl.deleteSync(done)
}

/**
 * Get the graphics card ready before anything is shown. Drawing the whole ground at once, with its shaders not
 * yet compiled, would freeze the page for a second. So they compile in the background, and then each part is
 * drawn once by itself, out of sight, which sends its shapes and pictures over a few at a time. The card is its
 * own worker, so this runs while the rest of the ground is still being built.
 */
function rehearsal(gl: THREE.WebGLRenderer, wanted: () => boolean, onPart: (count: number) => void) {
  const card = gl.getContext() as WebGL2RenderingContext
  const room = new THREE.Scene()
  const size = gl.getSize(new THREE.Vector2())
  const camera = new THREE.PerspectiveCamera(60, size.x / Math.max(1, size.y), 0.3, 320)
  const seen = new Set<THREE.Object3D>()
  let line = Promise.resolve()
  let count = 0
  const draw = (o: THREE.Object3D) => {
    // From the landing shot, and for the tunnel from inside it.
    const inside = o.parent?.name === 'tunnel'
    camera.position.set(gate.x, 1.9, inside ? gate.z + 15 : 37)
    camera.lookAt(inside ? gate.x : 4, inside ? 1.9 : 15, -24)
    const { visible, frustumCulled } = o
    o.visible = true
    o.frustumCulled = false
    // A few dots are enough, and a slow card has far less to fill in.
    gl.setViewport(0, 0, 16, 16)
    gl.render(o, camera)
    gl.getSize(size)
    gl.setViewport(0, 0, size.x, size.y)
    o.visible = visible
    o.frustumCulled = frustumCulled
  }
  const add = (part: THREE.Object3D) => {
    const fresh: THREE.Object3D[] = []
    part.traverse((o) => {
      if ('material' in o && !seen.has(o)) fresh.push(o)
    })
    if (!fresh.length) return
    fresh.forEach((o) => seen.add(o))
    const compiled = gl.compileAsync(part, camera, room)
    line = line.then(async () => {
      await compiled
      for (const o of fresh) {
        if (!wanted()) return
        draw(o)
        // One at a time, or a slow card falls behind and the page has to wait for it.
        await finished(card)
        onPart(++count)
      }
    })
  }
  return { add, done: () => line }
}

/** Hand over the new parts between the steps of building the rest, each as a step of its own. */
function* alongside<T extends { scene: THREE.Object3D }>(work: Steps<T>, queue: THREE.Object3D[], hand: (part: THREE.Object3D) => void): Steps<T> {
  for (;;) {
    const step = work.next()
    if (step.done) queue.push(...step.value.scene.children)
    else yield
    while (queue.length) {
      hand(queue.shift()!)
      yield
    }
    if (step.done) return step.value
  }
}

const discard = (kit: Kit) =>
  kit.scene.traverse((o) => {
    const m = o as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
    if (!m.isMesh && !(o as THREE.Points).isPoints) return
    m.geometry.dispose()
    const map = m.material.uniforms?.uMap?.value as THREE.Texture | undefined
    map?.dispose()
    m.material.dispose()
  })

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

type Props = { lite: boolean; calm: boolean; path: string; onReady: () => void; onRest: (rest: boolean) => void }

/** About how many steps the building takes, and how many parts there are. Only the loading screen uses them. */
const STEPS = 600
const PARTS = 63

/** Builds the ground a little at a time, then puts it on the page. */
export default function Stadium(props: Props) {
  const gl = useThree((s) => s.gl)
  const [kit, setKit] = useState<Kit | null>(null)
  const { lite } = props
  useEffect(() => {
    let wanted = true
    let made: Kit | null = null
    void (async () => {
      // The loading screen's number: a little under half is building, the rest is the rehearsal.
      let [steps, parts] = [0, 0]
      const count = () => (stage.built = Math.min(1, steps / STEPS) * 0.45 + Math.min(1, parts / PARTS) * 0.55)
      const queue: THREE.Object3D[] = []
      const { add, done } = rehearsal(gl, () => wanted, (n) => {
        parts = n
        count()
      })
      made = await inSteps(alongside(build(lite, (part) => queue.push(part)), queue, add), () => wanted, () => {
        steps++
        count()
      })
      await done()
      if (wanted) setKit(made)
      else if (made) discard(made)
    })()
    return () => {
      wanted = false
      setKit(null)
      if (made) discard(made)
    }
  }, [lite, gl])
  return kit && <Ground {...props} kit={kit} />
}

function Ground({ kit, calm, path, onReady, onRest }: Props & { kit: Kit }) {
  const { gl, camera, size, invalidate } = useThree()
  const anchors = useRef<Anchor[]>([])
  const cam = useRef<{ from: THREE.Vector3; to: THREE.Vector3; fov: number; light: number; marks: number; pan: [number, number] } | null>(null)
  const live = useRef({ day: isDay() ? 1 : 0, pool: 0, walk: calm ? 1 : 0, on: calm ? 1 : 0, off: 0, turnX: 0, turnY: 0, lookX: 0, lookY: 0, time: 0, spots: SLUGS.map(() => 0), resting: false, roll: 0, cheer: 0, cups: 0, solo: 0, play: calm ? 7.6 : 0, rate: 1, home: 0, spot: 0, asked: false, act: '' as Shot3D['act'] | '', surge: -1, bored: 9, along: 0, target: { y: NET.y, z: NET.z }, dive: -1, saved: false, trick: null as typeof stage.trick, since: 0, touch: -1, shown: 0 })
  const pointer = useRef({ x: 0, y: 0 })
  const tmp = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), eye: new THREE.Vector3(), aim: new THREE.Vector3(), ball: new THREE.Vector3() }), [])

  useEffect(() => {
    const measure = () => {
      anchors.current = readAnchors()
      invalidate()
    }
    measure()
    stage.measure = measure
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

  // Shown from the second frame on, once the first has been drawn.
  useEffect(() => {
    invalidate()
    let id = requestAnimationFrame(() => (id = requestAnimationFrame(onReady)))
    return () => cancelAnimationFrame(id)
  }, [onReady, invalidate])

  useFrame((_, rawDt) => {
    if (stage.covered) return
    const lens = camera as THREE.PerspectiveCamera
    const dt = Math.min(rawDt, 0.05)
    const s = live.current
    if (!calm) s.time += dt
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
    const from = tall ? a.shot.tall : a.shot.wide
    const to = tall ? b.shot.tall : b.shot.wide
    // Along the wing the camera keeps pace with the scroll. Everywhere else it lingers on each shot.
    const alongside = from.act === to.act && (to.act === 'run' || to.act === 'ball')
    t = calm ? Math.round(t) : alongside ? t : smooth(clamp((t - 0.1) / 0.8))
    tmp.a.fromArray(from.from).lerp(tmp.eye.fromArray(to.from), t)
    tmp.b.fromArray(from.to).lerp(tmp.aim.fromArray(to.to), t)
    // Rise a little between two low shots, the way a crane would, rather than skim the grass.
    const travel = Math.hypot(from.from[0] - to.from[0], from.from[2] - to.from[2])
    if (!alongside) tmp.a.y += Math.sin(t * Math.PI) * Math.min(travel * 0.22, 9)
    const fov = mix(from.fov, to.fov, t)
    const light = mix(from.light, to.light, t)
    const marks = mix(from.marks, to.marks, t)
    const pan = [mix(from.pan[0], to.pan[0], t), mix(from.pan[1], to.pan[1], t)] as [number, number]

    const c = (cam.current ??= { from: tmp.a.clone(), to: tmp.b.clone(), fov, light, marks, pan })
    const ease = calm ? 1 : 1 - Math.exp(-8 * dt)
    c.from.lerp(tmp.a, ease)
    c.to.lerp(tmp.b, ease)
    c.fov = follow(c.fov, fov, 8)
    c.light = follow(c.light, light, 8)
    c.marks = follow(c.marks, marks, 8)
    c.pan = [follow(c.pan[0], pan[0], 8), follow(c.pan[1], pan[1], 8)]
    const gap = c.from.distanceTo(tmp.a) + c.to.distanceTo(tmp.b)

    // 2. Walking out: from the tunnel to the touchline, while the floodlights come on.
    const landing = list[0]?.shot === cues.hero && y < size.height * 0.4
    if (!landing) s.walk = s.on = Math.max(s.walk, 1)
    if (!stage.waiting) {
      // Longer steps than the rest may take, so the walk doesn't drag on a slow device.
      const pace = Math.min(rawDt, 0.15)
      s.walk = Math.min(1, s.walk + pace / gate.time)
      s.on = Math.min(1, s.on + pace / 2.8)
    }
    // The page comes in halfway down the tunnel, so nobody waits for the end of the walk.
    if (s.walk > 0.32 && stage.out) {
      stage.out()
      stage.out = null
    }
    if (y > size.height * 0.5) stage.off = false
    s.off = follow(s.off, stage.off ? 1 : 0, 3)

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
    // In the tunnel the visitor looks straight ahead. Out in the open they look up and round to the shot.
    const walking = s.walk < 1 && landing
    const open = walking ? smooth(clamp((s.walk - 0.52) / 0.48)) : 1
    const heading = mix(Math.PI, Math.atan2(aim.x, aim.z), open) + s.turnY - (calm ? 0 : s.lookX * 0.018 - Math.sin(s.time * 0.16) * 0.008)
    const pitchUp = clamp(Math.asin(aim.y / reach) * open + s.turnX - (calm ? 0 : s.lookY * 0.01), -1.5, 1.2)
    aim.set(Math.sin(heading) * Math.cos(pitchUp), Math.sin(pitchUp), Math.cos(heading) * Math.cos(pitchUp))
    if (walking) {
      const left = Math.pow(1 - s.walk, 1.8)
      eye.x = mix(gate.x, eye.x, open)
      eye.z += left * gate.walk
      eye.y += Math.abs(Math.sin(left * gate.walk * 1.15)) * 0.07 * (1 - open) - 0.12 * (1 - open)
    }
    kit.walls.visible = walking
    kit.shared.uGate.value = walking ? 1 : 0
    // Glare is drawn over everything, so it waits until the roof of the tunnel is behind.
    const clear = walking ? smooth(clamp((gate.z + 0.5 - eye.z) / 3)) : 1
    kit.glare.visible = clear > 0
    kit.flare.uniforms.uClear!.value = clear
    lens.position.copy(eye)
    // From above, a squarer window needs a wider lens to keep both goals in.
    const group = (t < 0.5 ? from : to).act === 'team' ? 1 : 0
    s.solo = follow(s.solo, group, 8)
    const squeeze = tall ? 1 : mix(1, Math.max(1, 1.66 / (size.width / size.height)), Math.max(c.marks, s.solo))
    lens.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(c.fov / 2)) * squeeze * (1 + 0.16 * (1 - open))))
    lens.near = c.from.y < 0.5 ? 0.05 : 0.3
    lens.lookAt(tmp.b.copy(eye).add(aim))
    lens.updateProjectionMatrix()
    // Slide the picture sideways without turning the camera.
    lens.projectionMatrix.elements[8] -= c.pan[0]
    lens.projectionMatrix.elements[9] -= c.pan[1]
    lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert()
    lens.updateMatrixWorld()

    // 4. Light.
    const u = kit.shared
    u.uTime.value = s.time
    // The page and the stadium change together, under the light that sweeps over both. By day the lamps are off.
    const noon = isDay() ? 1 : 0
    const same = s.day === noon
    s.day = noon
    const day = (u.uDay.value = smooth(s.day))
    kit.dome.visible = day > 0.001
    u.uOn.value = s.on * (1 - day)
    const rising = clamp((s.on - 0.05) / 0.8)
    // By day the page is pale, so an unlit stadium would be a dark band across it. It fades to the page instead.
    const seen = mix(1, smooth(clamp(c.light / 0.7)), day).toFixed(3)
    if (gl.domElement.style.opacity !== seen) gl.domElement.style.opacity = seen
    u.uLight.value = c.light * mix(0.06, 1, rising) * (1 - s.off * 0.93 * (1 - day))

    // 4b. What is being played: the match, one player on their own, or the shot in the footer.
    const act = (t < 0.5 ? from : to).act === 'none' || (t < 0.5 ? from : to).light === 0 ? (from.light > to.light ? from : to).act : (t < 0.5 ? from : to).act
    if (act !== s.act) {
      s.act = act
      s.spot = 0
      s.asked = false
      s.trick = null
      if (act === 'match' && !calm) s.play = Math.max(s.play, 0.6)
    }
    const hit = kit.net.netMat.uniforms.uHit!.value as THREE.Vector4
    const ball = kit.sphere.position
    const celebrate = () => {
      hit.set(NET.x + 0.5, NET.y, NET.z, 1)
      s.cheer = 1
    }
    // From above the players are drawn larger, and the goals with them.
    const grown = mix(1, TALL, c.marks)
    const goal = kit.net.netMat.uniforms.uBig!.value as THREE.Vector3
    goal.set(mix(1, BIG[0], c.marks), mix(1, BIG[1], c.marks), mix(1, BIG[2], c.marks))
    const focus = t < 0.5 ? from.focus : to.focus
    let shownBall = 1
    let trail = 0
    const moving = !calm
    if (act === 'match' || act === 'player') {
      // Pointing at a player slows the match down, so nobody has to chase a link.
      s.rate = follow(s.rate, stage.hover ? 0.07 : 1, 6)
      const was = wrap(s.play)
      if (moving && c.light > 0.02 && act === 'match') s.play += dt * s.rate
      const now = wrap(s.play)
      if (was < GOAL && now >= GOAL) {
        celebrate()
        s.home = (s.home % 9) + 1
      }
      const b3 = ballAt(s.play, grown, goal)
      const wide = mix(1, 4.5, c.marks)
      ball.set(b3.x, b3.y + 0.11 * wide, b3.z)
      shownBall = act === 'match' && b3.live ? wide : 0
      const passing = kit.field.material.uniforms.uPass!.value as THREE.Vector4
      if (b3.trail) passing.set(b3.trail.x, b3.trail.z, b3.x, b3.z)
      trail = b3.trail ? c.marks : 0
      if (moving) s.roll += dt * 9
      const party = clamp((now - GOAL) / 0.4) * clamp((23 - now) / 0.8)
      const owner = holder(s.play)
      TEAM.forEach((slug, i) => {
        const pose = kit.poses[i]!
        const p = where(slug, s.play)
        const v = pace(slug, s.play)
        const speed = act === 'player' ? 0 : Math.hypot(v.x, v.z)
        const alone = act === 'player' ? (slug === focus ? 1 : 0) : 0
        const home = lineup[slug]!
        pose.x = alone ? home.x : p.x
        pose.z = alone ? home.z : p.z
        // Facing the run, or the ball when standing.
        let want = speed > 0.7 ? Math.atan2(v.x, v.z) : Math.atan2(b3.x - p.x, b3.z - p.z)
        // Name and number first, then round to show the front of the shirt.
        if (alone) s.shown = pose.size < 0.05 ? 0 : s.shown + dt
        const front = calm || s.shown > 2.2
        if (alone) want = Math.atan2(home.x - lens.position.x, home.z - lens.position.z) + (front ? Math.PI + 0.3 : -0.22) + (calm ? 0 : Math.sin(s.time * 0.5) * 0.1 + s.lookX * 0.35)
        else if (party > 0.3) want = Math.atan2(lens.position.x - p.x, lens.position.z - p.z)
        const off = Math.atan2(Math.sin(want - pose.face), Math.cos(want - pose.face))
        pose.face += off * (calm || pose.size < 0.05 ? 1 : 1 - Math.exp((alone ? -4 : -7) * dt))
        const point = stage.hover === slug ? 1.22 : 1
        pose.size = follow(pose.size, act === 'player' ? alone : grown * point, act === 'player' && !alone ? 14 : 9)
        pose.run = follow(pose.run, Math.min(1, speed / 5.5) * (1 - party * 0.8), 8)
        pose.stride += dt * (moving ? s.rate : 0) * (speed * 2.5) / Math.sqrt(grown)
        pose.kick = act === 'player' ? 0 : swing(slug, s.play)
        pose.cheer = act === 'player' ? 0 : party
        pose.y = pose.cheer * Math.abs(Math.sin(s.time * 6 + i)) * 0.3 * grown
        pose.foot = follow(pose.foot, alone, 7)
        if (alone) {
          // On their own, they wait with a boot on the ball.
          const [sx, cx] = [Math.sin(pose.face), Math.cos(pose.face)]
          ball.set(pose.x + sx * 0.3 - cx * 0.11, 0.11, pose.z + cx * 0.3 + sx * 0.11)
          shownBall = pose.size
        }
        if (slug === owner && act === 'match' && speed > 0.5) pose.run = Math.max(pose.run, 0.35)
      })
      for (let i = 0; i < RIVALS; i++) {
        const pose = kit.poses[TEAM.length + i]!
        const p = rival(i, s.play, grown)
        // The keeper dives for the shot, then gets up and walks back to the middle.
        const leap = i === 0 && now > LEAP && now < LOOP - 1 ? dive(now - LEAP) : null
        if (leap) p.z += leap.out * 1.1 * goal.z
        const from = { x: pose.x, z: pose.z }
        // Going round a player in their way, they turn off over a few steps, not in one.
        const slack = i === 0 || pose.size < 0.05 || !moving ? 1 : 1 - Math.exp(-6 * dt)
        pose.x = mix(pose.x, p.x, slack)
        pose.z = mix(pose.z, p.z, slack)
        const speed = moving && dt ? Math.min(8, Math.hypot(pose.x - from.x, pose.z - from.z) / dt) : 0
        // Eyes up the pitch from the dive on, not on the ball in the net behind.
        const want = leap ? -Math.PI / 2 : Math.atan2(b3.x - p.x, b3.z - p.z)
        const off = Math.atan2(Math.sin(want - pose.face), Math.cos(want - pose.face))
        pose.face += off * (calm ? 1 : 1 - Math.exp(-5 * dt))
        pose.size = follow(pose.size, act === 'player' ? 0 : grown, 12)
        pose.run = follow(pose.run, leap?.down ? 0 : Math.min(1, speed / 6), leap?.down ? 14 : 4)
        pose.stride += (dt * speed * 2.5) / Math.sqrt(grown)
        pose.kick = pose.cheer = pose.foot = 0
        pose.y = leap ? leap.lift * grown : 0
        pose.dive = leap ? -leap.lean : 0
      }
    } else for (const pose of kit.poses) {
      if (act !== 'team') pose.size = 0
      pose.y = pose.kick = pose.cheer = pose.foot = pose.dive = 0
    }

    // Tricks: the player on screen, asked by a button or a click on them.
    if (stage.trick) {
      if (act === 'player') {
        s.trick = stage.trick
        s.since = 0
        s.touch = -1
      }
      stage.trick = null
    }
    let twist = 0
    if (s.trick && act === 'player') {
      const pose = kit.poses[TEAM.indexOf(focus ?? '')]
      const k = (s.since += dt)
      const long = { juggle: 5.2, turn: 1.7, celebrate: 3 }[s.trick]
      if (pose && k < long) {
        const [sx, cx] = [Math.sin(pose.face), Math.cos(pose.face)]
        const put = (ahead: number, right: number, high: number) => ball.set(pose.x + sx * ahead - cx * right, high, pose.z + cx * ahead + sx * right)
        // Ease in from, and out to, the boot on the ball.
        const busy = smooth(clamp(k / 0.3)) * smooth(clamp((long - k) / 0.35))
        if (s.trick === 'juggle') {
          const BEAT = 0.62
          const n = Math.floor(k / BEAT)
          const f = (k % BEAT) / BEAT
          const top = [0.5, 0.75, 1.0, 1.45, 1.0, 0.75, 0.5, 0.3][n % 8]!
          put(mix(0.3, 0.42, busy), 0.11, mix(0.11, 0.36 + 4 * top * f * (1 - f), busy))
          // Each touch lifts the boot to meet the ball.
          pose.foot = mix(1, 0.15 + 0.95 * Math.max(0, Math.cos(f * Math.PI * 2)), busy)
          s.roll += dt * 7 * busy
        } else if (s.trick === 'turn') {
          const turn = smooth(clamp((k - 0.15) / 1.25))
          const round = turn * Math.PI * 2
          twist = round
          pose.run = Math.max(pose.run, busy * 0.55)
          pose.stride += dt * 12 * busy
          pose.foot = 1 - busy
          put(0.3 + 0.18 * busy, 0.11, 0.11)
          s.roll += dt * 14 * busy
        } else {
          const away = smooth(clamp(k / 0.45)) * smooth(clamp((long - k) / 0.45))
          // Facing us for it, if not already.
          twist = !calm && s.shown < 2.2 ? away * Math.PI : 0
          pose.foot = 1 - busy
          pose.cheer = busy
          pose.y = busy * Math.abs(Math.sin(k * 6)) * 0.3
          if (s.touch < 0 && k > 0.35) {
            s.touch = 0
            s.cheer = 0.75
          }
        }
      } else s.trick = null
    }

    // About: a ball rolls up the wing with the page.
    // Experience: a player takes it on, at the speed you scroll.
    if (act === 'ball' || act === 'run') {
      const x = c.to.x
      const v = dt ? (x - s.along) / dt : 0
      s.along = x
      if (act === 'ball') {
        ball.set(x, 0.11, wing.z)
        s.roll += Math.abs(v) < 60 ? (v * dt) / 0.11 : 0
      } else {
        const pose = kit.poses[TEAM.indexOf('vela')]!
        const speed = Math.min(9, Math.abs(v))
        const forward = v < -0.4 ? -1 : v > 0.4 ? 1 : Math.sign(Math.sin(pose.face)) || 1
        // Standing still, they turn towards us, so the front of the shirt can be seen.
        const want = forward * (speed < 0.5 ? 0.62 : Math.PI / 2)
        const off = Math.atan2(Math.sin(want - pose.face), Math.cos(want - pose.face))
        pose.face = calm ? want : pose.face + off * (1 - Math.exp(-9 * dt))
        pose.size = 1
        pose.x = x
        pose.z = wing.z
        pose.run = follow(pose.run, clamp(speed / 5), 6)
        pose.stride += dt * Math.min(speed, 7) * 2.5
        pose.foot = follow(pose.foot, speed < 0.5 ? 1 : 0, 7)
        // The ball runs a stride ahead and is nudged on.
        const lead = mix(0.3, 0.62 + 0.16 * Math.sin(pose.stride), pose.run)
        const [sx, cx] = [Math.sin(pose.face), Math.cos(pose.face)]
        ball.set(x + sx * lead - cx * 0.11, 0.11, wing.z + cx * lead + sx * 0.11)
        s.roll += (dt * Math.sign(v) * speed) / 0.16
        // One of the Bugs gives chase, a couple of strides behind.
        const chaser = kit.poses[TEAM.length + 1]!
        chaser.size = 1
        chaser.x = follow(chaser.x, x - forward * 0.98, Math.abs(chaser.x - x) > 6 ? 99 : 5)
        chaser.z = wing.z - 1.5
        const turn = forward * (speed < 0.5 ? 0.4 : Math.PI / 2)
        chaser.face = calm ? turn : follow(chaser.face, turn, 7)
        chaser.run = pose.run
        chaser.stride = pose.stride + 1.9
      }
    }

    // Skills: the whole team. Whoever used the chosen skill jumps.
    if (act === 'team') TEAM.forEach((slug, i) => {
      const pose = kit.poses[i]!
      const back = i < 4
      const on = stage.used.includes(slug)
      pose.x = back ? (i - 1.5) * 1.02 : (i - 5) * 1.02
      pose.z = back ? -0.55 : 0.45
      const want = Math.atan2(lens.position.x * 0.5 - pose.x * 0.6, lens.position.z - pose.z)
      pose.face = want
      const s0 = pose.size < 0.3 ? 0.3 : pose.size
      pose.size = follow(s0, on ? 1 : 0.96, 9)
      pose.run = 0
      pose.cheer = follow(kit.cheers[i]!, on ? 1 : 0, 7)
      kit.cheers[i] = pose.cheer
      pose.y = pose.cheer * (moving ? Math.abs(Math.sin(s.time * 5.2 + i * 0.7)) * 0.22 : 0)
      if (i === 5) {
        ball.set(pose.x + 0.05, 0.11, pose.z + 0.42)
        shownBall = 1
      }
    })
    for (let i = TEAM.length; act === 'team' && i < kit.poses.length; i++) kit.poses[i]!.size = 0

    // The footer: a run-up, a shot, a goal, and again. The button starts it straight away.
    // Point at the goal to choose where the ball goes. The keeper guesses.
    kit.sight.visible = false
    if (act === 'spot-kick' && stage.aim && c.light > 0.5) {
      const ray = tmp.a.set(stage.aim.x, stage.aim.y, 0.5).unproject(lens).sub(lens.position)
      const far = (NET.x - 1.35 - lens.position.x) / ray.x
      if (far > 0) {
        kit.sight.position.set(NET.x - 1.35, clamp(lens.position.y + ray.y * far, 0.25, 2.2), clamp(lens.position.z + ray.z * far, -3.4, 3.4))
        kit.sight.visible = !s.asked || s.spot > spotKick.goal + 0.9
        kit.sight.scale.setScalar(1 + Math.sin(s.time * 7) * 0.06)
      }
    }
    if (stage.kick && act === 'spot-kick' && !(s.asked && s.spot < spotKick.goal + 0.9)) {
      s.asked = true
      s.spot = 0.35
      const [y0, z0] = stage.aim ? [kit.sight.position.y, kit.sight.position.z] : [mix(0.5, 2, Math.random()), (Math.random() < 0.5 ? -1 : 1) * mix(1.6, 3.2, Math.random())]
      s.target = { y: y0, z: z0 }
      // Left, right, or stay. A well placed ball in the corner beats even the right guess.
      s.dive = [-1, 1, Math.sign(z0) || 1, 0][Math.floor(Math.random() * 4)]!
      s.saved = s.dive === 0 ? Math.abs(z0) < 0.8 : Math.sign(z0) === s.dive && Math.abs(z0) > 0.35 && Math.abs(z0) < 2.7 && y0 < 1.75
    } else if (s.spot === 0 && !s.asked) {
      s.target = { y: NET.y, z: NET.z }
      s.dive = -1
      s.saved = false
    }
    stage.kick = 0
    if (act === 'spot-kick') {
      const { strike, goal, again } = spotKick
      const was = s.spot
      if (c.light > 0.5 && (moving || s.asked)) s.spot += Math.min(rawDt, 0.1)
      if (s.spot > again) {
        s.spot = 0
        s.asked = false
      }
      const k = s.spot
      if (was < goal && k >= goal) {
        if (!s.saved) {
          hit.set(NET.x + 0.5, s.target.y, s.target.z, 1)
          s.cheer = 1
          s.home = (s.home % 9) + 1
        }
        if (s.asked) stage.shot(!s.saved)
      }
      // The striker, wearing Vela's number.
      const hero = kit.poses[TEAM.indexOf('vela')]!
      const start = { x: penalty.x - 3.3, z: penalty.z + 1.5 }
      const plant = { x: penalty.x - 0.42, z: penalty.z + 0.2 }
      const go = clamp((k - 0.3) / (strike - 0.3))
      const run = go * go * (3 - 2 * go) * 0.4 + go * 0.6
      const after = clamp((k - goal) / 1.6)
      const home = smooth(clamp((k - 6.2) / (again - 6.2)))
      hero.x = mix(mix(start.x, plant.x, run) + after * 0.9, start.x, home)
      hero.z = mix(mix(start.z, plant.z, run) - after * 0.25, start.z, home)
      const joy = s.saved ? 0 : clamp((k - goal) / 0.25) * clamp((5.6 - k) / 0.5)
      const ahead = Math.atan2(plant.x - start.x, plant.z - start.z)
      hero.face = home > 0 && home < 1 ? ahead : ahead - after * 0.2
      hero.size = 1
      const jog = go > 0 && go < 1 ? 1 : home > 0 && home < 1 ? 0.35 : after > 0 && after < 1 ? 0.4 : 0
      hero.run = follow(hero.run, jog, 9)
      hero.stride += dt * (go < 1 ? 15 : home > 0 ? -6 : 7) * (jog ? 1 : 0)
      const kicked = (k - strike + 0.3) / 0.75
      hero.kick = kicked > 0 && kicked < 1 ? kicked : 0
      hero.cheer = joy
      hero.y = joy * Math.abs(Math.sin((k - goal) * 5.5)) * 0.32
      hero.foot = hero.dive = 0
      // The keeper picks a side as the ball is struck. Left alone, it is the wrong one.
      const wall = kit.poses[TEAM.length]!
      const leap = dive(k - strike - 0.12, s.saved ? s.target.y : undefined)
      wall.x = 52
      // Staying in the middle, they step across to a ball they can reach.
      const across = s.dive ? s.dive * (s.saved ? Math.max(0.2, Math.abs(s.target.z) - 1.05) : 1.9) : s.saved ? s.target.z : 0
      wall.z = Math.sin(s.time * 3) * 0.25 * (1 - leap.out) + leap.out * across
      wall.y = s.dive ? leap.lift : 0
      wall.face = -Math.PI / 2
      wall.size = 1
      wall.run = follow(wall.run, s.dive && leap.down ? 0 : leap.back ? 0.35 : 0.22, 10)
      wall.stride = s.time * 6
      wall.dive = -leap.lean * s.dive
      wall.cheer = !s.dive && s.saved && s.target.y > 1.1 ? leap.lean : 0
      wall.kick = wall.foot = 0
      if (k < strike || k >= 7.4) ball.set(penalty.x, 0.11, penalty.z)
      else if (k < goal) {
        const f = (k - strike) / (goal - strike)
        ball.set(mix(penalty.x, s.saved ? 51.7 : NET.x, f), mix(0.11, s.target.y, f) + Math.sin(f * Math.PI) * 0.35, mix(penalty.z, s.target.z, f * f * 0.7 + f * 0.3))
        s.roll += dt * 26
      } else {
        const f = k - goal
        const landed = Math.sqrt((s.target.y - 0.11) / 4.9)
        const bounce = f > landed ? Math.abs(Math.sin((f - landed) * 6)) * 0.34 * Math.exp(-(f - landed) * 2.6) : 0
        const drop = Math.max(0.11, s.target.y - 4.9 * f * f) + bounce
        // Off the keeper's hands and away, or into the net and down.
        if (s.saved) ball.set(51.7 - (1 - Math.exp(-f * 1.6)) * 4.2, drop, s.target.z + Math.sign(s.target.z || 1) * (1 - Math.exp(-f * 1.4)) * 2.4)
        else ball.set(NET.x + Math.sin(Math.min(1, f * 5) * Math.PI) * 0.5 - Math.min(f, 1.2) * 0.5, drop, s.target.z * (1 - Math.min(f, 1.2) * 0.1))
        s.roll += dt * 5 * Math.exp(-f * 2)
      }
      // It is put back on the spot out of sight.
      shownBall = (1 - clamp((k - 7) / 0.3) + clamp((k - 7.5) / 0.3)) * 1.45
      ball.y += 0.05
      const flight = kit.field.material.uniforms.uPass!.value as THREE.Vector4
      flight.set(penalty.x, penalty.z, ball.x, ball.z)
      trail = clamp((k - strike) / 0.1) * clamp((goal + 0.9 - k) / 0.9) * 0.8
    }
    if (act === 'none') shownBall = 0
    // A wave takes nine seconds to go round. A visitor can start one, and the crowd does so itself every so often.
    if (moving && act === 'match' && s.surge < 0 && s.on >= 1) s.bored += dt
    if (stage.wave || s.bored > 14) {
      s.surge = s.bored = stage.wave = 0
    }
    if (s.surge >= 0) s.surge = s.surge > 1 ? -1 : s.surge + dt / 9
    kit.fans.material.uniforms.uSurge!.value = s.surge
    kit.poses.forEach((p, i) => kit.players.set(i, twist && TEAM[i] === focus ? { ...p, face: p.face + twist } : p))
    kit.players.commit(lens)
    kit.sphere.visible = kit.shade.visible = shownBall > 0.01
    kit.sphere.scale.setScalar(Math.max(shownBall, 0.01))
    const { uTrail, uRing } = kit.field.material.uniforms
    uTrail!.value = trail
    uRing!.value = mix(0.62, 3.5, c.marks)
    hit.w = Math.max(0, hit.w * (1 - dt * 2.6)) * (0.9 + 0.1 * Math.cos(s.time * 22))
    s.cheer = Math.max(0, s.cheer - dt * 0.24)
    kit.fans.material.uniforms.uFull!.value = stage.crowd
    kit.fans.material.uniforms.uCheer!.value = kit.cover.material.uniforms.uCheer!.value = calm ? 0 : Math.min(1, s.cheer * 1.6)
    // Seen from the end of the pitch, on a phone, the board would hang in front of the players.
    kit.screens.visible = !(tall && c.marks > 0.05)
    kit.board.draw(s.home, 1 + Math.floor(((s.play / LOOP) * 14) % 90), s.cheer > 0.35 && Math.sin(s.time * 9) > -0.4)
    kit.sphere.rotation.set(0, act === 'player' ? 0.6 : 0, -s.roll)
    kit.shade.position.set(ball.x, 0.014, ball.z)
    kit.shade.scale.setScalar(shownBall * (1 + ball.y * 0.12))

    // A project's own shot narrows the light to where it stands.
    s.pool = follow(s.pool, mix(from.focus ? 1 : 0, to.focus ? 1 : 0, t), 6)
    const aimed = (t < 0.5 ? from.focus : to.focus) ?? from.focus ?? to.focus ?? ''
    const place = aimed === 'cups' ? podium : lineup[aimed]
    // The one lit circle hardly shows in sunshine.
    const solo = s.pool * (1 - day * 0.85)
    if (place) u.uPool.value.set(place.x, place.z, solo)
    else u.uPool.value.z = solo

    // 5. Mark the places on the pitch, and tell the page where they are on screen.
    const spots = kit.field.material.uniforms.uSpots!.value as THREE.Vector3[]
    SLUGS.forEach((slug, i) => {
      const spot = spots[i]!
      const pointed = stage.hover ? (stage.hover === slug ? 2.4 : 0.35) : 1
      s.spots[i] = follow(s.spots[i]!, Math.max(c.marks * pointed, focus === slug ? c.light * 1.1 : 0), 7)
      spot.z = s.spots[i]!
      const pose = kit.poses[i]!
      spot.x = pose.x
      spot.y = pose.z
      if (c.marks < 0.01) return
      tmp.a.set(pose.x, 0, pose.z).project(lens)
      // Close to the goal they attack, until they are a few steps away from it again.
      const deep = pose.x > (stage.at[slug]?.deep ? 36 : 39)
      stage.at[slug] = { x: ((tmp.a.x + 1) / 2) * size.width, y: ((1 - tmp.a.y) / 2) * size.height, deep }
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
    paper.uBit!.value = party ? mix(1, 5, c.marks) : 1
    ;(paper.uSize!.value as THREE.Vector3).set(9, 6, 7).multiplyScalar(party ? mix(1, 3, c.marks) : 1)
    const solo3 = act === 'player' && focus ? lineup[focus] : undefined
    if (party) (paper.uAt!.value as THREE.Vector3).set(solo3?.x ?? 50, 0, solo3?.z ?? 0)
    else (paper.uAt!.value as THREE.Vector3).set(podium.x, 0, podium.z)
    paper.uAmount!.value = calm ? 0 : party ? Math.min(1, s.cheer * 2) : s.cups * 0.45
    kit.motes.material.uniforms.uPx!.value = size.height * gl.getPixelRatio()

    // 6. Rest when the page covers the ground; otherwise keep the air moving.
    const resting = c.light < 0.012 && light === 0
    if (resting !== s.resting) {
      s.resting = resting
      onRest(resting)
    }
    const settling = !same || s.asked || !!s.trick || s.surge >= 0 || hit.w > 0.01 || s.walk < 1 || s.on < 1 || Math.abs(s.off - (stage.off ? 1 : 0)) > 0.002 || gap > 0.01
    if (!resting && (!calm || settling || stage.dragging || Math.abs(s.turnY) + Math.abs(s.turnX) > 0.001)) invalidate()
    if (resting && c.light > 0.0005 && !calm) invalidate()
  })

  return <primitive object={kit.scene} />
}
