/** The hall the card lands in: a gold ribbon coiled over a round stage, two boards, walls of lamps, and fire. */
import * as THREE from 'three'
import { paintFlag } from '../stage/flag'
import { crest } from './jewels'
import { family, type Keep } from './shapes'

/** Height of the floor and of the stage on it, in card units. The card floats just above them. */
const FLOOR = -2.75
const TOP = FLOOR + 0.6
/** Distance to the wall, which curves right round and sweeps up a little towards the sides. */
const FAR = 14
const SWEEP = 0.01

const canvas = (w: number, h: number) => {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  return [el, el.getContext('2d')!] as const
}

const picture = (el: HTMLCanvasElement) => {
  const map = new THREE.CanvasTexture(el)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  return map
}

const dice = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647

const HASH = 'float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }'
const NOISE = `${HASH}
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y); }
  float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 3.7) * 0.29 + noise(p * 4.3 + 9.1) * 0.16; }`
const PLAIN = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }'

/** Marks pressed into the gold: big soft discs, small crosses and dots. Red is the disc, green the mark. */
function pattern() {
  const [el, c] = canvas(1024, 256)
  const random = dice(37)
  c.fillStyle = '#000'
  c.fillRect(0, 0, 1024, 256)
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 16; i++) {
    const [x, y, r] = [random() * 1024, random() * 256, 40 + random() * 70]
    c.fillStyle = i % 2 ? '#500000' : '#300000'
    for (const o of [-1024, 0, 1024]) {
      c.beginPath()
      c.arc(x + o, y, r, 0, 7)
      c.fill()
    }
  }
  c.fillStyle = '#00ff00'
  for (let i = 0; i < 150; i++) {
    const [x, y, s] = [Math.floor(random() * 38) * 27 + 13, Math.floor(random() * 9) * 27 + 18, 5 + random() * 4]
    if (i % 4) {
      c.fillRect(x - s, y - 1.5, s * 2, 3)
      c.fillRect(x - 1.5, y - s, 3, s * 2)
    } else {
      c.beginPath()
      c.arc(x, y, 3.5, 0, 7)
      c.fill()
    }
  }
  const map = new THREE.CanvasTexture(el)
  map.wrapS = THREE.RepeatWrapping
  map.anisotropy = 8
  return map
}

export function arena(keep: Keep, env: THREE.Texture, metal: THREE.Material, rating: string, time: { value: number }, burst: { value: number }) {
  const group = new THREE.Group()
  const add = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D = group) => {
    const mesh = new THREE.Mesh(keep(g), m)
    to.add(mesh)
    return mesh
  }
  const marks = keep(pattern())

  // Polished gold that mirrors a hall of warm lamps. `inked` gold carries the pattern.
  const shine = (inked: boolean) => keep(new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uMarks: { value: marks } },
    vertexShader: `varying vec2 vUv; varying vec3 vN, vP;
      void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vN, vP; uniform sampler2D uMarks;
      void main() {
        vec3 n = normalize(vN), v = normalize(vP - cameraPosition); if (dot(n, v) > 0.0) n = -n;
        vec3 r = reflect(v, n);
        float a = atan(r.x, r.z);
        float lamp = pow(0.5 + 0.5 * sin(a * 3.0 + 0.6), 5.0) * 0.8 + pow(0.5 + 0.5 * sin(a * 7.0 + r.y * 2.0 + 2.0), 9.0) * 0.45;
        float k = 0.17 + 0.2 * r.y + lamp * 0.95;
        ${inked ? 'vec4 m = texture2D(uMarks, vUv); k += (m.r - 0.2) * 0.2;' : 'k += 0.16;'}
        vec3 c = mix(vec3(0.035, 0.021, 0.002), vec3(0.56, 0.35, 0.03), smoothstep(0.0, 0.5, k));
        c = mix(c, vec3(1.0, 0.84, 0.33), smoothstep(0.42, 1.0, k));
        ${inked ? 'c = mix(c, vec3(1.0, 0.92, 0.6), m.g * (0.25 + 0.6 * smoothstep(0.15, 0.7, k)));' : ''}
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }))
  const inked = shine(true)
  const gold = shine(false)
  const matt = (color: number, more: THREE.MeshStandardMaterialParameters = {}) =>
    keep(new THREE.MeshStandardMaterial({ color, metalness: 0.15, roughness: 0.62, envMap: env, envMapIntensity: 0.3, ...more }))
  const cream = matt(0xc9b069, { emissive: 0x5a4312, emissiveIntensity: 0.35 })
  const taupe = matt(0x6b5527, { emissive: 0x2a1e08, emissiveIntensity: 0.4 })
  const lining = matt(0x94804c, { emissive: 0x463814, emissiveIntensity: 0.5, side: THREE.DoubleSide })
  const light = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const

  // The wall: lit cream below, a gold band, then banks of lamps in the dark.
  add(new THREE.CylinderGeometry(FAR, FAR, 24, 72, 1, true).translate(0, 5, 0), keep(new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { uTime: time, uMarks: { value: marks } },
    vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vP; uniform float uTime; uniform sampler2D uMarks; ${NOISE}
      void main() {
        float a = atan(vP.x, -vP.z) * ${FAR.toFixed(1)}, y = vP.y - vP.x * vP.x * ${SWEEP} * step(vP.z, 0.0);
        /* Dark above, with a little haze. */
        vec3 c = vec3(0.004, 0.0035, 0.002) + vec3(0.035, 0.027, 0.010) * exp(-pow((y - 1.0) * 0.55, 2.0)) * (0.5 + 0.7 * noise(vec2(a * 0.3, y * 0.4)));
        /* Lamps in a grid. They come in bright and dim banks. */
        vec2 grid = vec2(a, y - 0.45) / 0.36, id = floor(grid), q = fract(grid) - 0.5;
        float on = step(0.0, id.y) * step(id.y, 5.5);
        float bank = smoothstep(0.42, 0.62, noise(vec2(id.x * 0.17 + 4.0, 1.0)));
        float level = (0.12 + bank * (0.85 + 0.15 * sin(uTime * 0.9 + id.x * 0.4 + id.y))) * on;
        float d = length(q);
        float near_ = smoothstep(0.42, 0.62, noise(vec2(grid.x * 0.17 + 4.0, 1.0)));
        c += vec3(1.0, 0.95, 0.72) * level * (smoothstep(0.27, 0.17, d) * 1.5 + exp(-d * 4.5) * 0.32);
        c += vec3(0.75, 0.58, 0.2) * near_ * exp(-pow((y - 1.5) * 0.8, 2.0)) * 0.09;
        /* The gold band and its two rails. */
        float band = smoothstep(-1.52, -1.5, y) * smoothstep(0.12, 0.1, y);
        vec4 m = texture2D(uMarks, vec2(a / 6.4, (y + 1.5) / 1.6));
        float sheen = 0.5 + 0.5 * sin(a * 0.75 + 1.0);
        vec3 leaf = mix(vec3(0.13, 0.075, 0.006), vec3(0.62, 0.40, 0.05), 0.25 + sheen * 0.45 + m.r * 0.6);
        leaf = mix(leaf, vec3(1.0, 0.86, 0.42), m.g * 0.5);
        float rail = smoothstep(0.2, 0.0, abs(y - 0.0)) + smoothstep(0.2, 0.0, abs(y + 1.4));
        leaf = mix(leaf, mix(vec3(0.22, 0.14, 0.02), vec3(1.0, 0.84, 0.4), 0.5 + 0.5 * sin(y * 24.0 + 1.2)), smoothstep(0.3, 0.5, rail));
        c = mix(c, leaf, band);
        /* The lit wall under it. */
        float low = smoothstep(-1.5, -1.52, y);
        float wash = 0.2 + 0.8 * noise(vec2(a * 0.55, 2.0)) + 0.06 * sin(a * 9.0);
        c = mix(c, vec3(0.52, 0.43, 0.19) * wash * (0.55 + 0.45 * smoothstep(${FLOOR.toFixed(2)}, -1.5, y)), low);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  })))

  // The floor: dark, polished tiles, with a dashed line up the middle.
  add(new THREE.PlaneGeometry(32, 28).rotateX(-Math.PI / 2).translate(0, FLOOR, 0), keep(new THREE.ShaderMaterial({
    vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vP; ${NOISE}
      void main() {
        vec2 p = vP.xz;
        float glare = exp(-pow((p.y + 9.0) * 0.16, 2.0)) * 0.3 + exp(-abs(p.x) * 0.7) * smoothstep(-2.0, 2.5, p.y) * 0.16;
        vec3 c = vec3(0.006, 0.005, 0.003) + vec3(0.42, 0.31, 0.10) * glare * (0.7 + 0.3 * noise(p * vec2(5.0, 0.8)));
        vec2 tile = abs(fract(vec2(p.x / 2.3 + 0.5, p.y / 1.7)) - 0.5);
        c *= 1.0 - 0.6 * smoothstep(0.485, 0.495, max(tile.x, tile.y));
        c += vec3(0.95, 0.82, 0.45) * smoothstep(0.035, 0.02, abs(p.x)) * step(fract(p.y * 3.2), 0.6) * smoothstep(-0.7, -0.4, p.y) * 0.8;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  })))

  // The stage, plain cream with gold edges, and steps up the middle.
  const middle = -6.4
  add(new THREE.CylinderGeometry(5.1, 5.35, 0.5, 80).translate(0, FLOOR + 0.27, middle), cream)
  add(new THREE.CylinderGeometry(5.08, 5.08, 0.02, 80).translate(0, TOP, middle), taupe)
  for (const [r, y, w] of [[5.12, TOP - 0.03, 0.075], [5.36, FLOOR + 0.05, 0.06]] as const) add(new THREE.TorusGeometry(r, w, 8, 110).rotateX(Math.PI / 2).translate(0, y, middle), gold)
  const tread = matt(0x6f5c2e, { emissive: 0x2a2008, emissiveIntensity: 0.5 })
  for (let i = 0; i < 4; i++) {
    const [z, y, wide] = [-0.5 - i * 0.24, FLOOR + 0.07 + i * 0.135, 3.1 - i * 0.1]
    add(new THREE.BoxGeometry(wide, 0.14, 0.6).translate(0, y, z - 0.2), tread)
    add(new THREE.BoxGeometry(wide, 0.02, 0.025).translate(0, y + 0.072, z + 0.1), gold)
  }

  /** A flat band that follows a line. `out` says which way its gold side looks at each point. */
  const ribbon = (points: THREE.Vector3[], out: THREE.Vector3[], high: number) => {
    const [line, way] = [new THREE.CatmullRomCurve3(points), new THREE.CatmullRomCurve3(out)]
    const n = points.length * 9
    const [at, side, uv, index] = [[] as number[], [] as number[], [] as number[], [] as number[]]
    const rails: [THREE.Vector3[], THREE.Vector3[]] = [[], []]
    let sign = 0
    let far = 0
    let last = points[0]!
    for (let i = 0; i <= n; i++) {
      // Both lines are walked by control point, so each point keeps its own direction.
      const u = i / n
      const p = line.getPoint(u)
      const o = way.getPoint(u).normalize()
      const w = o.clone().cross(line.getTangent(u)).normalize()
      sign ||= w.y > 0 ? 1 : -1
      w.multiplyScalar((sign * high) / 2)
      far += p.distanceTo(last)
      last = p
      for (const [k, s] of [-1, 1].entries()) {
        const e = p.clone().addScaledVector(w, s)
        rails[k]!.push(e)
        at.push(e.x, e.y, e.z)
        side.push(o.x, o.y, o.z)
        uv.push(far / (high * 4), k)
      }
      if (i < n) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
    }
    const sheet = (away: number) => {
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(at.map((v, i) => v + side[i]! * away), 3))
      g.setAttribute('normal', new THREE.Float32BufferAttribute(side.map((v) => v * Math.sign(away)), 3))
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
      g.setIndex(index)
      return g
    }
    add(sheet(0.035), inked)
    add(sheet(-0.035), lining)
    for (const r of rails) add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(r), n, 0.06, 6), gold)
  }
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
  const [line, way] = [[] as THREE.Vector3[], [] as THREE.Vector3[]]
  // One foot on the stage, up behind the card, then round and round and out at the top.
  for (const [p, o] of [[v(2.1, TOP + 0.1, -5.3), v(0.1, 0, -1)], [v(-0.3, -1.45, -6.2), v(-0.15, 0, -1)], [v(-3.0, -0.4, -7.6), v(-0.5, 0, -0.9)]] as const) {
    line.push(p)
    way.push(o)
  }
  for (let i = 0; i <= 28; i++) {
    const u = i / 28
    const turn = -Math.PI * 0.62 + u * Math.PI * 2 * 2.3
    const r = 4.9 + u * 1.1
    line.push(v(Math.sin(turn) * r, 0.75 + u * 4.3 + Math.sin(turn) * 0.22, -7 + Math.cos(turn) * r * 0.66))
    way.push(v(Math.sin(turn), -0.18, Math.cos(turn)))
  }
  ribbon(line, way, 1.12)
  ribbon([v(-2.1, TOP + 0.1, -5.5), v(0.5, -1.4, -6.5), v(3.2, -0.2, -7.6), v(4.9, 1.6, -7.4)], [v(-0.1, 0, -1), v(0.15, 0, -1), v(0.5, 0, -0.9), v(1, 0, -0.3)], 1.0)

  // A board on each side: the rating, the crest and the flag.
  const [face, c] = canvas(400, 960)
  const wash = c.createLinearGradient(0, 0, 400, 960)
  wash.addColorStop(0, '#e6d6a0')
  wash.addColorStop(1, '#cdb877')
  c.fillStyle = wash
  c.fillRect(0, 0, 400, 960)
  c.fillStyle = '#4b360c'
  c.textAlign = 'center'
  c.font = `640 200px ${family()}`
  c.fillText(rating, 200, 270)
  paintFlag(c, 30, 740, 340)
  const paper = keep(new THREE.MeshBasicMaterial({ map: keep(picture(face)) }))
  paper.color.setScalar(0.74)
  for (const s of [-1, 1]) {
    const board = new THREE.Group()
    add(new THREE.BoxGeometry(1.34, 3.16, 0.1), matt(0x55503f, { metalness: 0.7, roughness: 0.35, envMapIntensity: 0.8 }), board)
    add(new THREE.PlaneGeometry(1.28, 3.07).translate(0, 0, 0.056), paper, board)
    const badge = crest(keep, env, metal)
    badge.position.set(0, -0.02, 0.07)
    badge.scale.setScalar(0.78)
    board.add(badge)
    board.position.set(s * 4, TOP + 1.6, -3.7)
    board.rotation.y = s * -0.42
    group.add(board)
  }

  // A small lamp at each end of the stage, and the beam it throws.
  const beam = keep(new THREE.ShaderMaterial({
    ...light,
    uniforms: { uTime: time },
    vertexShader: PLAIN,
    fragmentShader: `varying vec2 vUv; uniform float uTime;
      void main() { float x = (vUv.x - 0.5) * 2.0, w = 0.08 + vUv.y * 0.8;
        gl_FragColor = vec4(vec3(1.0, 0.92, 0.62) * smoothstep(w, 0.0, abs(x)) * pow(1.0 - vUv.y, 1.6) * (0.4 + 0.06 * sin(uTime * 0.8)), 1.0); }`,
  }))
  const bulb = keep(new THREE.MeshBasicMaterial({ color: 0xfff6d0 }))
  for (const s of [-1, 1]) {
    const lamp = new THREE.Group()
    add(new THREE.CylinderGeometry(0.15, 0.1, 0.3, 20), matt(0x2b2413, { metalness: 0.8, roughness: 0.4 }), lamp)
    add(new THREE.CylinderGeometry(0.125, 0.125, 0.02, 20).translate(0, 0.16, 0), bulb, lamp)
    add(new THREE.PlaneGeometry(1.6, 5).translate(0, 2.65, 0), beam, lamp)
    lamp.position.set(s * 4.75, TOP + 0.2, -4.2)
    lamp.rotation.set(0.1, 0, s * -0.42)
    group.add(lamp)
  }

  // Fire: a jet on each side that goes up every few seconds, and whenever the card lands on a face.
  const jets = [-1, 1].map((s) => {
    const jet = add(new THREE.PlaneGeometry(3.4, 3.9).translate(0, 1.95, 0), keep(new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      // The colour adds light, and the alpha hides what is behind the hottest part.
      premultipliedAlpha: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { uTime: time, uBurst: burst },
      vertexShader: PLAIN,
      fragmentShader: `varying vec2 vUv; uniform float uTime, uBurst; ${NOISE}
        void main() {
          float t = mod(uTime, 6.0);
          float on = max(smoothstep(0.0, 0.5, t) * smoothstep(3.4, 2.2, t), smoothstep(0.0, 0.25, uBurst) * smoothstep(2.6, 1.4, uBurst));
          vec2 p = vec2((vUv.x - 0.5) * 3.4, vUv.y * 3.9 / max(on, 0.05));
          float lick = fbm(vec2(p.x * 1.7 + ${s.toFixed(1)}, p.y * 1.25 - uTime * 3.4)) - 0.5;
          p.x += lick * 0.75 * smoothstep(0.2, 2.2, p.y);
          /* A thin jet that opens into a ball of flame. */
          float wide = 0.05 + 0.62 * smoothstep(0.7, 2.2, p.y) * smoothstep(3.7, 2.4, p.y);
          float edge = wide + lick * 0.6 * smoothstep(0.3, 1.8, p.y) - abs(p.x);
          float fine = fbm(vec2(p.x * 4.5, p.y * 3.0 - uTime * 5.0)) - 0.5;
          edge += fine * 0.42 * smoothstep(0.4, 1.8, p.y);
          float body = smoothstep(-0.02, 0.14, edge) * smoothstep(3.6, 2.6, p.y) * smoothstep(0.0, 0.08, p.y);
          float heat = smoothstep(0.02, 0.6, edge + 0.09 * smoothstep(1.0, 0.2, p.y)) * smoothstep(3.5, 1.9, p.y);
          vec3 c = mix(vec3(0.80, 0.035, 0.008), vec3(1.0, 0.27, 0.04), smoothstep(0.0, 0.4, heat));
          c = mix(c, vec3(1.0, 0.88, 0.62), smoothstep(0.35, 0.95, heat));
          vec2 g = vec2((vUv.x - 0.5) * 3.4, vUv.y * 3.9 - 2.1 * on);
          float halo = exp(-dot(g, g) * 1.3) * (1.0 - smoothstep(0.75, 1.0, abs(vUv.x - 0.5) * 2.0)) * smoothstep(1.0, 0.85, vUv.y);
          gl_FragColor = vec4(c * body * on + vec3(1.0, 0.07, 0.02) * halo * on * 0.34, body * on * 0.92);
          #include <colorspace_fragment>
        }`,
    })))
    jet.renderOrder = 1
    return jet
  })

  // Smoke that lies along the floor.
  for (const s of [-1, 1]) {
    const smoke = add(new THREE.PlaneGeometry(6.4, 1.3).translate(s * 4.6, FLOOR + 0.66, -0.3), keep(new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: time },
      vertexShader: PLAIN,
      fragmentShader: `varying vec2 vUv; uniform float uTime; ${NOISE}
        void main() {
          float f = fbm(vec2(vUv.x * 4.5 + uTime * ${(s * 0.1).toFixed(2)}, vUv.y * 2.2 - uTime * 0.07));
          float a = smoothstep(0.32, 0.8, f + 0.25 - vUv.y * 0.4) * smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.45, vUv.y) * smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x);
          gl_FragColor = vec4(mix(vec3(0.34, 0.29, 0.16), vec3(0.85, 0.78, 0.52), f), a * 0.55);
          #include <colorspace_fragment>
        }`,
    })))
    smoke.renderOrder = 2
  }

  /** Keep the fire in view: beside the boards on a wide screen, small and at the card's feet on a phone. */
  const fit = (half: number) => jets.forEach((jet, i) => {
    const s = i ? 1 : -1
    if (half > 3.6) jet.position.set(s * Math.min(5.75, half * 1.12), FLOOR, -4.1)
    else jet.position.set(s * half * 0.72, FLOOR, 1)
    jet.scale.setScalar(half > 3.6 ? 1.12 : 0.42)
  })
  return { group, fit }
}
