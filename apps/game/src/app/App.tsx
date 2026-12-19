import { Scene } from '../board/Scene'
import { useGame } from '../store/game'
import { Hud } from '../ui/Hud'
import { StartScreen } from '../ui/StartScreen'

export function App() {
  const screen = useGame((s) => s.screen)
  return (
    <>
      <Scene />
      {screen === 'start' ? <StartScreen /> : <Hud />}
    </>
  )
}
