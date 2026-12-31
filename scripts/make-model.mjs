// Turns an STL made with a tool into the small model that stands on the bench.
//   npm run model -- <file.stl> <name> [share of the triangles to keep, 0.35]
// Writes public/models/<name>.glb. Load it in src/scene.ts, which also gives it its material.
import { readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { STLLoader } from 'three/addons/loaders/STLLoader.js'
import { mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { Document, NodeIO } from '@gltf-transform/core'
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions'
import { prune, quantize, reorder, simplify, weld } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'

const [file, name, keep = '0.35'] = process.argv.slice(2), ratio = Number(keep)
if (!file || !/^\w+$/.test(name ?? '') || !(ratio > 0 && ratio <= 1)) { console.error('npm run model -- <file.stl> <name> [0.35]'); process.exit(1) }
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready])

const bytes = readFileSync(file), raw = new STLLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength))
raw.deleteAttribute('normal')
const shape = mergeVertices(toCreasedNormals(raw, (32 * Math.PI) / 180), 1e-4) // round where it is round, sharp where it is sharp

const doc = new Document(), buffer = doc.createBuffer(), data = (type, array) => doc.createAccessor().setType(type).setArray(array).setBuffer(buffer)
const part = doc.createPrimitive().setIndices(data('SCALAR', new Uint32Array(shape.index.array)))
  .setAttribute('POSITION', data('VEC3', new Float32Array(shape.attributes.position.array))).setAttribute('NORMAL', data('VEC3', new Float32Array(shape.attributes.normal.array)))
doc.createScene().addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(part)))
await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.001 }), prune({ keepAttributes: true }), reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 9 }))
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER })

const out = fileURLToPath(new URL(`../public/models/${name}.glb`, import.meta.url))
await new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder }).write(out, doc)
const size = statSync(out).size / 1024
console.log(`public/models/${name}.glb: ${size.toFixed(0)} KB, ${shape.index.count / 3} → ${doc.getRoot().listMeshes()[0].listPrimitives()[0].getIndices().getCount() / 3} triangles${size > 550 ? '. That is a lot for one thing on the bench; keep fewer triangles' : ''}`)
