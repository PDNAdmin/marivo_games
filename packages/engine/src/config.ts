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
  socialVotes: boolean
  passCornerAwardsKey: boolean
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
  /** Off: the social spaces show their text and play moves on. */
  socialVotes: true,
  /** On: walking past a key corner collects its key. Off, as in the rulebook: only landing on it does. */
  passCornerAwardsKey: false,
  turnSeconds: 25,
  voteSeconds: 15,
  /** This many double 6s in a row passes the turn without moving. */
  doubleSixLimit: 3,
}

/** The teaser's 5 to 8 minute match. Reasons and measurements: docs/RULES_DECISIONS.md */
export const QUICK_MATCH: Partial<GameConfig> = {
  passCornerAwardsKey: true,
  socialVotes: false,
  ringSpaceAwardsRing: true,
  keyCopies: { spouse: 4, ring: 4, venue: 4, officiant: 4, holyBook: 4 },
}
