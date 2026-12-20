import type { Command, KnotKey, PlayerSetup } from '@marivo/shared'
import { Director } from '../director/Director'
import { LocalTransport, type MatchStart } from '../net/LocalTransport'
import type { GameTransport } from '../net/transport'
import { PIECES } from '../ui/names'
import { DEMO, IDLE, ME, useGame } from './game'
import { clearMatch, loadMatch, loadProfile } from './save'

const BOT_NAMES = ['Tunde', 'Amaka', 'Zainab']

let transport: GameTransport | null = null
let director: Director | null = null

/** A new match with the saved name, piece and number of opponents. */
export function startMatch(): void {
  const { name, piece, bots } = loadProfile()
  const spare = PIECES.map((_, i) => i).filter((i) => i !== piece)
  const setup: PlayerSetup[] = [
    { id: ME, name: name.trim() || 'You', avatarId: String(piece), isBot: false },
    ...BOT_NAMES.slice(0, bots).map((bot, i) => ({ id: `bot${i + 1}`, name: bot, avatarId: String(spare[i]), isBot: true })),
  ]
  begin({ setup, seed: Math.floor(Math.random() * 2 ** 31) })
}

export function resumeMatch(): void {
  const saved = loadMatch()
  if (!saved) return startMatch()
  begin({ saved })
  useGame.setState({ message: 'Welcome back', detail: 'Your match goes on' })
}

function begin(start: MatchStart): void {
  stop()
  const game = new LocalTransport(start)
  const show = new Director(() => game.ready())
  transport = game
  director = show
  useGame.setState((s) => ({ ...IDLE, screen: 'play', speed: DEMO ? s.speed : 1 }))
  game.connect((batch) => show.enqueue(batch))
}

function stop(): void {
  director?.stop()
  transport?.disconnect()
  director = null
  transport = null
}

/** Back to the home screen. An unfinished match stays saved. */
export function goHome(): void {
  stop()
  useGame.setState(IDLE)
}

export function restartMatch(): void {
  clearMatch()
  startMatch()
}

type MyCommand = Command extends infer C ? (C extends { playerId: string } ? Omit<C, 'playerId'> : never) : never

export function act(command: MyCommand): void {
  // Rolling ahead of the animation would skip what is still being shown.
  if (command.type === 'ROLL' && useGame.getState().busy) return
  transport?.send({ ...command, playerId: ME } as Command)
}

/** Only on my turn, with nothing still playing. */
const local = (): LocalTransport | null => {
  const s = useGame.getState()
  return transport instanceof LocalTransport && !s.busy && s.view?.turn.phase === 'awaitRoll' && s.view.turn.playerId === ME ? transport : null
}
/** Presenter tools. Each returns false when it is not my turn to roll. */
export const demo = {
  roll: (a: number, b: number): boolean => local()?.force(ME, [a, b]) ?? false,
  /** Stands 3 spaces before it, then rolls 1 and 2. */
  land: (tile: number): boolean => local()?.force(ME, [1, 2], (me) => void (me.tileIndex = (tile + 41) % 44)) ?? false,
  key: (key: string): boolean => local()?.give(ME, key as KnotKey) ?? false,
  /** All keys but the Venue, then a walk onto the Venue corner. */
  win: (): boolean => {
    const keys: KnotKey[] = ['spouse', 'ring', 'officiant', 'holyBook']
    const done = local()?.force(ME, [1, 2], (me) => {
      me.keys = [...keys]
      me.tileIndex = 8
    }) ?? false
    // Show the four keys on my card at once, so the last one reads as the fifth.
    const { view } = useGame.getState()
    if (done && view) useGame.setState({ view: { ...view, players: view.players.map((p) => (p.id === ME ? { ...p, keys } : p)) } })
    return done
  },
}

export const skipReveal = (): void => director?.skip()
