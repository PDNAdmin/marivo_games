import { useGame } from '../store/game'
import { Component, type ReactNode } from 'react'
import { clearMatch } from '../store/save'

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  private restart = () => {
    // The saved match may be what broke, so it must not come back.
    clearMatch()
    location.reload()
  }

  override render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="oops">
        <h1>The party paused</h1>
        <p>Something went wrong on our side. Restart to begin a fresh match.</p>
        <button type="button" className="btn btn--lg" onClick={this.restart}>Restart</button>
      </main>
    )
  }
}

/** If the 3D scene breaks, the match goes on with the flat board. */
export class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  override componentDidCatch(error: unknown) {
    console.warn('3D stopped, so the flat board is used.', error)
    useGame.setState({ flat: true, ready: true, planet: true })
  }

  override render() {
    return this.state.failed ? null : this.props.children
  }
}

/** Shows something simpler in place of one part that failed to load. */
export class Instead extends Component<{ children: ReactNode; of: ReactNode }, { failed: boolean }> {
  override state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  override render() {
    return this.state.failed ? this.props.of : this.props.children
  }
}
