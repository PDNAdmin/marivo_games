import type { KnotKey } from '@marivo/shared'

export interface GameConfig {
  startingNotes: { value: number; count: number }[]
  startingCash: number
  passStartCash: number
  minPlayers: number
  maxPlayers: number
  keyCopies: Record<KnotKey, number>
  allowDuplicateKeys: boolean
  exhaustedCornerReward: number
  ringSpaceAwardsRing: boolean
  challengeReward: number
  turnSeconds: number
  voteSeconds: number
  doubleSixLimit: number
}

/** All tunables. Why each one has its value: docs/RULES_DECISIONS.md */
export const DEFAULT_CONFIG: GameConfig = {
  // Rulebook p.3
  startingNotes: [
    { value: 1_000, count: 10 },
    { value: 5_000, count: 10 },
    { value: 10_000, count: 5 },
    { value: 20_000, count: 5 },
    { value: 50_000, count: 10 },
  ],
  startingCash: 710_000,
  passStartCash: 0,

  // Defaults, pending client decisions
  minPlayers: 2,
  maxPlayers: 6,
  keyCopies: { spouse: 2, ring: 2, venue: 2, officiant: 2, holyBook: 2 },
  /** Duplicates are only useful for swapping, and trading is not built. */
  allowDuplicateKeys: false,
  exhaustedCornerReward: 20_000,
  ringSpaceAwardsRing: false,
  /** Paid by the bank for a passed challenge, or to the player who wins a pick vote. */
  challengeReward: 0,
  turnSeconds: 25,
  voteSeconds: 15,
  /** This many double 6s in a row passes the turn without moving. */
  doubleSixLimit: 3,
}
