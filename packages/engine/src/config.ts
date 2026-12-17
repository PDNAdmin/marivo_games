/** All tunables live here. See "Rule defaults" in CLAUDE.md for the ones the rulebook does not settle. */
export const DEFAULT_CONFIG = {
  /** Rulebook p.3 */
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
  cornerKeyCopies: 2,
  turnSeconds: 25,
  disconnectGraceSeconds: 60,
  /** This many double 6s in a row passes the turn. */
  doubleSixLimit: 3,
} as const

export type GameConfig = typeof DEFAULT_CONFIG
