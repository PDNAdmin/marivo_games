import type { KnotKey, Stage } from './index'

export type PlayerId = string
export type DeckName = 'blessing' | 'wahala'
export type Phase = 'awaitRoll' | 'awaitChoice' | 'awaitVote' | 'over'

// ---------- board and cards (data) ----------

interface TileBase {
  index: number
  label: string
  /** null on the four corners */
  stage: Stage | null
  /** Verbatim from the printed board */
  instruction?: string
  /** Set while the space's real effect is unconfirmed. */
  todo?: string
}

export type Tile = TileBase &
  (
    | { type: 'start' | 'none' | 'blessing' | 'wahala' | 'ringTrade' | 'dropKeys' }
    | { type: 'pay'; amount: number; skipTurns?: number }
    | { type: 'collectEach'; amount: number }
    | { type: 'key'; key: KnotKey }
    | { type: 'move'; to: number }
    | { type: 'challenge'; vote: VoteKind }
    | { type: 'choice'; amount: number }
  )

export type CardEffect =
  /** Positive: the bank pays the player. Negative: the player pays the bank. */
  | { type: 'cash'; amount: number }
  | { type: 'collectEach'; amount: number }
  | { type: 'payEach'; amount: number }
  | { type: 'skipTurn' }
  | { type: 'moveTo'; tile: number }
  | { type: 'key'; key: KnotKey }

export interface Card {
  id: string
  deck: DeckName
  text: string
  effect: CardEffect
  /** True while the real card text is missing. */
  placeholder: boolean
}

// ---------- players and public state ----------

export interface PlayerSetup {
  id: PlayerId
  name: string
  avatarId: string
  isBot: boolean
}

export interface PlayerState extends PlayerSetup {
  cash: number
  tileIndex: number
  keys: KnotKey[]
  /** Turns still to be missed */
  skipTurns: number
  status: 'active' | 'out'
}

export interface TurnState {
  playerId: PlayerId
  phase: Phase
  /** Double 6s rolled so far this turn */
  consecutiveDouble6: number
  deadlineTs: number
}

/** confirm: the others say whether the challenge was done. pickPlayer: everyone names another player. */
export type VoteKind = 'confirm' | 'pickPlayer'

export interface GameResult {
  winnerId: PlayerId
  how: 'fiveKeys' | 'lastSolvent'
}

/** Public state only. Deck order and the RNG never appear here. */
export interface Snapshot {
  seq: number
  players: PlayerState[]
  bankKeys: Record<KnotKey, number>
  deckCounts: Record<DeckName, number>
  turn: TurnState
  /** Who still has to vote. Ballots stay secret until VoteResolved. */
  vote: { tileIndex: number; kind: VoteKind; waitingFor: PlayerId[] } | null
  choice: { tileIndex: number; amount: number } | null
  result: GameResult | null
}

// ---------- commands (client to engine) ----------

export type Command = { playerId: PlayerId } & (
  | { type: 'ROLL' }
  /** 'do' the challenge, or 'pay' the printed amount */
  | { type: 'CHOOSE'; choice: 'do' | 'pay' }
  /** 'yes' or 'no' for confirm votes, a player id for pickPlayer votes */
  | { type: 'VOTE'; choice: string }
  | { type: 'LEAVE' }
)

// ---------- events (engine to views) ----------

export type GameEventBody =
  | { type: 'GameStarted'; firstPlayerId: PlayerId; startRolls: { playerId: PlayerId; a: number; b: number }[] }
  | { type: 'TurnStarted'; playerId: PlayerId; deadlineTs: number; extraRoll: boolean }
  | { type: 'TimedOut'; playerId: PlayerId }
  | { type: 'DiceRolled'; playerId: PlayerId; a: number; b: number }
  | { type: 'TokenMoved'; playerId: PlayerId; from: number; to: number; path: number[]; how: 'walk' | 'jump' }
  | { type: 'TileLanded'; playerId: PlayerId; tileIndex: number }
  | { type: 'CardDrawn'; playerId: PlayerId; deck: DeckName; card: Card }
  | { type: 'DeckReshuffled'; deck: DeckName }
  | { type: 'CashChanged'; playerId: PlayerId; delta: number; balance: number; reason: string }
  | { type: 'KeyAwarded'; playerId: PlayerId; key: KnotKey }
  | { type: 'KeyAlreadyHeld'; playerId: PlayerId; key: KnotKey }
  | { type: 'KeyExhausted'; playerId: PlayerId; key: KnotKey }
  | { type: 'KeysReturned'; playerId: PlayerId; keys: KnotKey[] }
  | { type: 'ChoiceRequested'; playerId: PlayerId; tileIndex: number; amount: number }
  | { type: 'ChoiceMade'; playerId: PlayerId; choice: 'do' | 'pay' }
  | { type: 'VoteRequested'; playerId: PlayerId; tileIndex: number; kind: VoteKind; voters: PlayerId[] }
  | { type: 'VoteCast'; playerId: PlayerId }
  /** outcome is the winning choice, or null when tied or nobody voted */
  | { type: 'VoteResolved'; playerId: PlayerId; kind: VoteKind; outcome: string | null; votes: Record<PlayerId, string> }
  | { type: 'TurnPassed'; playerId: PlayerId; reason: 'doubleSixLimit' | 'missedTurn' }
  | { type: 'PlayerEliminated'; playerId: PlayerId; reason: 'bankrupt' | 'left' }
  | ({ type: 'GameOver' } & GameResult)

export type GameEvent = GameEventBody & { seq: number }
