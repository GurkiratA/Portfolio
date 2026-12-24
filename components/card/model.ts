/** The ability card, modelled in code: frame, wings, laurels, plates and the flag that runs through it. */
import * as THREE from 'three'
import { card, overall, score } from '@/lib/profile'
import { site } from '@/lib/site'
import { CLOTH, flagTexture, paintFlag } from '../stage/flag'
import { arena } from './arena'
import { crest, diamond } from './jewels'
import { extrude, family, goldInk, shield, type Keep } from './shapes'
import { walkout } from './walkout'

/** Card units. The front face spans about 2.5 by 4, centred on the origin. */
export const TALL = 4.15

/** A small dark studio with strip lights, so the gold has something to reflect. */
export function studio(gl: THREE.WebGLRenderer) {
  const room = new THREE.Scene()
  room.background = new THREE.Color(0x060a16)
  const lamp = (w: number, h: number, at: [number, number, number], color: number, power: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }))
    m.position.set(...at)
    m.lookAt(0, 0, 0)
    room.add(m)
  }
  lamp(9, 2.2, [0, 8, 3], 0xfff3d6, 9)
  lamp(1.4, 9, [-7, 1, 4], 0xffe2ae, 7)
  lamp(1.1, 8, [7, 2, 3], 0xbfd4ff, 7)
  lamp(5, 1, [2, -6, 5], 0xff5a4a, 2.2)
  lamp(3, 3, [-2, 2, 9], 0xffffff, 1.6)
  lamp(8, 8, [0, 0, -9], 0x3d6fe0, 1.2)
  const maker = new THREE.PMREMGenerator(gl)
  const map = maker.fromScene(room, 0.015).texture
  maker.dispose()
  room.traverse((o) => {
    const m = o as THREE.Mesh<THREE.BufferGeometry, THREE.Material>
    if (!m.isMesh) return
    m.geometry.dispose()
    m.material.dispose()
  })
  return map
}

function ring(outer: number, inner: number, depth: number, bevel: number, z: number) {
  const s = shield(outer)
  s.holes.push(new THREE.Path(shield(inner).getPoints(28).reverse()))
  return extrude(s, depth, bevel, z)
}

/** Hand-finished metal: a soft ripple in the normals, so flat faces still shimmer. */
function hammered() {
  const N = 128
  const wave = (x: number, y: number) => {
    let h = 0
    for (let i = 1; i <= 7; i++) h += Math.sin(((x * ((i * 3) % 5 + 1) + y * ((i * 2) % 7 - 3)) / N) * Math.PI * 2 + i * 1.7) / (i * 0.5 + 1)
    return h
  }
  const data = new Uint8Array(N * N * 4)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const o = (y * N + x) * 4
    data[o] = 128 + (wave(x + 1, y) - wave(x - 1, y)) * 130
    data[o + 1] = 128 + (wave(x, y + 1) - wave(x, y - 1)) * 130
    data[o + 2] = data[o + 3] = 255
  }
  const t = new THREE.DataTexture(data, N, N)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(0.8, 0.8)
  t.magFilter = THREE.LinearFilter
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.needsUpdate = true
  return t
}

/** Black marble with gold and pale veins, for the wings. Drawn once, the same every time. */
function marble() {
  const [w, h] = [512, 1024]
  const canvas = document.createElement('canvas')
  canvas.width = w * 2
  canvas.height = h * 2
  const c = canvas.getContext('2d')!
  c.scale(2, 2)
  let seed = 11
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  c.fillStyle = '#08080b'
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 46; i++) {
    const [x, y, r] = [random() * w, random() * h, 40 + random() * 130]
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, `rgb(74 72 80 / ${0.08 + random() * 0.2})`)
    g.addColorStop(1, 'rgb(74 72 80 / 0)')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  }
  const vein = (x: number, y: number, way: number, wide: number, long: number, ink: string) => {
    c.strokeStyle = ink
    for (let i = 0; i < long && wide > 0.4; i++) {
      way += (random() - 0.5) * 0.9
      const [nx, ny] = [x + Math.cos(way) * 17, y + Math.sin(way) * 17]
      c.lineWidth = wide * (0.5 + random())
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(nx, ny)
      c.stroke()
      ;[x, y] = [nx, ny]
      if (random() < 0.13) vein(x, y, way + (random() < 0.5 ? -0.8 : 0.8), wide * 0.55, long * 0.4, ink)
      wide *= 0.985
    }
  }
  c.lineCap = 'round'
  for (let i = 0; i < 9; i++) vein(random() * w, random() * h, 0.9 + random() * 0.9, 2.6, 40, 'rgb(196 190 182 / 0.5)')
  for (let i = 0; i < 10; i++) vein(random() * w, random() * h, 0.7 + random() * 1.1, 4.6, 46, i % 3 ? '#d79a35' : '#ffdc8c')
  for (let i = 0; i < 420; i++) {
    c.fillStyle = random() < 0.3 ? '#fff0c0' : '#c98f2e'
    c.fillRect(random() * w, random() * h, 1 + random() * 3, 1 + random() * 3)
  }
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  // One wing fits inside one copy, so no seam shows.
  map.repeat.set(0.5, 0.3)
  map.offset.y = 0.42
  map.anisotropy = 16
  return map
}

/** Pale gold with bright veins, for the name plate and the panel behind the stats. */
function goldLeaf() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 640
  const c = canvas.getContext('2d')!
  let seed = 5
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  c.fillStyle = '#e4b14a'
  c.fillRect(0, 0, 1024, 640)
  for (let i = 0; i < 60; i++) {
    const [x, y, r] = [random() * 1024, random() * 640, 40 + random() * 150]
    const ink = i % 2 ? '255 220 120' : '190 128 34'
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, `rgb(${ink} / 0.3)`)
    g.addColorStop(1, `rgb(${ink} / 0)`)
    c.fillStyle = g
    c.fillRect(0, 0, 1024, 640)
  }
  c.lineCap = 'round'
  for (let i = 0; i < 13; i++) {
    let [x, y, way] = [random() * 1024, 640, -0.5 - random() * 0.7]
    c.strokeStyle = `rgb(255 246 190 / ${0.35 + random() * 0.45})`
    for (let k = 0; k < 60; k++) {
      way += (random() - 0.5) * 0.7
      c.lineWidth = 0.6 + random() * 2.6
      c.beginPath()
      c.moveTo(x, y)
      x += Math.cos(way) * 16
      y += Math.sin(way) * 16
      c.lineTo(x, y)
      c.stroke()
    }
  }
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  // The panel spans about 2.2 by 1.3 card units, and one copy covers it.
  map.repeat.set(0.41, 0.7)
  map.offset.set(0.5, 1.3)
  map.anisotropy = 16
  return map
}

/** A see-through sheet the size of the card's face, drawn in card units. */
function sheet(draw: (c: CanvasRenderingContext2D, x: (u: number) => number, y: (u: number) => number, k: number) => void) {
  const [w, h, k] = [2.6, 4, 460]
  const canvas = document.createElement('canvas')
  canvas.width = w * k
  canvas.height = h * k
  const c = canvas.getContext('2d')!
  c.textBaseline = 'alphabetic'
  draw(c, (u) => (u + w / 2) * k, (u) => (h / 2 - u) * k, k)
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 16
  return { map: t, geometry: new THREE.PlaneGeometry(w, h) }
}

/** Write a line, squeezed if it would pass `max`. */
function write(c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, weight: number, max: number, narrow = true) {
  c.font = `${weight} ${size}px ${family()}`
  // Not in every browser. Without it the letters are simply a little wider.
  if ('fontStretch' in c) c.fontStretch = narrow ? 'condensed' : 'normal'
  c.fillText(text, x, y, max)
}

const PLATE = `
  varying vec2 vP; varying vec3 vView; varying vec3 vN;
  void main() {
    vP = position.xy; vN = normalize(normalMatrix * normal);
    vec4 v = modelViewMatrix * vec4(position, 1.0); vView = normalize(-v.xyz); gl_Position = projectionMatrix * v;
  }`

export function build(gl: THREE.WebGLRenderer, photo: THREE.Texture) {
  const time = { value: 0 }
  const env = studio(gl)
  const trash: { dispose: () => void }[] = [env, photo]
  const keep: Keep = (x) => (trash.push(x), x)

  const normalMap = keep(hammered())
  const normalScale = new THREE.Vector2(0.55, 0.55)
  const gold = keep(new THREE.MeshStandardMaterial({ color: 0xe8a93a, metalness: 1, roughness: 0.22, envMap: env, envMapIntensity: 1.15, normalMap, normalScale }))
  const pale = keep(new THREE.MeshStandardMaterial({ color: 0xf6cd74, metalness: 1, roughness: 0.3, envMap: env, envMapIntensity: 0.95, normalMap, normalScale }))
  // Partly its own light, so the plate and the panel stay the same gold however the card is turned.
  const satin = (map: THREE.Texture) => keep(new THREE.MeshStandardMaterial({ map: keep(map), emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.55, metalness: 0.55, roughness: 0.4, envMap: env, envMapIntensity: 0.5 }))
  const panelGold = goldLeaf()
  const plateGold = panelGold.clone()
  plateGold.offset.y = 0.95
  const ribbon = satin(plateGold)
  const polished = keep(new THREE.MeshStandardMaterial({ color: 0xeca936, metalness: 1, roughness: 0.4, envMap: env, envMapIntensity: 0.95, normalMap, normalScale: new THREE.Vector2(0.12, 0.12) }))
  const slab = keep(new THREE.MeshStandardMaterial({ map: keep(marble()), metalness: 0.25, roughness: 0.28, envMap: env, envMapIntensity: 0.9 }))
  const onyx = keep(new THREE.MeshStandardMaterial({ color: 0x0b0b0f, metalness: 0.5, roughness: 0.3, envMap: env, envMapIntensity: 0.9 }))

  const body = new THREE.Group()
  const add = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D = body) => {
    const mesh = new THREE.Mesh(keep(g), m)
    to.add(mesh)
    return mesh
  }

  // Frame: a wide gold band, a thin raised one inside it, a black line between.
  add(ring(0, 0.1, 0.12, 0.028, -0.06), gold)
  add(ring(0.095, 0.13, 0.05, 0.008, -0.025), onyx)
  add(ring(0.125, 0.155, 0.1, 0.012, -0.05), pale)

  // Wings: black marble in a gold edge, a chiselled gold blade, then marble again, stepping back.
  const WING = [
    { foot: [1.36, -0.72], tip: [1.55, 1.74], root: 1.42, stone: true },
    { foot: [1.5, -0.5], tip: [1.79, 1.6], root: 1.02, stone: false },
    { foot: [1.62, -0.3], tip: [1.95, 1.16], root: 0.78, stone: true },
  ] as const
  for (const s of [1, -1]) {
    WING.forEach(({ foot, tip, root, stone: dark }, i) => {
      const z = -0.1 - i * 0.075
      const blade = (o: number) => {
        const p = new THREE.Shape()
        const pts = [[1.17 + o * 0.6, -1.15 + o * 3], [foot[0] - o, foot[1]], [tip[0] - o, tip[1] - o * 2.6], [1.17 + o * 0.6, root - o]].map(([x, y]) => [s * x!, y!] as const)
        pts.forEach(([x, y], n) => (n ? p.lineTo(x, y) : p.moveTo(x, y)))
        p.closePath()
        return p
      }
      add(extrude(blade(0), 0.045, 0.014, z, 2), i % 2 ? pale : gold)
      if (dark) return void add(extrude(blade(0.042), 0.09, 0.004, z - 0.022, 1), slab)
      // Two long flat faces that meet in a ridge, so one side is always bright and the other dark.
      const inner = WING[0]
      const top = z + 0.062
      const at = (x: number, y: number, up: number) => [s * x, y, top + up]
      const [a, b, c, d] = [at(foot[0] - 0.012, foot[1], 0), at(tip[0] - 0.012, tip[1] - 0.05, 0), at(inner.foot[0] - 0.04, inner.foot[1], 0), at(inner.tip[0] - 0.09, 1.2, 0)]
      const [low, high] = [at((foot[0] + inner.foot[0]) / 2, foot[1] - 0.1, 0.07), at(tip[0] - 0.105, tip[1] - 0.3, 0.07)]
      const faces = [a, b, high, a, high, low, low, high, d, low, d, c, b, d, high]
      if (s < 0) for (let k = 0; k < faces.length; k += 3) [faces[k + 1], faces[k + 2]] = [faces[k + 2]!, faces[k + 1]!]
      const chisel = new THREE.BufferGeometry()
      chisel.setAttribute('position', new THREE.Float32BufferAttribute(faces.flat(), 3))
      chisel.setAttribute('uv', new THREE.Float32BufferAttribute(faces.flatMap((v) => [v[0]!, v[1]!]), 2))
      chisel.computeVertexNormals()
      add(chisel, polished)
    })
  }

  // Laurels.
  const leafShape = new THREE.Shape()
  leafShape.moveTo(0, 0)
  leafShape.bezierCurveTo(0.09, 0.05, 0.1, 0.2, 0.0, 0.36)
  leafShape.bezierCurveTo(-0.08, 0.22, -0.07, 0.06, 0, 0)
  const leaf = keep(new THREE.ExtrudeGeometry(leafShape, { depth: 0.004, bevelThickness: 0.026, bevelSize: 0.03, bevelOffset: -0.026, bevelSegments: 4, curveSegments: 10 }))
  const COUNT = 13
  const leaves = new THREE.InstancedMesh(leaf, gold, COUNT * 4 + 2)
  const at = new THREE.Object3D()
  let n = 0
  for (const s of [1, -1]) {
    const stem = new THREE.CatmullRomCurve3([[0.12, -2.02], [0.72, -1.93], [1.25, -1.62], [1.56, -1.08], [1.66, -0.42], [1.6, 0.2]].map(([x, y]) => new THREE.Vector3(x! * s, y!, 0.02)))
    add(new THREE.TubeGeometry(stem, 40, 0.02, 8), gold)
    for (let i = 0; i <= COUNT; i++) {
      const t = 0.11 + (i / COUNT) * 0.89
      const p = stem.getPoint(t)
      const d = stem.getTangent(t)
      const heading = Math.atan2(d.y, d.x) - Math.PI / 2
      for (const side of i === COUNT ? [0] : [1, -1]) {
        at.position.set(p.x, p.y, 0.03 + (side === 1 ? 0.035 : 0))
        at.rotation.set(0, side * 0.45, heading + side * 0.62, 'ZYX')
        at.scale.setScalar(0.78 + 0.26 * Math.sin(t * Math.PI))
        at.updateMatrix()
        leaves.setMatrixAt(n++, at.matrix)
      }
    }
  }
  leaves.count = n
  body.add(leaves)
  trash.push(leaves)

  // The back: night-blue enamel with gold shards that catch the light as the card turns. The front is open to the flag.
  const enamel = () =>
    keep(new THREE.ShaderMaterial({
      uniforms: { uTime: time },
      vertexShader: PLATE,
      fragmentShader: `
        varying vec2 vP; varying vec3 vView; varying vec3 vN; uniform float uTime;
        float hash(float n) { return fract(sin(n) * 43758.5453); }
        vec3 rainbow(float t) { return 0.5 + 0.5 * cos(6.2832 * (t + vec3(0.0, 0.33, 0.67))); }
        void main() {
          vec2 p = vP - vec2(0.15, 0.25);
          float tilt = dot(vView, normalize(vec3(0.8, 0.5, 0.2)));
          float a = atan(p.y, p.x), r = length(p);
          vec3 c = mix(vec3(0.010, 0.026, 0.10), vec3(0.003, 0.008, 0.032), smoothstep(0.1, 2.1, r));
          /* Shards: uneven wedges, each at its own angle to the light. */
          float wedges = 0.0; vec3 foil = vec3(0.0);
          for (int i = 0; i < 2; i++) {
            float n = i == 0 ? 17.0 : 29.0;
            float w = a / 6.2832 * n + float(i) * 0.37;
            float id = floor(w), f = fract(w);
            float h = hash(id + float(i) * 57.0);
            float edge = smoothstep(0.0, 0.03, f) * smoothstep(h * 0.75 + 0.2, h * 0.75 + 0.14, f);
            float glint = pow(0.5 + 0.5 * sin(h * 40.0 + tilt * 9.0 + uTime * (0.25 + h * 0.4)), 5.0);
            float reach = smoothstep(0.3 + h * 0.5, 0.75 + h * 0.6, r);
            wedges += edge * reach * (0.06 + glint * 0.75) * (i == 0 ? 0.8 : 0.45);
            foil += edge * reach * glint * rainbow(h + tilt * 1.4 + r * 0.25) * 0.13;
          }
          c += vec3(1.0, 0.66, 0.22) * wedges * 0.07 + foil * 0.35;
          c += vec3(0.16, 0.34, 1.0) * exp(-r * r * 1.6) * 0.08;
          float sweep = smoothstep(0.16, 0.0, abs(fract((vP.x + vP.y * 0.5) * 0.16 - uTime * 0.11 + tilt * 0.5) - 0.5));
          c += vec3(0.5, 0.62, 1.0) * sweep * 0.07;
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    }))
  add(new THREE.ShapeGeometry(shield(0.12), 28).rotateY(Math.PI).translate(0, 0, -0.012), enamel())

  // The portrait stands proud of the frame, so the head breaks its top edge.
  photo.colorSpace = THREE.SRGBColorSpace
  photo.anisotropy = 16
  const person = add(new THREE.PlaneGeometry(1.9, 1.9 * (1400 / 792)), keep(new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uMap: { value: photo } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vUv; uniform sampler2D uMap;
      void main() {
        vec4 t = texture2D(uMap, vUv);
        /* A thin warm light around the edge lifts dark clothes off the flag. The photo itself is untouched. */
        float near = 0.0;
        for (int i = 0; i < 12; i++) { float a = float(i) * 0.5236; near += texture2D(uMap, vUv + vec2(cos(a) * 0.016, sin(a) * 0.009)).a; }
        float halo = near / 12.0 * (1.0 - t.a);
        vec3 c = mix(vec3(1.0, 0.93, 0.78), t.rgb, t.a / max(t.a + halo, 1e-3));
        gl_FragColor = vec4(c, clamp(t.a + halo * 0.6, 0.0, 1.0) * smoothstep(0.24, 0.29, vUv.y));
        #include <colorspace_fragment>
      }`,
  })))
  person.position.set(0.13, 0.31, 0.13)
  person.renderOrder = 2

  // Name banner, bowed the way a ribbon sits. It crosses the photo at mid chest, which leaves the stats room below.
  const banner = new THREE.Shape()
  banner.moveTo(-1.17, -0.02)
  banner.quadraticCurveTo(0, 0.2, 1.17, -0.02)
  banner.lineTo(1.17, -0.52)
  banner.quadraticCurveTo(0, -0.32, -1.17, -0.52)
  banner.closePath()
  add(extrude(banner, 0.05, 0.02, 0.15), ribbon)
  const line = new THREE.Shape()
  line.moveTo(-1.19, -0.52)
  line.quadraticCurveTo(0, -0.32, 1.19, -0.52)
  line.lineTo(1.19, -0.56)
  line.quadraticCurveTo(0, -0.36, -1.19, -0.56)
  line.closePath()
  add(extrude(line, 0.07, 0.008, 0.15), onyx)

  // Everything written on the front.
  const layer = (s: ReturnType<typeof sheet>, z: number, order: number, back = false) => {
    keep(s.map)
    const m = add(s.geometry, keep(new THREE.MeshBasicMaterial({ map: s.map, transparent: true, depthWrite: false, toneMapped: false })))
    m.position.z = z
    if (back) m.rotation.y = Math.PI
    m.renderOrder = order
    return m
  }
  const lower = new THREE.Shape()
  lower.moveTo(-1.11, -0.2)
  lower.lineTo(1.11, -0.2)
  lower.lineTo(1.11, -1.18)
  lower.quadraticCurveTo(1.1, -1.42, 0.78, -1.51)
  lower.quadraticCurveTo(0.28, -1.64, 0, -1.83)
  lower.quadraticCurveTo(-0.28, -1.64, -0.78, -1.51)
  lower.quadraticCurveTo(-1.1, -1.42, -1.11, -1.18)
  lower.closePath()
  const panel = add(new THREE.ShapeGeometry(lower, 20).translate(0, 0, 0.14), satin(panelGold))
  panel.renderOrder = 3

  layer(sheet((c, x, y, k) => {
    c.textAlign = 'center'
    c.fillStyle = '#4b360c'
    // Follow the ribbon: each letter sits on the curve.
    const name = site.name
    c.font = `780 ${0.245 * k}px ${family()}`
    if ('fontStretch' in c) c.fontStretch = 'condensed'
    const squeeze = Math.min(1, (2.1 * k) / c.measureText(name).width)
    const total = c.measureText(name).width * squeeze
    let run = -total / 2
    for (const [i, ch] of [...name].entries()) {
      const w = (c.measureText(name.slice(0, i + 1)).width - c.measureText(name.slice(0, i)).width) * squeeze
      const u = (run + w / 2) / k
      c.save()
      c.translate(x(u), y(-0.355 + 0.105 * (1 - (u / 1.17) ** 2)))
      c.rotate((0.21 * u) / 1.17 ** 2)
      c.scale(squeeze, 1)
      c.fillText(ch, 0, 0)
      c.restore()
      run += w
    }
  }), 0.226, 5)

  layer(sheet((c, x, y, k) => {
    // Two columns of three, with a line between them.
    c.textAlign = 'left'
    card.stats.forEach((s, i) => {
      const left = i < 3 ? -0.92 : 0.15
      const base = y(-0.83 - (i % 3) * 0.275)
      c.fillStyle = '#3d2a08'
      write(c, String(score(s.used.length)), x(left), base, 0.212 * k, 780, 0.33 * k)
      c.fillStyle = '#4b360c'
      write(c, s.short, x(left + 0.29), base, 0.212 * k, 520, 0.53 * k)
    })
    c.fillStyle = 'rgb(74 52 12 / 0.55)'
    c.fillRect(x(0.025) - 2, y(-0.66), 4, 0.74 * k)
  }), 0.16, 4)

  // A pale strip behind the rating, so it reads over the flag. It fades at the top and ends in a gold line.
  layer(sheet((c, x, y, k) => {
    const g = c.createLinearGradient(0, y(1.62), 0, y(-0.45))
    g.addColorStop(0, 'rgb(246 226 160 / 0.5)')
    g.addColorStop(0.3, 'rgb(250 238 200 / 0.93)')
    g.addColorStop(0.8, 'rgb(244 220 150 / 0.88)')
    g.addColorStop(1, 'rgb(232 196 104 / 0.7)')
    c.fillStyle = g
    c.fillRect(x(-1.085), y(1.6), 0.62 * k, 2.1 * k)
    c.fillStyle = goldInk(c, y(1.6), y(-0.5))
    c.fillRect(x(-0.475), y(1.6), 0.018 * k, 2.1 * k)
  }), 0.004, 1)

  // The rating is a stack of thin sheets, which gives the numerals real thickness.
  const rating = (ink: 'gold' | 'side') =>
    sheet((c, x, y, k) => {
      c.textAlign = 'center'
      c.fillStyle = ink === 'side' ? '#c9a457' : '#4b360c'
      write(c, String(overall), x(-0.775), y(1.05), 0.54 * k, 800, 0.58 * k)
      write(c, card.position, x(-0.775), y(0.825), 0.23 * k, 720, 0.6 * k)
    })
  const side = rating('side')
  for (let i = 0; i < 5; i++) layer({ map: side.map, geometry: i ? side.geometry.clone() : side.geometry }, 0.15 + i * 0.011, 3)
  layer(rating('gold'), 0.207, 4)
  layer(sheet((c, x, y, k) => {
    c.fillStyle = '#4b360c'
    c.fillRect(x(-0.955), y(0.755), 0.36 * k, 0.012 * k)
    c.fillStyle = goldInk(c, y(0.76), y(0.46))
    c.fillRect(x(-0.96), y(0.71), 0.37 * k, 0.195 * k)
    paintFlag(c, x(-0.95), y(0.7), 0.35 * k)
  }), 0.17, 3)

  // The back: what the numbers mean, and four signature moves.
  layer(sheet((c, x, y, k) => {
    c.textAlign = 'center'
    c.fillStyle = goldInk(c, y(1.4), y(1.2))
    write(c, 'Signature Moves', x(0), y(1.2), 0.24 * k, 760, 2 * k)
    c.textAlign = 'left'
    card.moves.forEach((m, i) => {
      const top = 0.93 - i * 0.4
      c.fillStyle = '#ffffff'
      write(c, m.name, x(-0.98), y(top), 0.165 * k, 720, 1.5 * k, false)
      c.fillStyle = '#c3cfea'
      write(c, m.text, x(-0.98), y(top - 0.155), 0.104 * k, 480, 1.96 * k, false)
      if (m.mark) {
        c.textAlign = 'right'
        c.fillStyle = goldInk(c, y(top + 0.15), y(top - 0.02))
        write(c, m.mark, x(0.98), y(top - 0.01), 0.22 * k, 780, 0.5 * k)
        c.textAlign = 'left'
      }
      c.fillStyle = 'rgb(233 180 76 / 0.4)'
      c.fillRect(x(-0.98), y(top - 0.225), 1.96 * k, 2)
    })
    c.textAlign = 'center'
    c.fillStyle = goldInk(c, y(-0.68), y(-0.85))
    write(c, 'How the ratings work', x(0), y(-0.84), 0.15 * k, 720, 2 * k, false)
    c.fillStyle = '#dfe7fa'
    card.rule.forEach((l, i) => write(c, l, x(0), y(-1.0 - i * 0.14), 0.105 * k, 500, 1.96 * k, false))
    c.fillStyle = '#c3cfea'
    write(c, card.foot, x(0), y(-1.47), 0.1 * k, 560, 1.5 * k, false)
  }), -0.03, 3, true)

  // The crest, under the flag.
  const badge = crest(keep, env, gold)
  badge.scale.setScalar(0.38)
  badge.position.set(-0.775, 0.295, 0.17)
  body.add(badge)

  // The diamond in its seat.
  const stone = diamond(keep, time)
  stone.position.set(0, -1.9, 0.17)
  stone.scale.setScalar(0.27)
  body.add(stone)
  const dark = keep(new THREE.MeshStandardMaterial({ color: 0x1a1206, metalness: 0.6, roughness: 0.4, envMap: env, envMapIntensity: 0.6 }))
  const hexagon = (r: number, depth: number, m: THREE.Material, z: number) => (add(new THREE.CylinderGeometry(r * 0.94, r, depth, 6).rotateX(Math.PI / 2), m).position.set(0, -1.9, z))
  hexagon(0.355, 0.12, gold, 0.07)
  hexagon(0.3, 0.05, dark, 0.125)

  // Light catching the diamond and the crest.
  const wink = keep(new THREE.PlaneGeometry(1, 1))
  for (const [i, [x, y, z, size]] of ([[-0.2, -1.72, 0.34, 0.42], [0.21, -2.02, 0.34, 0.3], [-0.66, 0.42, 0.3, 0.24]] as const).entries()) {
    const star = add(wink, keep(new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: time },
      vertexShader: 'varying vec2 vQ; void main() { vQ = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vQ; uniform float uTime;
        void main() {
          float on = pow(max(sin(uTime * 1.3 + ${(i * 2.1).toFixed(1)}), 0.0), 3.0) * 0.85 + 0.15, r = length(vQ);
          float s = exp(-abs(vQ.x) * 26.0) * exp(-abs(vQ.y) * 4.5) + exp(-abs(vQ.y) * 26.0) * exp(-abs(vQ.x) * 4.5) + exp(-r * r * 40.0);
          gl_FragColor = vec4(vec3(1.0, 0.96, 0.86) * s * on * smoothstep(1.0, 0.5, r), 1.0);
        }`,
    })))
    star.position.set(x, y, z)
    star.scale.setScalar(size)
    star.renderOrder = 6
  }

  // The flag of Canada, waving. It is cut to the card, fills the open face, and runs out past both sides.
  // Its middle is held by the frame, and its ends are loose.
  const [WIDE, HIGH] = [4.9, 3.3]
  const wave = `${CLOTH}
    float ripple(vec2 uv, float t) { return cloth(uv, t) * mix(0.13, 0.27, smoothstep(0.18, 0.5, abs(uv.x - 0.5))); }`
  const flagMap = keep(flagTexture(2048))
  const flag = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(WIDE, HIGH, 130, 64)),
    keep(new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { uTime: time, uMap: { value: flagMap } },
      vertexShader: `varying vec2 vUv; varying vec3 vNor, vView; uniform float uTime; ${wave}
        void main() {
          vUv = uv;
          float h = ripple(uv, uTime), e = 0.004, end = smoothstep(0.2, 0.5, abs(uv.x - 0.5));
          float dx = (ripple(uv + vec2(e, 0.0), uTime) - h) / e / ${WIDE.toFixed(1)}, dy = (ripple(uv + vec2(0.0, e), uTime) - h) / e / ${HIGH.toFixed(1)};
          vec3 p = position;
          p.z += h;
          p.y += (sin(uv.x * 8.0 - uTime * 2.2) * 0.09 + (uv.x - 0.5) * 0.34) * end;
          p.x += sin(uv.y * 5.0 + uTime * 1.7 + uv.x * 3.0) * 0.06 * end;
          vNor = normalize(normalMatrix * vec3(-dx * 1.9, -dy * 1.9, 1.0));
          vec4 v = modelViewMatrix * vec4(p, 1.0); vView = normalize(-v.xyz);
          gl_Position = projectionMatrix * v;
        }`,
      fragmentShader: `varying vec2 vUv; varying vec3 vNor, vView; uniform sampler2D uMap;
        void main() {
          vec3 n = normalize(vNor); if (!gl_FrontFacing) n = -n;
          float key = max(dot(n, normalize(vec3(-0.45, 0.35, 0.82))), 0.0);
          float weave = 0.97 + 0.03 * sin(vUv.x * 2600.0) * sin(vUv.y * 1300.0);
          /* The two ends are trimmed, so the leaf keeps its shape. */
          vec3 c = texture2D(uMap, vec2((vUv.x - 0.5) * ${(WIDE / HIGH / 2).toFixed(4)} + 0.5, vUv.y)).rgb;
          vec2 rim = min(vUv, 1.0 - vUv) * vec2(${WIDE.toFixed(1)}, ${HIGH.toFixed(1)});
          c = mix(vec3(0.95, 0.62, 0.17), c, smoothstep(0.045, 0.055, min(rim.x, rim.y)));
          c *= weave * (0.12 + 0.84 * pow(key, 2.0));
          c += pow(max(dot(reflect(-vView, n), normalize(vec3(-0.3, 0.7, 0.65))), 0.0), 14.0) * vec3(1.0, 0.93, 0.85) * 0.16;
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    })),
  )
  flag.position.set(0, 0.32, -0.5)
  body.add(flag)

  const glow = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const
  const burst = { value: 0 }
  // Sparks that rise, and confetti in the flag's colours thrown when the card opens or lands on a side.
  const SPARKS = 130
  const seeds = new Float32Array(SPARKS * 4).map((_, i) => ((Math.sin(i * 127.1 + 3.7) * 43758.5453) % 1 + 1) % 1)
  const dots = keep(new THREE.BufferGeometry())
  dots.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3))
  dots.setAttribute('seed', new THREE.BufferAttribute(seeds, 4))
  const sparks = new THREE.Points(dots, keep(new THREE.ShaderMaterial({
    ...glow,
    uniforms: { uTime: time, uSize: { value: 1 } },
    vertexShader: `attribute vec4 seed; uniform float uTime, uSize; varying float vA; varying float vS;
      void main() {
        float life = fract(seed.w + uTime * (0.05 + seed.x * 0.09));
        vec3 p = vec3((seed.x - 0.5) * 6.4 + sin(uTime * 0.7 + seed.y * 30.0) * 0.2, -3.0 + life * 6.4, -2.2 + seed.z * 3.6);
        vA = sin(life * 3.14159) * (0.45 + 0.55 * sin(uTime * (2.0 + seed.y * 5.0) + seed.x * 60.0)); vS = seed.y;
        vec4 v = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = uSize * (0.03 + seed.y * 0.07) / -v.z;
      }`,
    fragmentShader: `varying float vA, vS;
      void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = length(q);
        float star = exp(-r * r * 9.0) + 0.5 * exp(-abs(q.x) * 14.0) * exp(-abs(q.y) * 2.5) + 0.5 * exp(-abs(q.y) * 14.0) * exp(-abs(q.x) * 2.5);
        gl_FragColor = vec4(mix(vec3(1.0, 0.72, 0.3), vec3(0.75, 0.86, 1.0), step(0.7, vS)) * star * max(vA, 0.0) * smoothstep(1.0, 0.7, r), 1.0); }`,
  })))
  const PAPER = 150
  const bits = keep(new THREE.InstancedBufferGeometry())
  const quad = keep(new THREE.PlaneGeometry(0.1, 0.06))
  bits.index = quad.index
  bits.setAttribute('position', quad.getAttribute('position'))
  bits.setAttribute('seed', new THREE.InstancedBufferAttribute(new Float32Array(PAPER * 4).map((_, i) => ((Math.sin(i * 78.23 + 1.3) * 24634.6345) % 1 + 1) % 1), 4))
  bits.instanceCount = PAPER
  const confetti = new THREE.Mesh(bits, keep(new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: { uT: burst },
    vertexShader: `attribute vec4 seed; uniform float uT; varying vec3 vC; varying float vA;
      mat3 rot(vec3 a, float t) { a = normalize(a); float s = sin(t), c = cos(t), o = 1.0 - c; return mat3(o*a.x*a.x+c, o*a.x*a.y+a.z*s, o*a.z*a.x-a.y*s, o*a.x*a.y-a.z*s, o*a.y*a.y+c, o*a.y*a.z+a.x*s, o*a.z*a.x+a.y*s, o*a.y*a.z-a.x*s, o*a.z*a.z+c); }
      void main() {
        float a = seed.x * 6.2832, out_ = (1.0 - exp(-uT * 2.6)) * (1.0 + seed.y * 2.6);
        vec3 p = vec3(cos(a) * out_, sin(a) * out_ * 0.9 + 0.6 - uT * uT * 0.34 - uT * 0.25, -1.4 + seed.z * 2.6);
        p.x += sin(uT * (2.0 + seed.w * 3.0) + seed.x * 9.0) * 0.12;
        mat3 m = rot(seed.xyz - 0.5, uT * (4.0 + seed.w * 7.0) + seed.y * 6.0);
        vec3 n = m * vec3(0.0, 0.0, 1.0);
        vC = (seed.w < 0.4 ? vec3(0.80, 0.02, 0.05) : seed.w < 0.7 ? vec3(0.92) : vec3(0.95, 0.62, 0.18)) * (0.35 + 0.75 * abs(n.z));
        vA = smoothstep(0.0, 0.1, uT) * smoothstep(3.6, 2.4, uT);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p + m * position, 1.0);
      }`,
    fragmentShader: 'varying vec3 vC; varying float vA; void main() { if (vA < 0.01) discard; gl_FragColor = vec4(vC, vA); \n#include <colorspace_fragment>\n }',
  })))
  for (const o of [sparks, confetti]) o.frustumCulled = false
  sparks.renderOrder = 8
  confetti.renderOrder = 7

  const ground = arena(keep, env, gold, String(overall), time, burst)
  const back = new THREE.Group()
  back.add(ground.group)
  const air = new THREE.Group()
  air.add(sparks, confetti)
  return { body, back, burn: ground.burn, air, flag, person, time, burst, sparks, show: walkout(keep, gl, time, badge), dispose: () => trash.forEach((x) => x.dispose()) }
}
