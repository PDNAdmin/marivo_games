import { BOARD } from '@marivo/engine'
import type { Stage, Tile } from '@marivo/shared'
import { BufferAttribute, BufferGeometry, CanvasTexture, SRGBColorSpace } from 'three'
import antonUrl from '../../../../fonts/Anton-Regular.ttf'
import quicksandUrl from '../../../../fonts/Quicksand-VariableFont_wght.ttf'
import boardUrl from '../../../../img/board.webp'
import { CORNER, POSES } from './layout'

const STAGE_COLOR: Record<Stage, string> = {
  introduction: '#F033A2', ceremony: '#3FC2F3', reception: '#66C74D', honeymoon: '#F67A37',
}
const BLESSING = '#9AD740'
const WAHALA = '#F03738'
const CORNER_COLORS = [['#F67A37', '#66C74D'], ['#F033A2', '#3FC2F3'], ['#3FC2F3', '#66C74D'], ['#66C74D', '#F67A37']] as const

// One texture holds every space: 10 x 4 spaces, then a row with the 4 corners.
const W = 200
const H = 320
const ATLAS_W = 2000
const ATLAS_H = 1600

/** These pictures are pixelated in the only board file we have. */
const STAND_IN: Record<number, string> = { 34: '🚪', 38: '🌅', 40: '😴', 42: '🧳' }

function cell(index: number): { x: number; y: number; w: number } {
  const side = Math.floor(index / 11)
  const k = index % 11
  return k === 0 ? { x: side * H, y: H * 4, w: H } : { x: (k - 1) * W, y: side * H, w: W }
}

function write(c: CanvasRenderingContext2D, text: string, x: number, top: number, maxWidth: number, lineHeight: number): number {
  const lines: string[] = []
  for (const word of text.split(' ')) {
    const last = lines.at(-1)
    if (last !== undefined && c.measureText(`${last} ${word}`).width <= maxWidth) lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
  }
  lines.forEach((line, i) => c.fillText(line, x, top + i * lineHeight))
  return lines.length * lineHeight
}

function drawSpace(c: CanvasRenderingContext2D, tile: Tile, art: CanvasImageSource, k: number): void {
  const { x, y } = cell(tile.index)
  const cards = tile.type === 'blessing' || tile.type === 'wahala'
  const color = tile.type === 'blessing' ? BLESSING : tile.type === 'wahala' ? WAHALA : STAGE_COLOR[tile.stage!]
  c.fillStyle = '#fff'
  c.fillRect(x, y, W, H)
  c.fillStyle = color
  c.beginPath()
  for (const [px, py] of [[0, 0], [W, 0], [W, 74], [W / 2, 28], [0, 74]] as const) c.lineTo(x + px, y + py)
  c.fill()

  // Picture from the printed board: spaces are 97.2 px wide there, starting 214 px in.
  const sx = 214 + (k - 1) * 97.2
  if (cards) c.drawImage(art, sx + 24, 1312, 50, 48, x + 45, y + 192, 110, 106)
  else if (tile.index in STAND_IN) {
    c.font = '72px sans-serif'
    c.fillText(STAND_IN[tile.index]!, x + W / 2, y + 160)
  } else c.drawImage(art, sx + 7, 1280, 83, 66, x + 20, y + 148, 160, 120)

  if (cards) {
    c.font = '42px Anton'
    write(c, tile.label.toUpperCase(), x + W / 2, y + 88, 180, 48)
    return
  }
  c.fillStyle = '#000012'
  c.font = '700 22px Quicksand'
  write(c, tile.label, x + W / 2, y + 80, 186, 24)
  if (tile.instruction) {
    c.fillStyle = color
    c.fillRect(x + 8, y + 268, W - 16, 46)
    c.fillStyle = '#fff'
    c.font = '17px Anton'
    const long = c.measureText(tile.instruction).width > 176
    write(c, tile.instruction, x + W / 2, y + (long ? 271 : 281), 176, 20)
  }
}

function drawCorner(c: CanvasRenderingContext2D, tile: Tile): void {
  const { x, y } = cell(tile.index)
  const [from, to] = CORNER_COLORS[tile.index / 11]!
  const g = c.createLinearGradient(x, y, x + H, y + H)
  g.addColorStop(0, from)
  g.addColorStop(1, to)
  c.fillStyle = g
  c.fillRect(x, y, H, H)
  c.fillStyle = '#fff'
  c.beginPath()
  c.roundRect(x + 26, y + 26, H - 52, H - 52, [8, 8, 8, 90])
  c.fill()
  c.fillStyle = '#000012'
  c.font = '58px Anton'
  const start = tile.type === 'start'
  write(c, start ? 'START →' : tile.label.toUpperCase(), x + H / 2, y + (start ? 124 : 92), 240, 66)
}

async function loadAtlas(): Promise<CanvasTexture> {
  const board = new Image()
  board.src = boardUrl
  // Loaded here rather than through the stylesheet, which may not have applied yet.
  const fonts = [new FontFace('Anton', `url(${antonUrl})`), new FontFace('Quicksand', `url(${quicksandUrl})`, { weight: '300 700' })]
  await Promise.all([board.decode(), ...fonts.map(async (f) => document.fonts.add(await f.load()))])

  const canvas = document.createElement('canvas')
  canvas.width = ATLAS_W
  canvas.height = ATLAS_H
  const c = canvas.getContext('2d')!
  c.textAlign = 'center'
  c.textBaseline = 'top'

  for (let side = 0; side < 4; side++) {
    // Turn the print so this side lies along the bottom, the right way up.
    const turned = document.createElement('canvas')
    turned.width = turned.height = 1400
    const t = turned.getContext('2d')!
    t.translate(700, 700)
    t.rotate((side * Math.PI) / 2)
    t.drawImage(board, -700, -700, 1400, 1400)
    for (let k = 1; k <= 10; k++) drawSpace(c, BOARD[side * 11 + k]!, turned, k)
    drawCorner(c, BOARD[side * 11]!)
  }

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

const BAND: [Stage, string][] = [
  ['introduction', 'INTRODUCTION & ENGAGEMENT'], ['ceremony', 'WEDDING CEREMONY'], ['reception', 'RECEPTION'], ['honeymoon', 'HONEYMOON'],
]

/** The middle of the board: cream, with the name of each stage along its side. */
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
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = '34px Anton'
  c.translate(512, 512)
  for (const [stage, title] of BAND) {
    c.fillStyle = STAGE_COLOR[stage]
    c.beginPath()
    for (const [x, y] of [[-512, 512], [512, 512], [460, 460], [-460, 460]] as const) c.lineTo(x, y)
    c.fill()
    c.fillStyle = '#fff'
    c.fillText(title, 0, 487)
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

/** All 44 space faces as one mesh, so they cost one draw call. */
export function tileFaces(): BufferGeometry {
  const position: number[] = []
  const normal: number[] = []
  const uv: number[] = []
  const index: number[] = []
  POSES.forEach((p, i) => {
    const { x, y, w } = cell(i)
    const cos = Math.cos(p.rotation)
    const sin = Math.sin(p.rotation)
    for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      const lx = (cx * (p.width - 0.04)) / 2
      const lz = (cz * (CORNER - 0.04)) / 2
      position.push(p.x + lx * cos + lz * sin, 0, p.z - lx * sin + lz * cos)
      normal.push(0, 1, 0)
      uv.push((x + (cx > 0 ? w : 0)) / ATLAS_W, 1 - (y + (cz > 0 ? H : 0)) / ATLAS_H)
    }
    const v = i * 4
    index.push(v, v + 2, v + 1, v + 1, v + 2, v + 3)
  })
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(position), 3))
  g.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3))
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2))
  g.setIndex(index)
  return g
}
