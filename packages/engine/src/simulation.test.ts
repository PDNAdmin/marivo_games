import { KNOT_KEYS } from '@marivo/shared'
import { expect, test } from 'vitest'
import { QUICK_MATCH, apply, createGame, isPlayable, nextBotCommand, toSnapshot, type GameState } from './index'
import { random } from './rng'

// The engine is typed without DOM or Node globals; only this report needs one.
declare const console: { table(rows: object): void }

const GAMES = 500
const MAX_COMMANDS = 20_000

function checkInvariants(s: GameState): void {
  const cash = s.players.reduce((sum, p) => sum + p.cash, 0)
  if (cash + s.bank.ledger !== 0) throw new Error(`Money leaked: ${cash + s.bank.ledger}`)
  for (const p of s.players) {
    if (!Number.isInteger(p.cash) || p.cash < 0) throw new Error(`${p.id} has ${p.cash}`)
    if (p.status === 'out' && (p.cash !== 0 || p.keys.length > 0)) throw new Error(`${p.id} is out but holds assets`)
  }
  const inBlessing = [...s.decks.blessing.draw, ...s.decks.blessing.discard]
  for (const key of KNOT_KEYS) {
    const total =
      s.bank.keys[key] +
      s.players.flatMap((p) => p.keys).filter((k) => k === key).length +
      inBlessing.filter((id) => id === `key-${key}`).length
    if (total !== s.config.keyCopies[key]) throw new Error(`${key}: ${total} copies in play`)
  }
}

test.each([
  { rules: 'rulebook', overrides: {}, most: 5 },
  { rules: 'Quick Match', overrides: QUICK_MATCH, most: 4 },
])(`${GAMES} $rules bot games all finish with money and keys conserved`, ({ overrides, most }) => {
  const rows: Record<string, { turns: number[]; keys: number }> = {}

  for (let seed = 0; seed < GAMES; seed++) {
    const n = 2 + (seed % (most - 1))
    const setup = Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `Bot ${i}`, avatarId: 'a', isBot: true }))
    const created = createGame(setup, seed, { now: 0 }, overrides)
    let state = created.state
    let seq = created.events.length
    let turns = 0
    const botRng = { rng: seed + 1_000_000 }

    for (let i = 0; !state.result; i++) {
      if (i > MAX_COMMANDS) throw new Error(`Seed ${seed} never finished`)
      const command = nextBotCommand(toSnapshot(state), () => random(botRng))
      if (!command) throw new Error(`Seed ${seed}: no bot could act in ${state.turn.phase}`)
      if (command.type === 'ROLL') turns++
      const r = apply(state, command, { now: 0 })
      if (r.error) throw new Error(`Seed ${seed}: ${command.type} refused: ${r.error}`)
      for (const e of r.events) if (e.seq !== ++seq) throw new Error(`Seed ${seed}: event gap at ${e.seq}`)
      state = r.state
      checkInvariants(state)
      if (!state.result && i % 50 === 0) expect(isPlayable(JSON.parse(JSON.stringify(state)))).toBe(true)
    }

    const row = (rows[`${n} players`] ??= { turns: [], keys: 0 })
    row.turns.push(turns)
    if (state.result.how === 'fiveKeys') row.keys++
    expect(state.players.find((p) => p.id === state.result!.winnerId)!.status).toBe('active')
  }

  console.table(
    Object.fromEntries(
      Object.entries(rows).map(([name, { turns, keys }]) => {
        const t = turns.sort((a, b) => a - b)
        const at = (q: number) => t[Math.floor((t.length - 1) * q)]!
        return [name, {
          games: t.length, 'rolls p10': at(0.1), median: at(0.5), p90: at(0.9), max: at(1),
          'won by keys': `${Math.round((100 * keys) / t.length)}%`,
        }]
      }),
    ),
  )
}, 120_000)
