import type {
  Command, DeckName, GameEvent, GameEventBody, GameResult, KnotKey, PlayerId, PlayerSetup, PlayerState, Snapshot,
  TurnState, VoteKind,
} from '@marivo/shared'
import { KNOT_KEYS } from '@marivo/shared'
import { BOARD, tileAt } from './board'
import { BLESSING_CARDS, RING_CARD, SPOUSE_CARD, WAHALA_CARDS, cardById } from './cards'
import { DEFAULT_CONFIG, type GameConfig } from './config'
import { randomInt, rollDie, shuffle } from './rng'

/** Full authoritative state. Plain JSON, so it can be saved as is. Never send it to clients: use toSnapshot. */
export interface GameState {
  config: GameConfig
  rng: number
  seq: number
  /** Seating order, which is also turn order. */
  players: PlayerState[]
  bank: {
    /** Net cash the bank has taken in. Player cash plus this is always zero. */
    ledger: number
    keys: Record<KnotKey, number>
  }
  /** Card ids. The top of a draw pile is its last element. */
  decks: Record<DeckName, { draw: string[]; discard: string[] }>
  turn: TurnState
  vote: { tileIndex: number; kind: VoteKind; voters: PlayerId[]; votes: Record<PlayerId, string> } | null
  choice: { tileIndex: number; amount: number } | null
  result: GameResult | null
}

export interface ApplyContext {
  /** Host clock in milliseconds. The engine has no timers of its own. */
  now: number
  /** Tests and the demo panel only. A server must never fill this from a client. */
  forceDice?: [number, number]
}

export interface ApplyResult {
  state: GameState
  events: GameEvent[]
  /** Set when the command was refused. The state is then unchanged. */
  error?: string
}

/** A working copy being changed by one command. */
interface Draft {
  s: GameState
  events: GameEvent[]
  now: number
}

// ---------- public API ----------

export function createGame(
  setup: PlayerSetup[],
  seed: number,
  ctx: { now: number },
  overrides: Partial<GameConfig> = {},
): { state: GameState; events: GameEvent[] } {
  const config = { ...DEFAULT_CONFIG, ...overrides }
  if (setup.length < config.minPlayers || setup.length > config.maxPlayers) {
    throw new RangeError(`Need ${config.minPlayers} to ${config.maxPlayers} players, got ${setup.length}`)
  }
  if (new Set(setup.map((p) => p.id)).size !== setup.length) throw new Error('Player ids must be unique')

  const copies = config.keyCopies
  const state: GameState = {
    config,
    rng: seed | 0,
    seq: 0,
    players: setup.map(({ id, name, avatarId, isBot }) => ({
      id, name, avatarId, isBot, cash: config.startingCash, tileIndex: 0, keys: [], skipTurns: 0, status: 'active',
    })),
    bank: {
      ledger: -config.startingCash * setup.length,
      // Spouse and Ring live in the Blessing deck, not the bank.
      keys: { spouse: 0, ring: 0, venue: copies.venue, officiant: copies.officiant, holyBook: copies.holyBook },
    },
    decks: {
      blessing: {
        draw: [
          ...BLESSING_CARDS.map((c) => c.id),
          ...Array<string>(copies.spouse).fill(SPOUSE_CARD.id),
          ...Array<string>(copies.ring).fill(RING_CARD.id),
        ],
        discard: [],
      },
      wahala: { draw: WAHALA_CARDS.map((c) => c.id), discard: [] },
    },
    turn: { playerId: '', phase: 'awaitRoll', consecutiveDouble6: 0, deadlineTs: 0 },
    vote: null,
    choice: null,
    result: null,
  }
  const d: Draft = { s: state, events: [], now: ctx.now }
  shuffle(state, state.decks.blessing.draw)
  shuffle(state, state.decks.wahala.draw)

  // Highest roll starts. Tied leaders roll again.
  const startRolls: { playerId: PlayerId; a: number; b: number }[] = []
  let contenders = state.players.map((p) => p.id)
  while (contenders.length > 1) {
    const rolls = contenders.map((playerId) => ({ playerId, a: rollDie(state), b: rollDie(state) }))
    startRolls.push(...rolls)
    const best = Math.max(...rolls.map((r) => r.a + r.b))
    contenders = rolls.filter((r) => r.a + r.b === best).map((r) => r.playerId)
  }
  const firstPlayerId = contenders[0]!
  emit(d, { type: 'GameStarted', firstPlayerId, startRolls })
  startTurn(d, firstPlayerId)
  return { state: d.s, events: d.events }
}

export function apply(state: GameState, command: Command, ctx: ApplyContext): ApplyResult {
  const error = refuse(state, command)
  if (error) return { state, events: [], error }

  const d = draft(state, ctx.now)
  const p = player(d, command.playerId)
  switch (command.type) {
    case 'ROLL':
      roll(d, p, ctx.forceDice)
      break
    case 'CHOOSE':
      choose(d, p, command.choice)
      break
    case 'VOTE': {
      const vote = d.s.vote!
      vote.votes[p.id] = command.choice
      emit(d, { type: 'VoteCast', playerId: p.id })
      if (vote.voters.every((id) => id in vote.votes)) resolveVote(d)
      break
    }
    case 'LEAVE':
      leave(d, p)
      break
  }
  return { state: d.s, events: d.events }
}

/** Call this from the host's clock. Plays the default move once the deadline has passed. */
export function tickTimeouts(state: GameState, now: number): ApplyResult {
  const { phase, playerId, deadlineTs } = state.turn
  if (phase === 'over' || now < deadlineTs) return { state, events: [] }

  const d = draft(state, now)
  const p = player(d, playerId)
  emit(d, { type: 'TimedOut', playerId })
  if (phase === 'awaitRoll') roll(d, p)
  else if (phase === 'awaitVote') resolveVote(d)
  // Nobody is there to do the challenge, so pay. Never bankrupt someone for being away.
  else choose(d, p, p.cash >= d.s.choice!.amount ? 'pay' : 'do')
  return { state: d.s, events: d.events }
}

export function toSnapshot(s: GameState): Snapshot {
  const { vote } = s
  return {
    seq: s.seq,
    players: s.players.map((p) => ({ ...p, keys: [...p.keys] })),
    bankKeys: { ...s.bank.keys },
    deckCounts: { blessing: s.decks.blessing.draw.length, wahala: s.decks.wahala.draw.length },
    turn: { ...s.turn },
    vote: vote && {
      tileIndex: vote.tileIndex,
      kind: vote.kind,
      waitingFor: vote.voters.filter((id) => !(id in vote.votes)),
    },
    choice: s.choice && { ...s.choice },
    result: s.result && { ...s.result },
  }
}

/** Whether a saved game still fits this build: its cards and spaces must all exist. */
export function isPlayable(saved: unknown): saved is GameState {
  try {
    const s = saved as GameState
    for (const pile of Object.values(s.decks)) for (const id of [...pile.draw, ...pile.discard]) cardById(id)
    for (const p of s.players) tileAt(p.tileIndex)
    return !s.result && s.config.turnSeconds > 0 && s.players.some((p) => p.id === s.turn.playerId)
  } catch {
    return false
  }
}

// ---------- validation ----------

function refuse(s: GameState, c: Command): string | null {
  if (s.result) return 'The game is over'
  const p = s.players.find((x) => x.id === c.playerId)
  if (!p) return 'Unknown player'
  if (p.status === 'out') return 'This player is out of the game'
  const { phase, playerId } = s.turn
  switch (c.type) {
    case 'LEAVE':
      return null
    case 'ROLL':
      if (phase !== 'awaitRoll') return 'Not time to roll'
      return playerId === p.id ? null : 'Not your turn'
    case 'CHOOSE':
      if (phase !== 'awaitChoice') return 'No choice to make'
      if (playerId !== p.id) return 'Not your turn'
      return c.choice === 'do' || c.choice === 'pay' ? null : 'Unknown choice'
    case 'VOTE': {
      if (phase !== 'awaitVote' || !s.vote) return 'No vote is open'
      if (!s.vote.voters.includes(p.id)) return 'You cannot vote on this'
      if (p.id in s.vote.votes) return 'You have already voted'
      if (s.vote.kind === 'confirm') return c.choice === 'yes' || c.choice === 'no' ? null : 'Vote yes or no'
      if (c.choice === p.id) return 'You cannot vote for yourself'
      return s.players.some((x) => x.id === c.choice && x.status === 'active') ? null : 'Vote for an active player'
    }
    default:
      return 'Unknown command'
  }
}

// ---------- turn flow ----------

function startTurn(d: Draft, playerId: PlayerId, extraRoll = false): void {
  const t = d.s.turn
  t.playerId = playerId
  if (!extraRoll) t.consecutiveDouble6 = 0
  setPhase(d, 'awaitRoll', d.s.config.turnSeconds)
  emit(d, { type: 'TurnStarted', playerId, deadlineTs: t.deadlineTs, extraRoll })
}

function roll(d: Draft, p: PlayerState, forced?: [number, number]): void {
  const [a, b] = forced ?? [rollDie(d.s), rollDie(d.s)]
  const t = d.s.turn
  emit(d, { type: 'DiceRolled', playerId: p.id, a, b })
  t.consecutiveDouble6 = a === 6 && b === 6 ? t.consecutiveDouble6 + 1 : 0
  if (t.consecutiveDouble6 >= d.s.config.doubleSixLimit) {
    emit(d, { type: 'TurnPassed', playerId: p.id, reason: 'doubleSixLimit' })
    return nextPlayer(d)
  }

  const from = p.tileIndex
  const path = Array.from({ length: a + b }, (_, i) => (from + i + 1) % BOARD.length)
  walk(d, p, path)
  if (d.s.result) return
  if (path.includes(0)) receive(d, p, d.s.config.passStartCash, 'Passed START')
  land(d, p)
  finishIfResolved(d)
}

/** Walks to the end of the path, stopping to collect corner keys on the way if the config allows it. */
function walk(d: Draft, p: PlayerState, path: number[]): void {
  let leg: number[] = []
  path.forEach((tileIndex, i) => {
    if (d.s.result) return
    leg.push(tileIndex)
    const tile = tileAt(tileIndex)
    const last = i === path.length - 1
    const collects =
      !last && d.s.config.passCornerAwardsKey && tile.type === 'key' &&
      !p.keys.includes(tile.key) && d.s.bank.keys[tile.key] > 0
    if (!last && !collects) return
    emit(d, { type: 'TokenMoved', playerId: p.id, from: p.tileIndex, to: tileIndex, path: leg, how: 'walk' })
    p.tileIndex = tileIndex
    leg = []
    if (collects) awardCornerKey(d, p, tile.key)
  })
}

/** Ends the turn unless the space opened a choice or a vote, or the game is over. */
function finishIfResolved(d: Draft): void {
  const { phase, playerId, consecutiveDouble6 } = d.s.turn
  if (phase !== 'awaitRoll') return
  if (consecutiveDouble6 > 0 && player(d, playerId).status === 'active') startTurn(d, playerId, true)
  else nextPlayer(d)
}

function nextPlayer(d: Draft): void {
  const { players, turn } = d.s
  let i = players.findIndex((p) => p.id === turn.playerId)
  for (;;) {
    i = (i + 1) % players.length
    const p = players[i]!
    if (p.status === 'out') continue
    if (p.skipTurns === 0) return startTurn(d, p.id)
    p.skipTurns--
    emit(d, { type: 'TurnPassed', playerId: p.id, reason: 'missedTurn' })
  }
}

function land(d: Draft, p: PlayerState): void {
  const tile = tileAt(p.tileIndex)
  emit(d, { type: 'TileLanded', playerId: p.id, tileIndex: tile.index })
  switch (tile.type) {
    case 'start':
    case 'none':
      return
    case 'blessing':
    case 'wahala':
      return drawCard(d, p, tile.type)
    case 'pay':
      pay(d, p, tile.amount, null, tile.label)
      if (p.status === 'active') p.skipTurns += tile.skipTurns ?? 0
      return
    case 'collectEach':
      return collectEach(d, p, tile.amount, tile.label)
    case 'key':
      return awardCornerKey(d, p, tile.key)
    case 'move':
      return jump(d, p, tile.to)
    case 'ringTrade':
      if (d.s.config.ringSpaceAwardsRing) awardRingFromDeck(d, p)
      return
    case 'dropKeys':
      return returnKeys(d, p)
    case 'choice':
      d.s.choice = { tileIndex: tile.index, amount: tile.amount }
      setPhase(d, 'awaitChoice', d.s.config.turnSeconds)
      return emit(d, { type: 'ChoiceRequested', playerId: p.id, tileIndex: tile.index, amount: tile.amount })
    case 'challenge': {
      if (!d.s.config.socialVotes) return
      const voters = active(d).filter((x) => tile.vote === 'pickPlayer' || x.id !== p.id).map((x) => x.id)
      d.s.vote = { tileIndex: tile.index, kind: tile.vote, voters, votes: {} }
      setPhase(d, 'awaitVote', d.s.config.voteSeconds)
      return emit(d, { type: 'VoteRequested', playerId: p.id, tileIndex: tile.index, kind: tile.vote, voters })
    }
  }
}

/** Moves straight to a space without passing through the ones between, then plays it. */
function jump(d: Draft, p: PlayerState, to: number): void {
  const from = p.tileIndex
  p.tileIndex = to
  emit(d, { type: 'TokenMoved', playerId: p.id, from, to, path: [to], how: 'jump' })
  land(d, p)
}

function choose(d: Draft, p: PlayerState, choice: 'do' | 'pay'): void {
  const { amount, tileIndex } = d.s.choice!
  d.s.choice = null
  d.s.turn.phase = 'awaitRoll'
  emit(d, { type: 'ChoiceMade', playerId: p.id, choice })
  if (choice === 'pay') pay(d, p, amount, null, tileAt(tileIndex).label)
  finishIfResolved(d)
}

function resolveVote(d: Draft): void {
  const { kind, votes, tileIndex } = d.s.vote!
  d.s.vote = null
  d.s.turn.phase = 'awaitRoll'

  const tally = new Map<string, number>()
  for (const v of Object.values(votes)) tally.set(v, (tally.get(v) ?? 0) + 1)
  const best = Math.max(0, ...tally.values())
  const leaders = [...tally].filter(([, n]) => n === best)
  const outcome = leaders.length === 1 ? leaders[0]![0] : null

  const { playerId } = d.s.turn
  emit(d, { type: 'VoteResolved', playerId, kind, outcome, votes })
  const rewarded = kind === 'pickPlayer' ? outcome : outcome === 'yes' ? playerId : null
  if (rewarded) receive(d, player(d, rewarded), d.s.config.challengeReward, tileAt(tileIndex).label)
  finishIfResolved(d)
}

function leave(d: Draft, p: PlayerState): void {
  eliminate(d, p, 'left')
  if (d.s.result) return
  const { vote, turn } = d.s
  if (turn.playerId === p.id) {
    d.s.vote = null
    d.s.choice = null
    return nextPlayer(d)
  }
  if (!vote) return
  vote.voters = vote.voters.filter((id) => id !== p.id)
  for (const [voter, choice] of Object.entries(vote.votes)) {
    // Anyone who picked the leaver gets to vote again.
    if (voter === p.id || choice === p.id) delete vote.votes[voter]
  }
  if (vote.voters.every((id) => id in vote.votes)) resolveVote(d)
}

// ---------- cards and keys ----------

function drawCard(d: Draft, p: PlayerState, deck: DeckName): void {
  const pile = d.s.decks[deck]
  if (pile.draw.length === 0) {
    pile.draw = shuffle(d.s, pile.discard)
    pile.discard = []
    emit(d, { type: 'DeckReshuffled', deck })
  }
  const card = cardById(pile.draw.pop()!)
  const { effect } = card
  emit(d, { type: 'CardDrawn', playerId: p.id, deck, card })

  if (effect.type === 'key') {
    // A key that is kept stays out of the deck, so a reshuffle cannot bring it back.
    if (!giveKey(d, p, effect.key)) pile.discard.push(card.id)
    return
  }
  pile.discard.push(card.id)
  switch (effect.type) {
    case 'cash':
      if (effect.amount >= 0) receive(d, p, effect.amount, card.text)
      else pay(d, p, -effect.amount, null, card.text)
      return
    case 'collectEach':
      return collectEach(d, p, effect.amount, card.text)
    case 'payEach':
      for (const other of active(d)) {
        if (other.id !== p.id && p.status === 'active') pay(d, p, effect.amount, other, card.text)
      }
      return
    case 'skipTurn':
      p.skipTurns++
      return
    case 'moveTo':
      return jump(d, p, effect.tile)
  }
}

/** Returns false if the player already holds this key and duplicates are off. */
function giveKey(d: Draft, p: PlayerState, key: KnotKey): boolean {
  if (p.keys.includes(key) && !d.s.config.allowDuplicateKeys) {
    emit(d, { type: 'KeyAlreadyHeld', playerId: p.id, key })
    return false
  }
  p.keys.push(key)
  emit(d, { type: 'KeyAwarded', playerId: p.id, key })
  if (KNOT_KEYS.every((k) => p.keys.includes(k))) endGame(d, p, 'fiveKeys')
  return true
}

function awardCornerKey(d: Draft, p: PlayerState, key: KnotKey): void {
  const { keys } = d.s.bank
  const alreadyHeld = p.keys.includes(key) && !d.s.config.allowDuplicateKeys
  if (keys[key] > 0 || alreadyHeld) {
    if (giveKey(d, p, key)) keys[key]--
    return
  }
  emit(d, { type: 'KeyExhausted', playerId: p.id, key })
  receive(d, p, d.s.config.exhaustedCornerReward, 'No keys left here')
}

function awardRingFromDeck(d: Draft, p: PlayerState): void {
  const { draw, discard } = d.s.decks.blessing
  const pile = draw.includes(RING_CARD.id) ? draw : discard
  const at = pile.indexOf(RING_CARD.id)
  if (at < 0) return emit(d, { type: 'KeyExhausted', playerId: p.id, key: 'ring' })
  if (giveKey(d, p, 'ring')) pile.splice(at, 1)
}

/** Corner keys go back to the bank. Spouse and Ring are slipped back into the Blessing draw pile. */
function returnKeys(d: Draft, p: PlayerState): void {
  if (p.keys.length === 0) return
  const { draw } = d.s.decks.blessing
  for (const key of p.keys) {
    if (key === 'spouse' || key === 'ring') {
      draw.splice(randomInt(d.s, draw.length + 1), 0, key === 'spouse' ? SPOUSE_CARD.id : RING_CARD.id)
    } else d.s.bank.keys[key]++
  }
  emit(d, { type: 'KeysReturned', playerId: p.id, keys: p.keys })
  p.keys = []
}

// ---------- money ----------

function changeCash(d: Draft, p: PlayerState, delta: number, reason: string): void {
  if (delta === 0) return
  p.cash += delta
  emit(d, { type: 'CashChanged', playerId: p.id, delta, balance: p.cash, reason })
}

function receive(d: Draft, p: PlayerState, amount: number, reason: string): void {
  d.s.bank.ledger -= amount
  changeCash(d, p, amount, reason)
}

/** Pays another player, or the bank when `to` is null. Someone who is short hands over what is left and is out. */
function pay(d: Draft, p: PlayerState, amount: number, to: PlayerState | null, reason: string): void {
  const paid = Math.min(amount, p.cash)
  changeCash(d, p, -paid, reason)
  if (to) changeCash(d, to, paid, reason)
  else d.s.bank.ledger += paid
  if (paid < amount) eliminate(d, p, 'bankrupt')
}

function collectEach(d: Draft, p: PlayerState, amount: number, reason: string): void {
  for (const other of active(d)) if (other.id !== p.id) pay(d, other, amount, p, reason)
}

function eliminate(d: Draft, p: PlayerState, reason: 'bankrupt' | 'left'): void {
  d.s.bank.ledger += p.cash
  changeCash(d, p, -p.cash, 'Out of the game')
  returnKeys(d, p)
  p.status = 'out'
  p.skipTurns = 0
  emit(d, { type: 'PlayerEliminated', playerId: p.id, reason })
  const alive = active(d)
  if (alive.length === 1) endGame(d, alive[0]!, 'lastSolvent')
}

function endGame(d: Draft, winner: PlayerState, how: GameResult['how']): void {
  d.s.result = { winnerId: winner.id, how }
  d.s.turn.phase = 'over'
  d.s.vote = null
  d.s.choice = null
  emit(d, { type: 'GameOver', winnerId: winner.id, how })
}

// ---------- helpers ----------

function draft(state: GameState, now: number): Draft {
  return { s: JSON.parse(JSON.stringify(state)) as GameState, events: [], now }
}

function emit(d: Draft, body: GameEventBody): void {
  d.events.push({ ...body, seq: ++d.s.seq })
}

function setPhase(d: Draft, phase: TurnState['phase'], seconds: number): void {
  d.s.turn.phase = phase
  d.s.turn.deadlineTs = d.now + seconds * 1000
}

function player(d: Draft, id: PlayerId): PlayerState {
  const p = d.s.players.find((x) => x.id === id)
  if (!p) throw new Error(`No player ${id}`)
  return p
}

const active = (d: Draft): PlayerState[] => d.s.players.filter((p) => p.status === 'active')
