import * as THREE from 'three'
import { NIGHT, type Uniforms } from './ground'

/** The sky for a day match: aqua at the rim, royal blue overhead, a low sun and slow clouds, seen through the open roof. */
export function sky(shared: Uniforms) {
  return {
    geometry: new THREE.SphereGeometry(290, 32, 16),
    material: new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      transparent: true,
      uniforms: shared,
      vertexShader: 'varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); }',
      fragmentShader: `varying vec3 vDir; uniform float uTime; ${NIGHT}
        void main() {
          vec3 d = normalize(vDir);
          float up = max(d.y, 0.0);
          vec3 c = mix(vec3(0.20, 0.78, 0.92), vec3(0.015, 0.06, 0.66), pow(up, 0.5));
          vec2 q = d.xz / (up + 0.25) * 1.9 + uTime * 0.004;
          float puff = noise(q) * 0.5 + noise(q * 2.1 + 3.7) * 0.28 + noise(q * 4.7 + 1.3) * 0.15 + noise(q * 10.3) * 0.07;
          c = mix(c, vec3(0.78, 0.96, 1.0), smoothstep(0.48, 0.74, puff) * 0.8 * smoothstep(0.02, 0.2, up));
          float near = max(dot(d, normalize(vec3(-0.55, 0.62, -0.56))), 0.0);
          c += vec3(1.0, 0.86, 0.6) * (pow(near, 900.0) * 3.0 + pow(near, 24.0) * 0.28);
          gl_FragColor = vec4(c, uDay);
          #include <colorspace_fragment>
        }`,
    }),
  }
}
