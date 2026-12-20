import { CALM, WORLD } from '../app/flags'

/** The opening lasts this long. Every part of the scene reads its own progress from one clock. */
export const OPENING = 8

const still = CALM || WORLD

/** Seconds into the opening. It starts once the board has loaded, and only moves with drawn frames. */
export const opening = { time: still ? OPENING : 0 }

export const skipOpening = (): void => void (opening.time = OPENING)

/** 0 before `from`, 1 after `to`. */
export const during = (from: number, to: number): number => Math.min(1, Math.max(0, (opening.time - from) / (to - from)))

export const smooth = (t: number): number => t * t * (3 - 2 * t)

/** Runs a little past 1 before it settles, like a pop-up book. */
export const pop = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2)
