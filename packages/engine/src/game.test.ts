import type { GameEvent, KnotKey, PlayerSetup } from '@marivo/shared'
import { describe, expect, test } from 'vitest'
import { BLESSING_CARDS, WAHALA_CARDS } from './cards'
import { BOARD, QUICK_MATCH, apply, createGame, isPlayable, tickTimeouts, toSnapshot, type ApplyResult, type GameConfig, type GameState } from './index'

const seats = (n: number): PlayerSetup[] =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `P${i}`, avatarId: 'a', isBot: false }))

/** A game where p0 is about to roll. */
function game(n = 3, overrides: Partial<GameConfig> = {}): GameState {
  const { state } = createGame(seats(n), 1, { now: 0 }, overrides)
  state.turn.playerId = 'p0'
  return state
}

/** p0 stands 3 short of a space and rolls 1 + 2 onto it. */
function landOn(s: GameState, tile: number): ApplyResult {
  s.players[0]!.tileIndex = (tile - 3 + BOARD.length) % BOARD.length
  return apply(s, { type: 'ROLL', playerId: 'p0' }, { now: 0, forceDice: [1, 2] })
}

/** Puts one card on top of a draw pile. */
function stack(s: GameState, deck: 'blessing' | 'wahala', id: string): void {
  const { draw } = s.decks[deck]
  draw.splice(draw.indexOf(id), 1)
  draw.push(id)
}

const cardId = (list: typeof BLESSING_CARDS, type: string) => list.find((c) => c.effect.type === type)!.id
const types = (events: GameEvent[]) => events.map((e) => e.type)

describe('setup', () => {
  test('everyone starts on START with ₦710,000 and the highest roll goes first', () => {
    for (let seed = 0; seed < 50; seed++) {
      const { state, events } = createGame(seats(5), seed, { now: 0 })
      expect(state.players.every((p) => p.cash === 710_000 && p.tileIndex === 0)).toBe(true)
      const started = events[0]!
      if (started.type !== 'GameStarted') throw new Error('GameStarted must come first')
      const firstRound = started.startRolls.slice(0, 5)
      const best = Math.max(...firstRound.map((r) => r.a + r.b))
      const first = firstRound.find((r) => r.playerId === started.firstPlayerId)!
      expect(first.a + first.b).toBe(best)
      expect(state.turn.playerId).toBe(started.firstPlayerId)
    }
  })

  test('player limits and unique ids are enforced', () => {
    expect(() => createGame(seats(1), 1, { now: 0 })).toThrow(RangeError)
    expect(() => createGame(seats(7), 1, { now: 0 })).toThrow(RangeError)
    expect(() => createGame([seats(1)[0]!, seats(1)[0]!], 1, { now: 0 })).toThrow('unique')
  })

  test('same seed and commands give the same game', () => {
    const run = () => {
      let { state } = createGame(seats(2), 99, { now: 0 })
      for (let i = 0; i < 50; i++) state = tickTimeouts(state, state.turn.deadlineTs).state
      return state
    }
    expect(run()).toEqual(run())
  })
})

describe('board data', () => {
  test('matches the printed board', () => {
    expect(BOARD).toHaveLength(44)
    BOARD.forEach((t, i) => expect(t.index).toBe(i))
    const count = (type: string) => BOARD.filter((t) => t.type === type).length
    expect([count('blessing'), count('wahala'), count('key'), count('none')]).toEqual([5, 6, 3, 12])
    for (const i of [0, 11, 22, 33]) expect(BOARD[i]!.stage).toBeNull()
  })
})

describe('dice and turns', () => {
  test('moves the total, then play passes on', () => {
    const { state, events } = landOn(game(), 3)
    expect(state.players[0]!.tileIndex).toBe(3)
    expect(types(events)).toEqual(['DiceRolled', 'TokenMoved', 'TileLanded', 'TurnStarted'])
    expect(state.turn.playerId).toBe('p1')
  })

  test('wraps past START with no cash', () => {
    const s = game()
    s.players[0]!.tileIndex = 42
    const { state } = apply(s, { type: 'ROLL', playerId: 'p0' }, { now: 0, forceDice: [2, 2] })
    expect(state.players[0]).toMatchObject({ tileIndex: 2, cash: 710_000 })
  })

  test('double 6 rolls again, other doubles do not, and the third double 6 passes without moving', () => {
    const six = { now: 0, forceDice: [6, 6] as [number, number] }
    const cmd = { type: 'ROLL', playerId: 'p0' } as const
    const s = game()
    s.players[0]!.tileIndex = 41 // -> 9
    const one = apply(s, cmd, six).state
    expect(one.turn).toMatchObject({ playerId: 'p0', consecutiveDouble6: 1 })

    one.players[0]!.tileIndex = 12 // -> 24
    const two = apply(one, cmd, six).state
    expect(two.turn).toMatchObject({ playerId: 'p0', consecutiveDouble6: 2 })
    const three = apply(two, cmd, six)
    expect(three.state.players[0]!.tileIndex).toBe(24)
    expect(types(three.events)).toEqual(['DiceRolled', 'TurnPassed', 'TurnStarted'])
    expect(three.state.turn.playerId).toBe('p1')

    const other = game()
    other.players[0]!.tileIndex = 38 // -> 2
    expect(apply(other, cmd, { now: 0, forceDice: [4, 4] }).state.turn.playerId).toBe('p1')
  })

  test('a missed turn is missed exactly once', () => {
    let s = landOn(game(2), 8).state
    expect(s.players[0]).toMatchObject({ cash: 675_000, skipTurns: 1 })
    s.players[1]!.tileIndex = 0
    const r = apply(s, { type: 'ROLL', playerId: 'p1' }, { now: 0, forceDice: [1, 1] })
    expect(r.events).toContainEqual(expect.objectContaining({ type: 'TurnPassed', playerId: 'p0', reason: 'missedTurn' }))
    s = r.state
    expect(s.turn.playerId).toBe('p1')
    s = apply(s, { type: 'ROLL', playerId: 'p1' }, { now: 0, forceDice: [1, 3] }).state
    expect(s.turn.playerId).toBe('p0')
  })

  test('refuses commands from the wrong player or phase and leaves the state alone', () => {
    const s = game()
    for (const c of [
      { type: 'ROLL', playerId: 'p1' },
      { type: 'ROLL', playerId: 'nobody' },
      { type: 'CHOOSE', playerId: 'p0', choice: 'pay' },
      { type: 'VOTE', playerId: 'p1', choice: 'yes' },
    ] as const) {
      const r = apply(s, c, { now: 0 })
      expect(r.error).toBeTruthy()
      expect(r.state).toBe(s)
    }
  })

  test('apply never changes the state it was given', () => {
    const s = game()
    const before = JSON.stringify(s)
    apply(s, { type: 'ROLL', playerId: 'p0' }, { now: 0 })
    expect(JSON.stringify(s)).toBe(before)
  })
})

describe('spaces', () => {
  test('pay and collect amounts are the printed ones', () => {
    for (const [tile, cost] of [[1, 50_000], [4, 1_000], [34, 45_000], [38, 100_000]] as const) {
      expect(landOn(game(), tile).state.players[0]!.cash).toBe(710_000 - cost)
    }
    for (const tile of [27, 31]) {
      expect(landOn(game(3), tile).state.players.map((p) => p.cash)).toEqual([730_000, 700_000, 700_000])
    }
  })

  test('Dowry jumps to the first Reception space and plays it', () => {
    const { state, events } = landOn(game(), 7)
    expect(state.players[0]!.tileIndex).toBe(23)
    expect(events).toContainEqual(expect.objectContaining({ type: 'TokenMoved', from: 7, to: 23, how: 'jump' }))
    expect(types(events)).toContain('CardDrawn')
    expect(state.players[0]!.keys).not.toContain('venue')
  })

  test('crush reveal is free, paying costs ₦25K', () => {
    const asked = landOn(game(), 28).state
    expect(asked.turn.phase).toBe('awaitChoice')
    expect(apply(asked, { type: 'CHOOSE', playerId: 'p0', choice: 'do' }, { now: 0 }).state.players[0]!.cash).toBe(710_000)
    const paid = apply(asked, { type: 'CHOOSE', playerId: 'p0', choice: 'pay' }, { now: 0 }).state
    expect(paid.players[0]!.cash).toBe(685_000)
    expect(paid.turn).toMatchObject({ playerId: 'p1', phase: 'awaitRoll' })
  })

  test('Put a Ring on It gives nothing by default and a Ring when switched on', () => {
    expect(landOn(game(), 18).state.players[0]!.keys).toEqual([])
    const on = landOn(game(3, { ringSpaceAwardsRing: true }), 18).state
    expect(on.players[0]!.keys).toEqual(['ring'])
    expect(on.decks.blessing.draw.filter((id) => id === 'key-ring')).toHaveLength(1)
  })
})

describe('votes', () => {
  test('confirm: the other players decide by majority', () => {
    let s = landOn(game(3, { challengeReward: 5_000 }), 19).state
    expect(s.vote!.voters).toEqual(['p1', 'p2'])
    expect(apply(s, { type: 'VOTE', playerId: 'p0', choice: 'yes' }, { now: 0 }).error).toBeTruthy()
    s = apply(s, { type: 'VOTE', playerId: 'p1', choice: 'yes' }, { now: 0 }).state
    expect(toSnapshot(s).vote!.waitingFor).toEqual(['p2'])
    const r = apply(s, { type: 'VOTE', playerId: 'p2', choice: 'yes' }, { now: 0 })
    expect(r.events).toContainEqual(expect.objectContaining({ type: 'VoteResolved', outcome: 'yes' }))
    expect(r.state.players[0]!.cash).toBe(715_000)
    expect(r.state.turn.playerId).toBe('p1')
  })

  test('a tie is skipped with no reward', () => {
    let s = landOn(game(3, { challengeReward: 5_000 }), 19).state
    s = apply(s, { type: 'VOTE', playerId: 'p1', choice: 'yes' }, { now: 0 }).state
    const r = apply(s, { type: 'VOTE', playerId: 'p2', choice: 'no' }, { now: 0 })
    expect(r.events).toContainEqual(expect.objectContaining({ type: 'VoteResolved', outcome: null }))
    expect(r.state.players[0]!.cash).toBe(710_000)
  })

  test('pick: everyone votes, but not for themselves', () => {
    let s = landOn(game(3), 16).state
    expect(s.vote!.voters).toHaveLength(3)
    expect(apply(s, { type: 'VOTE', playerId: 'p1', choice: 'p1' }, { now: 0 }).error).toBeTruthy()
    s = apply(s, { type: 'VOTE', playerId: 'p0', choice: 'p2' }, { now: 0 }).state
    s = apply(s, { type: 'VOTE', playerId: 'p1', choice: 'p2' }, { now: 0 }).state
    const r = apply(s, { type: 'VOTE', playerId: 'p2', choice: 'p0' }, { now: 0 })
    expect(r.events).toContainEqual(expect.objectContaining({ type: 'VoteResolved', outcome: 'p2' }))
  })

  test('a voter who leaves does not block the vote', () => {
    let s = landOn(game(3), 19).state
    s = apply(s, { type: 'VOTE', playerId: 'p1', choice: 'yes' }, { now: 0 }).state
    s = apply(s, { type: 'LEAVE', playerId: 'p2' }, { now: 0 }).state
    expect(s.vote).toBeNull()
    expect(s.turn).toMatchObject({ playerId: 'p1', phase: 'awaitRoll' })
  })
})

describe('keys and decks', () => {
  test('corners award their key until the bank runs out, then pay cash', () => {
    const s = landOn(game(), 11).state
    expect(s.players[0]!.keys).toEqual(['venue'])
    expect(s.bank.keys.venue).toBe(1)

    const empty = game()
    empty.bank.keys.venue = 0
    const r = landOn(empty, 11)
    expect(types(r.events)).toContain('KeyExhausted')
    expect(r.state.players[0]).toMatchObject({ keys: [], cash: 730_000 })
  })

  test('landing on a corner you already hold changes nothing', () => {
    const s = game()
    s.players[0]!.keys = ['venue']
    s.bank.keys.venue = 0
    const r = landOn(s, 11)
    expect(types(r.events)).toContain('KeyAlreadyHeld')
    expect(r.state.players[0]).toMatchObject({ keys: ['venue'], cash: 710_000 })
  })

  test('a held Spouse stays out of the reshuffle', () => {
    let s = game()
    stack(s, 'blessing', 'key-spouse')
    s = landOn(s, 5).state
    expect(s.players[0]!.keys).toEqual(['spouse'])

    s.turn.playerId = 'p0'
    s.decks.blessing.discard.push(...s.decks.blessing.draw)
    s.decks.blessing.draw = []
    const r = landOn(s, 5)
    expect(types(r.events)).toContain('DeckReshuffled')
    const left = [...r.state.decks.blessing.draw, ...r.state.decks.blessing.discard].filter((id) => id === 'key-spouse')
    const held = r.state.players.flatMap((p) => p.keys).filter((k) => k === 'spouse')
    expect(left.length + held.length).toBe(2)
    expect(held).toHaveLength(1)
  })

  test('We’re Back sends every key home', () => {
    const s = game()
    s.players[0]!.keys = ['spouse', 'venue']
    s.decks.blessing.draw.splice(s.decks.blessing.draw.indexOf('key-spouse'), 1)
    s.bank.keys.venue = 1
    const { state } = landOn(s, 43)
    expect(state.players[0]!.keys).toEqual([])
    expect(state.bank.keys.venue).toBe(2)
    expect(state.decks.blessing.draw.filter((id) => id === 'key-spouse')).toHaveLength(2)
  })

  test('the fifth key wins at once', () => {
    const s = game()
    s.players[0]!.keys = ['spouse', 'ring', 'venue', 'holyBook'] as KnotKey[]
    const r = landOn(s, 33)
    expect(r.state.result).toEqual({ winnerId: 'p0', how: 'fiveKeys' })
    expect(r.events.at(-1)!.type).toBe('GameOver')
    expect(apply(r.state, { type: 'ROLL', playerId: 'p1' }, { now: 0 }).error).toBeTruthy()
  })

  test('card effects: pay each, miss a turn, move', () => {
    const draw = (type: string) => {
      const s = game(3)
      stack(s, 'wahala', cardId(WAHALA_CARDS, type))
      return landOn(s, 12).state
    }
    expect(draw('payEach').players.map((p) => p.cash)).toEqual([690_000, 720_000, 720_000])
    expect(draw('skipTurn').players[0]!.skipTurns).toBe(1)
    expect(draw('moveTo').players[0]!.tileIndex).toBe(0)
  })
})

describe('running out of money', () => {
  test('exactly enough survives, one naira short is out', () => {
    const s = game()
    s.players[0]!.cash = 50_000
    expect(landOn(s, 1).state.players[0]).toMatchObject({ cash: 0, status: 'active' })
    const t = game()
    t.players[0]!.cash = 49_999
    const out = landOn(t, 1).state
    expect(out.players[0]).toMatchObject({ cash: 0, status: 'out' })
    expect(out.turn.playerId).toBe('p1')
  })

  test('the collector gets what a broke player has left, and the broke player’s keys go back', () => {
    const s = game(3)
    s.players[1]!.cash = 4_000
    s.players[1]!.keys = ['venue']
    s.bank.keys.venue = 1
    const { state } = landOn(s, 27)
    expect(state.players[0]!.cash).toBe(724_000)
    expect(state.players[1]).toMatchObject({ status: 'out', keys: [] })
    expect(state.bank.keys.venue).toBe(2)
    expect(state.turn.playerId).toBe('p2')
  })

  test('the last solvent player wins, by bankruptcy or by everyone leaving', () => {
    const s = game(2)
    s.players[0]!.cash = 0
    expect(landOn(s, 1).state.result).toEqual({ winnerId: 'p1', how: 'lastSolvent' })
    expect(apply(game(2), { type: 'LEAVE', playerId: 'p1' }, { now: 0 }).state.result!.winnerId).toBe('p0')
  })
})

describe('timeouts', () => {
  test('nothing happens before the deadline, then the turn is rolled', () => {
    const s = game()
    expect(tickTimeouts(s, 24_999).state).toBe(s)
    expect(types(tickTimeouts(s, 25_000).events).slice(0, 2)).toEqual(['TimedOut', 'DiceRolled'])
  })

  test('an unanswered choice is paid, unless that would bankrupt', () => {
    const asked = landOn(game(), 28).state
    expect(tickTimeouts(asked, 25_000).state.players[0]!.cash).toBe(685_000)
    asked.players[0]!.cash = 10_000
    expect(tickTimeouts(asked, 25_000).state.players[0]).toMatchObject({ cash: 10_000, status: 'active' })
  })

  test('a vote closes with the ballots it has', () => {
    let s = landOn(game(3), 19).state
    s = apply(s, { type: 'VOTE', playerId: 'p1', choice: 'yes' }, { now: 0 }).state
    const r = tickTimeouts(s, 15_000)
    expect(r.events).toContainEqual(expect.objectContaining({ type: 'VoteResolved', outcome: 'yes' }))
  })
})

test('the snapshot hides deck order, the seed state and ballots', () => {
  const s = landOn(game(3), 16).state
  const voted = apply(s, { type: 'VOTE', playerId: 'p1', choice: 'p2' }, { now: 0 }).state
  const snap = toSnapshot(voted)
  expect(Object.keys(snap).sort()).toEqual(['bankKeys', 'choice', 'deckCounts', 'players', 'result', 'seq', 'turn', 'vote'])
  expect(Object.keys(snap.vote!).sort()).toEqual(['kind', 'tileIndex', 'waitingFor'])
})

describe('Quick Match', () => {
  test('only a roll that ends on a key corner wins its key', () => {
    const s = game(3, QUICK_MATCH)
    s.players[0]!.tileIndex = 9
    const past = apply(s, { type: 'ROLL', playerId: 'p0' }, { now: 0, forceDice: [1, 3] })
    expect(types(past.events).slice(0, 3)).toEqual(['DiceRolled', 'TokenMoved', 'TileLanded'])
    expect(past.state.players[0]).toMatchObject({ tileIndex: 13, keys: [] })
    const on = apply(s, { type: 'ROLL', playerId: 'p0' }, { now: 0, forceDice: [1, 1] })
    expect(on.state.players[0]).toMatchObject({ tileIndex: 11, keys: ['venue'] })
  })

  test('the walk is one move whose steps are the total of the dice', () => {
    const s = game(3, QUICK_MATCH)
    s.players[0]!.tileIndex = 9
    const r = apply(s, { type: 'ROLL', playerId: 'p0' }, { now: 0, forceDice: [6, 5] })
    const walks = r.events.filter((e) => e.type === 'TokenMoved' && e.how === 'walk')
    expect(walks).toHaveLength(1)
    expect(walks[0]).toMatchObject({ path: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20] })
  })

  test('by the rulebook, walking past a corner gives nothing', () => {
    const s = game()
    s.players[0]!.tileIndex = 9
    expect(apply(s, { type: 'ROLL', playerId: 'p0' }, { now: 0, forceDice: [1, 3] }).state.players[0]!.keys).toEqual([])
  })

  test('social spaces do not stop play for a vote', () => {
    expect(landOn(game(3, QUICK_MATCH), 16).state.turn.phase).toBe('awaitRoll')
  })

  test('a save that does not fit this build is refused', () => {
    const s = game(3, QUICK_MATCH)
    expect(isPlayable(s)).toBe(true)
    for (const bad of [null, {}, 'x', { ...s, decks: { blessing: { draw: ['gone'], discard: [] } } }]) expect(isPlayable(bad)).toBe(false)
  })
})
