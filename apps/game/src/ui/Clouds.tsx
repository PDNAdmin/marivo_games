import { useGame } from '../store/game'

const PUFFS = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37) % 100}%`, top: `${(i * 61) % 100}%`, '--from': i % 2 ? '-120vw' : '120vw', '--s': 1 + ((i * 7) % 5) / 6,
}) as React.CSSProperties)

export function Clouds() {
  const state = useGame((s) => s.clouds)
  if (state === 'off') return null
  return <div className={`clouds clouds--${state}`} aria-hidden="true">{PUFFS.map((style, i) => <i key={i} style={style} />)}</div>
}

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms))
const frame = () => new Promise((r) => { requestAnimationFrame(r); setTimeout(r, 200) })

let trip = 0

/** Covers the screen, makes the change behind the clouds, and opens again once it is drawn. */
export async function throughClouds(change: () => void): Promise<void> {
  if (useGame.getState().clouds === 'in') return
  const mine = ++trip
  useGame.setState({ clouds: 'in' })
  await pause(620)
  change()
  for (let i = 0; i < 40 && !useGame.getState().ready; i++) await pause(150)
  for (let i = 0; i < 4; i++) await frame()
  useGame.setState({ clouds: 'out' })
  await pause(750)
  // A tap while the clouds were opening has already closed them again
  if (mine === trip) useGame.setState({ clouds: 'off' })
}
