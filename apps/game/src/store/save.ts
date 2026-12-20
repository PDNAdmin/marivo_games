import { isPlayable, type GameState } from '@marivo/engine'

export interface Profile {
  name: string
  piece: number
  bots: number
}

const MATCH = 'marivo.match.2'
const PROFILE = 'marivo.profile.2'

/** Storage can be full, blocked or tampered with. None of that may stop a match. */
function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Playing on without a save is fine.
  }
}

export function clearMatch(): void {
  try {
    localStorage.removeItem(MATCH)
  } catch {
    // Nothing was saved either.
  }
}

export const saveMatch = (state: GameState): void => (state.result ? clearMatch() : write(MATCH, state))

export function loadMatch(): GameState | null {
  const saved = read(MATCH)
  return isPlayable(saved) ? saved : null
}

export const saveProfile = (profile: Profile): void => write(PROFILE, profile)

export function loadProfile(): Profile {
  const p = read(PROFILE) as Partial<Profile> | null
  const whole = (n: unknown, min: number, max: number, or: number) =>
    Number.isInteger(n) && (n as number) >= min && (n as number) <= max ? (n as number) : or
  return {
    name: typeof p?.name === 'string' ? p.name.slice(0, 12) : '',
    piece: whole(p?.piece, 0, 3, 0),
    bots: whole(p?.bots, 1, 3, 2),
  }
}
