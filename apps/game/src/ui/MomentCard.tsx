import { tileAt } from '@marivo/engine'
import { heroOf, momentOf } from '../data/moments'
import { useGame } from '../store/game'
import { skipReveal } from '../store/session'
import { SpaceArt } from './Art'

const COLOR = { introduction: '#f033a2', ceremony: '#17a5dd', reception: '#4fae37', honeymoon: '#f0702c' } as const
const NO_PICTURE = ['start', 'key', 'blessing', 'wahala']

/** What it feels like to land on a space. Tap anywhere to move on. */
export function MomentCard() {
  const moment = useGame((s) => s.moment)
  const flat = useGame((s) => s.flat)
  const name = useGame((s) => s.view?.players.find((p) => p.id === s.moment?.playerId)?.name)
  if (!moment) return null
  const tile = tileAt(moment.tile)
  const { line, slam } = momentOf(moment.tile)
  const hero = !flat && heroOf(moment.tile)
  const color = tile.type === 'blessing' ? '#5fae1d' : tile.type === 'wahala' ? '#d9322b' : tile.stage ? COLOR[tile.stage] : '#4d3a8c'
  return (
    <button
      type="button" key={moment.id} className={`moment moment--${tile.type}${hero ? ' moment--hero' : ''}`} onClick={skipReveal}
      style={{ '--c': color, '--ms': `${moment.ms}ms` } as React.CSSProperties}
    >
      <i className="moment__flash" />
      <span className="moment__box">
        <small>{name} landed on</small>
        {!NO_PICTURE.includes(tile.type) && !hero && <SpaceArt tile={tile.index} />}
        <b>{slam ?? tile.label}</b>
        <span>{line}</span>
        {tile.type !== 'key' && tile.instruction && <em>{tile.instruction}</em>}
      </span>
    </button>
  )
}
