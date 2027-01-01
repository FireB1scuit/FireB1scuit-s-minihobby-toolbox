import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import letters from './letters.json'
import { Fire } from './fire'
import { makeCookie } from './cookie'

export const ORDER = ['supports', 'nameplate', 'pauldron', 'magnets', 'lettering', 'cards', 'doggo'] as const
export type Tool = (typeof ORDER)[number]
type Thing = { root: THREE.Group; turn: THREE.Group; width: number; height: number; home: THREE.Vector3; play?: (on: number, time: number) => void }
/** Where the camera stands and what it looks at. */
type Shot = { eye: THREE.Vector3; at: THREE.Vector3; fov: number; shift: THREE.Vector2 }

const ease = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t) }
const FACE = new THREE.Color('#f7dfc6'), SIDE = new THREE.Color('#a9552b')
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

export class Bench {
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120)
  private readonly composer: EffectComposer
  private readonly bloom: UnrealBloomPass
  private readonly fire = new Fire(170)
  private readonly glow: { value: number }
  private readonly flame = new THREE.PointLight('#ff8a3c', 0, 0, 1.9)
  private readonly lamp = new THREE.SpotLight('#ffd9b8', 0, 0, 0.5, 0.9, 1.2)
  private readonly chill = new THREE.DirectionalLight('#a9c0ff', 0)
  private readonly things = {} as Record<Tool, Thing>
  private readonly words = { fires: new THREE.Group(), toolbox: new THREE.Group() }
  private readonly board = { face: new THREE.MeshStandardMaterial({ color: FACE, roughness: 0.58 }), side: new THREE.MeshStandardMaterial({ color: SIDE, roughness: 0.7 }) }
  private sheet!: THREE.Mesh
  private readonly hearth = new THREE.Group()
  private readonly ember = { value: 0 }
  private readonly eye = v3(0, 6, 20)
  private readonly look = v3(0, 1, 0)
  private readonly shift = new THREE.Vector2()
  private readonly pointer = new THREE.Vector2()
  private readonly sway = new THREE.Vector2()
  private readonly ray = new THREE.Raycaster()
  private wide = true
  private stop = 0
  private lit = 0
  private flare = 0
  private clock = 0
  private last = 0
  private raf = 0
  private frame = 0
  private slow = 0
  private quality = 2
  private seen = true
  private w = 1
  private h = 1

  constructor(private readonly canvas: HTMLCanvasElement, private readonly calm: boolean, private readonly after: (place: (tool: Tool) => { x: number; y: number }, stop: number) => void) {
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }))
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false
    const s = this.scene
    s.background = new THREE.Color('#060c1b'); s.fog = new THREE.Fog('#060c1b', 17, 44)
    const room = new THREE.PMREMGenerator(r); s.environment = room.fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.1; room.dispose()

    this.flame.castShadow = true; this.flame.shadow.mapSize.set(1024, 1024); this.flame.shadow.bias = -0.004; this.flame.shadow.normalBias = 0.03; this.flame.shadow.radius = 5; this.flame.shadow.camera.near = 0.3; this.flame.shadow.camera.far = 30
    this.flame.position.set(0, 1.75, 0.15)
    this.chill.position.set(-5, 9, 14)
    s.add(this.lamp, this.lamp.target, this.chill)
    this.backdrop()

    const cookie = makeCookie(); this.glow = cookie.glow
    this.hearth.add(cookie.group, this.fire.group, this.flame); s.add(this.hearth)
    this.spell()

    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })
    this.composer = new EffectComposer(r, target)
    this.composer.addPass(new RenderPass(s, this.camera))
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.2, 0.5, 1); this.composer.addPass(this.bloom)
    this.composer.addPass(new OutputPass())

    new ResizeObserver(() => this.resize()).observe(canvas.parentElement!)
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') this.pointer.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1) })
    document.addEventListener('visibilitychange', () => this.wake())
  }

  // ------------------------------------------------------------------ the bench

  private paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) {
    const el = document.createElement('canvas'); el.width = w; el.height = h; draw(el.getContext('2d')!)
    const t = new THREE.CanvasTexture(el); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
  }

  private backdrop() {
    // dark planks, as in the photo
    const planks = this.paint(2048, 1024, (c) => {
      for (let i = 0; i < 6; i++) {
        const y = (i * 1024) / 6, tone = 30 + ((i * 37) % 17)
        c.fillStyle = `rgb(${tone + 22},${tone + 6},${tone - 2})`; c.fillRect(0, y, 2048, 171)
        for (let k = 0; k < 230; k++) {
          const yy = y + Math.random() * 171, dark = Math.random() < 0.6
          c.strokeStyle = dark ? `rgba(12,7,8,${0.08 + Math.random() * 0.2})` : `rgba(150,96,66,${0.03 + Math.random() * 0.09})`; c.lineWidth = 0.6 + Math.random() * 2.2; c.beginPath(); c.moveTo(0, yy)
          for (let x = 0; x <= 2048; x += 128) c.lineTo(x, yy + Math.sin(x * 0.004 + k) * 4 + Math.sin(x * 0.0013 + i * 9) * 8); c.stroke()
        }
        c.fillStyle = 'rgba(4,3,6,.85)'; c.fillRect(0, y, 2048, 4)
      }
    })
    planks.wrapS = planks.wrapT = THREE.RepeatWrapping; planks.repeat.set(2.4, 2.4)
    const bench = new THREE.Mesh(new THREE.PlaneGeometry(70, 46), new THREE.MeshStandardMaterial({ map: planks, roughness: 0.62 }))
    bench.rotation.x = -Math.PI / 2; bench.position.set(0, -0.07, -4); bench.receiveShadow = true; this.scene.add(bench)

    // a cutting mat, blue instead of the usual green
    const mat = this.paint(2048, 1024, (c) => {
      c.fillStyle = '#16305f'; c.fillRect(0, 0, 2048, 1024)
      const cell = 2048 / 48
      for (let i = 0; i <= 48; i++) { c.strokeStyle = i % 4 ? 'rgba(150,180,240,.10)' : 'rgba(160,190,250,.24)'; c.lineWidth = i % 4 ? 1.5 : 2.5; c.beginPath(); c.moveTo(i * cell, cell); c.lineTo(i * cell, 1024 - cell); c.stroke(); if (i <= 24) { c.beginPath(); c.moveTo(cell, i * cell); c.lineTo(2048 - cell, i * cell); c.stroke() } }
      c.fillStyle = 'rgba(180,205,255,.42)'; c.font = '600 20px Barlow, sans-serif'; c.textAlign = 'center'
      for (let i = 4; i < 48; i += 4) c.fillText(String(i * 10), i * cell, 1024 - cell * 0.32)
      c.lineWidth = 1; for (let k = 0; k < 60; k++) { c.strokeStyle = `rgba(200,215,255,${0.05 + Math.random() * 0.1})`; const x = Math.random() * 2048, y = Math.random() * 1024, a = Math.random() * 6.3, l = 40 + Math.random() * 200; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke() }
    })
    const sheet = (this.sheet = new THREE.Mesh(new RoundedBoxGeometry(24, 0.07, 12, 3, 0.03), [0, 1, 2, 3, 4, 5].map((i) => new THREE.MeshStandardMaterial(i === 2 ? { map: mat, roughness: 0.8 } : { color: '#0d1c3b', roughness: 0.8 }))))
    sheet.position.set(0, -0.035, 0.9); sheet.receiveShadow = true; this.scene.add(sheet)

    // the tiled wall behind, out of focus
    const wall = this.paint(1024, 512, (c) => {
      c.fillStyle = '#0a142c'; c.fillRect(0, 0, 1024, 512); c.filter = 'blur(5px)'
      for (let y = 0; y < 6; y++) for (let x = 0; x < 13; x++) { const k = 18 + ((x * 7 + y * 13) % 9) * 2; c.fillStyle = `rgb(${k * 0.55},${k},${k * 2.1})`; c.fillRect(x * 86 - 40 + (y % 2) * 0, y * 86 + 4, 78, 78) }
      c.filter = 'none'
    })
    const back = new THREE.Mesh(new THREE.PlaneGeometry(64, 26), new THREE.MeshStandardMaterial({ map: wall, roughness: 0.55, fog: false }))
    back.position.set(0, 10, -15); this.scene.add(back)
  }

  /** The name, standing on the bench as cut-out letters. */
  private spell() {
    const { face, side } = this.board
    const load = new SVGLoader()
    for (const key of ['fires', 'toolbox'] as const) for (const [i, l] of letters[key].entries()) {
      const shapes = load.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${l.d}"/></svg>`).paths.flatMap((p) => p.toShapes())
      const g = new THREE.ExtrudeGeometry(shapes, { depth: 24, bevelEnabled: true, bevelSize: 1.6, bevelThickness: 2, bevelSegments: 4, curveSegments: 10 })
      const m = new THREE.Mesh(g, [face, side]); m.castShadow = m.receiveShadow = true
      m.scale.setScalar(0.0215); m.position.set(0, 0.03, 0)
      m.rotation.y = [0.05, -0.04, 0.03, -0.05, 0.04, -0.03, 0.05][i] // set down by hand
      this.words[key].add(m)
    }
    for (const [key, l] of Object.entries(letters)) this.words[key as 'fires'].position.x = -((l[0].x0 + l.at(-1)!.x1) / 2) * 0.0215
    for (const key of ['fires', 'toolbox'] as const) { const holder = new THREE.Group(); holder.add(this.words[key]); this.words[key] = holder; this.scene.add(holder) }
  }

  // ------------------------------------------------------------------ the seven things

  async load(base: string) {
    const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), get = async (n: string) => (await gltf.loadAsync(`${base}models/${n}.glb`)).scene
    const pic = async (n: string) => { const t = await new THREE.TextureLoader().loadAsync(`${base}models/${n}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t }
    const [hound, robot, plate, pad, disc, dw, card1, card2] = await Promise.all([get('doggo'), get('robot'), get('plate'), get('pad'), get('base'), get('dw'), pic('card1'), pic('card2')])
    const skin = (o: THREE.Object3D, m: THREE.Material | Record<string, THREE.Material>) => o.traverse((x) => { if (x instanceof THREE.Mesh) { x.material = m instanceof THREE.Material ? m : m[x.name] ?? Object.values(m)[0]; x.castShadow = x.receiveShadow = true } })

    // 1. a robot held up on its supports, which grow up from the plate
    const grow = new THREE.Plane(v3(0, -1, 0), 99)
    this.renderer.localClippingEnabled = true
    skin(robot, { model: new THREE.MeshStandardMaterial({ color: '#98a6c2', roughness: 0.66 }), supports: new THREE.MeshStandardMaterial({ color: '#f0701f', roughness: 0.6, clippingPlanes: [grow], clipShadows: true }) })
    this.add('supports', robot, 2.2, 0.35, true, (on, t) => { grow.constant = on > 0.5 && !this.calm ? 0.05 + 2.4 * ease(((t % 9) - 0.2) / 3.2) : 99 })

    // 2. the plate on a base of its own
    const stand = new THREE.Group(), rim = new THREE.MeshStandardMaterial({ color: '#0e1424', roughness: 0.5 }), earth = new THREE.MeshStandardMaterial({ color: '#7a4a2e', roughness: 1 })
    skin(plate, this.painted(0.45)); const box = new THREE.Box3().setFromObject(plate)
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(16.6, 20, 4, 96), rim), lid = new THREE.Mesh(new THREE.CylinderGeometry(16.1, 16.1, 0.3, 96), earth)
    cone.rotation.x = lid.rotation.x = Math.PI / 2; cone.position.z = 2; lid.position.z = 4.05; for (const m of [cone, lid]) m.castShadow = m.receiveShadow = true
    void box; stand.add(plate, cone, lid)
    this.add('nameplate', stand, 2.55, 0.12, true, undefined, 'width')

    // 3. a shoulder pad with embers in its cracks
    skin(pad, this.painted(0.5)); this.add('pauldron', pad, 1.75, Math.PI, true)

    // 4. a base from below; its magnets drop into place
    const under = new THREE.Group(); skin(disc, new THREE.MeshStandardMaterial({ color: '#33508f', roughness: 0.6 })); under.add(disc)
    const steel = new THREE.MeshStandardMaterial({ color: '#c3cce0', roughness: 0.45, metalness: 0.45, envMapIntensity: 3 }), pucks: THREE.Mesh[] = []
    for (const [x, y, d] of [[0, 0, 10], [15.16, 8.75, 6], [-15.16, 8.75, 6], [0, -17.5, 6]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(d / 2, d / 2, 2, 48), steel); m.rotation.x = Math.PI / 2; m.position.set(x, y, 2.95); m.castShadow = true; under.add(m); pucks.push(m) }
    const lean = new THREE.Group(); lean.add(under); under.rotation.x = 0.95
    this.add('magnets', lean, 2.15, 0, true, (on, t) => pucks.forEach((m, i) => { const k = this.calm ? 1 : ((t * 0.32 - i * 0.07) % 1 + 1) % 1; m.position.z = 2.95 + on * 13 * (k < 0.35 ? 1 - Math.pow(k / 0.35, 4) : k > 0.86 ? ease((k - 0.86) / 0.14) : 0) }), 'width')

    // 5. a pad covered in lettering
    const silver = (color: string, roughness: number) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.9, envMapIntensity: 5 })
    skin(dw, { model: silver('#38435c', 0.45), symbol: silver('#f4f6fb', 0.4), region: silver('#f4f6fb', 0.34) }); this.add('lettering', dw, 1.75, 0, true)

    // 6. the two cards
    const print = (map: THREE.Texture) => { // small print: a sharper copy of the picture than the distance asks for
      const m = new THREE.MeshStandardMaterial({ map, color: '#c9c9cf', roughness: 0.95 })
      m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor *= texture2D(map, vMapUv, -0.8);') }
      return m
    }
    const hand = new THREE.Group(), edge = new THREE.MeshStandardMaterial({ color: '#17181d' })
    for (const [i, t] of [card2, card1].entries()) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, 0.025), [edge, edge, edge, edge, print(t), edge]); m.castShadow = m.receiveShadow = true
      m.position.set(i ? -0.2 : 0.34, i ? 0.74 : 0.98, i ? 0.24 : -0.05); m.rotation.set(-0.2, i ? 0.05 : -0.1, i ? 0.035 : -0.11); hand.add(m)
    }
    this.add('cards', hand, 1.75, -0.12, false)

    // 7. a war doggo in the colours the tool starts with
    const paint = (color: string, roughness: number, metalness: number) => new THREE.MeshStandardMaterial({ color, roughness, metalness, envMapIntensity: 2.5 })
    skin(hound, { armour: paint('#a3261e', 0.55, 0.05), trim: paint('#c39a48', 0.4, 0.6), metal: paint('#a98444', 0.42, 0.6), weapon: paint('#7d858c', 0.5, 0.4), frame: paint('#3a4048', 0.55, 0.4) })
    this.add('doggo', hound, 1.95, -0.5, true)
    this.arrange()
  }

  /** Colours come with the model; the fourth channel says how much of it glows. */
  private painted(roughness: number) {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness })
    m.onBeforeCompile = (s) => {
      s.uniforms.uEmber = this.ember
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uEmber;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb * (1.0 - vColor.a) * uEmber;').replace('#include <opaque_fragment>', 'diffuseColor.a = 1.0;\n#include <opaque_fragment>')
    }
    return m
  }

  /** Stand something on the bench at a sensible size. The tools all work with Z up. */
  private add(tool: Tool, what: THREE.Object3D, size: number, yaw: number, zUp: boolean, play?: Thing['play'], by: 'height' | 'width' = 'height') {
    const up = new THREE.Group(); up.add(what); if (zUp) up.rotation.x = -Math.PI / 2
    const fit = new THREE.Group(); fit.add(up); fit.updateMatrixWorld(true)
    const b = new THREE.Box3().setFromObject(fit), d = b.getSize(v3(0, 0, 0)), c = b.getCenter(v3(0, 0, 0)), k = size / (by === 'width' ? d.x : d.y)
    up.position.set(-c.x, -b.min.y, -c.z); fit.scale.setScalar(k)
    const turn = new THREE.Group(); turn.add(fit); turn.rotation.y = yaw; turn.userData.yaw = yaw
    const root = new THREE.Group(); root.add(turn); root.userData.tool = tool; this.scene.add(root)
    this.things[tool] = { root, turn, width: d.x * k, height: d.y * k, home: v3(0, 0, 0), play }
  }

  private arrange() {
    const wide = this.wide, at = (o: THREE.Object3D, x: number, y: number, z: number, s = 1) => { o.position.set(x, y, z); o.scale.setScalar(s) }
    if (wide) {
      const k = 0.94, u = 0.0215 * k, a = (letters.fires.at(-1)!.x1 - letters.fires[0].x0) * u, b = (letters.toolbox.at(-1)!.x1 - letters.toolbox[0].x0) * u, gap = 3.05, left = -(a + gap + b) / 2
      at(this.words.fires, left + a / 2, 0, -2.5, k); at(this.words.toolbox, left + a + gap + b / 2, 0, -2.5, k); at(this.hearth, left + a + gap / 2, 0, -2.05, 0.84)
    } else {
      at(this.words.fires, 0, 1.36, -4.7, 0.8); at(this.words.toolbox, 0, 0, -4.6, 0.6); at(this.hearth, 0, 0, -0.9, 0.56)
    }
    this.sheet.position.z = wide ? 0.9 : 3.4
    const spots: Record<Tool, [number, number]> = wide
      ? { supports: [-7.5, 1.9], nameplate: [-5.05, 2.75], pauldron: [-2.45, 3.2], magnets: [0, 3.4], lettering: [2.4, 3.2], cards: [4.85, 2.9], doggo: [7.3, 2.75] }
      : { supports: [-2.15, 0.9], nameplate: [0, 1.3], pauldron: [2.15, 0.9], magnets: [-1.25, 4.8], lettering: [1.25, 4.8], cards: [-1.25, 8.5], doggo: [1.25, 8.5] }
    for (const t of ORDER) { const o = this.things[t]; if (o) { at(o.root, spots[t][0], 0, spots[t][1], wide ? 0.9 : t === 'cards' ? 0.62 : 0.74); o.home = o.root.position.clone() } }
    this.renderer.shadowMap.needsUpdate = true
  }

  // ------------------------------------------------------------------ the camera

  private shot(i: number): Shot {
    const a = this.w / this.h
    if (i <= 0) {
      if (this.wide) { const far = Math.max(0.97, 1.72 / a); return { eye: v3(0, 8.9 * far, 0.8 + 19 * far), at: v3(0, 0.95, 0.35), fov: 30, shift: new THREE.Vector2(0, -0.035) } }
      const far = Math.max(24.5, 14 / a); return { eye: v3(0, 0.5 + far * 0.55, 1.3 + far * 0.835), at: v3(0, 0.5, 1.3), fov: 30, shift: new THREE.Vector2(0, -0.02) }
    }
    if (i > ORDER.length) return { eye: v3(0, 13, 17), at: v3(0, 0, 0.5), fov: 34, shift: new THREE.Vector2(0, 0) }
    const tool = ORDER[i - 1], o = this.things[tool]
    if (!o) return this.shot(0)
    const p = o.home, s = o.root.scale.x, mid = o.height * s * 0.5, side = this.wide ? Math.sign(p.x) : 0
    const reach = this.wide ? Math.max(1, 1.45 / a) * 5.9 : Math.max(4.4, (o.width * s * 1.18) / (0.536 * a), (o.height * s) / (0.536 * 0.42))
    // stand on the outside of the row and look in, so the fire is behind what you are looking at
    return { eye: v3(p.x + side * 1.5, mid + 1.75, p.z + reach), at: v3(p.x, mid * 1.02, p.z), fov: 30, shift: this.wide ? new THREE.Vector2(-0.2, 0) : new THREE.Vector2(0, 0.2) }
  }

  /** Scroll position: 0 is the whole bench, then the things on it, and last the end. */
  set at(stop: number) { this.stop = stop; this.wake() }
  set visible(on: boolean) { this.seen = on; this.wake() }

  /** Strike the match. */
  ignite() { this.lit = 1; this.wake() }
  /** More fire, for a moment. */
  poke() { this.flare = 1.15 }

  /** Is there something under the pointer? */
  pick(x: number, y: number): Tool | 'cookie' | null {
    const r = this.canvas.getBoundingClientRect(); this.ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), this.camera)
    const box = new THREE.Box3(), hit = v3(0, 0, 0); let best: Tool | 'cookie' | null = null, near = Infinity
    const test = (o: THREE.Object3D, name: Tool | 'cookie') => { box.setFromObject(o); if (this.ray.ray.intersectBox(box, hit)) { const d = hit.distanceTo(this.camera.position); if (d < near) { near = d; best = name } } }
    for (const t of ORDER) if (this.things[t]) test(this.things[t].root, t)
    test(this.hearth.children[0], 'cookie')
    return best
  }

  hover: Tool | null = null

  private resize() {
    const el = this.canvas.parentElement!, w = el.clientWidth, h = el.clientHeight
    if (!w || !h) return
    this.w = w; this.h = h; this.wide = w / h > 1.05
    const dpr = Math.min(devicePixelRatio, [1, 1.25, 1.75][this.quality])
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false); this.composer.setPixelRatio(dpr); this.composer.setSize(w, h)
    this.arrange(); this.snap(); this.wake()
  }

  private blend(): Shot {
    const s = Math.min(ORDER.length + 1, Math.max(0, this.stop)), i = Math.floor(s), k = ease((s - i - 0.16) / 0.68), a = this.shot(i)
    if (k === 0) return a
    const b = this.shot(i + 1), eye = a.eye.lerp(b.eye, k)
    eye.y += Math.sin(k * Math.PI) * (i === 0 ? 0.5 : 0.55); eye.z += Math.sin(k * Math.PI) * (i === 0 || i === ORDER.length ? 0 : 1.3) // swing out a little between two things
    return { eye, at: a.at.lerp(b.at, k), fov: a.fov + (b.fov - a.fov) * k, shift: a.shift.lerp(b.shift, k) }
  }
  private snap() { const s = this.blend(); this.eye.copy(s.eye); this.look.copy(s.at); this.shift.copy(s.shift) }

  private wake() {
    if (this.raf || !this.seen || document.hidden) return
    this.last = performance.now(); this.raf = requestAnimationFrame(this.tick)
  }

  private readonly tick = (now: number) => {
    this.raf = this.seen && !document.hidden ? requestAnimationFrame(this.tick) : 0
    const real = (now - this.last) / 1000, dt = Math.min(0.05, real); this.last = now
    this.clock += this.calm ? dt * 0.25 : dt; this.frame++
    this.adapt(real)
    const go = (rate: number) => (this.calm ? 1 : 1 - Math.exp(-rate * dt))

    // the fire catches, overshoots and settles
    const lv = this.fire.level; this.flare *= Math.exp(-1.7 * dt)
    lv.value += (this.lit * (1 + this.flare) - lv.value) * (1 - Math.exp(-(this.lit && lv.value < 0.95 ? 1.9 : 5) * dt))
    const heat = this.fire.tick(this.clock)
    this.flame.intensity = (this.wide ? 52 : 26) * heat; this.glow.value = heat; this.ember.value = 0.15 + 1.5 * heat
    this.flame.position.x = Math.sin(this.clock * 7.1) * 0.07; this.flame.position.z = 0.15 + Math.cos(this.clock * 5.3) * 0.07
    this.chill.intensity = 0.12 + 1.15 * Math.min(1, lv.value); this.scene.environmentIntensity = 0.05 + 0.15 * Math.min(1, lv.value)

    const s = this.blend()
    this.eye.lerp(s.eye, go(5)); this.look.lerp(s.at, go(5)); this.shift.lerp(s.shift, go(5))
    if (!this.calm) this.sway.lerp(this.pointer, go(3))
    const cam = this.camera; cam.fov = s.fov; cam.aspect = this.w / this.h
    cam.position.copy(this.eye); cam.position.x += this.sway.x * 0.55; cam.position.y -= this.sway.y * 0.28; cam.lookAt(this.look)
    const far = cam.position.distanceTo(this.look), fog = this.scene.fog as THREE.Fog; fog.near = Math.max(17, far * 0.85); fog.far = fog.near + 27
    cam.setViewOffset(this.w, this.h, this.shift.x * this.w, this.shift.y * this.h, this.w, this.h); cam.updateMatrixWorld()
    this.fire.scale.value = (this.h * this.renderer.getPixelRatio()) / Math.tan((cam.fov * Math.PI) / 360) / 2 * 1.6

    // a lamp follows whatever is being looked at, and that thing turns to show itself
    const n = Math.round(this.stop), near = n >= 1 && n <= ORDER.length ? ease(1 - Math.abs(this.stop - n) * 2.2) : 0
    ORDER.forEach((t, i) => {
      const o = this.things[t]; if (!o) return
      const on = i === n - 1 ? near : 0, up = this.hover === t && this.stop < 0.5 ? 1 : 0, yaw = o.turn.userData.yaw as number
      o.play?.(on, this.clock)
      const want = yaw + (this.calm ? 0 : on * Math.sin(this.clock * 0.55) * 0.55 + up * 0.35)
      o.turn.rotation.y += (want - o.turn.rotation.y) * go(4); o.turn.position.y += (up * 0.22 - o.turn.position.y) * go(9)
      const size = 1 + up * 0.09; o.turn.scale.setScalar(o.turn.scale.x + (size - o.turn.scale.x) * go(9))
    })
    // the others make room for the one being looked at
    const tour = ease(this.stop) * ease(ORDER.length + 1 - this.stop)
    ORDER.forEach((t, i) => { const o = this.things[t]; if (o) { const d = Math.max(-1, Math.min(1, i + 1 - this.stop)); o.root.position.x += (o.home.x + d * 5.5 * tour - o.root.position.x) * go(6) } })
    this.board.face.color.copy(FACE).multiplyScalar(1 - 0.72 * tour); this.board.side.color.copy(SIDE).multiplyScalar(1 - 0.5 * tour) // and the name steps back
    const lit = this.things[ORDER[Math.min(ORDER.length, Math.max(1, n)) - 1]]
    if (lit) { const p = lit.home; this.lamp.position.set(p.x - 2.6, 5.2, p.z + 4.6); this.lamp.target.position.set(p.x, lit.height * 0.45, p.z) }
    this.lamp.intensity = near * 24

    if (this.quality > 0 ? this.frame % 2 === 0 : this.frame % 6 === 0) this.renderer.shadowMap.needsUpdate = true
    if (this.quality > 0) this.composer.render(); else this.renderer.render(this.scene, cam)
    this.after(this.place, this.stop)
  }

  private readonly spot = v3(0, 0, 0)
  /** Where a thing's feet are on the page, in pixels. */
  private readonly place = (tool: Tool) => {
    const o = this.things[tool]; if (!o) return { x: -999, y: -999 }
    this.spot.copy(o.root.position); this.spot.z += 1.15 * o.root.scale.x; this.spot.project(this.camera)
    return { x: ((this.spot.x + 1) / 2) * this.w, y: ((1 - this.spot.y) / 2) * this.h }
  }

  /** On a slower computer, spend less on every frame instead of dropping frames. */
  private adapt(dt: number) {
    if (this.frame < 40 || dt > 0.25) return
    this.slow = this.slow * 0.96 + (dt > 1 / 38 ? 0.04 : 0)
    if (this.slow > 0.72 && this.quality > 0) { this.quality--; this.slow = 0; this.frame = 0; this.resize() }
  }
}
