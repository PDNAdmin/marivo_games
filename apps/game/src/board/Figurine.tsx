import type { BufferGeometry } from 'three'
import type { Look } from '../ui/names'
import { Kit, boldLine, toon } from './kit'

export interface FigurineStyle {
  color: string
  skin: string
  look: Look
}

const WHITE = '#FFF8EC'
const GOLD = '#F2BC3D'
const GELE = '#8C3FA8'
const BEADS = '#E4572E'

/** A toy wedding guest, about one unit tall, facing +z. */
export function addFigurine(kit: Kit, { color, skin, look }: FigurineStyle, base = true): void {
  if (base) kit.cylinder(0.25, 0.28, 0.07, GOLD, { at: [0, 0.035, 0] }, 28)
  const gown = look === 'veil' || look === 'gele'
  kit.cylinder(0.1, gown ? 0.25 : 0.2, 0.58, color, { at: [0, 0.34, 0] })
  kit.cylinder(gown ? 0.235 : 0.19, gown ? 0.258 : 0.208, 0.06, GOLD, { at: [0, 0.1, 0] })
  for (const side of [-1, 1]) {
    kit.ball(0.06, color, { at: [side * 0.14, 0.45, 0.03], turn: [0, 0, side * 0.35], scale: [0.9, 2.1, 0.9] })
    kit.ball(0.04, skin, { at: [side * 0.185, 0.32, 0.05] })
    kit.ball(0.02, '#000012', { at: [side * 0.054, 0.785, 0.135] })
  }
  kit.ball(0.155, skin, { at: [0, 0.76, 0] })

  switch (look) {
    case 'veil':
      kit.cone(0.25, 0.66, WHITE, { at: [0, 0.63, -0.11], turn: [0.16, 0, 0] })
      kit.ring(0.11, 0.024, GOLD, { at: [0, 0.9, 0], turn: [1.4, 0, 0] })
      kit.rock(0.08, WHITE, { at: [0, 0.42, 0.21] })
      kit.rock(0.04, '#EA5297', { at: [0.03, 0.46, 0.27] })
      break
    case 'gele':
      kit.ring(0.12, 0.06, GELE, { at: [0, 0.9, -0.02], turn: [1.22, 0.12, 0], scale: [1.3, 1.05, 1.5] })
      kit.ball(0.14, GELE, { at: [0.05, 1.0, -0.02], turn: [0, 0, -0.5], scale: [1.5, 0.75, 0.5] })
      kit.ring(0.1, 0.02, BEADS, { at: [0, 0.6, 0.01], turn: [1.5, 0, 0] })
      break
    case 'fila':
      kit.cylinder(0.1, 0.145, 0.17, color, { at: [0.03, 0.92, 0], turn: [0, 0, -0.28] })
      kit.ring(0.142, 0.014, GOLD, { at: [0.01, 0.85, 0], turn: [1.57, -0.28, 0] })
      break
    case 'redCap':
      kit.cylinder(0.125, 0.145, 0.14, '#B3202A', { at: [0, 0.9, 0] })
      kit.ring(0.12, 0.03, BEADS, { at: [0, 0.6, 0], turn: [1.57, 0, 0] })
      break
    case 'drum':
      kit.cylinder(0.09, 0.145, 0.11, color, { at: [0, 0.9, 0] })
      kit.group({ at: [0.04, 0.4, 0.23], turn: [0, 0, 1.27] }, () => {
        kit.cylinder(0.09, 0.045, 0.15, '#A35A2A', { at: [0, 0.075, 0] }, 18)
        kit.cylinder(0.045, 0.09, 0.15, '#A35A2A', { at: [0, -0.075, 0] }, 18)
        for (const end of [-1, 1]) kit.cylinder(0.092, 0.092, 0.02, WHITE, { at: [0, end * 0.15, 0] }, 18)
      })
      break
    case 'kufi':
      kit.cylinder(0.13, 0.145, 0.13, WHITE, { at: [0, 0.9, 0] })
      kit.ring(0.142, 0.016, color, { at: [0, 0.87, 0], turn: [1.57, 0, 0] })
      break
  }
}

const made = new Map<string, BufferGeometry>()

export function Figurine(style: FigurineStyle) {
  const key = `${style.look}${style.color}`
  let shape = made.get(key)
  if (!shape) {
    const kit = new Kit()
    addFigurine(kit, style)
    made.set(key, (shape = kit.build()))
  }
  return (
    <>
      <mesh geometry={shape} material={toon} castShadow />
      <mesh geometry={shape} material={boldLine} />
    </>
  )
}
