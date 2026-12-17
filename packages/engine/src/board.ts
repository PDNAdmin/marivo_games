import type { Tile } from '@marivo/shared'
import data from './board.json' with { type: 'json' }

/** The printed board, in travel order. Source: docs/BOARD_NOTES.md */
export const BOARD = data as readonly Tile[]

export function tileAt(index: number): Tile {
  const tile = BOARD[index]
  if (!tile) throw new RangeError(`No tile ${index}`)
  return tile
}
