/** Stage fire. A flame is a stream of small puffs that shoot up, slow, spread, cool and break apart. A fountain is a
 *  stream of white-hot sparks that fall back under their own weight. */
import * as THREE from 'three'
import type { Keep } from './shapes'

const PUFFS = 72
const EMBERS = 30
/** Seconds between jets, and how long one burns. */
const EVERY = 6.5
const BURN = 2.3
const SPARKLE = 4.4
const SPARKS = 620

/** Cloudy noise that tiles, to tear the puffs into tongues. */
function cloud() {
  const N = 256
  const data = new Uint8Array(N * N * 4)
  const rand = (x: number, y: number, k: number) => {
    const s = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453
    return s - Math.floor(s)
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let [sum, gain] = [0, 0.5]
    for (let cells = 4; cells <= 64; cells *= 2, gain /= 2) {
      const [u, v] = [(x / N) * cells, (y / N) * cells]
      const [i, j] = [Math.floor(u), Math.floor(v)]
      const [f, g] = [u - i, v - j].map((t) => t * t * (3 - 2 * t)) as [number, number]
      const at = (a: number, b: number) => rand((i + a) % cells, (j + b) % cells, cells)
      sum += gain * ((at(0, 0) * (1 - f) + at(1, 0) * f) * (1 - g) + (at(0, 1) * (1 - f) + at(1, 1) * f) * g)
    }
    data.fill(Math.round(sum * 258), (y * N + x) * 4, (y * N + x) * 4 + 4)
  }
  const map = new THREE.DataTexture(data, N, N)
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}

export function fire(keep: Keep, time: { value: number }, burst: { value: number }) {
  const map = keep(cloud())
  const quad = keep(new THREE.PlaneGeometry(2, 2))
  const shape = keep(new THREE.InstancedBufferGeometry())
  shape.index = quad.index
  shape.setAttribute('position', quad.getAttribute('position'))
  const count = PUFFS + EMBERS
  const seeds = new Float32Array(count * 4).map((_, i) => ((Math.sin(i * 91.17 + 2.3) * 47453.5453) % 1 + 1) % 1)
  shape.setAttribute('seed', new THREE.InstancedBufferAttribute(seeds, 4))
  shape.setAttribute('ember', new THREE.InstancedBufferAttribute(new Float32Array(count).map((_, i) => (i < PUFFS ? 0 : 1)), 1))
  shape.instanceCount = count

  /** A jet. `shift` moves its shapes on, so no two look alike. */
  const jet = (shift: number) => {
    const mesh = new THREE.Mesh(shape, keep(new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      // Colour adds light. Alpha is the soot, which hides a little of what is behind.
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { uTime: time, uBurst: burst, uMap: { value: map }, uShift: { value: shift } },
      vertexShader: `attribute vec4 seed; attribute float ember; uniform float uTime, uBurst, uShift;
        varying vec2 vQ; varying vec4 vS; varying float vAge, vOn, vEmber;
        float lit(float t) { return step(0.0, t) * step(t, ${BURN.toFixed(1)}); }
        void main() {
          vec4 s = fract(seed + vec4(0.37, 0.61, 0.17, 0.0) * uShift);
          float life = mix(0.72 + s.x * 0.5, 1.1 + s.x * 1.3, ember);
          float turn = uTime / life + seed.w, age = fract(turn), t = age * life;
          /* A new set of numbers each time round. */
          s = fract(s + floor(turn) * vec4(0.618, 0.414, 0.732, 0.0));
          /* It burns only if the jet was open when it left. */
          vOn = max(lit(mod(uTime - t, ${EVERY.toFixed(1)})), step(0.0, uBurst - t) * step(uBurst - t, 1.25));
          float push = mix(7.6, 5.0 + s.z * 4.5, ember) * (0.72 + 0.4 * s.y), drag = mix(2.4, 1.5, ember);
          float gone = (1.0 - exp(-drag * t)) / drag;
          float a = s.x * 6.2832, wide = sqrt(s.z);
          vec3 p = vec3(cos(a), 0.0, sin(a)) * wide * (0.035 + t * t * 0.62 + t * 0.12);
          p.y += gone * push + t * t * mix(0.55, -0.7, ember) - wide * t * 0.4;
          /* The column sways, more the higher it gets. */
          p.x += (sin(p.y * 1.9 - uTime * 5.5 + uShift) * 0.16 + sin(p.y * 4.1 - uTime * 8.7 + s.y * 2.0) * 0.07) * smoothstep(0.2, 2.4, p.y) * 1.3;
          p.x += ember * (s.y - 0.5) * t * 2.4;
          float size = mix(mix(0.13, 0.78 + s.y * 0.34, smoothstep(0.0, 0.75, age)), 0.012 + s.z * 0.016, ember);
          /* Long tongues at the nozzle, round puffs at the top. */
          float tall = mix(mix(2.9, 1.15, smoothstep(0.0, 0.5, age)), 2.2, ember);
          vQ = position.xy; vS = s; vAge = age; vEmber = ember;
          float spin = (s.x - 0.5) * age * 2.2 * (1.0 - ember);
          vec2 q = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * (position.xy * vec2(1.0, tall));
          float scale = length(modelMatrix[0].xyz);
          vec4 v = modelViewMatrix * vec4(p, 1.0);
          v.xy += q * size * scale * step(0.5, vOn);
          gl_Position = projectionMatrix * v;
        }`,
      fragmentShader: `varying vec2 vQ; varying vec4 vS; varying float vAge, vOn, vEmber; uniform sampler2D uMap; uniform float uTime;
        void main() {
          if (vOn < 0.5) discard;
          float r = length(vQ);
          if (r > 1.0) discard;
          if (vEmber > 0.5) {
            float glow = smoothstep(1.0, 0.1, r) * (1.0 - vAge) * (0.6 + 0.4 * sin(uTime * 30.0 + vS.x * 40.0));
            gl_FragColor = vec4(vec3(1.0, 0.55, 0.16) * glow * 1.4, 0.0); return;
          }
          vec2 at = vQ * 0.24 + vS.xy * 7.0;
          float n = texture2D(uMap, at - vec2(0.0, vAge * 0.22)).r, m = texture2D(uMap, at * 2.7 + vec2(0.3, -vAge * 0.5)).r;
          /* The noise eats into the puff as it ages. */
          float d = (1.0 - r) * 1.25 + (n - 0.5) * 2.1 + (m - 0.5) * 1.0 - vAge * 0.85 + 0.08;
          float body = smoothstep(0.0, 0.3, d) * smoothstep(1.0, 0.72, r);
          float heat = clamp(d * 0.8 + (1.0 - vAge) * 0.85 - 0.3, 0.0, 1.0);
          vec3 c = mix(vec3(0.16, 0.022, 0.004), vec3(0.80, 0.21, 0.02), smoothstep(0.05, 0.38, heat));
          c = mix(c, vec3(1.0, 0.54, 0.12), smoothstep(0.32, 0.68, heat));
          c = mix(c, vec3(1.0, 0.86, 0.54), smoothstep(0.66, 1.0, heat));
          float fade = smoothstep(0.0, 0.06, vAge) * smoothstep(1.0, 0.62, vAge);
          gl_FragColor = vec4(c * body * fade * 0.6, body * fade * mix(0.17, 0.4, vAge));
        }`,
    })))
    mesh.frustumCulled = false
    mesh.renderOrder = 1
    return mesh
  }

  const rod = keep(new THREE.InstancedBufferGeometry())
  rod.index = quad.index
  rod.setAttribute('position', quad.getAttribute('position'))
  rod.setAttribute('seed', new THREE.InstancedBufferAttribute(new Float32Array(SPARKS * 4).map((_, i) => ((Math.sin(i * 57.31 + 5.1) * 39471.345) % 1 + 1) % 1), 4))
  rod.instanceCount = SPARKS

  /** A fountain of sparks: each is a thin streak that lies along its own path. */
  const fountain = (shift: number) => {
    const group = new THREE.Group()
    const on = `uniform float uTime, uBurst;
      float lit(float t) { return max(step(0.0, mod(t, ${EVERY.toFixed(1)}) - 0.15) * step(mod(t, ${EVERY.toFixed(1)}), ${SPARKLE.toFixed(1)}), 0.0); }`
    const look = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: time, uBurst: burst, uShift: { value: shift } } } as const
    const sparks = new THREE.Mesh(rod, keep(new THREE.ShaderMaterial({
      ...look,
      vertexShader: `attribute vec4 seed; uniform float uShift; varying vec2 vQ; varying float vAge, vOn, vHot; ${on}
        void main() {
          vec4 s = fract(seed + uShift * 0.31);
          float life = 0.42 + s.x * 0.72, turn = uTime / life + s.w, age = fract(turn), t = age * life;
          s = fract(s + floor(turn) * vec4(0.618, 0.414, 0.732, 0.0));
          vOn = max(lit(uTime - t), step(0.0, uBurst - t) * step(uBurst - t, 1.8));
          float a = s.y * 6.2832, lean = 0.015 + 0.17 * s.z * s.z;
          vec3 way = vec3(cos(a) * lean, 1.0, sin(a) * lean) * (4.6 + s.w * 5.2);
          float drag = 1.1, e = exp(-drag * t), gone = (1.0 - e) / drag;
          vec3 p = way * gone + vec3(0.0, -2.6 * t * t, 0.0);
          vec3 go = way * e + vec3(0.0, -5.2 * t, 0.0);
          /* A few split and flick sideways near the end. */
          p.x += (s.y - 0.5) * step(0.72, s.z) * t * t * 1.3; go.x += (s.y - 0.5) * step(0.72, s.z) * t * 2.6;
          float scale = length(modelMatrix[0].xyz);
          vec4 v = modelViewMatrix * vec4(p, 1.0);
          vec2 d = normalize((modelViewMatrix * vec4(go, 0.0)).xy + 1e-4);
          float slim = (0.009 + s.x * 0.012) * scale, far = (0.045 + length(go) * 0.017) * scale;
          v.xy += (vec2(d.y, -d.x) * position.x * slim + d * position.y * far) * step(0.5, vOn);
          vQ = position.xy; vAge = age; vHot = s.x;
          gl_Position = projectionMatrix * v;
        }`,
      fragmentShader: `varying vec2 vQ; varying float vAge, vOn, vHot; uniform float uShift; ${on}
        void main() {
          if (vOn < 0.5) discard;
          float a = (1.0 - abs(vQ.x)) * smoothstep(1.0, 0.3, abs(vQ.y));
          vec3 c = mix(vec3(1.0, 0.95, 0.78), vec3(1.0, 0.66, 0.22), smoothstep(0.1, 0.6, vAge));
          c = mix(c, vec3(1.0, 0.36, 0.07), smoothstep(0.65, 1.0, vAge));
          float twinkle = 0.65 + 0.35 * sin(uTime * 46.0 + vHot * 90.0);
          gl_FragColor = vec4(c * a * smoothstep(1.0, 0.7, vAge) * twinkle * 1.25, 1.0);
        }`,
    })))
    // The glare around the stream, brightest at the nozzle.
    const glare = new THREE.Mesh(keep(new THREE.PlaneGeometry(1.7, 4.4).translate(0, 2.05, 0)), keep(new THREE.ShaderMaterial({
      ...look,
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vUv; uniform float uShift; ${on}
        void main() {
          float x = (vUv.x - 0.5) * 1.7, y = vUv.y * 4.4 - 0.15, up = max(y, 0.0);
          float lag = up * 0.16, live = max(lit(uTime - lag), step(0.0, uBurst - lag) * step(uBurst - lag, 1.8));
          float w = 0.028 + up * 0.055, core = exp(-x * x / (w * w)) * smoothstep(3.4, 0.2, up) * smoothstep(-0.12, 0.04, y);
          float ball = exp(-(x * x + y * y) * 9.0);
          float wide = exp(-x * x * 9.0) * smoothstep(4.0, 0.5, up) * smoothstep(-0.15, 0.6, y);
          float shake = 0.86 + 0.14 * sin(uTime * 37.0 + y * 7.0 + uShift);
          gl_FragColor = vec4((vec3(1.0, 0.88, 0.58) * core * 0.75 + vec3(1.0, 0.72, 0.32) * ball * 0.7 + vec3(1.0, 0.5, 0.14) * wide * 0.16) * live * shake, 1.0);
        }`,
    })))
    for (const m of [sparks, glare]) {
      m.frustumCulled = false
      m.renderOrder = 1
      group.add(m)
    }
    return group
  }

  /** How bright the flames are now, for the light they throw. */
  const level = () => {
    const on = (t: number, long: number) => Math.min(Math.max(t * 4, 0), 1) * Math.min(Math.max((long + 0.6 - t) * 1.6, 0), 1)
    const t = time.value
    const flicker = 0.82 + 0.11 * Math.sin(t * 23) + 0.07 * Math.sin(t * 41 + 1)
    return Math.max(on(t % EVERY, BURN), burst.value > 8 ? 0 : on(burst.value, 1.25)) * flicker
  }
  return { jet, fountain, level }
}
