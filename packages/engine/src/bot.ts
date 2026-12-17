import type { Command, Snapshot } from '@marivo/shared'

/**
 * The next command any bot owes, or null when the game waits on a human or is over.
 * Bots see only the public snapshot, the same as a person does.
 */
export function nextBotCommand(s: Snapshot, random: () => number): Command | null {
  const { phase, playerId } = s.turn
  if (phase === 'over') return null
  const isBot = (id: string) => s.players.some((p) => p.id === id && p.isBot)

  if (phase === 'awaitVote' && s.vote) {
    const voter = s.vote.waitingFor.find(isBot)
    if (!voter) return null
    if (s.vote.kind === 'confirm') return { type: 'VOTE', playerId: voter, choice: random() < 0.8 ? 'yes' : 'no' }
    const others = s.players.filter((p) => p.status === 'active' && p.id !== voter)
    return { type: 'VOTE', playerId: voter, choice: others[Math.floor(random() * others.length)]!.id }
  }

  if (!isBot(playerId)) return null
  if (phase === 'awaitRoll') return { type: 'ROLL', playerId }

  // Doing the challenge is free. A bot with plenty of cash sometimes pays to keep its secret.
  const me = s.players.find((p) => p.id === playerId)!
  const shy = me.cash >= 10 * s.choice!.amount && random() < 0.3
  return { type: 'CHOOSE', playerId, choice: shy ? 'pay' : 'do' }
}
