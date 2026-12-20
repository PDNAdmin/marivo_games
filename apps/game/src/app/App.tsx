import { Scene } from '../board/Scene'
import { useGame } from '../store/game'
import { Hud } from '../ui/Hud'
import { HomeScreen } from '../ui/HomeScreen'
import { IntroScreen } from '../ui/IntroScreen'
import { PickScreen } from '../ui/PickScreen'
import { ErrorBoundary } from './ErrorBoundary'

export function App() {
  const screen = useGame((s) => s.screen)
  return (
    <ErrorBoundary>
      <Scene />
      {screen === 'intro' ? <IntroScreen /> : screen === 'home' ? <HomeScreen /> : screen === 'pick' ? <PickScreen /> : <Hud />}
    </ErrorBoundary>
  )
}
