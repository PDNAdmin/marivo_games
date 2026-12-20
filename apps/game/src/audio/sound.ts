import { create } from 'zustand'
import { useGame } from '../store/game'

/** Licensed recordings. They are not in git: without them the sounds made in code below play instead. */
const FILES = import.meta.glob<string>('../assets/audio/*.m4a', { eager: true, query: '?url', import: 'default' })
const file = (name: string): string | undefined => FILES[`../assets/audio/${name}.m4a`]

/**
 * Sounds made in code, plus the recordings above.
 * It starts only after the first tap. If audio fails, the game plays on in silence.
 */
const KEY = 'marivo.muted'
const saved = (() => {
  try { return localStorage.getItem(KEY) === '1' } catch { return false }
})()
export const useSound = create<{ muted: boolean }>(() => ({ muted: saved }))

let ctx: AudioContext | null = null
let master: GainNode | null = null
let music: GainNode | null = null
let noise: AudioBuffer | null = null

export function startAudio(): void {
  try {
    if (!ctx) {
      ctx = new AudioContext()
      const squash = ctx.createDynamicsCompressor()
      master = ctx.createGain()
      master.gain.value = useSound.getState().muted ? 0 : 0.9
      master.connect(squash).connect(ctx.destination)
      music = ctx.createGain()
      music.gain.value = 0.34
      music.connect(master)
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const data = noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      for (const name of ['dice', 'cheer', 'sparkle', 'card', 'coins']) void load(name)
      if (file('match')) startMusic()
      else {
        nextBeat = ctx.currentTime + 0.1
        window.setInterval(schedule, 120)
      }
      document.addEventListener('visibilitychange', () => {
        const now = song && songs[song]
        if (document.hidden) { void ctx?.suspend(); now?.player.pause() } else { void ctx?.resume(); void now?.player.play().catch(() => undefined) }
      })
    }
    void ctx.resume()
  } catch {
    ctx = null
  }
}

const clips = new Map<string, AudioBuffer>()
async function load(name: string): Promise<void> {
  const url = file(name)
  if (!url || !ctx) return
  try {
    clips.set(name, await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer()))
  } catch { /* The sound made in code plays instead. */ }
}
/** True when the recording played. */
function clip(name: string, vol = 1, rate = 1): boolean {
  const buffer = clips.get(name)
  if (!buffer || !ctx || !master) return false
  const s = ctx.createBufferSource()
  s.buffer = buffer
  s.playbackRate.value = rate
  const g = ctx.createGain()
  g.gain.value = vol
  s.connect(g).connect(master)
  s.start()
  return true
}

/** One song for the story and the planet, another for the match. They fade into each other. */
const songs: Partial<Record<'title' | 'match', { player: HTMLAudioElement; gain: GainNode }>> = {}
let song: 'title' | 'match' | null = null
function startMusic(): void {
  const choose = () => {
    const { screen } = useGame.getState()
    setSong(screen === 'play' ? 'match' : 'title')
  }
  choose()
  useGame.subscribe(choose)
}
function setSong(next: 'title' | 'match'): void {
  if (!ctx || !master || song === next) return
  song = next
  if (!songs[next]) {
    const player = new Audio(file(next))
    player.loop = true
    const gain = ctx.createGain()
    gain.gain.value = 0
    ctx.createMediaElementSource(player).connect(gain).connect(master)
    songs[next] = { player, gain }
  }
  for (const [name, s] of Object.entries(songs)) {
    const on = name === next
    if (on) void s.player.play().catch(() => { song = null })
    else window.setTimeout(() => { if (song !== name) s.player.pause() }, 2500)
    s.gain.gain.setTargetAtTime(on ? (next === 'match' ? 0.34 : 0.5) : 0, ctx.currentTime, 0.6)
  }
}

export function toggleSound(): void {
  const muted = !useSound.getState().muted
  useSound.setState({ muted })
  startAudio()
  if (ctx && master) master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.03)
  try { localStorage.setItem(KEY, muted ? '1' : '0') } catch { /* Playing on without it is fine. */ }
}

// The first tap anywhere unlocks sound, whichever screen it is on.
window.addEventListener('pointerdown', startAudio, { once: true })

interface Note { f: number; to?: number; at?: number; len: number; vol: number; type?: OscillatorType; out?: AudioNode | null }
function tone({ f, to, at = 0, len, vol, type = 'sine', out = master }: Note): void {
  if (!ctx || !out) return
  const t = ctx.currentTime + at
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(f, t)
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + len + 0.02)
}
function hiss(at: number, len: number, vol: number, freq: number, q = 1, to?: number, out: AudioNode | null = master): void {
  if (!ctx || !noise || !out) return
  const t = ctx.currentTime + at
  const s = ctx.createBufferSource()
  s.buffer = noise
  const f = ctx.createBiquadFilter()
  f.type = 'bandpass'
  f.Q.value = q
  f.frequency.setValueAtTime(freq, t)
  if (to) f.frequency.exponentialRampToValueAtTime(to, t + len)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, len / 4))
  g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  s.connect(f).connect(g).connect(out)
  s.start(t, Math.random() * 0.4, len + 0.02)
}

const run = (notes: number[], gap: number, len: number, vol: number, type: OscillatorType = 'triangle') =>
  notes.forEach((f, i) => tone({ f, at: i * gap, len, vol, type }))

const SOUNDS = {
  tap: () => tone({ f: 620, to: 880, len: 0.07, vol: 0.14, type: 'triangle' }),
  dice: (ms = 1300) => {
    if (clip('dice', 1.1, Math.min(1.6, Math.max(0.9, 1900 / ms)))) return
    const s = ms / 1000
    for (const t of [0.12, 0.3, 0.42, 0.56, 0.66, 0.78, 0.86, 0.95, 1]) {
      hiss(t * s * 0.94, 0.035, 0.5 * (1.15 - t * 0.5), 2300 + Math.random() * 1400, 3)
      tone({ f: 240 + Math.random() * 120, at: t * s * 0.94, len: 0.05, vol: 0.16, type: 'triangle' })
    }
  },
  hop: () => tone({ f: 330 + Math.random() * 60, to: 620, len: 0.09, vol: 0.13, type: 'triangle' }),
  land: () => { tone({ f: 150, to: 62, len: 0.2, vol: 0.5 }); hiss(0, 0.12, 0.16, 500) },
  slam: () => { tone({ f: 110, to: 40, len: 0.4, vol: 0.75 }); hiss(0, 0.28, 0.3, 900, 0.7, 180) },
  whoosh: () => hiss(0, 0.8, 0.4, 260, 0.9, 1500),
  coins: () => clip('coins', 0.9) || [0, 0.06, 0.13, 0.19, 0.27].forEach((at, i) => { tone({ f: 1850 + i * 190, at, len: 0.16, vol: 0.09, type: 'square' }); tone({ f: 3100 + i * 160, at, len: 0.1, vol: 0.05 }) }),
  pay: () => [0, 0.07, 0.15].forEach((at, i) => tone({ f: 900 - i * 190, at, len: 0.15, vol: 0.14, type: 'triangle' })),
  card: () => { if (clip('card', 1.2)) return; hiss(0, 0.2, 0.36, 1600, 1.4, 4200); tone({ f: 420, to: 760, at: 0.05, len: 0.12, vol: 0.1, type: 'triangle' }) },
  blessing: () => run([523, 659, 784, 1047, 1319], 0.08, 0.7, 0.15, 'sine'),
  wahala: () => { [196, 185, 139].forEach((f, i) => tone({ f, to: f * 0.94, at: i * 0.17, len: 0.4, vol: 0.2, type: 'sawtooth' })); tone({ f: 70, to: 42, len: 0.6, vol: 0.45 }) },
  key: () => { clip('sparkle', 0.8); run([523, 659, 784, 1047], 0.09, 0.5, 0.17); run([1047, 1319, 1568], 0.12, 1.1, 0.08, 'sine'); hiss(0.3, 0.9, 0.07, 6000, 0.8) },
  bells: () => [0, 0.34, 0.68, 1.02].forEach((at, i) => [1, 2.02, 2.98].forEach((m, k) => tone({ f: (i % 2 ? 659 : 784) * m, at, len: 1.1 / (k + 1), vol: 0.14 / (k + 1) }))),
  win: () => { clip('cheer', 0.9); run([523, 523, 523, 698, 880, 784, 880, 1047], 0.15, 0.5, 0.2); run([262, 349, 440, 523], 0.3, 0.9, 0.14, 'sawtooth') },
  lose: () => run([392, 349, 311, 262], 0.2, 0.5, 0.16),
} as const
export type SoundName = keyof typeof SOUNDS

export function play(name: SoundName, ms?: number): void {
  if (!ctx || useSound.getState().muted) return
  try {
    SOUNDS[name](ms)
  } catch {
    // A missing sound must never stop the game.
  }
}

// ---------- music: a light highlife groove at 108 beats a minute, four chords round and round ----------
const STEP = 60 / 108 / 4
const CHORDS = [[262, 330, 392], [349, 440, 523], [392, 494, 587], [349, 440, 523]]
const BASS = [131, 175, 196, 175]
/** Guitar-like pattern over 16 steps: which chord note to pluck. */
const PLUCK = [0, -1, 2, 1, -1, 2, 0, -1, 1, -1, 2, -1, 1, 2, -1, 0]
let nextBeat = 0
let step = 0

function schedule(): void {
  if (!ctx || ctx.state !== 'running' || useSound.getState().muted) { if (ctx) nextBeat = ctx.currentTime + 0.1; return }
  while (nextBeat < ctx.currentTime + 0.3) {
    const at = nextBeat - ctx.currentTime
    const s = step % 16
    const bar = Math.floor(step / 16)
    const chord = CHORDS[bar % 4]!
    const out = music
    if (s % 8 === 0) tone({ f: 120, to: 45, at, len: 0.18, vol: 0.55, out })
    if (s === 4 || s === 12 || s === 15) hiss(at, 0.07, 0.16, 1900, 1.2, undefined, out)
    hiss(at, 0.035, s % 4 === 2 ? 0.14 : 0.06, 7500, 1, undefined, out)
    if (s === 0 || s === 6 || s === 10) tone({ f: BASS[bar % 4]! * (s === 10 ? 1.5 : 1), at, len: 0.28, vol: 0.4, type: 'triangle', out })
    const n = PLUCK[(s + (bar % 2) * 2) % 16]!
    if (n >= 0) tone({ f: chord[n]! * 2, at, len: 0.22, vol: 0.12, type: 'triangle', out })
    if (bar % 8 >= 4 && (s === 0 || s === 3 || s === 8 || s === 11)) tone({ f: chord[(s + bar) % 3]! * 4, at, len: 0.3, vol: 0.045, out })
    nextBeat += STEP
    step++
  }
}
