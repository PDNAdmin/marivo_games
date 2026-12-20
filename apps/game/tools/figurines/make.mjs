// Makes light copies of the designer's 3D figurines for the game. Originals are only read.
// Needs, in a folder of its own: npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer draco3dgltf sharp
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { flatten, join, palette, prune, simplifyPrimitive, weld, weldPrimitive, textureCompress, draco, clearNodeTransform } from '@gltf-transform/functions'
import { MeshoptSimplifier } from 'meshoptimizer'
import draco3d from 'draco3dgltf'
import sharp from 'sharp'
import fs from 'node:fs'
const root = 'C:/Users/User/Documents/marivo_games/'
const list = { groom_agbada: 'Hand_Painted_Yoruba_Groom/Hand_Painted_Yoruba_Groom', bride_gele: 'Striped_Yoruba_Bride/v2/Striped_Yoruba_Bride_v2', bride_veil: 'Regal_Cobalt_Ankara_Bridal_Queen/Regal_Cobalt_Ankara_Bridal_Queen', groom_suit: 'Modern_Teal_Ankara_Groom/Modern_Teal_Ankara_Groom', bride_cobalt: 'Cobalt_African_Bridal_Queen/Cobalt_African_Bridal_Queen', bride_teal: 'Afro_Modern_Teal_Bride/Afro_Modern_Teal_Bride' }
/** The most triangles one part may have. Faces keep the most; braids and beads have far more than anyone can see. */
const MOST = [
  [/^Face/, 2600], [/^Beard/, 170], [/^(Nose|Brow|Mouth|Lower lip|Cupid|Moust)/, 300], [/^(Eye|Iris)/, 220], [/^Lash tips/, 30], [/^(Lash|Lower lid)/, 130],
  [/^Braided/, 140], [/^Twist/, 125], [/^Coils/, 60], [/^(Pearl|Coral|Rosette$|Hair cuff|Brass)/, 56], [/^(Hem stitch|Belt stitch)/, 10], [/^Finger/, 100], [/^Collar/, 56], [/^Gele pleat/, 450], [/^(Clasp|Boutonniere|Lace|Draped satin|Gold)/, 110], [/^Catchlight/, 40], [/^(Ear|Ala|Nostril|Stud)/, 130], [/^Draped shoulder/, 600], [/embroidery|Pin tuck/, 160],
]
const most = (name, textured) => MOST.find(([test]) => test.test(name))?.[1] ?? (textured ? 1200 : 210)
/** `node make.mjs guests` makes tiny copies without the stand, for the crowd in the town. */
const GUESTS = process.argv[2] === 'guests'
const STAND = /^(Crown|Lower bead|Gold|Fillet|Foot|Inlay|Plinth|Base)$/
await MeshoptSimplifier.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.encoder': await draco3d.createEncoderModule(), 'draco3d.decoder': await draco3d.createDecoderModule() })
const count = (d) => d.getRoot().listMeshes().flatMap((m) => m.listPrimitives()).reduce((n, p) => n + p.getIndices().getCount() / 3, 0)
const out = root + 'apps/game/src/assets/figurines/'
fs.mkdirSync(out, { recursive: true })
for (const [name, file] of Object.entries(list)) {
  const doc = await io.read(root + 'Figurines/' + file + '.glb')
  doc.setLogger({ debug() {}, info() {}, warn: console.warn, error: console.error })
  const before = count(doc)
  for (const node of doc.getRoot().listNodes()) {
    const part = node.getName().replace(/[.\d]+$/, '')
    if (GUESTS && (STAND.test(part) || /^(Lash|Catch|Nostril|Hem stitch|Belt stitch|Pin tuck|Gold thread|Amber)/.test(part))) { node.dispose(); continue }
    for (const p of node.getMesh()?.listPrimitives() ?? []) {
      const ratio = Math.max(8, most(part, !!p.getMaterial()?.getBaseColorTexture()) * (GUESTS ? 0.16 : 1)) / (p.getIndices().getCount() / 3)
      weldPrimitive(p)
      if (ratio < 1) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio, error: GUESTS ? 0.3 : 0.06 })
    }
  }
  await doc.transform(flatten(), palette({ min: 2 }))
  for (const n of doc.getRoot().listNodes()) clearNodeTransform(n)
  await doc.transform(join(), weld())
  const scene = doc.getRoot().listScenes()[0]
  // Same size and footing as the old pictures: 1.75 tall, standing on y = 0.
  const low = GUESTS ? Math.min(...scene.listChildren().flatMap((n) => n.getMesh()?.listPrimitives().map((p) => p.getAttribute('POSITION').getMin([])[1]) ?? [])) : 0
  const tall = -low + Math.max(...scene.listChildren().flatMap((n) => n.getMesh()?.listPrimitives().map((p) => p.getAttribute('POSITION').getMax([])[1]) ?? []))
  for (const n of scene.listChildren()) { n.setScale(n.getScale().map((v) => v * 1.75 / tall)); n.setTranslation([0, -low * 1.75 / tall, 0]); clearNodeTransform(n) }
  await doc.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', resize: GUESTS ? [512, 256] : [2048, 1024], quality: 78 }), prune(), draco())
  await io.write(out + (GUESTS ? 'guest_' : '') + name + '.glb', doc)
  console.log(name, before, '->', count(doc), 'draws', doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives()).length, Math.round(fs.statSync(out + (GUESTS ? 'guest_' : '') + name + '.glb').size / 1024) + ' KB')
}
