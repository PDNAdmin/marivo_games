import type { Card, KnotKey, PlayerId, PlayerState, Snapshot } from '@marivo/shared'
import { create } from 'zustand'

export const ME: PlayerId = 'me'

export interface DiceThrow {
  a: number
  b: number
  startedAt: number
  ms: number
}

export interface Motion {
  playerId: PlayerId
  from: number
  path: number[]
  how: 'walk' | 'jump'
  startedAt: number
  stepMs: number
}

export type Reveal =
  | { type: 'card'; playerId: PlayerId; card: Card }
  | { type: 'key'; playerId: PlayerId; key: KnotKey }

interface GameView {
  screen: 'start' | 'play'
  /** What the player sees now. It trails the engine while the director plays events. */
  view: Snapshot | null
  /** The director is still playing events, so nobody may act yet. */
  busy: boolean
  message: string
  detail: string
  dice: DiceThrow | null
  motion: Motion | null
  reveal: Reveal | null
  /** Last cash change per player, for the HUD. The id restarts the animation. */
  cashFlash: Record<PlayerId, { delta: number; id: number }>
  speed: 1 | 4
  wholeBoard: boolean
}

export const IDLE: Omit<GameView, 'speed' | 'wholeBoard'> = {
  screen: 'start',
  view: null,
  busy: false,
  message: '',
  detail: '',
  dice: null,
  motion: null,
  reveal: null,
  cashFlash: {},
}

export const useGame = create<GameView>(() => ({ ...IDLE, speed: 1, wholeBoard: false }))

export function patchPlayer(id: PlayerId, change: (p: PlayerState) => Partial<PlayerState>): void {
  useGame.setState(({ view }) =>
    view ? { view: { ...view, players: view.players.map((p) => (p.id === id ? { ...p, ...change(p) } : p)) } } : {},
  )
}

export function patchView(change: Partial<Snapshot>): void {
  useGame.setState(({ view }) => (view ? { view: { ...view, ...change } } : {}))
}
