/** The walkout: a run down a tunnel of lit gates, with clues to the card, ending in a flash. */
import * as THREE from 'three'
import { card, overall } from '@/lib/profile'
import { paintFlag } from '../stage/flag'
import { diamond } from './jewels'
import { family, goldInk, shield, type Keep } from './shapes'
import { REVEAL } from './timing'

/** The tunnel is seen through a wider lens than the card. */
export const LENS = 62

const BEAT = 0.72
const FIRST = 0.35
const GATES = 9
const GAP = 5.5

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** Everything here is placed from the camera, looking down -z. */
export function walkout(keep: Keep, gl: THREE.WebGLRenderer, time: { value: number }, badge: THREE.Group) {
  const group = new THREE.Group()
  const painted = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    draw(canvas.getContext('2d')!)
    const map = keep(new THREE.CanvasTexture(canvas))
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    gl.initTexture(map)
    return map
  }
  const lit = (map: THREE.Texture, color = 0xffffff) => keep(new THREE.MeshBasicMaterial({ map, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))

  // The far end: dark, with a light that grows.
  const glow = { value: 0 }
  const end = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(2, 2)),
    keep(new THREE.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      uniforms: { uTime: time, uGlow: glow },
      // Fills the screen, whatever its shape.
      vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `varying vec2 vP; uniform float uTime, uGlow;
        void main() {
          float r = length(vP), a = atan(vP.y, vP.x);
          float beam = 0.6 + 0.25 * sin(a * 7.0 + uTime * 0.6) + 0.15 * sin(a * 13.0 - uTime * 0.9);
          vec3 c = vec3(0.002, 0.005, 0.018) + vec3(0.02, 0.07, 0.28) * exp(-r * r * 3.0) * 0.6;
          c += vec3(0.30, 0.52, 1.0) * exp(-r * (7.0 - uGlow * 5.0)) * uGlow * (0.45 + beam);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    })),
  )
  end.frustumCulled = false
  end.renderOrder = -10

  // Gates in the shape of the card.
  const neon = painted(1024, 1400, (c) => {
    const trace = () => {
      c.beginPath()
      for (const p of shield(0).getPoints(30)) c.lineTo(512 + p.x * 300, 690 - p.y * 300)
      c.closePath()
      c.stroke()
    }
    c.lineJoin = 'round'
    for (const [width, alpha] of [[70, 0.05], [44, 0.08], [26, 0.14], [13, 0.4], [6, 1]] as const) {
      c.lineWidth = width
      c.strokeStyle = `rgb(255 255 255 / ${alpha})`
      trace()
    }
  })
  const plane = keep(new THREE.PlaneGeometry(1024 / 300, 1400 / 300))
  const tints = [0x3d7bff, 0xffffff, 0xff2a3c, 0xffffff, 0x3d7bff, 0xffb743].map((c) => new THREE.Color(c))
  const gates = Array.from({ length: GATES }, () => {
    const gate = new THREE.Mesh(plane, lit(neon))
    gate.renderOrder = -8
    group.add(gate)
    return gate
  })

  // Streaks of light rushing past.
  const COUNT = 160
  const streaks = keep(new THREE.InstancedBufferGeometry())
  const quad = keep(new THREE.PlaneGeometry(1, 1))
  streaks.index = quad.index
  streaks.setAttribute('position', quad.getAttribute('position'))
  streaks.setAttribute('seed', new THREE.InstancedBufferAttribute(new Float32Array(COUNT * 4).map((_, i) => ((Math.sin(i * 91.7 + 2.1) * 43758.5453) % 1 + 1) % 1), 4))
  streaks.instanceCount = COUNT
  const run = { value: 0 }
  const speed = { value: 1 }
  const rush = new THREE.Mesh(streaks, keep(new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uRun: run, uSpeed: speed },
    vertexShader: `attribute vec4 seed; uniform float uRun, uSpeed; varying float vA; varying vec2 vQ; varying float vS;
      void main() {
        float a = seed.x * 6.2832, r = 2.3 + seed.y * 5.0, z = -46.0 + mod(seed.z * 46.0 + uRun * (1.0 + seed.w * 0.6), 46.0);
        vec2 dir = vec2(cos(a), sin(a)), side = vec2(-dir.y, dir.x);
        vec3 p = vec3(dir * r + side * position.x * 0.035, z + position.y * (0.6 + 2.6 * uSpeed));
        vA = smoothstep(-46.0, -26.0, z) * smoothstep(-0.5, -4.0, z) * uSpeed; vQ = position.xy * 2.0; vS = seed.w;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `varying float vA, vS; varying vec2 vQ;
      void main() { gl_FragColor = vec4(mix(vec3(0.25, 0.5, 1.0), vec3(1.0, 0.85, 0.6), step(0.72, vS)) * (1.0 - vQ.x * vQ.x) * (1.0 - vQ.y * vQ.y) * vA * 0.9, 1.0); }`,
  })))
  rush.frustumCulled = false
  rush.renderOrder = -7
  group.add(end, rush)

  // The clues, in the order they pass.
  const word = (text: string) =>
    painted(1024, 640, (c) => {
      c.textAlign = 'center'
      c.font = `820 460px ${family()}`
      if ('fontStretch' in c) c.fontStretch = 'condensed'
      c.shadowColor = 'rgb(255 176 60 / 0.8)'
      c.shadowBlur = 60
      c.fillStyle = goldInk(c, 160, 490)
      c.fillText(text, 512, 480, 900)
    })
  const board = (map: THREE.Texture, w: number, h: number) => {
    const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, h)), keep(new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide })))
    m.renderOrder = -4
    return m
  }
  const canada = painted(1024, 640, (c) => {
    c.shadowColor = 'rgb(90 140 255 / 0.9)'
    c.shadowBlur = 50
    // The same strong gold on all four sides. The lettering's gold fades to cream at the edges, which is lost against white cloth.
    const frame = c.createLinearGradient(72, 90, 952, 550)
    for (const [at, ink] of [[0, '#ffd873'], [0.3, '#d9942b'], [0.5, '#ffe08a'], [0.7, '#d9942b'], [1, '#ffd873']] as const) frame.addColorStop(at, ink)
    c.fillStyle = frame
    c.fillRect(72, 90, 880, 460)
    c.shadowBlur = 0
    c.fillStyle = '#8a5410'
    c.fillRect(88, 106, 848, 428)
    paintFlag(c, 92, 110, 840)
  })
  const medal = badge.clone()
  medal.position.set(0, 0, 0)
  medal.scale.setScalar(1.9)
  const stone = diamond(keep, time)
  stone.scale.setScalar(0.8)
  // A second half behind, so it can turn right round.
  const under = stone.children[0]!.clone()
  under.rotation.y = Math.PI
  under.position.z = -0.36
  stone.children[0]!.position.z = 0
  stone.add(under)
  /** `half` is half the width, to keep each clue inside narrow screens. */
  const clues: { o: THREE.Object3D; half: number }[] = [
    { o: board(canada, 3.2, 2), half: 1.4 },
    { o: board(word(card.position), 3.2, 2), half: 1.2 },
    { o: medal, half: 1 },
    { o: board(word(String(overall)), 4, 2.5), half: 1.2 },
  ]
  for (const { o } of clues) group.add(o)
  group.add(stone)

  // One soft flash hides the cut from the tunnel to the card.
  const white = keep(new THREE.MeshBasicMaterial({ color: 0xdfe9ff, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false }))
  const flash = new THREE.Mesh(keep(new THREE.PlaneGeometry(12, 8)), white)
  flash.position.z = -1
  flash.renderOrder = 20
  // And a ring in the shape of the card runs outward from where it lands.
  const wave = new THREE.Mesh(plane, lit(neon, 0x9dbcff))
  wave.renderOrder = -1

  return {
    group,
    flash,
    wave,
    /** Set the scene for `t` seconds in. `aspect` is the screen's. */
    set(t: number, aspect: number) {
      group.visible = t < REVEAL
      const after = t - REVEAL
      white.opacity = after < 0 ? smooth(-0.22, 0, after) * 0.95 : Math.exp(-after * 5) * 0.95
      flash.visible = white.opacity > 0.01
      wave.visible = after > 0 && after < 1
      wave.scale.setScalar(1 + after * 3.2)
      ;(wave.material as THREE.MeshBasicMaterial).color.setRGB(0.6, 0.75, 1).multiplyScalar((1 - clamp(after)) ** 2 * 1.4)
      if (!group.visible) return

      const last = FIRST + clues.length * BEAT
      const calmer = 1 - smooth(last - 0.1, last + 0.35, t)
      const travel = t * 9 + t * t * 1.6
      run.value = travel
      speed.value = smooth(0, 0.4, t) * (0.25 + 0.75 * calmer)
      glow.value = 0.18 + 0.3 * smooth(0, last, t) * calmer + 0.95 * smooth(last + 0.15, REVEAL, t)
      gates.forEach((gate, i) => {
        const lap = GATES * GAP
        const at = i * GAP + 4
        const z = ((((at - travel) % lap) + lap) % lap) + 0.3
        const which = (i + Math.floor((travel - at) / lap + 1) * GATES) % tints.length
        gate.position.z = -z
        gate.scale.setScalar(1.75)
        gate.rotation.z = Math.sin(z * 0.09) * 0.16
        ;(gate.material as THREE.MeshBasicMaterial).color.copy(tints[which]!).multiplyScalar(smooth(lap, lap * 0.45, z) * calmer * smooth(0, 0.35, t))
      })

      const tan = Math.tan(THREE.MathUtils.degToRad(LENS / 2))
      clues.forEach(({ o, half }, i) => {
        const u = (t - FIRST - i * BEAT) / BEAT
        o.visible = u > 0 && u < 1
        if (!o.visible) return
        const hold = Math.max(3.1, (half * 1.12) / (tan * aspect))
        const arrive = 1 - (1 - clamp(u / 0.38)) ** 3
        const leave = clamp((u - 0.76) / 0.24) ** 2
        o.position.z = THREE.MathUtils.lerp(-26, -hold, arrive) + u * 0.35 + leave * (hold + 0.6)
        o.rotation.y = (1 - arrive) * -1.1 + (u - 0.5) * 0.24
        const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined
        if (m) m.opacity = clamp(u / 0.12) * (1 - leave)
      })

      const g = clamp((t - last) / (REVEAL - last))
      stone.visible = t > last
      stone.position.z = THREE.MathUtils.lerp(-13, -Math.max(3, 1 / (tan * aspect)), 1 - (1 - g) ** 2.4)
      stone.rotation.set(0.15, g * g * 9 + 0.4, 0)
    },
  }
}
