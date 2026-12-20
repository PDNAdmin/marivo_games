import { Suspense, lazy } from 'react'
import { useGame } from '../store/game'
import { BeginScreen } from '../ui/BeginScreen'
import { Clouds } from '../ui/Clouds'
import { FlatBoard } from '../ui/FlatBoard'
import { HomeScreen } from '../ui/HomeScreen'
import { HowToScreen } from '../ui/HowToScreen'
import { Hud } from '../ui/Hud'
import { IntroScreen } from '../ui/IntroScreen'
import { PickScreen } from '../ui/PickScreen'
import { ReelScreen } from '../ui/ReelScreen'
import { WorldScreen } from '../ui/WorldScreen'
import { ErrorBoundary, SceneBoundary } from './ErrorBoundary'

const Scene = lazy(() => import('../board/Scene').then((m) => ({ default: m.Scene })))
const SCREENS = { intro: IntroScreen, home: HomeScreen, begin: BeginScreen, reel: ReelScreen, world: WorldScreen, howto: HowToScreen, pick: PickScreen, play: Hud }

export function App() {
  const flat = useGame((s) => s.flat)
  const Screen = SCREENS[useGame((s) => s.screen)]
  return (
    <ErrorBoundary>
      {flat ? <FlatBoard /> : <SceneBoundary><Suspense fallback={null}><Scene /></Suspense></SceneBoundary>}
      <Screen />
      <Clouds />
    </ErrorBoundary>
  )
}
