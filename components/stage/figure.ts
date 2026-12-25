/**
 * The players. One body, grown from rounded shapes blended together and turned into a mesh when
 * the page loads, then posed in the vertex shader: running, kicking, cheering, diving.
 */
import * as THREE from 'three'
import { printed } from './kits'
import { NIGHT, type Uniforms } from './ground'
import { TIP } from './match'
import type { Steps } from './steps'

type V = readonly [number, number, number]

const blend = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - h * h * k * 0.25
}
/** Asked for a million times while the page loads, and several times as fast as Math.hypot. */
const long = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z)
/** A limb from a to b, thicker at one end. */
const limb = (x: number, y: number, z: number, a: V, b: V, ra: number, rb: number) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]
  const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz)))
  return long(x - a[0] - dx * t, y - a[1] - dy * t, z - a[2] - dz * t) - ra - (rb - ra) * t
}
const egg = (x: number, y: number, z: number, c: V, r: V) => {
  const px = (x - c[0]) / r[0], py = (y - c[1]) / r[1], pz = (z - c[2]) / r[2]
  const k = long(px, py, pz)
  const g = long(px / r[0], py / r[1], pz / r[2])
  return k < 1e-4 ? -Math.min(...r) : (k * (k - 1)) / g
}

const JOINT = { hip: [0.095, 0.93, 0], knee: [0.105, 0.5, 0.01], shoulder: [0.18, 1.42, -0.005], elbow: [0.38, 1.22, -0.012], wrist: [0.55, 1.05, 0.004] } as const
/** The body is modelled with its arms held out, so they come away from the shirt cleanly. This lowers them. */
const LOWER = 0.56
const spread = (p: readonly number[], a: number) => {
  const [x, y] = [p[0]! - JOINT.shoulder[0], p[1]! - JOINT.shoulder[1]]
  return [JOINT.shoulder[0] + x * Math.cos(a) - y * Math.sin(a), JOINT.shoulder[1] + x * Math.sin(a) + y * Math.cos(a), p[2]!]
}
const REACH = JOINT.elbow.map((v, i) => v - JOINT.shoulder[i]!)
const UPPER = Math.hypot(...REACH)

const SHIRT: [number, number][] = [[0.8, 0.218], [0.86, 0.216], [0.98, 0.204], [1.1, 0.19], [1.28, 0.198], [1.4, 0.185], [1.47, 0.12], [1.53, 0.05]]
const shirtAt = (y: number) => {
  let i = 1
  while (i < SHIRT.length - 1 && SHIRT[i]![0] < y) i++
  const [a, b] = [SHIRT[i - 1]!, SHIRT[i]!]
  const t = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0])))
  return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t)
}

const arms = (x: number, y: number, z: number) => {
  const { shoulder, elbow, wrist } = JOINT
  let d = blend(limb(x, y, z, shoulder, elbow, 0.05, 0.039), limb(x, y, z, elbow, wrist, 0.041, 0.026), 0.02)
  d = blend(d, limb(x, y, z, [0.565, 1.035, 0.006], [0.622, 0.978, 0.014], 0.03, 0.024), 0.03)
  // A loose sleeve, cut square to the arm.
  const along = ((x - shoulder[0]) * REACH[0]! + (y - shoulder[1]) * REACH[1]! + (z - shoulder[2]) * REACH[2]!) / UPPER
  const sleeve = Math.max(limb(x, y, z, shoulder, elbow, 0.07, 0.077), along - 0.215)
  return Math.min(d, sleeve)
}
const legs = (x: number, y: number, z: number) => {
  const { hip, knee } = JOINT
  let d = blend(limb(x, y, z, hip, knee, 0.085, 0.056), limb(x, y, z, knee, [0.105, 0.1, -0.012], 0.054, 0.036), 0.03)
  d = blend(d, egg(x, y, z, [0.107, 0.35, -0.03], [0.052, 0.12, 0.052]), 0.05)
  d = blend(d, egg(x, y, z, [0.112, 0.045, 0.052], [0.046, 0.05, 0.142]), 0.03)
  const shorts = Math.max(limb(x, y, z, [0.085, 0.96, 0], [0.118, 0.5, 0.008], 0.112, 0.12), 0.6 - y)
  return Math.min(d, blend(shorts, egg(x, y, z, [0, 0.94, -0.005], [0.18, 0.12, 0.125]), 0.05))
}
const trunk = (x: number, y: number, z: number) => {
  const cloth = Math.max((long(x, 0, z * 1.5) - shirtAt(y)) * 0.72, 0.855 - y, y - 1.5)
  const yoke = limb(x, y, z, [0.03, 1.455, -0.012], [0.175, 1.415, -0.006], 0.058, 0.07)
  let head = egg(x, y, z, [0, 1.69, 0.006], [0.077, 0.112, 0.094])
  head = blend(head, egg(x, y, z, [0, 1.625, 0.038], [0.05, 0.05, 0.052]), 0.05)
  head = blend(head, egg(x, y, z, [0, 1.71, -0.014], [0.084, 0.104, 0.1]), 0.02)
  head = blend(head, egg(x, y, z, [0, 1.668, 0.1], [0.012, 0.024, 0.018]), 0.03)
  head = Math.min(head, egg(x, y, z, [0.081, 1.67, -0.004], [0.011, 0.028, 0.019]))
  head = blend(head, limb(x, y, z, [0, 1.46, -0.018], [0, 1.6, -0.006], 0.058, 0.05), 0.04)
  return Math.min(blend(cloth, yoke, 0.05), head)
}
const person = (x: number, y: number, z: number) => {
  const a = Math.abs(x)
  return Math.min(blend(trunk(a, y, z), arms(a, y, z), 0.035), legs(a, y, z))
}

/** Turn a solid described by distances into triangles, `step` metres apart. */
function* solidify(f: (x: number, y: number, z: number) => number, from: V, to: V, step: number, mirrored: boolean): Steps<{ position: number[]; normal: number[]; index: number[] }> {
  const n = [0, 1, 2].map((i) => Math.ceil((to[i]! - from[i]!) / step) + 1) as [number, number, number]
  const start = from.map((v, i) => (v + to[i]!) / 2 - ((n[i]! - 1) * step) / 2) as [number, number, number]
  const at = (i: number, j: number, k: number) => (k * n[1] + j) * n[0] + i
  const field = new Float32Array(n[0] * n[1] * n[2])
  // Most of the box is air. A block whose middle is far from the surface is all air, or all body, and one look is enough.
  const B = 4
  const middle = (B - 1) / 2
  const far = (Math.sqrt(3) * middle + 1) * step * 1.5
  for (let k0 = 0; k0 < n[2]; k0 += B) for (let j0 = 0; j0 < n[1]; j0 += B) {
    if (j0 % 24 === 0) yield
    for (let i0 = 0; i0 < n[0]; i0 += B) {
      const d = f(start[0] + (i0 + middle) * step, start[1] + (j0 + middle) * step, start[2] + (k0 + middle) * step)
      const near = Math.abs(d) < far
      for (let k = k0; k < Math.min(n[2], k0 + B); k++) for (let j = j0; j < Math.min(n[1], j0 + B); j++) for (let i = i0; i < Math.min(n[0], i0 + B); i++) {
        const twin = n[0] - 1 - i
        field[at(i, j, k)] = mirrored && twin < i ? field[at(twin, j, k)]! : near ? f(start[0] + i * step, start[1] + j * step, start[2] + k * step) : d
      }
    }
  }
  const position: number[] = []
  const normal: number[] = []
  const index: number[] = []
  const cell = new Int32Array(field.length).fill(-1)
  const E = step * 0.4
  const corner = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [c & 1, (c >> 1) & 1, (c >> 2) & 1] as const)
  const next = corner.map(([a, b, c]) => at(a, b, c))
  const v = new Float32Array(8)
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    if (i === 0 && j % 24 === 0) yield
    const here = at(i, j, k)
    let inside = 0
    for (let c = 0; c < 8; c++) if ((v[c] = field[here + next[c]!]!) < 0) inside++
    if (!inside || inside === 8) continue
    let [sx, sy, sz, hits] = [0, 0, 0, 0]
    for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) {
      const b = a | bit
      if (b === a || v[a]! < 0 === v[b]! < 0) continue
      const t = v[a]! / (v[a]! - v[b]!)
      sx += corner[a]![0] + (corner[b]![0] - corner[a]![0]) * t
      sy += corner[a]![1] + (corner[b]![1] - corner[a]![1]) * t
      sz += corner[a]![2] + (corner[b]![2] - corner[a]![2]) * t
      hits++
    }
    const [x, y, z] = [start[0] + (i + sx / hits) * step, start[1] + (j + sy / hits) * step, start[2] + (k + sz / hits) * step]
    cell[here] = position.length / 3
    position.push(x, y, z)
    const g = [f(x + E, y, z) - f(x - E, y, z), f(x, y + E, z) - f(x, y - E, z), f(x, y, z + E) - f(x, y, z - E)] as const
    const l = long(...g) || 1
    normal.push(g[0] / l, g[1] / l, g[2] / l)
  }
  // One square for every grid edge the surface crosses.
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    if (i === 1 && j % 24 === 1) yield
    const here = field[at(i, j, k)]! < 0
    const [px, py, pz] = [here !== field[at(i + 1, j, k)]! < 0, here !== field[at(i, j + 1, k)]! < 0, here !== field[at(i, j, k + 1)]! < 0]
    if (!px && !py && !pz) continue
    const c = (x: number, y: number, z: number) => cell[at(i - x, j - y, k - z)]!
    const quad = (a: number, b: number, c: number, d: number) => {
      if (here) index.push(a, b, c, a, c, d)
      else index.push(a, c, b, a, d, c)
    }
    if (px) quad(c(0, 1, 1), c(0, 0, 1), c(0, 0, 0), c(0, 1, 0))
    if (py) quad(c(1, 0, 1), c(1, 0, 0), c(0, 0, 0), c(0, 0, 1))
    if (pz) quad(c(1, 1, 0), c(0, 1, 0), c(0, 0, 0), c(1, 0, 0))
  }
  return { position, normal, index }
}

const ramp = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function* body(step: number): Steps<THREE.InstancedBufferGeometry> {
  const { position, normal, index } = yield* solidify(person, [-0.66, -0.02, -0.19], [0.66, 1.84, 0.23], step, true)
  const bones = new Float32Array((position.length / 3) * 2)
  for (let i = 0; i < position.length / 3; i++) {
    if (i % 2000 === 0) yield
    const [x, y, z] = [position[i * 3]!, position[i * 3 + 1]!, position[i * 3 + 2]!]
    const a = Math.abs(x)
    // How much of each point belongs to the arm and the leg on its side.
    const along = ((a - JOINT.shoulder[0]) * REACH[0]! + (y - JOINT.shoulder[1]) * REACH[1]!) / UPPER
    const arm = y > 0.9 && y < 1.55 ? ramp(-0.05, 0.06, along) * ramp(0.13, 0.2, a) * ramp(0.05, 0.012, arms(a, y, z)) : 0
    bones[i * 2] = arm * Math.sign(x)
    // The shirt hangs from the shoulders, so its hem stays put while the thighs move below it.
    bones[i * 2 + 1] = arm > 0.5 ? 0 : ramp(0.868, 0.77, y)
  }
  const g = new THREE.InstancedBufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3))
  g.setAttribute('bones', new THREE.BufferAttribute(bones, 2))
  g.setIndex(index)
  return g
}

/** Names and numbers for the backs of the shirts, four to a row. */
function lettered(backs: { no: number; name: string }[], cell: number) {
  const c = document.createElement('canvas')
  c.width = c.height = cell * 4
  const x = c.getContext('2d')!
  const family = getComputedStyle(document.body).fontFamily
  x.fillStyle = '#fff'
  x.textAlign = 'center'
  if ('fontStretch' in x) x.fontStretch = 'condensed'
  backs.forEach((b, i) => {
    const [ox, oy] = [((i % 4) + 0.5) * cell, Math.floor(i / 4) * cell]
    x.font = `740 ${cell * 0.135}px ${family}`
    x.fillText(b.name.toUpperCase(), ox, oy + cell * 0.2, cell * 0.82)
    x.font = `800 ${cell * 0.72}px ${family}`
    x.fillText(String(b.no), ox, oy + cell * 0.8, cell * 0.8)
  })
  const t = new THREE.CanvasTexture(c)
  t.anisotropy = 8
  return t
}

type Pose = { x: number; y: number; z: number; face: number; size: number; stride: number; run: number; kick: number; cheer: number; dive: number; foot: number }
export const still = (): Pose => ({ x: 0, y: 0, z: 0, face: 0, size: 0, stride: 0, run: 0, kick: 0, cheer: 0, dive: 0, foot: 0 })

const SKIN = [0xc98d63, 0x8a5636, 0xe0ac84, 0x6b4028, 0xb87a50, 0xd69c70, 0x9b6240]
const HAIR = [0x0c0a0a, 0x17100c, 0x2a1a10, 0x0a0a0c, 0x3a2415, 0x120d0a, 0x1c1210]

export function* team(shared: Uniforms, blues: { no: number; name: string }[], reds: number, lite: boolean) {
  const count = blues.length + reds
  // The full body for whoever is large in the picture, and one with far fewer triangles for the rest.
  const near = yield* body(lite ? 0.019 : 0.0125)
  const far = yield* body(0.025)
  const place = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4)
  const move = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4)
  const more = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4)
  for (const a of [place, move, more]) a.setUsage(THREE.DynamicDrawUsage)
  const look = new Float32Array(count * 3)
  const tone = new Float32Array(count * 3)
  const paint = new THREE.Color()
  for (let i = 0; i < count; i++) {
    paint.setHex(SKIN[(i * 3 + 1) % SKIN.length]!).toArray(tone, i * 3)
    // Which back, which side, and how dark the hair is.
    look.set([i, i < blues.length ? 0 : 1, paint.setHex(HAIR[(i * 5 + 2) % HAIR.length]!).r], i * 3)
  }
  const keeper = (i: number) => i === 0 || i === blues.length
  const kit = new Float32Array(count).map((_, i) => (keeper(i) ? 1 : 0))
  const tie = (g: THREE.InstancedBufferGeometry) => {
    g.setAttribute('place', place)
    g.setAttribute('move', move)
    g.setAttribute('more', more)
    g.setAttribute('look', new THREE.InstancedBufferAttribute(look, 3))
    g.setAttribute('tone', new THREE.InstancedBufferAttribute(tone, 3))
    g.setAttribute('kit', new THREE.InstancedBufferAttribute(kit, 1))
    g.instanceCount = count
    return g
  }
  const v3 = (p: readonly number[]) => `vec3(${p.map((n) => n.toFixed(4)).join(', ')})`
  const material = new THREE.ShaderMaterial({
    uniforms: { ...shared, uKit: { value: printed(lite) }, uMap: { value: lettered([...blues, ...Array.from({ length: reds }, (_, i) => ({ no: [1, 3, 2, 14, 7, 11, 19][i % 7]!, name: 'Bug' }))], lite ? 256 : 512) } },
    vertexShader: `
      attribute vec2 bones; attribute vec4 place, move, more; attribute vec3 look, tone; attribute float kit;
      uniform float uTime;
      varying vec3 vRest, vNor, vPos, vLook, vTone; varying float vArm, vKit;
      void turn(inout vec3 p, inout vec3 n, vec3 pivot, float a, float w) {
        float s = sin(a * w), c = cos(a * w); vec3 q = p - pivot;
        p = pivot + vec3(q.x, q.y * c - q.z * s, q.y * s + q.z * c);
        n = vec3(n.x, n.y * c - n.z * s, n.y * s + n.z * c);
      }
      void spread(inout vec3 p, inout vec3 n, vec3 pivot, float a) {
        float s = sin(a), c = cos(a); vec3 q = p - pivot;
        p = pivot + vec3(q.x * c - q.y * s, q.x * s + q.y * c, q.z);
        n = vec3(n.x * c - n.y * s, n.x * s + n.y * c, n.z);
      }
      void main() {
        vec3 p = position, n = normal; vRest = position; vArm = abs(bones.x); vLook = look; vTone = tone; vKit = kit;
        float side = position.x < 0.0 ? -1.0 : 1.0;
        float stride = move.x + (side > 0.0 ? 0.0 : 3.14159), run = move.y, kick = move.z, cheer = move.w, dive = more.y, foot = more.z;
        vec3 flip = vec3(side, 1.0, 1.0);

        /* Legs. Positive angles bring the limb forward, which is a negative turn about x. */
        float hip = run * (0.18 + 0.78 * sin(stride)), knee = run * (0.28 + 1.35 * max(0.0, cos(stride)));
        float right = step(side, 0.0);
        float back = smoothstep(0.0, 0.32, kick) * (1.0 - smoothstep(0.32, 0.5, kick)), through = smoothstep(0.34, 0.55, kick) * (1.0 - smoothstep(0.6, 1.0, kick));
        float busy = max(back, through);
        hip = mix(hip, mix(0.25, -0.75 * back + 1.25 * through, right), busy);
        knee = mix(knee, mix(0.3, 1.25 * back + 0.12 * through, right), busy);
        /* One boot rests on the ball. */
        hip += foot * right * 0.62; knee += foot * right * 0.98;
        hip += dive * mix(0.7, -0.2, right); knee += dive * mix(1.2, 0.3, right);
        float leg = bones.y;
        if (leg > 0.0) {
          turn(p, n, ${v3(JOINT.knee)} * flip, knee, smoothstep(0.57, 0.43, position.y));
          turn(p, n, ${v3(JOINT.hip)} * flip, -hip, leg);
        }

        /* Arms swing against the legs. */
        float arm = abs(bones.x);
        if (arm > 0.0) {
          float down = dot(position - ${v3(JOINT.shoulder)} * flip, normalize((${v3(JOINT.elbow)} - ${v3(JOINT.shoulder)}) * flip));
          float swing = -run * 0.85 * sin(stride), bend = 0.18 + run * 1.35;
          float up = max(cheer, dive);
          bend = mix(bend, 0.35 + 0.25 * sin(uTime * 9.0 + look.x), up);
          spread(p, n, ${v3(JOINT.shoulder)} * flip, -side * arm * ${LOWER});
          turn(p, n, ${v3(spread(JOINT.elbow, -LOWER))} * flip, -bend, smoothstep(0.23, 0.35, down) * arm);
          swing = mix(swing, 2.75 + 0.18 * sin(uTime * 9.0 + look.x), up) - busy * right * 0.5 + busy * (1.0 - right) * 0.9;
          turn(p, n, ${v3(JOINT.shoulder)} * flip, -swing, arm);
          spread(p, n, ${v3(JOINT.shoulder)} * flip, side * arm * busy * 0.55);
        }

        /* The trunk leans into the run and breathes when standing. */
        float upper = smoothstep(0.85, 1.35, position.y) * (1.0 - leg);
        turn(p, n, vec3(0.0, 0.95, 0.0), run * 0.2 - through * 0.25 + back * 0.12, 1.0 - leg);
        p.x += (1.0 - run) * sin(uTime * 0.9 + look.x) * 0.008 * upper;
        p.z += sin(uTime * 1.5 + look.x * 1.7) * 0.005 * upper;
        p.y += run * (abs(cos(move.x)) * 0.07 - 0.05) - foot * 0.012;
        /* A dive tips the whole body over sideways. */
        if (more.w != 0.0) spread(p, n, vec3(0.0, 0.9, 0.0), more.w);

        float s = sin(place.w), c = cos(place.w);
        p = vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s) * more.x + place.xyz;
        vNor = vec3(n.x * c + n.z * s, n.y, n.z * c - n.x * s);
        vPos = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `
      varying vec3 vRest, vNor, vPos, vLook, vTone; varying float vArm, vKit; uniform sampler2D uMap, uKit; ${NIGHT}
      /* One of the marks from the printed sheet, laid over the cloth. The slope is passed in, so no seam shows at its edge. */
      vec3 mark(vec3 c, vec2 uv, vec2 at, float size, vec2 dx, vec2 dy) {
        if (min(uv.x, uv.y) < 0.0 || max(uv.x, uv.y) > 1.0) return c;
        vec2 k = size / vec2(4.0, 2.0);
        vec4 ink = textureGrad(uKit, (at + uv * size) / vec2(4.0, 2.0), dx * k, dy * k);
        return c * (1.0 - ink.a) + ink.rgb * 0.8;
      }
      void main() {
        vec3 n = normalize(vNor), v = normalize(cameraPosition - vPos), p = vRest;
        bool red = vLook.y > 0.5, arm = vArm > 0.5;
        float collar = length((p.xz - vec2(0.0, -0.016)) * vec2(1.0, 0.92));
        float along = dot(vec3(abs(p.x), p.yz) - ${v3(JOINT.shoulder)}, normalize(${v3(JOINT.elbow)} - ${v3(JOINT.shoulder)}));
        /* Ater play in blue and claret, the Bugs in white. The keepers have a colour of their own. */
        const vec3 BLUE = vec3(0.010, 0.026, 0.215), CLARET = vec3(0.400, 0.006, 0.040), WHITE = vec3(0.62, 0.63, 0.66), INK = vec3(0.014, 0.016, 0.075), GOLD = vec3(0.95, 0.58, 0.02);
        vec3 shirt = red ? WHITE : BLUE, trim = red ? INK : CLARET, shorts = shirt, back = red ? INK : GOLD;
        vec3 wide = fwidth(p), rx = dFdx(p), ry = dFdy(p);
        if (vKit > 0.5) { shirt = red ? vec3(0.03, 0.42, 0.56) : vec3(0.80, 0.17, 0.008); shorts = INK; trim = INK; back = red ? INK : vec3(0.9); }
        vec3 c = vTone * 0.8; float cloth = 0.0, gloss = 0.12;
        if (arm) {
          if (along < 0.217) {
            c = mix(shirt, trim, step(0.203, along)); cloth = 1.0;
            if (!red && vKit < 0.5) c = mix(c, CLARET, smoothstep(0.052, 0.050, along));
          }
          if (vKit > 0.5 && along > 0.50) c = vec3(0.7);
        } else if (p.y > 1.53 || (p.y > 1.42 && collar < 0.078)) {
          /* Hair above a line that runs from the forehead down to the nape. */
          float line = p.y - 1.655 - p.z * 0.62 - 0.012 * noise(p.xz * 70.0);
          c = mix(c, vec3(vLook.z) * vec3(1.0, 0.74, 0.6) + 0.004, smoothstep(-0.004, 0.006, line));
          /* A plain face: brows, eyes and a mouth. */
          if (p.z > 0.04) {
            vec2 e = vec2(abs(p.x) - 0.031, p.y - 1.694);
            float w = max(fwidth(p.y), 0.0006);
            float white = smoothstep(w, -w, length(e * vec2(1.0, 1.75)) - 0.0145);
            c = mix(c, vec3(0.62, 0.64, 0.66), white);
            c = mix(c, vec3(0.012, 0.008, 0.006), smoothstep(w, -w, length(e) - 0.0072) * white);
            c = mix(c, vec3(vLook.z) + 0.004, smoothstep(w, -w, length(vec2(max(abs(e.x) - 0.014, 0.0), e.y - 0.021 + e.x * e.x * 9.0)) - 0.0034));
            c = mix(c, c * vec3(0.5, 0.3, 0.28), smoothstep(w, -w, length(vec2(max(abs(p.x) - 0.018, 0.0), p.y - 1.634 - p.x * p.x * 9.0)) - 0.0034));
          }
        } else if (p.y > 0.855) {
          c = shirt; cloth = 1.0;
          float soft = max(wide.x, 0.0008), off = abs(p.x);
          if (vKit < 0.5) {
            if (!red) {
              /* Broad stripes, claret down the middle. */
              float claret = smoothstep(soft, -soft, off - 0.034) + smoothstep(soft, -soft, abs(off - 0.133) - 0.031);
              c = mix(BLUE, CLARET, clamp(claret, 0.0, 1.0));
            } else if (off > 0.09) {
              /* A dark panel down each side. */
              float girth = atan(p.z * 1.5, off) * 0.19, w = max(fwidth(girth), 0.0008);
              c = mix(c, INK, smoothstep(w, -w, abs(girth - 0.030) - 0.030));
            }
          }
          c = mix(c, red ? INK : BLUE, step(1.42, p.y) * step(collar, 0.094));
          bool behind = p.z < 0.0;
          if (!behind) c = mark(c, vec2(0.5 + p.x / 0.40, (p.y - 1.08) / 0.40), vec2(red ? 2.0 : 0.0, 0.0), 2.0, rx.xy / 0.40, ry.xy / 0.40);
          vec2 uv = vec2(0.5 - p.x / 0.36, (p.y - 1.0) / 0.40);
          if (behind && uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) {
            vec2 cell = vec2(mod(floor(vLook.x + 0.5), 4.0), 3.0 - floor((vLook.x + 0.5) / 4.0));
            c = mix(c, back, texture2D(uMap, (cell + uv) / 4.0).a);
          }
        } else if (p.y > 0.594) { c = mix(shorts, trim, step(0.200, abs(p.x)) * 0.9); cloth = 1.0; }
        else if (p.y < 0.088) { c = red ? vec3(0.03) : vec3(0.72, 0.78, 0.9); gloss = 0.5; if (p.y < 0.016) c = vec3(0.02); }
        else if (p.y < 0.43) { c = mix(shorts, red ? INK : vKit > 0.5 ? vec3(0.6) : CLARET, step(0.385, p.y) * step(p.y, 0.41)); cloth = 0.6; }

        /* Cloth hangs in soft creases that run down and out. */
        float d = distance(cameraPosition, vPos), close = exp(-d * 0.12);
        if (cloth > 0.0) {
          vec2 q = vec2(p.x * 16.0 + p.z * 11.0 + p.y * 5.0, p.y * 9.0 - p.x * 4.0);
          vec2 e = vec2(noise(q + 0.3) - noise(q - 0.3), noise(q.yx * 1.3 + 4.3) - noise(q.yx * 1.3 + 3.7));
          n = normalize(n + (vec3(e.x, e.y * 0.6, e.x * 0.5)) * 0.8 * cloth * close);
          c *= 0.95 + 0.05 * sin(p.y * 900.0) * sin(p.x * 900.0) * close;
        }
        float key = max(dot(n, normalize(vec3(0.35, 0.8, 0.45))), 0.0), fill = max(dot(n, normalize(vec3(-0.65, 0.45, -0.5))), 0.0);
        float face = max(dot(n, v), 0.0);
        /* Under the arms, between the legs and below the hem it is darker. */
        float shut = mix(0.55, 1.0, smoothstep(0.02, 0.10, abs(p.x) + step(0.85, p.y)));
        if (!arm) shut *= mix(0.6, 1.0, smoothstep(0.855, 0.80, p.y) + step(0.855, p.y));
        vec3 lit = c * shut * (0.05 + uLight * (0.30 + 1.0 * key + 0.5 * fill + 0.35 * face));
        lit += c * vec3(0.05, 0.16, 0.08) * max(-n.y, 0.0) * uLight;
        vec3 h = normalize(v + normalize(vec3(0.35, 0.8, 0.45)));
        lit += pow(max(dot(n, h), 0.0), 40.0) * gloss * uLight * vec3(0.8, 0.9, 1.0);
        lit += pow(1.0 - face, 3.5) * vec3(0.16, 0.32, 0.85) * 0.34 * uLight;
        gl_FragColor = vec4(haze(sun(lit, 1.35), d * 0.6), 1.0);
        #include <colorspace_fragment>
      }`,
  })
  // Each body has its own short list of players, written every frame from the full one.
  const lists = [near, far].map((g) => {
    const own = [place, move, more, new THREE.BufferAttribute(look, 3), new THREE.BufferAttribute(tone, 3), new THREE.BufferAttribute(kit, 1)].map((from, i) => {
      const to = new THREE.InstancedBufferAttribute(new Float32Array(from.array), from.itemSize)
      to.setUsage(THREE.DynamicDrawUsage)
      g.setAttribute(['place', 'move', 'more', 'look', 'tone', 'kit'][i]!, to)
      return { from: from.array, to }
    })
    g.instanceCount = count
    return { g, own }
  })
  const view = new THREE.Frustum()
  const both = new THREE.Matrix4()
  const reach = new THREE.Sphere()

  // Four soft shadows each, one from every side of the roof.
  const flat = new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2)
  const pads = new THREE.InstancedBufferGeometry()
  pads.index = flat.index
  pads.setAttribute('position', flat.getAttribute('position'))
  pads.setAttribute('uv', flat.getAttribute('uv'))
  tie(pads)
  const shade = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: shared,
    vertexShader: 'attribute vec4 place, more; varying vec2 vQ; varying float vUp; void main() { vQ = uv * 2.6 - 1.3; vUp = place.y; gl_Position = projectionMatrix * viewMatrix * vec4(position * more.x + vec3(place.x, 0.012, place.z), 1.0); }',
    fragmentShader: `varying vec2 vQ; varying float vUp; uniform float uLight, uDay;
      void main() {
        float a = smoothstep(0.34, 0.0, length(vQ)) * 0.6;
        for (int i = 0; i < 4; i++) { float t = float(i) * 1.5708 + 0.6; vec2 d = vec2(cos(t), sin(t)); float s = clamp(dot(vQ, d) / 1.05, 0.0, 1.0); a += smoothstep(0.17 + s * 0.05, 0.03, length(vQ - d * s * 1.05)) * (1.0 - s) * (i == 0 ? mix(0.36, 1.1, uDay) : mix(0.36, 0.0, uDay)) * uLight; }
        gl_FragColor = vec4(0.0, 0.006, 0.012, min(a, 0.85) / (1.0 + max(vUp, 0.0)));
      }`,
  })
  return {
    near,
    far,
    material,
    pads,
    shade,
    set(i: number, p: Pose) {
      place.setXYZW(i, p.x, p.y, p.z, p.face)
      move.setXYZW(i, p.stride, p.run, p.kick, p.cheer)
      more.setXYZW(i, p.size, Math.abs(p.dive) > 0.01 ? Math.min(1, Math.abs(p.dive)) : 0, p.foot, p.dive * TIP)
    },
    /** Share the players between the two bodies, and leave out whoever the camera can't see. */
    commit(camera: THREE.PerspectiveCamera) {
      place.needsUpdate = move.needsUpdate = more.needsUpdate = true
      view.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
      for (const l of lists) l.g.instanceCount = 0
      for (let i = 0; i < count; i++) {
        const size = more.getX(i)
        if (size < 0.001) continue
        reach.center.set(place.getX(i), place.getY(i) + 0.95 * size, place.getZ(i))
        reach.radius = 1.6 * size
        if (!view.intersectsSphere(reach)) continue
        // How much of the window's height a player fills.
        const tall = (0.92 * size * camera.projectionMatrix.elements[5]!) / reach.center.distanceTo(camera.position)
        const { g, own } = lists[tall > 0.16 ? 0 : 1]!
        const n = g.instanceCount++
        for (const { from, to } of own) for (let k = 0; k < to.itemSize; k++) to.array[n * to.itemSize + k] = from[i * to.itemSize + k]!
      }
      for (const { g, own } of lists) if (g.instanceCount) for (const { to } of own) to.needsUpdate = true
    },
  }
}
