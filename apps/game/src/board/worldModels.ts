import type { Stage } from '@marivo/shared'
import { CatmullRomCurve3, TubeGeometry, Vector3, type BufferGeometry } from 'three'
import { GUESTS, addFigurine } from './guests'
import { Kit } from './kit'
import { ISLAND, STAGES } from './layout'

const WHITE = '#FFF8EC'
const GOLD = '#F2BC3D'
const WOOD = '#A8683A'
const DARK_WOOD = '#7A3F20'
const LEAF = '#4FA84A'
const DARK_LEAF = '#2F8A4B'
const PINK = '#EA5297'
const BLUE = '#00B6ED'
const GREEN = '#75B94E'
const ORANGE = '#F28A3D'
const YELLOW = '#FFCE3A'
const PURPLE = '#8C3FA8'
const RED = '#D63E43'
const NAVY = '#2B4FA8'
const TOP = 0.16

const GROUND: Record<Stage, [rim: string, top: string]> = {
  introduction: ['#E23C9A', '#F9B3D4'],
  ceremony: ['#1FA9E0', '#BDE9F8'],
  reception: ['#54B043', '#B4E39A'],
  honeymoon: ['#EE7A33', '#FBDDA0'],
}

function person(kit: Kit, piece: number, x: number, z: number, turn = 0, color?: string, scale = 0.62, y = 0): void {
  const p = GUESTS[piece]!
  kit.group({ at: [x, y, z], turn: [0, turn, 0], scale }, () => addFigurine(kit, color ? { ...p, color } : p, false))
}

/** One quarter of the island. Local +z points from the middle of the board to the zone's own side. */
function zone(stage: Stage): BufferGeometry {
  const kit = new Kit()
  const [rim, top] = GROUND[stage]
  kit.slice(ISLAND, TOP - 0.04, rim, -Math.PI / 4, Math.PI / 2, (TOP - 0.04) / 2)
  kit.slice(ISLAND - 0.12, TOP, top, -Math.PI / 4, Math.PI / 2, TOP / 2)
  kit.group({ at: [0, TOP, 0] }, () => PROPS[stage](kit))
  return kit.build()
}

const PROPS: Record<Stage, (kit: Kit) => void> = { introduction, ceremony, reception, honeymoon }

/** The family compound: the two families meet, with the dowry laid out. */
function introduction(kit: Kit): void {
  kit.group({ at: [-0.72, 0, 1.62], turn: [0, 0.12, 0] }, () => {
    kit.box(1.25, 0.72, 0.6, '#F6D9A8', { at: [0, 0.36, 0] })
    kit.group({ at: [0, 0.96, 0], scale: [1, 1, 0.62] }, () => kit.cone(1.02, 0.5, '#C4512D', { turn: [0, Math.PI / 4, 0] }, 4))
    kit.box(0.24, 0.44, 0.04, DARK_WOOD, { at: [0, 0.22, 0.31] })
    for (const x of [-0.4, 0.4]) kit.box(0.22, 0.22, 0.04, '#5CC4E8', { at: [x, 0.42, 0.31] })
    kit.box(0.5, 0.05, 0.2, '#D98B4A', { at: [0, 0.025, 0.4] })
  })
  // The elders, seated under a canopy
  for (const x of [-1, 1]) for (const z of [-1, 1]) kit.cylinder(0.025, 0.025, 0.95, GOLD, { at: [0.82 + x * 0.42, 0.47, 1.78 + z * 0.42] }, 8)
  kit.stripes(0.68, 0.42, ['#E23C9A', WHITE], [0.82, 1.12, 1.78])
  kit.ball(0.06, GOLD, { at: [0.82, 1.36, 1.78] })
  for (const [x, piece] of [[0.6, 3], [1.04, 2]] as const) {
    kit.box(0.34, 0.16, 0.3, DARK_WOOD, { at: [x, 0.08, 1.8] })
    kit.box(0.34, 0.5, 0.06, DARK_WOOD, { at: [x, 0.25, 1.64] })
    person(kit, piece, x, 1.84, 0, undefined, 0.6, 0.08)
  }
  // The dowry
  kit.group({ at: [0.05, 0, 2.75] }, () => {
    kit.box(1.5, 0.24, 0.42, PURPLE, { at: [0, 0.12, 0] })
    kit.box(1.56, 0.04, 0.48, GOLD, { at: [0, 0.26, 0] })
    kit.box(0.2, 0.2, 0.2, '#E23C9A', { at: [-0.58, 0.38, 0] })
    kit.box(0.22, 0.03, 0.05, WHITE, { at: [-0.58, 0.49, 0] })
    kit.box(0.16, 0.14, 0.16, BLUE, { at: [-0.36, 0.35, 0.06] })
    kit.ball(0.13, '#C98A3C', { at: [-0.08, 0.36, 0], scale: [1, 0.75, 1] })
    for (const [x, z] of [[-0.12, 0.02], [-0.03, 0.03], [-0.07, -0.05]] as const) kit.rock(0.055, RED, { at: [x, 0.47, z] })
    for (const x of [0.16, 0.28]) {
      kit.cylinder(0.04, 0.045, 0.18, '#1F6B45', { at: [x, 0.37, 0] }, 12)
      kit.cylinder(0.015, 0.02, 0.1, GOLD, { at: [x, 0.5, 0] }, 10)
    }
    for (let i = 0; i < 4; i++) kit.ball(0.055, '#8A5A34', { at: [0.48 + (i % 2) * 0.13, 0.32 + Math.floor(i / 2) * 0.09, 0], scale: [1, 0.9, 2.8] })
  })
  person(kit, 0, -1.0, 2.6, 0.5, PINK)
  person(kit, 5, -1.4, 2.35, 0.8, ORANGE)
  person(kit, 2, 1.25, 2.6, -0.6, '#FF8FC0')
  tree(kit, -1.62, 1.95, 0.85)
  tree(kit, 1.75, 2.15, 0.6)
}

function tree(kit: Kit, x: number, z: number, scale: number): void {
  kit.group({ at: [x, 0, z], scale }, () => {
    kit.cylinder(0.06, 0.1, 0.6, WOOD, { at: [0, 0.3, 0] }, 10)
    kit.rock(0.38, LEAF, { at: [0, 0.85, 0] })
    kit.rock(0.27, DARK_LEAF, { at: [0.26, 0.68, 0.08] })
    kit.rock(0.25, '#6CC05C', { at: [-0.22, 0.72, 0.14] })
  })
}

/** The couple under a flower arch, with guests on both sides of the aisle. */
function ceremony(kit: Kit): void {
  kit.box(0.62, 0.02, 2.3, WHITE, { at: [0, 0.01, 2.35] })
  kit.cylinder(0.85, 0.9, 0.12, WHITE, { at: [0, 0.06, 1.62] }, 28)
  for (const side of [-1, 1]) kit.cylinder(0.05, 0.05, 0.8, WHITE, { at: [side * 0.62, 0.5, 1.5] }, 10)
  kit.ring(0.62, 0.05, WHITE, { at: [0, 0.9, 1.5] }, Math.PI)
  const blooms = [PINK, WHITE, BLUE, YELLOW, '#FF8FC0']
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * Math.PI
    kit.rock(0.11 + (i % 3) * 0.02, blooms[i % 5]!, { at: [Math.cos(a) * 0.62, 0.9 + Math.sin(a) * 0.62, 1.53] })
  }
  for (const side of [-1, 1]) {
    kit.rock(0.1, LEAF, { at: [side * 0.62, 0.35, 1.53] })
    kit.rock(0.1, PINK, { at: [side * 0.62, 0.62, 1.53] })
  }
  person(kit, 0, -0.2, 1.68, 0.5, WHITE, 0.78, 0.12)
  person(kit, 1, 0.22, 1.68, -0.5, NAVY, 0.78, 0.12)
  const cloth = [BLUE, YELLOW, PURPLE, PINK, GREEN, ORANGE]
  let seat = 0
  for (const side of [-1, 1]) {
    for (const z of [2.15, 2.65]) {
      kit.box(0.86, 0.06, 0.2, WOOD, { at: [side * 0.86, 0.17, z] })
      kit.box(0.86, 0.26, 0.05, WOOD, { at: [side * 0.86, 0.26, z + 0.14] })
      for (const x of [0.6, 0.88, 1.15]) person(kit, [2, 5, 3][seat % 3]!, side * x, z, Math.PI, cloth[seat++ % 6], 0.5)
    }
    for (const z of [2.4, 3.1]) {
      kit.cylinder(0.04, 0.06, 0.3, WHITE, { at: [side * 0.4, 0.15, z] }, 10)
      kit.rock(0.1, z > 3 ? PINK : '#FF8FC0', { at: [side * 0.4, 0.36, z] })
    }
  }
}

/** Where the couple dances. They are a separate model, so they can turn. */
export const FLOOR = { x: 0.5, z: 2.05 }

/** Cake, jollof, a drummer and a dance floor. */
function reception(kit: Kit): void {
  kit.group({ at: [-0.95, 0, 1.75] }, () => {
    kit.cylinder(0.5, 0.5, 0.2, PINK, { at: [0, 0.1, 0] }, 24)
    let y = 0.2
    for (const [r, h, color, icing] of [[0.4, 0.28, WHITE, PINK], [0.3, 0.26, '#FF8FC0', WHITE], [0.2, 0.24, WHITE, PINK], [0.11, 0.18, GOLD, WHITE]] as const) {
      kit.cylinder(r, r, h, color, { at: [0, y + h / 2, 0] }, 24)
      kit.ring(r, 0.025, icing, { at: [0, y + 0.03, 0], turn: [Math.PI / 2, 0, 0] })
      y += h
    }
    for (const side of [-1, 1]) kit.ball(0.07, RED, { at: [side * 0.052, y + 0.13, 0] })
    kit.cone(0.11, 0.15, RED, { at: [0, y + 0.045, 0], turn: [Math.PI, 0, 0] })
  })
  for (let i = 0; i < 16; i++) {
    const x = i % 4
    const z = Math.floor(i / 4)
    kit.box(0.36, 0.05, 0.36, (x + z) % 2 ? PURPLE : YELLOW, { at: [FLOOR.x + (x - 1.5) * 0.36, 0.025, FLOOR.z + (z - 1.5) * 0.36] })
  }
  person(kit, 4, 1.5, 1.75, -0.5, undefined, 0.75)
  for (const [x, z, color] of [[-0.75, 2.75, BLUE], [0.62, 3.08, ORANGE]] as const) {
    kit.cylinder(0.3, 0.36, 0.28, color, { at: [x, 0.14, z] }, 24)
    kit.cylinder(0.32, 0.32, 0.03, WHITE, { at: [x, 0.29, z] }, 24)
    kit.ball(0.16, '#E8541F', { at: [x, 0.31, z], scale: [1, 0.6, 1] })
    for (const [dx, dz, c] of [[0.06, 0.03, LEAF], [-0.05, 0.05, YELLOW], [0, -0.06, YELLOW]] as const) kit.rock(0.035, c, { at: [x + dx, 0.39, z + dz] })
  }
  person(kit, 2, -1.28, 2.6, 0.9, GREEN)
  person(kit, 5, -0.2, 2.85, -1.2, PINK)
  person(kit, 3, 1.15, 2.9, -1.2, YELLOW)
}

/** Sea, palms and a quiet hut. */
function honeymoon(kit: Kit): void {
  // The ground is sand. The sea lies along the outside, with a line of foam.
  kit.slice(ISLAND - 0.14, 0.03, '#2BB6D6', -0.74, 1.04, 0.01)
  kit.slice(2.78, 0.05, WHITE, -0.76, 1.08, 0.01)
  kit.slice(2.66, 0.07, '#FBDDA0', -Math.PI / 4, 1.14, 0.01)
  kit.group({ at: [0.62, 0, 1.65], turn: [0, 0.1, 0] }, () => {
    kit.cylinder(0.46, 0.46, 0.6, '#F3C987', { at: [0, 0.3, 0] })
    kit.cone(0.74, 0.62, '#C98A3C', { at: [0, 0.88, 0] })
    kit.cone(0.46, 0.4, '#DDA556', { at: [0, 1.12, 0] })
    kit.box(0.24, 0.42, 0.06, DARK_WOOD, { at: [0, 0.21, 0.45] })
    // The door sign that asks for peace and quiet
    kit.box(0.1, 0.12, 0.03, RED, { at: [0, 0.26, 0.49] })
  })
  palm(kit, -0.95, 1.6, 1.15, 0.2)
  palm(kit, 1.6, 2.05, 0.85, -0.2)
  kit.cylinder(0.025, 0.025, 0.75, WHITE, { at: [-0.3, 0.37, 2.2] }, 8)
  kit.stripes(0.5, 0.22, [WHITE, PINK], [-0.3, 0.82, 2.2])
  for (const [x, color] of [[-0.58, BLUE], [-0.04, YELLOW]] as const) {
    kit.box(0.22, 0.06, 0.45, color, { at: [x, 0.12, 2.32] })
    kit.box(0.22, 0.06, 0.28, color, { at: [x, 0.22, 2.0], turn: [0.9, 0, 0] })
  }
  person(kit, 0, 0.62, 2.45, 0.3, ORANGE)
  person(kit, 1, 0.98, 2.4, -0.3, GREEN)
  kit.box(0.26, 0.2, 0.12, PURPLE, { at: [1.45, 0.1, 2.55] })
  kit.box(0.18, 0.26, 0.12, RED, { at: [1.28, 0.13, 2.75] })
  // A sailing boat
  kit.group({ at: [-0.75, 0.03, 3.1], turn: [0, 0.3, 0] }, () => {
    kit.ball(0.2, RED, { at: [0, 0.06, 0], scale: [1.4, 0.5, 0.6] })
    kit.cylinder(0.012, 0.012, 0.5, WOOD, { at: [0, 0.32, 0] }, 6)
    kit.cone(0.2, 0.4, WHITE, { at: [0.02, 0.38, 0], scale: [1, 1, 0.2] }, 4)
  })
}

function palm(kit: Kit, x: number, z: number, scale: number, lean: number): void {
  kit.group({ at: [x, 0, z], scale, turn: [0, 0, lean] }, () => {
    for (let i = 0; i < 5; i++) kit.cylinder(0.055, 0.075, 0.24, i % 2 ? '#B9773F' : WOOD, { at: [0, 0.12 + i * 0.22, 0] }, 10)
    for (let i = 0; i < 7; i++) {
      kit.group({ at: [0, 1.15, 0], turn: [0, (i / 7) * Math.PI * 2, 0] }, () => {
        kit.ball(0.3, i % 2 ? LEAF : DARK_LEAF, { at: [0.27, 0.02, 0], turn: [0, 0, -0.45], scale: [1, 0.16, 0.36] })
      })
    }
    for (let i = 0; i < 3; i++) kit.ball(0.07, DARK_WOOD, { at: [Math.cos(i * 2.1) * 0.1, 1.06, Math.sin(i * 2.1) * 0.1] })
  })
}

const POLES = [0, 1, 2, 3].map((i) => {
  const a = Math.PI / 4 + (i * Math.PI) / 2
  return [Math.sin(a) * (ISLAND - 0.25), Math.cos(a) * (ISLAND - 0.25)] as const
})

/** The round stage in the very middle, and the four poles that hold the fairy lights. */
function plaza(): BufferGeometry {
  const kit = new Kit()
  kit.cylinder(1.12, 1.18, 0.3, '#6B4BB8', { at: [0, 0.15, 0] }, 36)
  kit.cylinder(0.94, 0.94, 0.2, WHITE, { at: [0, 0.4, 0] }, 36)
  kit.cylinder(0.72, 0.72, 0.2, GOLD, { at: [0, 0.6, 0] }, 36)
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    kit.rock(0.09, [PINK, WHITE, YELLOW, '#FF8FC0'][i % 4]!, { at: [Math.cos(a) * 0.95, 0.5, Math.sin(a) * 0.95] })
  }
  for (const [x, z] of POLES) {
    kit.cylinder(0.035, 0.05, 1.25, GOLD, { at: [x, 0.62, z] }, 10)
    kit.ball(0.08, PINK, { at: [x, 1.28, z] })
  }
  const wire = Array.from({ length: 53 }, (_, i) => new Vector3(...bulb(i)))
  kit.add(new TubeGeometry(new CatmullRomCurve3(wire), 156, 0.012, 5), '#3a2452')
  return kit.build()
}

/** Where bulb i hangs. Every 13th spot is a pole. */
function bulb(i: number): [number, number, number] {
  const a = Math.PI / 4 + (i / 52) * Math.PI * 2
  return [Math.sin(a) * (ISLAND - 0.25), 1.25 - Math.sin(((i % 13) / 13) * Math.PI) * 0.25, Math.cos(a) * (ISLAND - 0.25)]
}

/** Bulbs that sag from pole to pole, following the round edge. */
function lights(): BufferGeometry {
  const kit = new Kit()
  const colors = ['#FFC24A', '#FF7DB8', '#FFE3A0', '#6FD8FF']
  for (let i = 0; i < 52; i++) {
    if (i % 13) kit.ball(0.045, colors[i % 4]!, { at: bulb(i) })
  }
  return kit.build()
}

/** Two linked wedding rings with a stone. */
function rings(): BufferGeometry {
  const kit = new Kit()
  kit.ring(0.46, 0.085, GOLD, { at: [-0.27, 0, 0], turn: [0, 0.5, 0] })
  kit.ring(0.46, 0.085, '#FFD968', { at: [0.27, 0, 0], turn: [0, -0.5, 0] })
  kit.gem(0.2, '#8FE7FF', { at: [0.27, 0.64, 0], scale: [1, 0.85, 1] })
  return kit.build()
}

function dancers(): BufferGeometry {
  const kit = new Kit()
  person(kit, 0, -0.17, 0, Math.PI / 2, WHITE, 0.8)
  person(kit, 1, 0.2, 0, -Math.PI / 2, NAVY, 0.8)
  return kit.build()
}

/** Flies along +z. */
function plane(): BufferGeometry {
  const kit = new Kit()
  kit.ball(0.16, WHITE, { scale: [1, 1, 2.9] })
  kit.box(1.15, 0.04, 0.24, PINK, { at: [0, 0, 0.03] })
  kit.box(0.46, 0.03, 0.13, PINK, { at: [0, 0.05, -0.4] })
  kit.box(0.04, 0.26, 0.16, YELLOW, { at: [0, 0.16, -0.4] })
  kit.ball(0.09, '#5CC4E8', { at: [0, 0.09, 0.27] })
  return kit.build()
}

export const buildWorld = () => ({
  zones: STAGES.map(zone), plaza: plaza(), lights: lights(), rings: rings(), dancers: dancers(), plane: plane(),
})
