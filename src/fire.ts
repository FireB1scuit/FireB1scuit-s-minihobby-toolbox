import * as THREE from 'three'

const NOISE = /* glsl */ `
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 17.7; a *= 0.5; } return s; }`

/** Turns a quad to the camera, but keeps it standing upright. */
const UPRIGHT = /* glsl */ `
  varying vec2 vUv; uniform vec2 uSize;
  void main() { vUv = uv; vec4 c = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    vec3 to = cameraPosition - c.xyz; to.y = 0.0; to = normalize(to); vec3 side = vec3(to.z, 0.0, -to.x);
    float k = length(modelMatrix[0].xyz) / 0.84; // the sizes below are for the bench as it stands on a wide screen
    c.xyz += side * position.x * uSize.x * k + vec3(0.0, 1.0, 0.0) * (position.y + 0.5) * uSize.y * k;
    gl_Position = projectionMatrix * viewMatrix * c; }`

export class Fire {
  readonly group = new THREE.Group()
  /** 0 = out, 1 = burning, more = flaring */
  readonly level = { value: 0 }
  private readonly time = { value: 0 }

  constructor(embers: number) {
    // three sheets of tongues, one behind the other, like the photo: separate licks, not one blob
    for (const [seed, z, w, h, gain] of [[3.1, -0.45, 4.2, 4.2, 0.4], [11.7, 0.1, 3.7, 3.5, 0.62], [27.3, 0.62, 3.1, 2.2, 0.5]]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
        uniforms: { uTime: this.time, uLevel: this.level, uSeed: { value: seed }, uSize: { value: new THREE.Vector2(w, h) }, uGain: { value: gain } },
        vertexShader: UPRIGHT,
        fragmentShader: /* glsl */ `
          varying vec2 vUv; uniform float uTime, uLevel, uSeed, uGain; ${NOISE}
          void main() {
            float t = uTime, y = vUv.y / clamp(0.25 + uLevel * 0.75, 0.05, 1.12); vec2 p = vec2((vUv.x - 0.5) * 2.0, y);
            float up = p.y * p.y;
            p.x += (fbm(vec2(p.x * 1.3 + uSeed, p.y * 1.7 - t * 1.25)) - 0.47) * (0.12 + 1.05 * p.y);
            p.x += (noise(vec2(uSeed * 3.0, p.y * 4.0 - t * 3.1)) - 0.5) * 0.16 * p.y;
            float body = 0.0, core = 0.0;
            for (int i = 0; i < 6; i++) {
              float k = float(i), h1 = hash(vec2(k, uSeed)), h2 = hash(vec2(uSeed, k + 4.0));
              float at = (k - 2.5) / 2.5 * 0.60 + (h1 - 0.5) * 0.16;
              float tall = (0.40 + 0.55 * h2) * (1.0 - 0.42 * abs(at)) * (0.78 + 0.36 * noise(vec2(t * (0.9 + h1) + k * 7.0, uSeed)));
              float q = clamp(p.y / tall, 0.0, 1.0), wide = (0.19 + 0.08 * h1) * pow(1.0 - q, 0.72) * (0.55 + 0.75 * smoothstep(0.0, 0.3, q));
              float bend = at * (1.0 - 0.35 * q) + 0.10 * sin(p.y * 5.0 + k * 2.1 - t * 2.2) * q, d = abs(p.x - bend) / max(wide, 0.001);
              float lick = smoothstep(1.0, 0.35, d) * step(p.y, tall);
              body = max(body, lick * (1.0 - 0.35 * q)); core = max(core, smoothstep(0.75, 0.0, d) * (1.0 - smoothstep(0.1, 0.75, q)));
            }
            float holes = fbm(vec2(p.x * 3.4 + uSeed, p.y * 3.2 - t * 2.3)); body *= smoothstep(0.16 + 0.42 * up, 0.62, holes + 0.32 - 0.22 * p.y);
            body *= smoothstep(-0.01, 0.10, vUv.y) * smoothstep(0.0, 0.25, uLevel);
            // peach at the heart, orange round it, deep red at the tips and a little blue at the foot
            vec3 c = mix(vec3(0.95, 0.16, 0.03), vec3(1.0, 0.42, 0.10), smoothstep(0.05, 0.6, body)); c = mix(c, vec3(1.0, 0.76, 0.42), core * 0.85);
            c += vec3(0.05, 0.12, 0.42) * smoothstep(0.16, 0.0, p.y) * body;
            gl_FragColor = vec4(c * (0.62 + 0.75 * core + 0.5 * max(uLevel - 1.0, 0.0)), body * uGain);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      }))
      m.position.set(0, 0.22, z); m.frustumCulled = false; m.renderOrder = 3
      this.group.add(m)
    }

    // smoke, blue in the cold light
    const smoke = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      uniforms: { uTime: this.time, uLevel: this.level, uSize: { value: new THREE.Vector2(6.5, 8) } }, vertexShader: UPRIGHT,
      fragmentShader: /* glsl */ `varying vec2 vUv; uniform float uTime, uLevel; ${NOISE}
        void main() { vec2 p = vec2((vUv.x - 0.5) * 2.0, vUv.y); float t = uTime * 0.16;
          p.x += (fbm(vec2(p.x * 1.2, p.y * 2.0 - t * 2.0)) - 0.5) * 1.3 * p.y;
          float n = fbm(vec2(p.x * 2.2 + 3.0, p.y * 2.6 - t * 3.0)), wisp = smoothstep(0.42, 0.78, n) * smoothstep(0.75, 0.0, abs(p.x) / (0.25 + 0.75 * p.y));
          gl_FragColor = vec4(vec3(0.30, 0.38, 0.58), wisp * smoothstep(0.12, 0.42, p.y) * smoothstep(1.0, 0.5, p.y) * 0.20 * min(uLevel, 1.0));
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false,
    }))
    smoke.position.set(0, 0.5, -0.8); smoke.frustumCulled = false; smoke.renderOrder = 2
    this.group.add(smoke)

    // sparks: each one runs its own loop on the graphics card
    const g = new THREE.BufferGeometry(), seed = new Float32Array(embers * 4)
    for (let i = 0; i < seed.length; i++) seed[i] = Math.random()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(embers * 3), 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 4))
    const sparks = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: { uTime: this.time, uLevel: this.level, uScale: this.scale },
      vertexShader: /* glsl */ `attribute vec4 seed; uniform float uTime, uLevel, uScale; varying float vHeat;
        void main() { float life = 2.2 + seed.x * 3.4, a = fract(uTime / life + seed.y), ang = seed.z * 6.2832, r = 0.25 + seed.w * 0.95;
          vec3 p = vec3(cos(ang) * r, 0.35, sin(ang) * r);
          p.y += a * (3.2 + 3.6 * seed.w) * (0.75 + 0.35 * uLevel); p.xz += vec2(cos(ang), sin(ang)) * a * a * 1.7 * seed.x * uLevel;
          p.x += sin(uTime * (1.2 + seed.w) + seed.z * 40.0) * 0.28 * a; p.z += cos(uTime * (1.0 + seed.x) + seed.w * 40.0) * 0.28 * a;
          vHeat = (1.0 - a) * smoothstep(0.0, 0.06, a) * step(seed.x * 0.9, uLevel) * (0.6 + 0.4 * sin(uTime * 17.0 * seed.w + seed.z * 9.0));
          vec4 v = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = uScale * (0.022 + 0.045 * seed.w) / -v.z; }`,
      fragmentShader: /* glsl */ `varying float vHeat; void main() { float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.08, d) * vHeat; if (a < 0.01) discard;
        gl_FragColor = vec4(mix(vec3(1.0, 0.25, 0.04), vec3(1.0, 0.8, 0.45), vHeat) * 2.4, a);
        #include <colorspace_fragment>
      }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }))
    sparks.frustumCulled = false; sparks.renderOrder = 4
    this.group.add(sparks)
  }

  /** Pixels a one-unit thing one unit away takes up; the sparks need it for their size. */
  readonly scale = { value: 1000 }

  /** How bright the fire is right now: what a flame does to a room. */
  tick(time: number) {
    this.time.value = time
    const f = 0.86 + 0.09 * Math.sin(time * 11.3) * Math.sin(time * 4.1 + 1) + 0.05 * Math.sin(time * 23.7 + 2) + 0.05 * Math.sin(time * 2.3)
    return f * this.level.value
  }
}
