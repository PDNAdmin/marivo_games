import type { Command, PlayerSetup } from '@marivo/shared'
import { Director } from '../director/Director'
import { LocalTransport } from '../net/LocalTransport'
import type { GameTransport } from '../net/transport'
import { IDLE, ME, useGame } from './game'

const BOT_NAMES = ['Tunde', 'Amaka', 'Ife']

let transport: GameTransport | null = null
let director: Director | null = null

export function startSolo(bots: number): void {
  quit()
  const setup: PlayerSetup[] = [
    { id: ME, name: 'You', avatarId: '0', isBot: false },
    ...BOT_NAMES.slice(0, bots).map((name, i) => ({ id: `bot${i + 1}`, name, avatarId: String(i + 1), isBot: true })),
  ]
  const game = new LocalTransport(setup, crypto.getRandomValues(new Uint32Array(1))[0]!)
  const show = new Director(() => game.ready())
  transport = game
  director = show
  useGame.setState({ ...IDLE, screen: 'play' })
  game.connect((batch) => show.enqueue(batch))
}

export function quit(): void {
  director?.stop()
  transport?.disconnect()
  director = null
  transport = null
  useGame.setState(IDLE)
}

type MyCommand = Command extends infer C ? (C extends { playerId: string } ? Omit<C, 'playerId'> : never) : never

export function act(command: MyCommand): void {
  // Rolling ahead of the animation would skip what is still being shown.
  if (command.type === 'ROLL' && useGame.getState().busy) return
  transport?.send({ ...command, playerId: ME } as Command)
}

export const skipReveal = (): void => director?.skip()
