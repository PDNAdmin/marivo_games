import boardUrl from '../../../../img/board.webp'
import { BOARD_SIZE, POSES } from '../board/layout'
import { useGame } from '../store/game'
import { Figurine } from './Art'
import { colorOf } from './names'

const part = (v: number) => `${((v + BOARD_SIZE / 2) / BOARD_SIZE) * 100}%`

/** The whole game without 3D: the printed board with the same pieces, rules and screens. */
export function FlatBoard() {
  const { view, motion, dice, screen } = useGame()
  return (
    <div className="flat">
      <div className="flat__board">
        <img src={boardUrl} alt="The MARIVO board" />
        {screen === 'play' && view?.players.map((p, i) => {
          if (p.status !== 'active') return null
          const pose = POSES[motion?.playerId === p.id ? motion.path[motion.step]! : p.tileIndex]!
          return (
            <span key={p.id} className="flat__token" style={{ left: part(pose.x + (i % 2 ? 0.25 : -0.25)), top: part(pose.z + (i > 1 ? 0.3 : -0.2)), '--c': colorOf(p) } as React.CSSProperties}>
              <Figurine index={Number(p.avatarId)} face />
            </span>
          )
        })}
        {screen === 'play' && dice && <span className="flat__dice" key={dice.startedAt}><b>{dice.a}</b><b>{dice.b}</b></span>}
      </div>
    </div>
  )
}
