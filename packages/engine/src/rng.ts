/** mulberry32. The state is one integer kept in GameState, so a game replays exactly from its seed. */
export interface RngHolder {
  rng: number
}

export function random(h: RngHolder): number {
  h.rng = (h.rng + 0x6d2b79f5) | 0
  let t = Math.imul(h.rng ^ (h.rng >>> 15), 1 | h.rng)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

export const randomInt = (h: RngHolder, max: number): number => Math.floor(random(h) * max)

export const rollDie = (h: RngHolder): number => 1 + randomInt(h, 6)

export function shuffle<T>(h: RngHolder, list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = randomInt(h, i + 1)
    ;[list[i], list[j]] = [list[j]!, list[i]!]
  }
  return list
}
