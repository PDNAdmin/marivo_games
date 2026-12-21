import { DEMO, NO_3D, WORLD } from '../app/flags'
import type { Card, KnotKey, PlayerId, PlayerState, Snapshot } from '@marivo/shared'
import { create } from 'zustand'
import type { CamView } from '../board/look'

export const ME: PlayerId = 'me'

export { DEMO }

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
  /** Which space of the path the piece is hopping to now. */
  step: number
  how: 'walk' | 'jump'
  startedAt: number
  stepMs: number
}

export type Reveal =
  | { type: 'card'; playerId: PlayerId; card: Card }
  | { type: 'key'; playerId: PlayerId; key: KnotKey }

/** A piece has landed: the name slams in, something happens, then the result. */
export interface Moment { tile: number; playerId: PlayerId; id: number; ms: number }

export type Screen = 'intro' | 'home' | 'begin' | 'reel' | 'world' | 'howto' | 'pick' | 'play'
/** Screens out in space. The board is hidden there. */
export const inSpace = (s: Screen): boolean => s === 'world'

interface GameView {
  screen: Screen
  /** What the player sees now. It trails the engine while the director plays events. */
  view: Snapshot | null
  /** The director is still playing events, so nobody may act yet. */
  busy: boolean
  message: string
  detail: string
  dice: DiceThrow | null
  /** The numbers just thrown, shown big once the dice stop. */
  rolled: { a: number; b: number; id: number } | null
  /** Steps walked so far in this move, counted as the piece touches down on each space. */
  count: { playerId: PlayerId; n: number; of: number; tile: number } | null
  motion: Motion | null
  reveal: Reveal | null
  moment: Moment | null
  /** Last cash change per player, for the HUD. The id restarts the animation. */
  cashFlash: Record<PlayerId, { delta: number; id: number }>
  speed: 1 | 4
  /** The board camera the player chose. */
  camView: CamView
  /** The current beat of the show-reel. */
  beat: number
  /** Index of the district in focus on the planet. */
  district: number | null
  /** Clouds cover the screen while the scene behind them changes. */
  clouds: 'off' | 'in' | 'out'
  /** The board and everything on it has loaded. */
  ready: boolean
  /** The planet has arrived too. It loads after the title. */
  planet: boolean
  /** How much of the 3D has arrived, 0 to 1. */
  loaded: number
  /** The big greeting over the planet, after the show-reel. */
  welcome: boolean
  /** 3D is not available, so flat pictures are used. */
  flat: boolean
}

export const IDLE: Omit<GameView, 'speed' | 'camView' | 'beat' | 'district' | 'clouds' | 'ready' | 'loaded' | 'planet' | 'flat' | 'welcome'> = {
  screen: WORLD ? 'world' : 'home',
  view: null,
  busy: false,
  message: '',
  detail: '',
  dice: null,
  motion: null,
  reveal: null,
  moment: null,
  cashFlash: {},
  rolled: null,
  count: null,
}

export const useGame = create<GameView>(() => ({ ...IDLE, screen: WORLD ? 'begin' : 'intro', speed: 1, camView: 'follow', beat: 0, district: null, clouds: 'off', ready: NO_3D, loaded: 0, planet: NO_3D, flat: NO_3D, welcome: false }))

export function patchPlayer(id: PlayerId, change: (p: PlayerState) => Partial<PlayerState>): void {
  useGame.setState(({ view }) =>
    view ? { view: { ...view, players: view.players.map((p) => (p.id === id ? { ...p, ...change(p) } : p)) } } : {},
  )
}

export function patchView(change: Partial<Snapshot>): void {
  useGame.setState(({ view }) => (view ? { view: { ...view, ...change } } : {}))
}
