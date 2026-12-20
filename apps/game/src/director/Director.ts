import { tileAt } from '@marivo/engine'
import { formatNaira, type GameEvent, type Snapshot } from '@marivo/shared'
import type { Batch } from '../net/transport'
import { ME, patchPlayer, patchView, useGame } from '../store/game'
import { KEY_NAMES } from '../ui/names'

/** Milliseconds at normal speed. */
const MS = {
  turn: 350, dice: 1300, diceHold: 400, step: 170, jump: 900, land: 550, cash: 550, note: 1200,
  myCard: 6000, botCard: 2200, myKey: 3000, botKey: 1700, vote: 1800, over: 900,
}
/** Opponents' turns run this much quicker. Cards and keys keep their reading time. */
const BOT_PACE = 1.5

/** Plays engine events one after another, updating the view as each one is shown. */
export class Director {
  private queue: Batch[] = []
  private playing = false
  private stopped = false
  private wake: (() => void) | null = null

  constructor(private readonly onIdle: () => void) {}

  enqueue(batch: Batch): void {
    if (batch.events.length === 0 && !this.playing) return useGame.setState({ view: batch.snapshot })
    this.queue.push(batch)
    if (!this.playing) void this.run()
  }

  /** Ends the current pause early. */
  skip(): void {
    this.wake?.()
  }

  stop(): void {
    this.stopped = true
    this.queue = []
    this.skip()
  }

  private async run(): Promise<void> {
    this.playing = true
    useGame.setState({ busy: true })
    for (let batch = this.queue.shift(); batch; batch = this.queue.shift()) {
      if (!useGame.getState().view) useGame.setState({ view: atStart(batch.snapshot) })
      for (const event of batch.events) {
        try {
          await this.play(event)
        } catch (error) {
          // A broken animation must never stop the match.
          console.error(error)
        }
        if (this.stopped) return
      }
      useGame.setState({ view: batch.snapshot })
    }
    this.playing = false
    useGame.setState({ busy: false, motion: null })
    this.onIdle()
  }

  private pace(): number {
    const { speed, view } = useGame.getState()
    return view && view.turn.playerId !== ME ? speed * BOT_PACE : speed
  }

  private wait(ms: number, pace = this.pace()): Promise<void> {
    return new Promise((resolve) => {
      const done = () => {
        window.clearTimeout(timer)
        this.wake = null
        resolve()
      }
      const timer = window.setTimeout(done, ms / pace)
      this.wake = done
    })
  }

  private async play(e: GameEvent): Promise<void> {
    const { speed, view } = useGame.getState()
    const pace = this.pace()
    const name = (id: string) => id === ME ? 'You' : view?.players.find((p) => p.id === id)?.name ?? ''
    const say = (message: string, detail = '') => useGame.setState({ message, detail })

    switch (e.type) {
      case 'GameStarted':
        say(e.firstPlayerId === ME ? 'You go first' : `${name(e.firstPlayerId)} goes first`, 'Highest roll starts')
        return this.wait(MS.note)

      case 'TurnStarted':
        patchView({ turn: { ...view!.turn, playerId: e.playerId, phase: 'awaitRoll' } })
        say(e.playerId === ME ? 'Your turn' : `${name(e.playerId)}’s turn`, e.extraRoll ? 'Double 6. Roll again!' : '')
        return this.wait(MS.turn)

      case 'TimedOut':
        if (e.playerId !== ME) return
        say('Time is up', 'The game played for you')
        return this.wait(MS.note)

      case 'DiceRolled': {
        useGame.setState({ dice: { a: e.a, b: e.b, startedAt: performance.now(), ms: MS.dice / pace } })
        await this.wait(MS.dice)
        say(`${name(e.playerId)} rolled ${e.a + e.b}`)
        return this.wait(MS.diceHold)
      }

      case 'TokenMoved': {
        const stepMs = (e.how === 'walk' ? MS.step : MS.jump) / pace
        useGame.setState({
          motion: { playerId: e.playerId, from: e.from, path: e.path, how: e.how, startedAt: performance.now(), stepMs },
        })
        await this.wait((e.how === 'walk' ? MS.step : MS.jump) * e.path.length)
        patchPlayer(e.playerId, () => ({ tileIndex: e.to }))
        return useGame.setState({ motion: null })
      }

      case 'TileLanded': {
        const tile = tileAt(e.tileIndex)
        say(tile.label, tile.instruction && tile.type !== 'key' ? tile.instruction : '')
        return this.wait(tile.instruction ? MS.note : MS.land)
      }

      case 'CardDrawn':
        // A key card is shown by the KeyAwarded event that follows.
        if (e.card.effect.type === 'key') return
        useGame.setState({ reveal: { type: 'card', playerId: e.playerId, card: e.card } })
        await this.wait(e.playerId === ME ? MS.myCard : MS.botCard, speed)
        return useGame.setState({ reveal: null })

      case 'KeyAwarded':
        patchPlayer(e.playerId, (p) => ({ keys: [...p.keys, e.key] }))
        useGame.setState({ reveal: { type: 'key', playerId: e.playerId, key: e.key } })
        await this.wait(e.playerId === ME ? MS.myKey : MS.botKey, speed)
        return useGame.setState({ reveal: null })

      case 'CashChanged':
        patchPlayer(e.playerId, () => ({ cash: e.balance }))
        useGame.setState((s) => ({ cashFlash: { ...s.cashFlash, [e.playerId]: { delta: e.delta, id: e.seq } } }))
        say(`${name(e.playerId)} ${e.delta < 0 ? 'paid' : 'got'} ${formatNaira(Math.abs(e.delta))}`)
        return this.wait(MS.cash)

      case 'KeyAlreadyHeld':
        say(`${name(e.playerId)} already had the ${KEY_NAMES[e.key]} key`)
        return this.wait(MS.note)

      case 'KeyExhausted':
        say(`No ${KEY_NAMES[e.key]} keys left`)
        return this.wait(MS.note)

      case 'KeysReturned':
        patchPlayer(e.playerId, () => ({ keys: [] }))
        say(`${name(e.playerId)} lost ${e.keys.length === 1 ? 'a Knot Key' : `${e.keys.length} Knot Keys`}`)
        return this.wait(MS.note)

      case 'DeckReshuffled':
        say(`${e.deck === 'blessing' ? 'Blessing Time' : 'Wedding Wahala'} cards reshuffled`)
        return this.wait(MS.land)

      case 'ChoiceMade':
        patchView({ choice: null })
        say(`${name(e.playerId)} chose to ${e.choice === 'pay' ? 'pay up' : 'reveal the crush'}`)
        return this.wait(MS.land)

      case 'VoteCast':
        if (view?.vote) patchView({ vote: { ...view.vote, waitingFor: view.vote.waitingFor.filter((id) => id !== e.playerId) } })
        return

      case 'VoteResolved': {
        patchView({ vote: null })
        const outcome =
          e.outcome === null ? 'No majority'
          : e.kind === 'pickPlayer' ? (e.outcome === ME ? 'It’s you!' : `It’s ${name(e.outcome)}!`)
          : e.outcome === 'yes' ? 'Challenge passed' : 'Challenge not passed'
        say(outcome, 'The votes are in')
        return this.wait(MS.vote)
      }

      case 'TurnPassed':
        say(`${name(e.playerId)} missed a turn`, e.reason === 'doubleSixLimit' ? 'Three double 6s in a row' : '')
        return this.wait(MS.note)

      case 'PlayerEliminated':
        patchPlayer(e.playerId, () => ({ status: 'out', keys: [], cash: 0 }))
        // Nobody wants to watch the rest at full length.
        if (e.playerId === ME) useGame.setState({ speed: 4 })
        say(e.playerId === ME ? 'You are out of the game' : `${name(e.playerId)} is out of the game`, e.reason === 'bankrupt' ? 'Out of money' : '')
        return this.wait(MS.note)

      case 'GameOver':
        return this.wait(MS.over)

      case 'ChoiceRequested':
      case 'VoteRequested':
        return
    }
  }
}

/** Everyone on START, before the first event has been shown. */
function atStart(s: Snapshot): Snapshot {
  return { ...s, players: s.players.map((p) => ({ ...p, tileIndex: 0, keys: [] })) }
}
