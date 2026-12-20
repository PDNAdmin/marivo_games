import { create } from 'zustand'

/** 3 = effects at full sharpness, 2 = effects, 1 = shadows but no effects, 0 = neither. */
export type Tier = 0 | 1 | 2 | 3

const cores = navigator.hardwareConcurrency || 4
/** Phones start without effects: smooth play matters more. */
const phone = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600

/** It starts from a guess, and only goes down, when frames are slow. */
export const useQuality = create<{ tier: Tier }>(() => ({ tier: cores <= 4 ? (phone ? 1 : 2) : phone ? 2 : 3 }))

export const MAX_DPR: Record<Tier, number> = { 3: 2, 2: 1.5, 1: 1.5, 0: 1 }

const SAMPLE = 60
const SLOW = 1 / 33
let frames: number[] = []
let settle = 60

/** Call once per frame while playing. It looks at the typical frame, so a single stutter changes nothing. */
export function judge(delta: number): void {
  const { tier } = useQuality.getState()
  if (tier === 0 || settle-- > 0) return
  frames.push(delta)
  if (frames.length < SAMPLE) return
  const typical = frames.sort((a, b) => a - b)[SAMPLE / 2]!
  frames = []
  if (typical < SLOW) return
  // Give the new level time to set itself up before judging it.
  settle = 60
  useQuality.setState({ tier: (tier - 1) as Tier })
}
