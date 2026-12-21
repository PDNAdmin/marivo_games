import { BOARD } from '@marivo/engine'
import type { Stage } from '@marivo/shared'
import { Vector3 } from 'three'

/** World units. Same proportions as the printed board: 10 spaces a side between square corners. */
export const CORNER = 1.6
export const SPACE = 1
export const INNER = 10
export const BOARD_SIZE = INNER + CORNER * 2
/** Radius of the wedding world in the middle. */
export const ISLAND = 3.65
/** In board order: bottom, right, top and left side. */
export const STAGES: readonly Stage[] = ['introduction', 'ceremony', 'reception', 'honeymoon']
/** The card decks lie near two corners of the middle, a little to one side to leave room for the dice. */
export const DECKS = { blessing: [-3.12, 3.88], wahala: [3.12, -3.88] } as const
const EDGE = INNER / 2 + CORNER / 2
const PER_SIDE = 11

export interface TilePose {
  x: number
  z: number
  /** Turn about Y that makes the space's own "down" point away from the middle. */
  rotation: number
  width: number
  corner: boolean
}

/** START is bottom left and travel is anti-clockwise seen from above. */
export function tilePose(index: number): TilePose {
  const side = Math.floor(index / PER_SIDE)
  const k = index % PER_SIDE
  const corner = k === 0
  const along = corner ? -EDGE : -INNER / 2 + SPACE * (k - 0.5)
  const rotation = (side * Math.PI) / 2
  const cos = Math.round(Math.cos(rotation))
  const sin = Math.round(Math.sin(rotation))
  return { x: along * cos + EDGE * sin, z: -along * sin + EDGE * cos, rotation, width: corner ? CORNER : SPACE, corner }
}

export const POSES = BOARD.map((t) => tilePose(t.index))

/** Alone, a piece stands in the middle of its space. Two stand one behind the other, more stand in pairs. */
export function standPosition(tile: number, place: number, sharing: number, out = new Vector3()): Vector3 {
  const { x, z, rotation, corner } = POSES[tile]!
  const dx = sharing < 3 ? 0 : (place % 2 === 0 ? -1 : 1) * (corner ? 0.36 : 0.24)
  const dz = sharing < 2 ? 0 : ((sharing < 3 ? place : Math.floor(place / 2)) === 0 ? 1 : -1) * 0.36
  const cos = Math.cos(rotation)
  const sin = Math.sin(rotation)
  return out.set(x + dx * cos + dz * sin, 0, z - dx * sin + dz * cos)
}

/** Live token positions, written by tokens and read by the camera and dice. */
export const tokenPositions = new Map<string, Vector3>()
