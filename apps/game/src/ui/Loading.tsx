import { useEffect, useState } from 'react'
import { useGame } from '../store/game'

/** Shown only when someone is quicker than their connection. A very slow phone still gets a game: the flat board. */
export function Loading() {
  const loaded = useGame((s) => s.loaded)
  const ready = useGame((s) => s.planet)
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 30_000)
    return () => clearTimeout(timer)
  }, [])
  if (ready) return null
  return (
    <div className="loading" role="status">
      <span>Setting the table</span>
      <i><b style={{ width: `${Math.round(loaded * 100)}%` }} /></i>
      {slow && <button type="button" className="pillow" onClick={() => useGame.setState({ flat: true, ready: true, planet: true })}>Slow connection? Use the light board</button>}
    </div>
  )
}
