import { useEffect } from 'react'
import { skipOpening } from '../board/opening'
import { useGame } from '../store/game'

function finish(): void {
  skipOpening()
  useGame.setState({ screen: 'home' })
}

export function IntroScreen() {
  useEffect(() => {
    // If the scene never loads, the menu must still come up.
    const id = setTimeout(finish, 15000)
    return () => clearTimeout(id)
  }, [])
  return <button type="button" className="intro" onClick={finish}><span>Tap to skip</span></button>
}
