/** A full house. Every fan is one upright card with a person drawn on it by the shader. */
import * as THREE from 'three'
import { NIGHT, TIERS, perimeter, type Uniforms } from './ground'

export function* crowd(shared: Uniforms, lite: boolean) {
  const ring = perimeter(18)
  const total = ring[ring.length - 1]!.s
  const seat = lite ? 1.15 : 0.74
  const row = lite ? 1.0 : 0.86
  // Split around the ground, so the part behind the camera is skipped.
  const BLOCKS = 12
  const blocks = Array.from({ length: BLOCKS }, () => ({ at: [] as number[], seed: [] as number[] }))
  let n = 1
  const random = () => {
    n = (n * 16807) % 2147483647
    return n / 2147483647
  }
  for (const [[o0, h0], [o1, h1]] of TIERS) {
    const slope = Math.hypot(o1 - o0, h1 - h0)
    const rows = Math.floor(slope / row)
    for (let j = 0; j < rows; j++) {
      yield
      const f = (j + 0.6) / rows
      const [out, high] = [o0 + (o1 - o0) * f, h0 + (h1 - h0) * f]
      for (let k = 0; k < ring.length - 1; k++) {
        const [a, b] = [ring[k]!, ring[k + 1]!]
        const [ax, az, bx, bz] = [a.x + a.nx * out, a.z + a.nz * out, b.x + b.nx * out, b.z + b.nz * out]
        const long = Math.hypot(bx - ax, bz - az)
        const seats = Math.max(0, Math.floor(long / seat + random()))
        for (let i = 0; i < seats; i++) {
          const t = (i + 0.5) / seats
          const s = a.s + (b.s - a.s) * t
          // The aisles in the stand's own pattern stay clear, and a few seats are empty.
          if (Math.abs((((s / 13) % 1) + 1) % 1 - 0.5) * 13 < 0.85 || random() < 0.06) continue
          const [x, z] = [ax + (bx - ax) * t, az + (bz - az) * t]
          const block = blocks[Math.min(BLOCKS - 1, Math.floor((s / total) * BLOCKS))]!
          block.at.push(x, high + 0.12, z)
          block.seed.push(random() * 255, random() * 255, random() * 255, random() * 255)
        }
      }
    }
  }
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    alphaToCoverage: true,
    uniforms: { ...shared, uCheer: { value: 0 }, uWide: { value: lite ? 1.4 : 1 }, uFull: { value: 1 }, uSurge: { value: -1 } },
    vertexShader: `
      attribute vec3 at; attribute vec4 seed; uniform float uTime, uCheer, uWide, uFull, uSurge;
      varying vec2 vQ; varying vec3 vPos; varying vec4 vSeed; varying float vUp;
      ${NIGHT}
      void main() {
        vSeed = seed;
        /* A wave goes round, a few are always on their feet, and everyone jumps for a goal. */
        float round_ = fract(atan(at.z, at.x) / 6.28318 - uTime * 0.03);
        float wave = smoothstep(0.05, 0.0, abs(round_ - 0.5));
        /* The visitor's own wave: one tall lap that starts in front of them. */
        if (uSurge >= 0.0) wave = max(wave, 1.35 * smoothstep(0.075, 0.0, abs(fract(0.18 - atan(at.z, at.x) / 6.28318) + 0.0 - (uSurge * 1.15 - 0.075))));
        float keen = step(0.90, seed.w) * (0.5 + 0.5 * sin(uTime * (1.5 + seed.x * 2.0) + seed.y * 40.0));
        vUp = clamp(max(max(wave, keen * 0.8), uCheer * step(0.3, seed.z)), 0.0, 1.35);
        float hop = abs(sin(uTime * (6.0 + seed.x * 3.0) + seed.y * 6.28)) * uCheer * 0.28 + vUp * 0.22 + sin(uTime * (0.8 + seed.x) + seed.y * 30.0) * 0.015;
        vec3 to = cameraPosition - at; float d = length(to);
        vec3 right = normalize(vec3(to.z, 0.0, -to.x));
        vec3 up = normalize(mix(vec3(0.0, 1.0, 0.0), cross(to / d, right), 0.45));
        vQ = position.xy * vec2(1.0, 1.7) + vec2(0.0, 0.85);
        vec3 p = at + right * position.x * uWide * (0.95 + seed.y * 0.15) + up * (vQ.y * (0.92 + seed.x * 0.14) + hop);
        vPos = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        if (fract(seed.x * 7.3 + seed.y * 13.7) > uFull || cut(at, 0.5)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      }`,
    fragmentShader: `
      varying vec2 vQ; varying vec3 vPos; varying vec4 vSeed; varying float vUp; uniform float uTime, uCheer; ${NIGHT}
      float line(vec2 p, vec2 a, vec2 b, float r) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0)) - r; }
      void main() {
        vec2 p = vQ; float d = distance(cameraPosition, vPos);
        float s = sign(p.x); vec2 q = vec2(abs(p.x), p.y);
        float head = length((q - vec2(0.0, 1.02)) * vec2(1.12, 0.92)) - 0.125;
        float trunk = min(line(q, vec2(0.0, 0.70), vec2(0.13, 0.66), 0.105), max(q.x - 0.225, abs(q.y - 0.32) - 0.36));
        /* Hands in laps, or in the air. */
        vec2 elbow = mix(vec2(0.30, 0.40), vec2(0.33, 0.95), vUp), hand = mix(vec2(0.16, 0.22), vec2(0.27 + 0.06 * sin(uTime * 7.0 + vSeed.x * 40.0 + s), 1.34), vUp);
        float arm = min(line(q, vec2(0.21, 0.68), elbow, 0.06), line(q, elbow, hand, 0.05));
        float fist = length(q - hand) - 0.065;
        float shape = min(min(head, trunk), min(arm, fist));
        float w = max(fwidth(p.y), 0.002);
        float a = clamp(0.5 - shape / w, 0.0, 1.0);
        if (a < 0.08) discard;
        /* Mostly blue and white, with red for Canada and the odd coat. */
        float pick = vSeed.x;
        vec3 shirt = pick < 0.40 ? vec3(0.018, 0.075, 0.36) : pick < 0.58 ? vec3(0.50, 0.55, 0.64) : pick < 0.76 ? vec3(0.44, 0.018, 0.03) : pick < 0.84 ? vec3(0.03, 0.17, 0.55) : pick < 0.90 ? vec3(0.45, 0.27, 0.04) : vec3(0.05, 0.055, 0.075);
        /* The sun brings out the replica shirts: Ater's blue and claret, the Bugs' white, and periwinkle, aqua and gold. */
        shirt = mix(shirt, pick < 0.24 ? vec3(0.012, 0.035, 0.42) : pick < 0.44 ? vec3(0.52, 0.006, 0.06) : pick < 0.66 ? vec3(0.62) : pick < 0.82 ? vec3(0.16, 0.24, 0.78) : pick < 0.91 ? vec3(0.02, 0.44, 0.62) : vec3(0.85, 0.50, 0.004), uDay);
        shirt *= 0.65 + 0.6 * vSeed.y;
        vec3 skin = mix(vec3(0.085, 0.040, 0.024), vec3(0.42, 0.26, 0.19), vSeed.z);
        vec3 hair = vSeed.w > 0.86 ? shirt * 1.2 : mix(vec3(0.008), vec3(0.09, 0.045, 0.02), vSeed.y * vSeed.w);
        vec3 c = shirt;
        /* Some hold a scarf. */
        if (vSeed.y > 0.72) c = mix(c, vec3(0.6, 0.65, 0.72), step(abs(q.y - 0.74), 0.045));
        if (fist < 0.0 || (arm < 0.0 && arm < trunk && q.y > mix(2.0, 0.93, vUp))) c = skin;
        if (head < 0.0) c = p.y > 1.055 + 0.03 * sin(p.x * 30.0) ? hair : skin;
        c *= mix(0.35, 1.0, smoothstep(0.05, 0.75, p.y)) * (0.85 + 0.25 * s * p.x * 4.0 * (vSeed.w - 0.5));
        float bounce = exp(-max(vPos.y - 1.0, 0.0) * 0.03);
        c = sun(c * (0.07 + uLight * (0.16 + 0.50 * bounce) * mix(1.0, 0.42, uPool.z)), 1.9);
        /* Phones: a few always, and a storm of flashes at a goal. */
        float tick = floor(uTime * 5.0 + vSeed.y * 31.0);
        float flash = step(mix(0.9994, 0.982, uCheer), hash(vSeed.xz * 7.0 + tick * 0.173)) * (1.0 - fract(uTime * 5.0 + vSeed.y * 31.0));
        float torch = step(0.985, vSeed.w) * (0.6 + 0.4 * sin(uTime * 1.3 + vSeed.x * 50.0)) * (1.1 - 0.55 * uLight) * (1.0 - uDay);
        c += (flash * 1.7 + torch * 0.8) * vec3(0.75, 0.86, 1.0) * smoothstep(0.17, 0.0, length(p - vec2(0.16, 0.72)));
        gl_FragColor = vec4(haze(c, d), a);
        #include <colorspace_fragment>
      }`,
  })
  const card = new THREE.PlaneGeometry(0.84, 1)
  const group = new THREE.Group()
  for (const b of blocks) {
    const g = new THREE.InstancedBufferGeometry()
    g.index = card.index
    g.setAttribute('position', card.getAttribute('position'))
    g.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(b.at), 3))
    g.setAttribute('seed', new THREE.InstancedBufferAttribute(new Uint8Array(b.seed), 4, true))
    g.instanceCount = b.at.length / 3
    const box = new THREE.Box3().setFromArray(b.at)
    g.boundingSphere = box.expandByScalar(1.5).getBoundingSphere(new THREE.Sphere())
    const mesh = new THREE.Mesh(g, material)
    group.add(mesh)
  }
  return { group, material }
}
