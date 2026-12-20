import { BOARD } from '@marivo/engine'
import type { Stage, Tile } from '@marivo/shared'
import { CanvasTexture, ExtrudeGeometry, SRGBColorSpace, Shape, type BufferGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import spacesUrl from '../assets/spaces.webp'
import { CORNER, POSES, STAGES } from './layout'

export const STAGE_COLOR: Record<Stage, string> = {
  introduction: '#F033A2', ceremony: '#3FC2F3', reception: '#66C74D', honeymoon: '#F67A37',
}
const BLESSING = '#9AD740'
const WAHALA = '#F03738'
export const colorOfTile = (tile: Tile): string =>
  tile.type === 'blessing' ? BLESSING : tile.type === 'wahala' ? WAHALA : STAGE_COLOR[tile.stage!]
const CORNER_COLORS = [['#F67A37', '#66C74D'], ['#F033A2', '#3FC2F3'], ['#3FC2F3', '#66C74D'], ['#66C74D', '#F67A37']] as const

// One texture holds every space: 10 x 4 spaces, then a row with the 4 corners.
const W = 320
const H = 512
/** One picture in the sheet. */
const ART = 384
const ATLAS_W = 3200
const ATLAS_H = 2560

function cell(index: number): { x: number; y: number; w: number } {
  const side = Math.floor(index / 11)
  const k = index % 11
  return k === 0 ? { x: side * H, y: H * 4, w: H } : { x: (k - 1) * W, y: side * H, w: W }
}

/** From a place on one space (0 to 1, v up) to the same place in the atlas. */
export function atlasUv(index: number, u: number, v: number): [number, number] {
  const { x, y, w } = cell(index)
  return [(x + u * w) / ATLAS_W, 1 - (y + (1 - v) * H) / ATLAS_H]
}

/** Pictures are in a sheet 8 wide and 6 high, by space number. Words are added in 3D, so they stay sharp. */
function drawSpace(c: CanvasRenderingContext2D, tile: Tile, art: CanvasImageSource): void {
  const { x, y } = cell(tile.index)
  c.fillStyle = '#fffdf6'
  c.fillRect(x, y, W, H)
  c.fillStyle = colorOfTile(tile)
  c.beginPath()
  for (const [px, py] of [[0, 0], [W, 0], [W, 118], [W / 2, 44], [0, 118]] as const) c.lineTo(x + px, y + py)
  c.fill()
  // A gold line under the coloured top, and around the space
  c.strokeStyle = '#d9a032'
  c.lineWidth = 7
  c.beginPath()
  for (const [px, py] of [[0, 122], [W / 2, 48], [W, 122]] as const) c.lineTo(x + px, y + py)
  c.stroke()
  c.lineWidth = 6
  c.strokeRect(x + 5, y + 5, W - 10, H - 10)
  if (tile.type === 'blessing' || tile.type === 'wahala') return drawCard(c, x + W / 2, y + 385)
  const size = tile.instruction ? 212 : 256
  c.drawImage(art, (tile.index % 8) * ART, Math.floor(tile.index / 8) * ART, ART, ART, x + (W - size) / 2, y + (tile.instruction ? 218 : 244), size, size)
  if (tile.instruction) c.fillRect(x + 10, y + H - 80, W - 20, 66)
}

/** The printed icon: a card, and the hand that picks it. */
function drawCard(c: CanvasRenderingContext2D, x: number, y: number): void {
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(-62, -84, 92, 124, 12)
  c.fill()
  c.strokeStyle = '#fffdf6'
  c.lineWidth = 9
  c.beginPath()
  c.roundRect(4, -34, 30, 92, 15)
  c.roundRect(-16, 26, 88, 64, 20)
  c.stroke()
  c.fill()
  c.fillRect(-4, 98, 64, 14)
  c.restore()
}

function drawCorner(c: CanvasRenderingContext2D, tile: Tile): void {
  const { x, y } = cell(tile.index)
  const [from, to] = CORNER_COLORS[tile.index / 11]!
  const g = c.createLinearGradient(x, y, x + H, y + H)
  g.addColorStop(0, from)
  g.addColorStop(1, to)
  c.fillStyle = g
  c.fillRect(x, y, H, H)
  c.fillStyle = '#fffdf6'
  c.beginPath()
  c.roundRect(x + 44, y + 44, H - 88, H - 88, [12, 12, 12, 150])
  c.fill()
  if (tile.type !== 'start') return
  c.fillStyle = '#150a26'
  c.fillRect(x + 150, y + 318, 150, 26)
  c.beginPath()
  for (const [px, py] of [[290, 286], [372, 331], [290, 376]] as const) c.lineTo(x + px, y + py)
  c.fill()
}

async function loadAtlas(): Promise<CanvasTexture> {
  const art = new Image()
  art.src = spacesUrl
  await art.decode()
  const canvas = document.createElement('canvas')
  canvas.width = ATLAS_W
  canvas.height = ATLAS_H
  const c = canvas.getContext('2d')!
  for (const tile of BOARD) {
    if (tile.index % 11 === 0) drawCorner(c, tile)
    else drawSpace(c, tile, art)
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 16
  return texture
}


/** The middle of the board: cream with a coloured band along each stage. */
export function drawGround(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const c = canvas.getContext('2d')!
  c.fillStyle = '#F9F5E4'
  c.fillRect(0, 0, 1024, 1024)
  c.fillStyle = '#F0E6C4'
  for (let x = 0; x < 16; x++) {
    for (let y = 0; y < 16; y++) {
      c.save()
      c.translate(x * 64 + 32, y * 64 + 32)
      c.rotate(Math.PI / 4)
      c.fillRect(-9, -9, 18, 18)
      c.restore()
    }
  }
  c.translate(512, 512)
  for (const stage of STAGES) {
    c.fillStyle = STAGE_COLOR[stage]
    c.beginPath()
    for (const [x, y] of [[-512, 512], [512, 512], [460, 460], [-460, 460]] as const) c.lineTo(x, y)
    c.fill()
    // The next side in board order is to the right.
    c.rotate(-Math.PI / 2)
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

/** Shared by every mount. Read it with React's use(). */
export const tileAtlas = loadAtlas()

/** All 44 spaces as one mesh of rounded, slightly raised slabs, so they cost one draw call. Their tops are at height 0. */
export function tileFaces(): BufferGeometry {
  const bevel = 0.025
  const thick = 0.05
  return mergeGeometries(POSES.map((p, i) => {
    const { x, y, w } = cell(i)
    const hx = p.width / 2 - 0.03 - bevel
    const hz = CORNER / 2 - 0.03 - bevel
    const r = 0.05
    const s = new Shape()
    s.moveTo(-hx + r, -hz).lineTo(hx - r, -hz).quadraticCurveTo(hx, -hz, hx, -hz + r).lineTo(hx, hz - r).quadraticCurveTo(hx, hz, hx - r, hz)
      .lineTo(-hx + r, hz).quadraticCurveTo(-hx, hz, -hx, hz - r).lineTo(-hx, -hz + r).quadraticCurveTo(-hx, -hz, -hx + r, -hz)
    const g = new ExtrudeGeometry(s, { depth: thick, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 4 })
    const at = g.getAttribute('position')
    const uv = g.getAttribute('uv')
    for (let n = 0; n < at.count; n++) {
      const u = at.getX(n) / p.width + 0.5
      const v = at.getY(n) / CORNER + 0.5
      uv.setXY(n, (x + u * w) / ATLAS_W, 1 - (y + (1 - v) * H) / ATLAS_H)
    }
    return g.rotateX(-Math.PI / 2).translate(0, -thick - bevel, 0).rotateY(p.rotation).translate(p.x, 0, p.z)
  }))
}
