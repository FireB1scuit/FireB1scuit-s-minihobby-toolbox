import * as THREE from 'three'

// small value noise on the processor: the cookie is shaped once, when the page opens
const h = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s) }
const mix = (a: number, b: number, t: number) => a + (b - a) * t
function noise(x: number, y: number, z: number) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = (t: number) => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - k)
  const l = (kk: number) => mix(mix(h(i, j, kk), h(i + 1, j, kk), u), mix(h(i, j + 1, kk), h(i + 1, j + 1, kk), u), v)
  return mix(l(k), l(k + 1), w)
}
const fbm = (x: number, y: number, z: number, n = 4) => { let a = 0.5, s = 0; for (let i = 0; i < n; i++) { s += a * noise(x, y, z); x = x * 2.03 + 5.1; y = y * 2.03 + 1.7; z = z * 2.03 + 9.2; a /= 2 } return s }
const step = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

/** The cookie from the profile picture. Returns the glow of its cracks, to be turned up with the fire. */
export function makeCookie() {
  const group = new THREE.Group(), R = 1.62, glow = { value: 0 }
  const g = new THREE.SphereGeometry(1, 220, 130), p = g.attributes.position as THREE.BufferAttribute, colour = new Float32Array(p.count * 3), hot = new Float32Array(p.count)
  const dough = new THREE.Color('#b06a35'), crust = new THREE.Color('#6b3516'), char = new THREE.Color('#170b07'), c = new THREE.Color()
  const top = (x: number, z: number) => { const r = Math.hypot(x, z) / R; return 0.42 * Math.pow(Math.max(0, 1 - Math.pow(r, 3.2)), 0.55) }
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), out = 1 + 0.07 * (fbm(Math.cos(a) * 2.2, Math.sin(a) * 2.2, 3) - 0.47) * 2
    const flat = Math.hypot(x, z), r = Math.pow(flat, 0.72) * R * out, px = Math.cos(a) * r, pz = Math.sin(a) * r
    const lump = fbm(px * 1.7 + 4, y * 2, pz * 1.7), fine = fbm(px * 7, y * 7, pz * 7), crack = Math.abs(fbm(px * 1.5 + 9, 1.3, pz * 1.5 + 2) - 0.47)
    const split = (1 - step(0, 0.035, crack)) * step(0.1, 0.6, y)
    p.setXYZ(i, px, y > 0 ? top(px, pz) * Math.pow(y, 0.25) * (0.72 + 0.62 * lump) + 0.12 * (fine - 0.45) + 0.10 - split * 0.13 : 0.08 * y + 0.1, pz)
    const burnt = step(0.52, 1.02, r / R + 0.34 * (lump - 0.45)) * 0.75
    c.copy(crust).lerp(dough, step(0.32, 0.6, fine * 0.55 + lump * 0.5)).lerp(char, Math.min(1, burnt + split * 0.85))
    colour.set([c.r, c.g, c.b], i * 3); hot[i] = split * (0.4 + lump) + 0.35 * step(0.86, 1.0, r / R) * step(0.5, 0.62, fine)
  }
  g.setAttribute('color', new THREE.BufferAttribute(colour, 3)); g.setAttribute('hot', new THREE.BufferAttribute(hot, 1)); g.computeVertexNormals()
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93 })
  m.onBeforeCompile = (s) => {
    s.uniforms.uGlow = glow
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float hot; varying float vHot;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHot = hot;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHot; uniform float uGlow;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vec3(1.0, 0.24, 0.03) * vHot * uGlow * 2.2;')
  }
  const body = new THREE.Mesh(g, m); body.castShadow = body.receiveShadow = true; group.add(body)

  // chocolate chips, half melted
  const chip = new THREE.SphereGeometry(1, 28, 18), q = chip.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < q.count; i++) { const y = q.getY(i), k = 1 + 0.16 * (noise(q.getX(i) * 2, y * 2, q.getZ(i) * 2) - 0.5); q.setXYZ(i, q.getX(i) * k, y > 0 ? Math.pow(y, 1.25) * 1.12 : y * 0.6, q.getZ(i) * k) }
  chip.computeVertexNormals()
  const choc = new THREE.MeshPhysicalMaterial({ color: '#2b130b', roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.3 }), N = 30, chips = new THREE.InstancedMesh(chip, choc, N), o = new THREE.Object3D()
  for (let i = 0; i < N; i++) {
    const a = i * 2.39996 + h(i, 1, 1) * 0.5, r = Math.sqrt((i + 0.6) / N) * R * 0.86, x = Math.cos(a) * r, z = Math.sin(a) * r, s = 0.12 + 0.085 * h(i, 2, 5), lump = fbm(x * 1.7 + 4, 1.6, z * 1.7)
    o.position.set(x, top(x, z) * (0.72 + 0.62 * lump) + 0.09, z); o.rotation.set((h(i, 3, 1) - 0.5) * 0.7 + z * 0.22, a, (h(i, 4, 1) - 0.5) * 0.7 - x * 0.22); o.scale.set(s, s * 0.92, s * (0.8 + 0.4 * h(i, 5, 2))); o.updateMatrix(); chips.setMatrixAt(i, o.matrix)
  }
  chips.castShadow = chips.receiveShadow = true; group.add(chips)
  return { group, glow }
}
