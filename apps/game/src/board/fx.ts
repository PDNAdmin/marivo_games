import { CALM } from '../app/flags'

/** Small shared values the scene reads every frame. Nothing here affects the rules. */
export const fx = { shake: 0, dice: null as { x: number; z: number } | null, diceUntil: 0 }
export const shake = (amount: number): void => void (fx.shake = CALM ? 0 : Math.max(fx.shake, amount))

export interface Burst { x: number; y: number; z: number; colors: readonly string[]; count: number; power: number }
export const bursts: Burst[] = []
export function burst(at: { x: number; y: number; z: number }, colors: readonly string[], count: number, power = 1): void {
  if (bursts.length < 12) bursts.push({ x: at.x, y: at.y, z: at.z, colors, count: CALM ? Math.ceil(count / 4) : count, power })
}
export const GOLDS = ['#FFCE3A', '#FFE9A8', '#F2A93B']
export const PARTY = ['#EA5297', '#00B6ED', '#75B94E', '#F28A3D', '#FFCE3A', '#FFFFFF']
