import type { Command, GameEvent, Snapshot } from '@marivo/shared'

export interface Batch {
  /** Empty when only the snapshot changed, for example a restarted turn clock. */
  events: GameEvent[]
  snapshot: Snapshot
}

/** How the client talks to a game, whether it runs in this tab or on a server (M5). */
export interface GameTransport {
  connect(onBatch: (batch: Batch) => void): void
  send(command: Command): void
  /** The view has finished showing everything it was sent. */
  ready(): void
  disconnect(): void
}
