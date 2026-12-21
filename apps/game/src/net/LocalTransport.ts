import { QUICK_MATCH, apply, createGame, nextBotCommand, tickTimeouts, toSnapshot, type ApplyResult, type GameState } from '@marivo/engine'
import type { Command, GameEvent, KnotKey, PlayerId, PlayerSetup, PlayerState } from '@marivo/shared'
import { saveMatch } from '../store/save'
import type { Batch, GameTransport } from './transport'

const BOT_PAUSE_MS = 900
const TICK_MS = 250

export type MatchStart = { setup: PlayerSetup[]; seed: number } | { saved: GameState }

/** Runs the engine in this tab, with bots. Needs no network. */
export class LocalTransport implements GameTransport {
  private state: GameState | null = null
  private onBatch: (batch: Batch) => void = () => {}
  private botTimer = 0
  private clock = 0
  /** False while the view is still animating. Neither bots nor the turn clock move until it catches up. */
  private viewReady = false
  /** The next prompt is new, so its clock starts when the player can see it. */
  private freshDeadline = false

  constructor(private readonly start: MatchStart) {}

  connect(onBatch: (batch: Batch) => void): void {
    this.onBatch = onBatch
    this.clock = window.setInterval(this.tick, TICK_MS)
    document.addEventListener('visibilitychange', this.onVisibility)
    if ('saved' in this.start) {
      // Nothing to animate, so play goes straight on from the saved position.
      this.freshDeadline = true
      // Matches saved by an older version still gave keys for walking past a corner.
      const { saved } = this.start
      this.publish({ ...saved, config: { ...saved.config, passCornerAwardsKey: false } }, [])
      return this.ready()
    }
    const { state, events } = createGame(this.start.setup, this.start.seed, { now: Date.now() }, QUICK_MATCH)
    this.publish(state, events)
  }

  send(command: Command): void {
    if (this.state) this.take(apply(this.state, command, { now: Date.now() }))
  }

  /** Presenter tools: chosen dice, and an optional change to the player first. */
  force(id: PlayerId, dice: [number, number], change?: (me: PlayerState) => void): boolean {
    if (!this.state) return false
    const state = structuredClone(this.state)
    change?.(state.players.find((p) => p.id === id)!)
    this.take(apply(state, { type: 'ROLL', playerId: id }, { now: Date.now(), forceDice: dice }))
    return true
  }

  give(id: PlayerId, key: KnotKey): boolean {
    if (!this.state) return false
    const state = structuredClone(this.state)
    const me = state.players.find((p) => p.id === id)!
    // The fifth key has to be won on the board.
    if (!me.keys.includes(key) && me.keys.length < 4) me.keys.push(key)
    this.state = state
    this.onBatch({ events: [], snapshot: toSnapshot(state) })
    return true
  }

  ready(): void {
    if (!this.state || this.viewReady) return
    this.viewReady = true
    if (this.freshDeadline) this.restartClock()
    const command = nextBotCommand(toSnapshot(this.state), Math.random)
    if (command) this.botTimer = window.setTimeout(() => this.send(command), BOT_PAUSE_MS)
  }

  disconnect(): void {
    window.clearTimeout(this.botTimer)
    window.clearInterval(this.clock)
    document.removeEventListener('visibilitychange', this.onVisibility)
    this.onBatch = () => {}
    this.state = null
  }

  private tick = (): void => {
    if (!this.state || !this.viewReady || document.hidden) return
    const result = tickTimeouts(this.state, Date.now())
    if (result.events.length > 0) this.take(result)
  }

  /** Nobody should lose a turn because they answered a phone call. */
  private onVisibility = (): void => {
    if (!document.hidden && this.viewReady) this.restartClock()
  }

  private restartClock(): void {
    if (!this.state || this.state.result) return
    this.freshDeadline = false
    const { config, turn } = this.state
    const seconds = turn.phase === 'awaitVote' ? config.voteSeconds : config.turnSeconds
    this.state = { ...this.state, turn: { ...turn, deadlineTs: Date.now() + seconds * 1000 } }
    this.onBatch({ events: [], snapshot: toSnapshot(this.state) })
  }

  private take(result: ApplyResult): void {
    if (result.error) return console.warn(`Command refused: ${result.error}`)
    this.publish(result.state, result.events)
  }

  private publish(state: GameState, events: GameEvent[]): void {
    window.clearTimeout(this.botTimer)
    this.state = state
    saveMatch(state)
    this.viewReady = false
    if (events.some((e) => e.type === 'TurnStarted' || e.type === 'ChoiceRequested' || e.type === 'VoteRequested')) {
      this.freshDeadline = true
    }
    this.onBatch({ events, snapshot: toSnapshot(state) })
  }
}
