import { tileAt } from '@marivo/engine'
import { formatNaira, type GameEvent, type Snapshot } from '@marivo/shared'
import type { Batch } from '../net/transport'
import { play } from '../audio/sound'
import { GOLDS, PARTY, burst, shake, fx } from '../board/fx'
import { POSES } from '../board/layout'
import { AIR } from '../board/pace'
import { heroOf } from '../data/moments'
import { ME, patchPlayer, patchView, useGame } from '../store/game'
import { KEY_NAMES } from '../ui/names'

/** Milliseconds at normal speed. */
const MS = {
  turn: 1100, dice: 1700, diceHold: 1500, step: 520, jump: 1200, arrive: 800, land: 900, cash: 1700, note: 2200,
  moment: 4200, heroMoment: 4600, cardMoment: 1700,
  // Cards wait for a tap. This is only the longest they wait, so that a match never gets stuck.
  card: 15000, key: 6000, keyFlight: 800, vote: 2400, over: 900,
}

/** What the opponents say. They are people at a wedding, not machines. */
type Mood = 'good' | 'bad' | 'key'
const QUIPS: Record<string, Record<Mood, string[]>> = {
  Tunde: { good: ['My people have done it again!', 'Who is doing it like me?'], bad: ['Ah! My wallet!', 'I will not cry at a wedding.'], key: ['Tell the tailor to hurry!', 'One step closer!'] },
  Amaka: { good: ['Grace has found me!', 'I said what I said.'], bad: ['Who invited this wahala?', 'We move.'], key: ['The plan is planning!', 'Write it down.'] },
  Zainab: { good: ['So sweet!', 'A little blessing goes far.'], bad: ['Patience. Patience.', 'It is well.'], key: ['Quietly winning.', 'This one is mine.'] },
}
function quip(name: string, mood: Mood): string {
  const lines = QUIPS[name]?.[mood]
  return lines ? `“${lines[Math.floor(Math.random() * lines.length)]}”` : ''
}
const above = (tile: number) => ({ x: POSES[tile]!.x, y: 0.8, z: POSES[tile]!.z })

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
    useGame.setState({ busy: false, motion: null, moment: null })
    this.onIdle()
  }

  /** Everyone's turn plays at the same speed, so opponents can be followed too. */
  private wait(ms: number, pace: number = useGame.getState().speed): Promise<void> {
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
    const { speed: pace, view } = useGame.getState()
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
        play('dice', MS.dice / pace)
        useGame.setState({ dice: { a: e.a, b: e.b, startedAt: performance.now(), ms: MS.dice / pace } })
        fx.diceUntil = performance.now() + (MS.dice + MS.diceHold) / pace
        await this.wait(MS.dice)
        shake(e.a === 6 && e.b === 6 ? 0.35 : 0.1)
        say(`${name(e.playerId)} rolled ${e.a + e.b}`)
        useGame.setState({ rolled: { a: e.a, b: e.b, id: e.seq } })
        if (e.a === 6 && e.b === 6) { play('key'); burst({ x: fx.dice?.x ?? 0, y: 0.6, z: fx.dice?.z ?? 0 }, GOLDS, 40, 1.3) }
        await this.wait(MS.diceHold)
        return useGame.setState({ rolled: null })
      }

      case 'TokenMoved': {
        if (e.how === 'jump') play('whoosh')
        const ms = e.how === 'walk' ? MS.step : MS.jump
        // One space at a time. The number goes up as the piece touches down, so it always matches the board.
        for (const [step, tile] of e.path.entries()) {
          useGame.setState({
            motion: { playerId: e.playerId, from: e.from, path: e.path, step, how: e.how, startedAt: performance.now(), stepMs: ms / pace },
          })
          await this.wait(ms * AIR)
          if (this.stopped) return
          play('hop')
          if (e.how === 'walk') useGame.setState({ count: { playerId: e.playerId, n: step + 1, of: e.path.length, tile } })
          await this.wait(ms * (1 - AIR))
          if (this.stopped) return
        }
        patchPlayer(e.playerId, () => ({ tileIndex: e.to }))
        if (e.how === 'walk') await this.wait(MS.arrive)
        return useGame.setState({ motion: null, count: null })
      }

      case 'TileLanded': {
        const tile = tileAt(e.tileIndex)
        say(`${name(e.playerId)} landed on ${tile.label}`)
        const hero = heroOf(e.tileIndex)
        const quick = ['blessing', 'wahala', 'key', 'start'].includes(tile.type)
        const ms = hero ? MS.heroMoment : quick ? MS.cardMoment : MS.moment
        play('land')
        burst({ ...above(e.tileIndex), y: 0.1 }, ['#FFF3D6', '#E9D3A6'], 10, 0.7)
        await this.wait(160)
        if (this.stopped) return
        useGame.setState({ moment: { tile: e.tileIndex, playerId: e.playerId, id: e.seq, ms: ms / pace } })
        play(tile.type === 'blessing' ? 'blessing' : tile.type === 'wahala' ? 'wahala' : hero === 'ring' ? 'bells' : 'slam')
        shake(tile.type === 'wahala' ? 0.5 : 0.16)
        if (tile.type === 'blessing' || hero) burst(above(e.tileIndex), hero === 'jollof' ? PARTY : GOLDS, 34, 1.1)
        await this.wait(ms)
        return useGame.setState({ moment: null })
      }

      case 'CardDrawn':
        // A key card is shown by the KeyAwarded event that follows.
        if (e.card.effect.type === 'key') return
        play('card')
        if (e.playerId !== ME) {
          const { effect } = e.card
          const bad = effect.type === 'skipTurn' || effect.type === 'payEach' || (effect.type === 'cash' && effect.amount < 0)
          say(name(e.playerId), quip(name(e.playerId), bad ? 'bad' : 'good'))
        }
        useGame.setState({ reveal: { type: 'card', playerId: e.playerId, card: e.card } })
        await this.wait(MS.card)
        return useGame.setState({ reveal: null })

      case 'KeyAwarded':
        play('key')
        burst(above(view?.players.find((p) => p.id === e.playerId)?.tileIndex ?? 0), GOLDS, 46, 1.4)
        if (e.playerId !== ME) say(name(e.playerId), quip(name(e.playerId), 'key'))
        useGame.setState({ reveal: { type: 'key', playerId: e.playerId, key: e.key } })
        await this.wait(MS.key)
        if (this.stopped) return
        // It shows on the player's card as the flying key lands there.
        useGame.setState({ reveal: null })
        patchPlayer(e.playerId, (p) => ({ keys: [...p.keys, e.key] }))
        play('land')
        return this.wait(MS.keyFlight)

      case 'CashChanged':
        play(e.delta < 0 ? 'pay' : 'coins')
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
        play(e.winnerId === ME ? 'win' : 'key')
        shake(0.2)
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
